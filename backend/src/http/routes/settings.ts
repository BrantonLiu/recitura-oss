import { Router } from 'express';
import type { ArticlesRepository } from '../../repos/repo.js';
import { updateSettingsRequestSchema } from '../../types.js';
import { requireRequestAuth } from '../auth.js';

export function createSettingsRouter(repo: ArticlesRepository): Router {
  const router = Router();

  router.get('/', async (req, res, next) => {
    try {
      const auth = requireRequestAuth(req);
      const settings = await repo.getSettings(auth.userId);
      res.json({ settings });
    } catch (err) {
      next(err);
    }
  });

  router.put('/', async (req, res, next) => {
    try {
      const auth = requireRequestAuth(req);
      const body = updateSettingsRequestSchema.parse(req.body);
      const settings = await repo.updateSettings(auth.userId, body);
      res.json({ settings });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
