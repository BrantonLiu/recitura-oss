import { randomUUID } from 'node:crypto';
import Fastify, { type FastifyReply, type FastifyRequest } from 'fastify';
import {
  createArticleInputSchema,
  guestSessionSchema,
  type GuestSessionDto,
} from '@recitura/contracts';
import { ZodError } from 'zod';
import { InMemoryArticleRepository } from './modules/articles/in-memory-article-repository';
import type { ArticleRepository } from './modules/articles/repository';

const SESSION_COOKIE = 'recitura_session';
const LEGACY_SESSION_COOKIE = 'memoria_session';

function isZodValidationError(
  error: unknown
): error is ZodError | { issues: unknown[]; name: string } {
  if (error instanceof ZodError) {
    return true;
  }

  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    'issues' in error &&
    (error as { name: string }).name === 'ZodError' &&
    Array.isArray((error as { issues: unknown[] }).issues)
  );
}

function parseCookie(header: string | undefined, name: string): string | null {
  if (!header) return null;

  for (const part of header.split(';')) {
    const [rawKey, ...rawValue] = part.trim().split('=');
    if (rawKey === name) {
      return rawValue.join('=');
    }
  }

  return null;
}

function buildGuestSession(existingId?: string): GuestSessionDto {
  const now = new Date().toISOString();
  return guestSessionSchema.parse({
    id: existingId ?? randomUUID(),
    kind: 'guest',
    createdAt: now,
    lastSeenAt: now,
  });
}

function setSessionCookie(reply: FastifyReply, sessionId: string): void {
  reply.header(
    'set-cookie',
    `${SESSION_COOKIE}=${sessionId}; Path=/; HttpOnly; SameSite=Lax`
  );
}

function getOrCreateSession(
  request: FastifyRequest,
  reply: FastifyReply
): GuestSessionDto {
  const nextSessionId = parseCookie(request.headers.cookie, SESSION_COOKIE);
  const legacySessionId = parseCookie(request.headers.cookie, LEGACY_SESSION_COOKIE);
  const session = buildGuestSession(nextSessionId ?? legacySessionId ?? undefined);

  if (!nextSessionId) {
    setSessionCookie(reply, session.id);
  }

  return session;
}

export function createApp(deps?: { articleRepository?: ArticleRepository }) {
  const app = Fastify();
  const articleRepository =
    deps?.articleRepository ?? new InMemoryArticleRepository();

  app.setErrorHandler((error, _request, reply) => {
    if (isZodValidationError(error)) {
      reply.status(400).send({
        error: 'Validation error',
        details: error.issues,
      });
      return;
    }

    reply.status(500).send({
      error: error instanceof Error ? error.message : 'Internal server error',
    });
  });

  app.get('/api/session/me', async (request, reply) => {
    const session = getOrCreateSession(request, reply);
    return { session };
  });

  app.get('/api/articles', async (request, reply) => {
    const session = getOrCreateSession(request, reply);
    const articles = await articleRepository.listBySession(session.id);
    return { articles };
  });

  app.post('/api/articles', async (request, reply) => {
    const session = getOrCreateSession(request, reply);
    const input = createArticleInputSchema.parse(request.body);
    const article = await articleRepository.create(session.id, input);

    reply.status(201);
    return { article };
  });

  return app;
}
