import { afterEach, describe, expect, it, vi } from 'vitest';
import { errorHandler } from './http/errors.js';
import { createProxy302AiHandler } from './http/routes/proxy302ai.js';
import { MemoryRepository } from './repos/memoryRepo.js';

function createFetchFailedError(host: string, code = 'ECONNRESET') {
  return new TypeError('fetch failed', {
    cause: Object.assign(new Error(`network failure for ${host}`), {
      code,
      host,
    }),
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.THIRTY_TWO_AI_API_KEY;
  delete process.env.THIRTY_TWO_AI_BASE_URL;
});

describe('MemoryRepository', () => {
  it('supports CRUD for articles', async () => {
    const repo = new MemoryRepository();
    const userId = 'test-user';

    const created = await repo.createArticle(userId, {
      title: 't',
      summary: 'short summary',
      content: 'hello world',
      tags: ['faith/psalm', 'prayer'],
    });
    expect(created.id).toBeTruthy();
    expect(created.summary).toBe('short summary');
    expect(created.tags).toEqual(['faith/psalm', 'prayer']);

    const list1 = await repo.listArticles(userId);
    expect(list1).toHaveLength(1);

    const updated = await repo.updateArticle(userId, created.id, {
      title: 't2',
      summary: 'updated summary',
      tags: ['faith/psalm/comfort'],
    });
    expect(updated?.title).toBe('t2');
    expect(updated?.summary).toBe('updated summary');
    expect(updated?.tags).toEqual(['faith/psalm/comfort']);

    const fetched = await repo.getArticle(userId, created.id);
    expect(fetched?.title).toBe('t2');
    expect(fetched?.summary).toBe('updated summary');
    expect(fetched?.tags).toEqual(['faith/psalm/comfort']);

    const deleted = await repo.deleteArticle(userId, created.id);
    expect(deleted).toBe(true);
    const list2 = await repo.listArticles(userId);
    expect(list2).toHaveLength(0);
  });
});

describe('Backend app network error handling', () => {
  it('forwards 302AI upstream failures to next instead of crashing', async () => {
    process.env.THIRTY_TWO_AI_API_KEY = 'test-api-key';
    process.env.THIRTY_TWO_AI_BASE_URL = 'https://api.302.ai/v1';

    const next = vi.fn();
    const handler = createProxy302AiHandler();

    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(createFetchFailedError('api.302.ai'))
    );

    const req = {
      method: 'POST',
      url: '/chat/completions',
      headers: {
        'content-type': 'application/json',
      },
      async *[Symbol.asyncIterator]() {
        yield Buffer.from(JSON.stringify({ messages: [] }));
      },
    };
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
      setHeader: vi.fn(),
      send: vi.fn(),
    };

    await handler(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0]?.[0]).toBeInstanceOf(TypeError);
  });

  it('returns 502 when article persistence cannot reach Supabase', () => {
    let statusCode = 200;
    let body: unknown;
    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(payload: unknown) {
        body = payload;
        return this;
      },
    };

    errorHandler(
      createFetchFailedError('ziedzpwfkszuqncyryff.supabase.co'),
      {} as any,
      res as any,
      vi.fn() as any
    );

    expect(statusCode).toBe(502);
    expect(body).toMatchObject({
      code: 'ECONNRESET',
      host: 'ziedzpwfkszuqncyryff.supabase.co',
    });
  });
});
