import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { RequestHandler } from 'express';

export type RequestAuth = {
  email: string | null;
  userId: string;
};

declare global {
  namespace Express {
    interface Request {
      auth?: RequestAuth;
    }
  }
}

function getBearerToken(value: string | undefined): string | null {
  if (!value) return null;
  const match = value.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

export function createAuthMiddleware(input: {
  supabaseSecretKey?: string;
  supabaseUrl?: string;
}): RequestHandler {
  const supabaseUrl = input.supabaseUrl?.trim() ?? '';
  const supabaseSecretKey = input.supabaseSecretKey?.trim() ?? '';

  if (!supabaseUrl || !supabaseSecretKey) {
    return (req, _res, next) => {
      req.auth = {
        email: null,
        userId: 'local-dev',
      };
      next();
    };
  }

  const supabase = createClient(supabaseUrl, supabaseSecretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return async (req, res, next) => {
    try {
      const token = getBearerToken(req.header('authorization'));
      if (!token) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { data, error } = await supabase.auth.getUser(token);
      if (error || !data.user) {
        res.status(401).json({ error: 'Invalid or expired session' });
        return;
      }

      req.auth = {
        email: data.user.email ?? null,
        userId: data.user.id,
      };
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function requireRequestAuth(request: Express.Request): RequestAuth {
  if (!request.auth) {
    throw new Error('Missing request auth context');
  }

  return request.auth;
}
