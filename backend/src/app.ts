import express from 'express';
import cors from 'cors';
import type { PublicRuntimeConfig } from './config.js';
import type { ArticlesRepository } from './repos/repo.js';
import { mountRoutes } from './http/routes.js';
import { errorHandler, notFound } from './http/errors.js';
import { createProxy302AiRouter } from './http/routes/proxy302ai.js';
import { createAuthMiddleware } from './http/auth.js';

export function createApp(
  repo: ArticlesRepository,
  runtimeConfig: {
    publicConfig: PublicRuntimeConfig;
    supabaseSecretKey?: string;
    supabaseUrl?: string;
  }
) {
  const app = express();

  app.use(cors());

  const api = express.Router();
  api.use('/302ai', createProxy302AiRouter());
  api.use(express.json({ limit: '2mb' }));
  mountRoutes(
    api,
    repo,
    createAuthMiddleware({
      supabaseSecretKey: runtimeConfig.supabaseSecretKey,
      supabaseUrl: runtimeConfig.supabaseUrl,
    }),
    runtimeConfig.publicConfig
  );
  app.use('/api', api);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
