import { describe, expect, it } from 'vitest';
import { createApp } from './app';

function getSessionCookie(setCookieHeader: string | string[] | undefined): string {
  const raw = Array.isArray(setCookieHeader) ? setCookieHeader[0] : setCookieHeader;
  if (!raw) {
    throw new Error('Expected set-cookie header to exist');
  }

  return raw.split(';')[0];
}

describe('vNext api slice 1', () => {
  it('creates a guest session on first request', async () => {
    const app = createApp();

    const response = await app.inject({
      method: 'GET',
      url: '/api/session/me',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().session.kind).toBe('guest');
    expect(response.headers['set-cookie']).toBeTruthy();

    await app.close();
  });

  it('creates and lists articles within the same guest session', async () => {
    const app = createApp();

    const sessionResponse = await app.inject({
      method: 'GET',
      url: '/api/session/me',
    });
    const cookie = getSessionCookie(sessionResponse.headers['set-cookie']);

    const createResponse = await app.inject({
      method: 'POST',
      url: '/api/articles',
      headers: {
        cookie,
      },
      payload: {
        title: 'Warm Earth',
        content: 'A stable article for memorization practice.',
      },
    });

    const listResponse = await app.inject({
      method: 'GET',
      url: '/api/articles',
      headers: {
        cookie,
      },
    });

    expect(createResponse.statusCode).toBe(201);
    expect(listResponse.statusCode).toBe(200);
    expect(listResponse.json().articles).toHaveLength(1);
    expect(listResponse.json().articles[0].title).toBe('Warm Earth');

    await app.close();
  });

  it('rejects blank content after trim', async () => {
    const app = createApp();

    const response = await app.inject({
      method: 'POST',
      url: '/api/articles',
      payload: {
        title: 'Invalid',
        content: '   ',
      },
    });

    expect(response.statusCode).toBe(400);

    await app.close();
  });

  it('isolates articles between guest sessions', async () => {
    const app = createApp();

    const sessionA = await app.inject({
      method: 'GET',
      url: '/api/session/me',
    });
    const sessionB = await app.inject({
      method: 'GET',
      url: '/api/session/me',
    });

    const cookieA = getSessionCookie(sessionA.headers['set-cookie']);
    const cookieB = getSessionCookie(sessionB.headers['set-cookie']);

    await app.inject({
      method: 'POST',
      url: '/api/articles',
      headers: {
        cookie: cookieA,
      },
      payload: {
        title: 'Session A',
        content: 'Only session A should see this article.',
      },
    });

    const listA = await app.inject({
      method: 'GET',
      url: '/api/articles',
      headers: {
        cookie: cookieA,
      },
    });
    const listB = await app.inject({
      method: 'GET',
      url: '/api/articles',
      headers: {
        cookie: cookieB,
      },
    });

    expect(listA.json().articles).toHaveLength(1);
    expect(listB.json().articles).toHaveLength(0);

    await app.close();
  });
});
