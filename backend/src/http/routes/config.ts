import { Router } from 'express';
import type { PublicRuntimeConfig } from '../../config.js';

export function createConfigRouter(config: PublicRuntimeConfig): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(config);
  });

  return router;
}
