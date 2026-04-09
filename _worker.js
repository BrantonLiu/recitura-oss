const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
};

const DEFAULT_SETTINGS = {
  theme: 'system',
  difficulty: 'medium',
  language: 'en',
  maskProbability: 0.4,
};

const VALID_THEMES = new Set(['light', 'dark', 'system']);
const VALID_DIFFICULTIES = new Set(['easy', 'medium', 'hard']);
const VALID_LANGUAGES = new Set(['en', 'zh']);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (!url.pathname.startsWith('/api/')) {
      return serveAssetOrIndex(request, env);
    }

    try {
      if (request.method === 'GET' && url.pathname === '/api/health') {
        return json({ ok: true });
      }

      if (request.method === 'GET' && url.pathname === '/api/config') {
        return json(buildRuntimeConfig(env));
      }

      if (url.pathname === '/api/settings') {
        return handleSettings(request, env);
      }

      if (url.pathname === '/api/articles' || url.pathname.startsWith('/api/articles/')) {
        return handleArticles(request, env);
      }

      if (url.pathname === '/api/302ai' || url.pathname.startsWith('/api/302ai/')) {
        return proxy302Ai(request, env);
      }

      return json({ error: 'Not found' }, { status: 404 });
    } catch (error) {
      console.error('Unhandled worker error', error);
      const message = error instanceof Error ? error.message : 'Internal server error';
      return json({ error: message }, { status: 500 });
    }
  },
};

async function serveAssetOrIndex(request, env) {
  const assetResponse = await env.ASSETS.fetch(request);
  if (assetResponse.status !== 404 || !['GET', 'HEAD'].includes(request.method)) {
    return assetResponse;
  }

  const url = new URL(request.url);
  if (url.pathname.includes('.')) {
    return assetResponse;
  }

  url.pathname = '/index.html';
  return env.ASSETS.fetch(new Request(url.toString(), request));
}

function buildRuntimeConfig(env) {
  const supabaseUrl = readEnv(env, 'SUPABASE_URL');
  const supabasePublishableKey = readEnv(env, 'SUPABASE_PUBLISHABLE_KEY');
  const supabaseSecretKey = readEnv(env, 'SUPABASE_SECRET_KEY');
  const storageBucket = readEnv(env, 'SUPABASE_STORAGE_BUCKET') || 'user-assets';

  return {
    authEnabled: Boolean(supabaseUrl && supabasePublishableKey && supabaseSecretKey),
    storageBucket,
    supabasePublishableKey,
    supabaseUrl,
  };
}

async function handleArticles(request, env) {
  const route = getArticleRoute(request);
  const auth = await requireUserSession(request, env);
  if (auth instanceof Response) {
    return auth;
  }

  if (!route.id) {
    if (request.method === 'GET') {
      return listArticles(auth.token, env);
    }

    if (request.method === 'POST') {
      return createArticle(request, auth, env);
    }
  }

  if (route.id === 'import' && request.method === 'POST') {
    return importArticles(request, auth, env);
  }

  if (!route.id) {
    return json({ error: 'Method not allowed' }, { status: 405 });
  }

  if (request.method === 'GET') {
    return getArticleById(route.id, auth.token, env);
  }

  if (request.method === 'PUT') {
    return updateArticle(route.id, request, auth.token, env);
  }

  if (request.method === 'DELETE') {
    return deleteArticle(route.id, auth.token, env);
  }

  return json({ error: 'Method not allowed' }, { status: 405 });
}

async function listArticles(token, env) {
  const response = await supabaseRestFetch(
    env,
    token,
    'GET',
    '/rest/v1/articles',
    {
      query: {
        select: 'id,title,summary,content,tags,practices,created_at,updated_at',
        order: 'updated_at.desc',
      },
    }
  );

  if (!response.ok) {
    return await forwardSupabaseError(response);
  }

  const rows = await response.json();
  return json({ articles: Array.isArray(rows) ? rows.map(mapArticle) : [] });
}

async function getArticleById(id, token, env) {
  const response = await supabaseRestFetch(
    env,
    token,
    'GET',
    '/rest/v1/articles',
    {
      query: {
        select: 'id,title,summary,content,tags,practices,created_at,updated_at',
        id: `eq.${id}`,
        limit: '1',
      },
    }
  );

  if (!response.ok) {
    return await forwardSupabaseError(response);
  }

  const rows = await response.json();
  const article = Array.isArray(rows) ? rows[0] : null;

  if (!article) {
    return json({ error: 'Article not found' }, { status: 404 });
  }

  return json({ article: mapArticle(article) });
}

