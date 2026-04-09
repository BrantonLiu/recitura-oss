import crypto from 'node:crypto';
import type { Article, AppSettings, DbShape, PracticeRecord } from '../types.js';
import { appSettingsSchema } from '../types.js';
import type { ArticlesRepository } from './repo.js';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  difficulty: 'medium',
  language: 'en',
  maskProbability: 0.4,
};

export class MemoryRepository implements ArticlesRepository {
  private db: DbShape;

  constructor(seed?: Partial<DbShape>) {
    this.db = {
      articles: seed?.articles ?? [],
      settings: appSettingsSchema.parse(seed?.settings ?? DEFAULT_SETTINGS),
    };
  }

  async listArticles(_userId: string): Promise<Article[]> {
    return [...this.db.articles];
  }

  async getArticle(_userId: string, id: string): Promise<Article | null> {
    const found = this.db.articles.find((a) => a.id === id);
    return found ?? null;
  }

  async createArticle(
    _userId: string,
    input: { title: string; summary?: string; content: string; tags?: string[] }
  ): Promise<Article> {
    const now = new Date().toISOString();
    const article: Article = {
      id: crypto.randomUUID(),
      title: input.title ?? '',
      summary: input.summary ?? '',
      content: input.content,
      tags: input.tags ?? [],
      createdAt: now,
      updatedAt: now,
      practices: [],
    };
    this.db.articles = [...this.db.articles, article];
    return article;
  }

  async updateArticle(
    _userId: string,
    id: string,
    input: {
      title?: string;
      summary?: string;
      content?: string;
      tags?: string[];
      practices?: PracticeRecord[];
    }
  ): Promise<Article | null> {
    const index = this.db.articles.findIndex((a) => a.id === id);
    if (index < 0) return null;
    const current = this.db.articles[index];
    const updated: Article = {
      ...current,
      title: input.title ?? current.title,
      summary: input.summary ?? current.summary,
      content: input.content ?? current.content,
      tags: input.tags ?? current.tags,
      practices: input.practices ?? current.practices,
      updatedAt: new Date().toISOString(),
    };
    const next = [...this.db.articles];
    next[index] = updated;
    this.db.articles = next;
    return updated;
  }

  async deleteArticle(_userId: string, id: string): Promise<boolean> {
    const before = this.db.articles.length;
    this.db.articles = this.db.articles.filter((a) => a.id !== id);
    return this.db.articles.length !== before;
  }

  async importArticles(
    _userId: string,
    items: Array<{
      title: string;
      summary?: string;
      content: string;
      tags?: string[];
      createdAt?: string;
      updatedAt?: string;
      practices: PracticeRecord[];
    }>
  ): Promise<{ imported: number }> {
    const now = new Date().toISOString();
    const importedArticles: Article[] = items.map((item) => ({
      id: crypto.randomUUID(),
      title: item.title ?? '',
      summary: item.summary ?? '',
      content: item.content,
      tags: item.tags ?? [],
      createdAt: item.createdAt ?? now,
      updatedAt: item.updatedAt ?? item.createdAt ?? now,
      practices: item.practices ?? [],
    }));
    this.db.articles = [...this.db.articles, ...importedArticles];
    return { imported: importedArticles.length };
  }

  async getSettings(_userId: string): Promise<AppSettings> {
    return this.db.settings;
  }

  async updateSettings(_userId: string, input: Partial<AppSettings>): Promise<AppSettings> {
    this.db.settings = appSettingsSchema.parse({ ...this.db.settings, ...input });
    return this.db.settings;
  }
}
