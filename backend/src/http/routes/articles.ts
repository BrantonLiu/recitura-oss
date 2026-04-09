import { Router } from 'express';
import type { ArticlesRepository } from '../../repos/repo.js';
import {
  createArticleRequestSchema,
  importArticlesRequestSchema,
  updateArticleRequestSchema,
} from '../../types.js';
import { requireRequestAuth } from '../auth.js';

export function createArticlesRouter(repo: ArticlesRepository): Router {
  const router = Router();

  router.get('/', async (req, res, next) => {
    try {
      const auth = requireRequestAuth(req);
      const items = await repo.listArticles(auth.userId);
      res.json({ articles: items });
    } catch (err) {
      next(err);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const auth = requireRequestAuth(req);
      const body = createArticleRequestSchema.parse(req.body);
      const created = await repo.createArticle(auth.userId, {
        title: body.title,
        summary: body.summary,
        content: body.content,
        tags: body.tags,
      });
      res.status(201).json({ article: created });
    } catch (err) {
      next(err);
    }
  });

  router.post('/import', async (req, res, next) => {
    try {
      const auth = requireRequestAuth(req);
      const body = importArticlesRequestSchema.parse(req.body);
      const result = await repo.importArticles(
        auth.userId,
        body.articles.map((a) => ({
          title: a.title ?? '',
          summary: a.summary ?? '',
          content: a.content,
          tags: a.tags ?? [],
          createdAt: a.createdAt,
          updatedAt: a.updatedAt,
          practices: a.practices ?? [],
        }))
      );
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const auth = requireRequestAuth(req);
      const article = await repo.getArticle(auth.userId, req.params.id);
      if (!article) {
        res.status(404).json({ error: 'Article not found' });
        return;
      }
      res.json({ article });
    } catch (err) {
      next(err);
    }
  });

  router.put('/:id', async (req, res, next) => {
    try {
      const auth = requireRequestAuth(req);
      const body = updateArticleRequestSchema.parse(req.body);
      const updated = await repo.updateArticle(auth.userId, req.params.id, body);
      if (!updated) {
        res.status(404).json({ error: 'Article not found' });
        return;
      }
      res.json({ article: updated });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const auth = requireRequestAuth(req);
      const ok = await repo.deleteArticle(auth.userId, req.params.id);
      if (!ok) {
        res.status(404).json({ error: 'Article not found' });
        return;
      }
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });

  return router;
}