async function createArticle(request, auth, env) {
  const body = await readJson(request);
  const content = typeof body.content === 'string' ? body.content.trim() : '';

  if (!content) {
    return json({ error: 'content is required' }, { status: 400 });
  }

  const response = await supabaseRestFetch(
    env,
    auth.token,
    'POST',
    '/rest/v1/articles',
    {
      body: {
        content,
        summary: typeof body.summary === 'string' ? body.summary : '',
        tags: normalizeTagPaths(body.tags),
        title: typeof body.title === 'string' ? body.title : '',
        user_id: auth.user.id,
      },
      prefer: 'return=representation',
      query: {
        select: 'id,title,summary,content,tags,practices,created_at,updated_at',
      },
    }
  );

  if (!response.ok) {
    return await forwardSupabaseError(response);
  }

  const article = getFirstRow(await response.json());
  return json({ article: mapArticle(article) }, { status: 201 });
}

async function importArticles(request, auth, env) {
  const body = await readJson(request);
  const items = Array.isArray(body.articles) ? body.articles : null;

  if (!items) {
    return json({ error: 'articles must be an array' }, { status: 400 });
  }

  const payload = [];

  for (const item of items) {
    const content = typeof item?.content === 'string' ? item.content.trim() : '';
    if (!content) {
      return json({ error: 'Each imported article requires content' }, { status: 400 });
    }

    payload.push({
      content,
      created_at: typeof item.createdAt === 'string' ? item.createdAt : undefined,
      practices: Array.isArray(item.practices) ? item.practices : [],
      summary: typeof item.summary === 'string' ? item.summary : '',
      tags: normalizeTagPaths(item.tags),
      title: typeof item.title === 'string' ? item.title : '',
      updated_at:
        typeof item.updatedAt === 'string'
          ? item.updatedAt
          : (typeof item.createdAt === 'string' ? item.createdAt : undefined),
      user_id: auth.user.id,
    });
  }

  const response = await supabaseRestFetch(
    env,
    auth.token,
    'POST',
    '/rest/v1/articles',
    {
      body: payload,
      prefer: 'return=representation',
      query: { select: 'id' },
    }
  );

  if (!response.ok) {
    return await forwardSupabaseError(response);
  }

  const rows = await response.json();
  return json({ imported: Array.isArray(rows) ? rows.length : payload.length }, { status: 201 });
}

async function updateArticle(id, request, token, env) {
  const body = await readJson(request);
  const payload = {};

  if ('title' in body) payload.title = typeof body.title === 'string' ? body.title : '';
  if ('summary' in body) payload.summary = typeof body.summary === 'string' ? body.summary : '';
  if ('content' in body) {
    const content = typeof body.content === 'string' ? body.content.trim() : '';
    if (!content) {
      return json({ error: 'content cannot be empty' }, { status: 400 });
    }
    payload.content = content;
  }
  if ('tags' in body) payload.tags = normalizeTagPaths(body.tags);
  if ('practices' in body) payload.practices = Array.isArray(body.practices) ? body.practices : [];

  const response = await supabaseRestFetch(
    env,
    token,
    'PATCH',
    '/rest/v1/articles',
    {
      body: payload,
      prefer: 'return=representation',
      query: {
        id: `eq.${id}`,
        select: 'id,title,summary,content,tags,practices,created_at,updated_at',
      },
    }
  );

  if (!response.ok) {
    return await forwardSupabaseError(response);
  }

  const article = getFirstRow(await response.json());
  if (!article) {
    return json({ error: 'Article not found' }, { status: 404 });
  }

  return json({ article: mapArticle(article) });
}

async function deleteArticle(id, token, env) {
  const response = await supabaseRestFetch(
    env,
    token,
    'DELETE',
    '/rest/v1/articles',
    {
      prefer: 'return=representation',
      query: {
        id: `eq.${id}`,
        select: 'id',
      },
    }
  );

  if (!response.ok) {
    return await forwardSupabaseError(response);
  }

  const rows = await response.json();
  if (!Array.isArray(rows) || rows.length === 0) {
    return json({ error: 'Article not found' }, { status: 404 });
  }

  return new Response(null, { status: 204 });
}

async function handleSettings(request, env) {
  const auth = await requireUserSession(request, env);
  if (auth instanceof Response) {
    return auth;
  }

  if (request.method === 'GET') {
    return getSettings(auth, env);
  }

  if (request.method === 'PUT') {
    return updateSettings(request, auth, env);
  }

  return json({ error: 'Method not allowed' }, { status: 405 });
}

