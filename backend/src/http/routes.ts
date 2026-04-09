import type { RequestHandler, Router } from 'express';
import { createArticlesRouter } from './routes/articles.js';
import { createConfigRouter } from './routes/config.js';
import { createSettingsRouter } from './routes/settings.js';
import type { ArticlesRepository } from '../repos/repo.js';
import type { PublicRuntimeConfig } from '../config.js';

export function mountRoutes(
  router: Router,
  repo: ArticlesRepository,
  authMiddleware: RequestHandler,
  publicConfig: PublicRuntimeConfig
): void {
  router.get('/health', (_req, res) => res.json({ ok: true }));
  router.use('/config', createConfigRouter(publicConfig));
  router.use(authMiddleware);
  router.use('/articles', createArticlesRouter(repo));
  router.use('/settings', createSettingsRouter(repo));
}
