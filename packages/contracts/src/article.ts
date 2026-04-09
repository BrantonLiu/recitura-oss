import { z } from 'zod';

export const articleSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  content: z.string().min(1),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const createArticleInputSchema = z.object({
  title: z.string().trim().max(100).optional().default(''),
  content: z.string().trim().min(1).max(10000),
});

export type ArticleDto = z.infer<typeof articleSchema>;
export type CreateArticleInput = z.infer<typeof createArticleInputSchema>;
