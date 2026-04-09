import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

const UPSTREAM_NETWORK_ERROR_CODES = new Set([
  'ECONNABORTED',
  'ECONNREFUSED',
  'ECONNRESET',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'ENOTFOUND',
  'ETIMEDOUT',
]);

type UpstreamNetworkErrorInfo = {
  code?: string;
  host?: string;
};

function getUpstreamNetworkErrorInfo(err: unknown): UpstreamNetworkErrorInfo | null {
  if (!(err instanceof Error)) return null;

  const cause = (err as Error & { cause?: { code?: string; host?: string; hostname?: string } }).cause;
  const code = cause?.code;
  const host = cause?.host ?? cause?.hostname;
  const looksLikeFetchFailure = err instanceof TypeError && err.message === 'fetch failed';

  if (!looksLikeFetchFailure && (!code || !UPSTREAM_NETWORK_ERROR_CODES.has(code))) {
    return null;
  }

  return {
    code,
    host,
  };
}

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ error: 'Not found' });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation error',
      details: err.issues,
    });
    return;
  }

  const upstreamNetworkError = getUpstreamNetworkErrorInfo(err);
  if (upstreamNetworkError) {
    const target = upstreamNetworkError.host
      ? `upstream service ${upstreamNetworkError.host}`
      : 'an upstream service';

    res.status(502).json({
      error: `Failed to reach ${target}. Check the backend network, DNS, proxy, or VPN settings and try again.`,
      code: upstreamNetworkError.code ?? 'FETCH_FAILED',
      host: upstreamNetworkError.host ?? null,
    });
    return;
  }

  const message = err instanceof Error ? err.message : 'Internal server error';
  res.status(500).json({ error: message });
}