async function getSettings(auth, env) {
  const row = await ensureSettingsRow(auth, env);
  if (row instanceof Response) {
    return row;
  }

  return json({ settings: mapSettings(row) });
}

async function updateSettings(request, auth, env) {
  const existing = await ensureSettingsRow(auth, env);
  if (existing instanceof Response) {
    return existing;
  }

  const body = await readJson(request);
  const payload = {};

  if ('theme' in body) {
    if (!VALID_THEMES.has(body.theme)) {
      return json({ error: 'Invalid theme' }, { status: 400 });
    }
    payload.theme = body.theme;
  }

  if ('difficulty' in body) {
    if (!VALID_DIFFICULTIES.has(body.difficulty)) {
      return json({ error: 'Invalid difficulty' }, { status: 400 });
    }
    payload.difficulty = body.difficulty;
  }

  if ('language' in body) {
    if (!VALID_LANGUAGES.has(body.language)) {
      return json({ error: 'Invalid language' }, { status: 400 });
    }
    payload.language = body.language;
  }

  if ('maskProbability' in body) {
    const value = Number(body.maskProbability);
    if (!Number.isFinite(value) || value < 0 || value > 1) {
      return json({ error: 'Invalid maskProbability' }, { status: 400 });
    }
    payload.mask_probability = value;
  }

  const response = await supabaseRestFetch(
    env,
    auth.token,
    'PATCH',
    '/rest/v1/user_settings',
    {
      body: payload,
      prefer: 'return=representation',
      query: {
        user_id: `eq.${auth.user.id}`,
        select: '*',
      },
    }
  );

  if (!response.ok) {
    return await forwardSupabaseError(response);
  }

  const row = getFirstRow(await response.json());
  if (!row) {
    return json({ error: 'Settings not found' }, { status: 404 });
  }

  return json({ settings: mapSettings(row) });
}

async function ensureSettingsRow(auth, env) {
  const existingResponse = await supabaseRestFetch(
    env,
    auth.token,
    'GET',
    '/rest/v1/user_settings',
    {
      query: {
        select: '*',
        user_id: `eq.${auth.user.id}`,
        limit: '1',
      },
    }
  );

  if (!existingResponse.ok) {
    return await forwardSupabaseError(existingResponse);
  }

  const existingRows = await existingResponse.json();
  if (Array.isArray(existingRows) && existingRows[0]) {
    return existingRows[0];
  }

  const insertResponse = await supabaseRestFetch(
    env,
    auth.token,
    'POST',
    '/rest/v1/user_settings',
    {
      body: { user_id: auth.user.id },
      prefer: 'return=representation',
      query: { select: '*' },
    }
  );

  if (!insertResponse.ok) {
    return await forwardSupabaseError(insertResponse);
  }

  return getFirstRow(await insertResponse.json());
}

async function proxy302Ai(request, env) {
  const apiKey = readEnv(env, 'THIRTY_TWO_AI_API_KEY');
  if (!apiKey) {
    return json(
      {
        error: '302AI proxy is not configured. Set THIRTY_TWO_AI_API_KEY on the backend.',
      },
      { status: 501 }
    );
  }

  const baseUrl = (readEnv(env, 'THIRTY_TWO_AI_BASE_URL') || 'https://api.302.ai/v1').replace(/\/+$/, '');
  const requestUrl = new URL(request.url);
  const upstreamPath = requestUrl.pathname.replace(/^\/api\/302ai/, '');
  const upstreamUrl = new URL(`${baseUrl}${upstreamPath}${requestUrl.search}`);

  const headers = new Headers(request.headers);
  headers.delete('host');
  headers.delete('content-length');
  headers.set('authorization', `Bearer ${apiKey}`);

  const upstreamResponse = await fetch(upstreamUrl.toString(), {
    method: request.method,
    headers,
    body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
    redirect: 'manual',
  });

  return new Response(upstreamResponse.body, {
    headers: upstreamResponse.headers,
    status: upstreamResponse.status,
    statusText: upstreamResponse.statusText,
  });
}

