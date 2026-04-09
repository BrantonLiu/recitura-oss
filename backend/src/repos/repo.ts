import type { Article, AppSettings, PracticeRecord } from '../types.js';

export interface ArticlesRepository {
  listArticles(userId: string): Promise<Article[]>;
  getArticle(userId: string, id: string): Promise<Article | null>;
  createArticle(
    userId: string,
    input: { title: string; summary?: string; content: string; tags?: string[] }
  ): Promise<Article>;
  updateArticle(
    userId: string,
    id: string,
    input: {
      title?: string;
      summary?: string;
      content?: string;
      tags?: string[];
      practices?: PracticeRecord[];
    }
  ): Promise<Article | null>;
  deleteArticle(userId: string, id: string): Promise<boolean>;
  importArticles(
    userId: string,
    items: Array<{
      title: string;
      summary?: string;
      content: string;
      tags?: string[];
      createdAt?: string;
      updatedAt?: string;
      practices: PracticeRecord[];
    }>
  ): Promise<{ imported: number }>;

  getSettings(userId: string): Promise<AppSettings>;
  updateSettings(userId: string, input: Partial<AppSettings>): Promise<AppSettings>;
}
