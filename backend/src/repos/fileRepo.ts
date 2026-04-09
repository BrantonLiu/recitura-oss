import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import type { Article, AppSettings, DbShape, PracticeRecord } from '../types.js';
import { appSettingsSchema, articleSchema } from '../types.js';
import type { ArticlesRepository } from './repo.js';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  difficulty: 'medium',
  language: 'en',
  maskProbability: 0.4,
};

const DEFAULT_DB: DbShape = {
  articles: [],
  settings: DEFAULT_SETTINGS,
};

async function ensureDir(dir: string): Promise<void> {
  await fs.mkdir(dir, { recursive: true });
}

function safeParseDb(data: unknown): DbShape {
  if (!data || typeof data !== 'object') return DEFAULT_DB;
  const obj = data as Partial<DbShape>;
  const settings = appSettingsSchema.safeParse(obj.settings ?? DEFAULT_SETTINGS);
  const articles = Array.isArray(obj.articles)
    ? obj.articles
        .map((a) => articleSchema.safeParse(a))
        .filter((r) => r.success)
        .map((r) => r.data)
    : [];
  return {
    articles,
    settings: settings.success ? settings.data : DEFAULT_SETTINGS,
  };
}

export class FileRepository implements ArticlesRepository {
  private readonly dbPath: string;
  private memory: DbShape = DEFAULT_DB;
  private writeLock: Promise<void> = Promise.resolve();

  constructor(dataDir: string) {
    this.dbPath = path.join(dataDir, 'db.json');
  }

  async init(): Promise<void> {
    await ensureDir(path.dirname(this.dbPath));
    try {
      const raw = await fs.readFile(this.dbPath, 'utf8');
      this.memory = safeParseDb(JSON.parse(raw));
    } catch {
      this.memory = DEFAULT_DB;
      await this.flush();
    }
  }

  private async flush(): Promise<void> {
    const snapshot = JSON.stringify(this.memory, null, 2);
    this.writeLock = this.writeLock.then(() => fs.writeFile(this.dbPath, snapshot, 'utf8'));
    await this.writeLock;
  }

  async listArticles(_userId: string): Promise<Article[]> {
    return [...this.memory.articles];
  }

  async getArticle(_userId: string, id: string): Promise<Article | null> {
    return this.memory.articles.find((a) => a.id === id) ?? null;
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
    this.memory = { ...this.memory, articles: [...this.memory.articles, article] };
    await this.flush();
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
    const index = this.memory.articles.findIndex((a) => a.id === id);
    if (index < 0) return null;
    const current = this.memory.articles[index];
    const updated: Article = {
      ...current,
      title: input.title ?? current.title,
      summary: input.summary ?? current.summary,
      content: input.content ?? current.content,
      tags: input.tags ?? current.tags,
      practices: input.practices ?? current.practices,
      updatedAt: new Date().toISOString(),
    };
    const next = [...this.memory.articles];
    next[index] = updated;
    this.memory = { ...this.memory, articles: next };
    await this.flush();
    return updated;
  }

  async deleteArticle(_userId: string, id: string): Promise<boolean> {
    const before = this.memory.articles.length;
    const next = this.memory.articles.filter((a) => a.id !== id);
    if (next.length === before) return false;
    this.memory = { ...this.memory, articles: next };
    await this.flush();
    return true;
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
    this.memory = { ...this.memory, articles: [...this.memory.articles, ...importedArticles] };
    await this.flush();
    return { imported: importedArticles.length };
  }

  async getSettings(_userId: string): Promise<AppSettings> {
    return this.memory.settings;
  }

  async updateSettings(_userId: string, input: Partial<AppSettings>): Promise<AppSettings> {
    this.memory = { ...this.memory, settings: appSettingsSchema.parse({ ...this.memory.settings, ...input }) };
    await this.flush();
    return this.memory.settings;
  }
}