async function requireUserSession(request, env) {
  const token = getBearerToken(request);
  if (!token) {
    return json({ error: 'Authentication required' }, { status: 401 });
  }

  const supabaseUrl = readEnv(env, 'SUPABASE_URL');
  const publishableKey = readEnv(env, 'SUPABASE_PUBLISHABLE_KEY');

  if (!supabaseUrl || !publishableKey) {
    return json({ error: 'Supabase is not configured' }, { status: 501 });
  }

  const response = await fetch(`${supabaseUrl.replace(/\/+$/, '')}/auth/v1/user`, {
    headers: {
      apikey: publishableKey,
      authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    return json({ error: 'Invalid or expired session' }, { status: 401 });
  }

  const user = await response.json();
  if (!user?.id) {
    return json({ error: 'Invalid or expired session' }, { status: 401 });
  }

  return {
    token,
    user: {
      email: typeof user.email === 'string' ? user.email : null,
      id: user.id,
    },
  };
}

async function supabaseRestFetch(env, token, method, path, options = {}) {
  const supabaseUrl = readEnv(env, 'SUPABASE_URL');
  const publishableKey = readEnv(env, 'SUPABASE_PUBLISHABLE_KEY');

  if (!supabaseUrl || !publishableKey) {
    return new Response(JSON.stringify({ error: 'Supabase is not configured' }), {
      headers: JSON_HEADERS,
      status: 501,
    });
  }

  const url = new URL(`${supabaseUrl.replace(/\/+$/, '')}${path}`);
  const query = options.query || {};
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    url.searchParams.set(key, String(value));
  }

  const headers = new Headers({
    accept: 'application/json',
    apikey: publishableKey,
    authorization: `Bearer ${token}`,
  });

  if (options.prefer) {
    headers.set('prefer', options.prefer);
  }

  let body;
  if (options.body !== undefined) {
    headers.set('content-type', 'application/json');
    body = JSON.stringify(options.body);
  }

  return fetch(url.toString(), {
    method,
    headers,
    body,
  });
}

async function forwardSupabaseError(response) {
  let message = 'Supabase request failed';

  try {
    const payload = await response.json();
    if (typeof payload?.message === 'string') {
      message = payload.message;
    } else if (typeof payload?.error === 'string') {
      message = payload.error;
    } else if (typeof payload?.hint === 'string') {
      message = payload.hint;
    }
  } catch {
    const text = await response.text().catch(() => '');
    if (text) message = text;
  }

  return json({ error: message }, { status: response.status });
}

function mapArticle(row) {
  return {
    content: typeof row?.content === 'string' ? row.content : '',
    createdAt: typeof row?.created_at === 'string' ? row.created_at : new Date().toISOString(),
    id: typeof row?.id === 'string' ? row.id : crypto.randomUUID(),
    practices: Array.isArray(row?.practices) ? row.practices : [],
    summary: typeof row?.summary === 'string' ? row.summary : '',
    tags: normalizeTagPaths(row?.tags),
    title: typeof row?.title === 'string' ? row.title : '',
    updatedAt:
      typeof row?.updated_at === 'string'
        ? row.updated_at
        : (typeof row?.created_at === 'string' ? row.created_at : new Date().toISOString()),
  };
}

function mapSettings(row) {
  return {
    difficulty: VALID_DIFFICULTIES.has(row?.difficulty) ? row.difficulty : DEFAULT_SETTINGS.difficulty,
    language: VALID_LANGUAGES.has(row?.language) ? row.language : DEFAULT_SETTINGS.language,
    maskProbability:
      typeof row?.mask_probability === 'number'
        ? row.mask_probability
        : DEFAULT_SETTINGS.maskProbability,
    theme: VALID_THEMES.has(row?.theme) ? row.theme : DEFAULT_SETTINGS.theme,
  };
}

function normalizeTagPath(value) {
  return String(value ?? '')
    .trim()
    .replace(/^#+/, '')
    .split('/')
    .map((segment) =>
      segment
        .trim()
        .replace(/^#+/, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^[-/]+|[-/]+$/g, '')
        .toLowerCase()
    )
    .filter(Boolean)
    .join('/');
}

function normalizeTagPaths(values) {
  if (!Array.isArray(values)) return [];

  const seen = new Set();
  const normalized = [];

  for (const value of values) {
    const tag = normalizeTagPath(value);
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    normalized.push(tag);
  }

  return normalized;
}

function getArticleRoute(request) {
  const pathname = new URL(request.url).pathname;
  const suffix = pathname.slice('/api/articles'.length).replace(/^\/+/, '');
  return {
    id: suffix ? decodeURIComponent(suffix) : null,
  };
}

function getBearerToken(request) {
  const header = request.headers.get('authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    throw new Error('Invalid JSON body');
  }
}

function getFirstRow(value) {
  return Array.isArray(value) ? value[0] ?? null : value ?? null;
}

function readEnv(env, key) {
  return typeof env?.[key] === 'string' ? env[key].trim() : '';
}

function json(data, init = {}) {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      ...JSON_HEADERS,
      ...(init.headers || {}),
    },
  });
}
