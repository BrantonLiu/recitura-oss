import { z } from 'zod';
import { normalizeTagPaths } from './tagUtils.js';

export const practiceRecordSchema = z.object({
  id: z.string().min(1),
  timestamp: z.string().min(1),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  maskedWords: z.number().int().nonnegative(),
  masteryScore: z.number().int().min(0).max(100),
  duration: z.number().int().nonnegative(),
});

export const articleSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  summary: z.string().default(''),
  content: z.string().min(1),
  tags: z.array(z.string()).default([]).transform(normalizeTagPaths),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
  practices: z.array(practiceRecordSchema),
});

export type Article = z.infer<typeof articleSchema>;
export type PracticeRecord = z.infer<typeof practiceRecordSchema>;

export const appSettingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  language: z.enum(['en', 'zh']),
  maskProbability: z.number().min(0).max(1),
});

export type AppSettings = z.infer<typeof appSettingsSchema>;

export const createArticleRequestSchema = z.object({
  title: z.string().optional().default(''),
  summary: z.string().optional().default(''),
  content: z.string().min(1),
  tags: z.array(z.string()).optional().default([]).transform(normalizeTagPaths),
});

export const updateArticleRequestSchema = z.object({
  title: z.string().optional(),
  summary: z.string().optional(),
  content: z.string().min(1).optional(),
  tags: z.array(z.string()).optional().transform((value) => (
    value === undefined ? undefined : normalizeTagPaths(value)
  )),
  practices: z.array(practiceRecordSchema).optional(),
});

export const importArticlesRequestSchema = z.object({
  articles: z.array(
    z.object({
      title: z.string().optional().default(''),
      summary: z.string().optional().default(''),
      content: z.string().min(1),
      tags: z.array(z.string()).optional().default([]).transform(normalizeTagPaths),
      createdAt: z.string().optional(),
      updatedAt: z.string().optional(),
      practices: z.array(practiceRecordSchema).optional().default([]),
    })
  ),
});

export const updateSettingsRequestSchema = appSettingsSchema.partial();

export type DbShape = {
  articles: Article[];
  settings: AppSettings;
};
