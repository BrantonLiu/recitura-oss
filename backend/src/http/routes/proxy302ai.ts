import { Router } from 'express';

async function readRequestBody(req: any): Promise<Buffer | undefined> {
  const method = String(req.method ?? 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD') return undefined;

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

function buildUpstreamUrl(baseUrl: string, reqUrl: string): string {
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const relative = reqUrl.replace(/^\/+/, '');
  return new URL(relative, base).toString();
}

export function createProxy302AiHandler() {
  return async (req: any, res: any, next: (error?: unknown) => void) => {
    try {
      const apiKey = process.env.THIRTY_TWO_AI_API_KEY ?? '';
      const baseUrl = (process.env.THIRTY_TWO_AI_BASE_URL ?? 'https://api.302.ai/v1').replace(/\/+$/, '');

      if (!apiKey) {
        res.status(501).json({
          error:
            '302AI proxy is not configured. Set THIRTY_TWO_AI_API_KEY on the backend.',
        });
        return;
      }

      const targetUrl = buildUpstreamUrl(baseUrl, req.url);

      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers)) {
        if (value === undefined) continue;
        if (key.toLowerCase() === 'host') continue;
        if (key.toLowerCase() === 'content-length') continue;
        headers.set(key, Array.isArray(value) ? value.join(',') : value);
      }
      headers.set('authorization', `Bearer ${apiKey}`);

      const method = String(req.method ?? 'GET').toUpperCase();
      const body = await readRequestBody(req);

      const upstream = await fetch(targetUrl, {
        method,
        headers,
        body: body ? (body as any) : undefined,
        redirect: 'manual',
      });

      res.status(upstream.status);
      upstream.headers.forEach((value, key) => {
        if (key.toLowerCase() === 'transfer-encoding') return;
        res.setHeader(key, value);
      });
      const buffer = Buffer.from(await upstream.arrayBuffer());
      res.send(buffer);
    } catch (error) {
      next(error);
    }
  };
}

export function createProxy302AiRouter(): Router {
  const router = Router();
  router.use(createProxy302AiHandler());

  return router;
}
