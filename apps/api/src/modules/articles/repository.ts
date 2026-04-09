import type { ArticleDto, CreateArticleInput } from '@recitura/contracts';

export interface ArticleRepository {
  listBySession(sessionId: string): Promise<ArticleDto[]>;
  create(sessionId: string, input: CreateArticleInput): Promise<ArticleDto>;
}
