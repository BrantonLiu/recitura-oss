import { randomUUID } from 'node:crypto';
import type { ArticleDto, CreateArticleInput } from '@recitura/contracts';
import type { ArticleRepository } from './repository';

type StoredArticle = ArticleDto & { sessionId: string };

export class InMemoryArticleRepository implements ArticleRepository {
  private readonly articles = new Map<string, StoredArticle>();

  async listBySession(sessionId: string): Promise<ArticleDto[]> {
    return [...this.articles.values()]
      .filter((article) => article.sessionId === sessionId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(({ sessionId: _sessionId, ...article }) => article);
  }

  async create(sessionId: string, input: CreateArticleInput): Promise<ArticleDto> {
    const now = new Date().toISOString();
    const stored: StoredArticle = {
      id: randomUUID(),
      sessionId,
      title: input.title,
      content: input.content,
      createdAt: now,
      updatedAt: now,
    };

    this.articles.set(stored.id, stored);
    const { sessionId: _sessionId, ...article } = stored;
    return article;
  }
}
