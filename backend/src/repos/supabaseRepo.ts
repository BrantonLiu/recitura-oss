import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Article, AppSettings, PracticeRecord } from '../types.js';
import type { ArticlesRepository } from './repo.js';

type ArticleRow = {
  content: string;
  created_at: string;
  id: string;
  practices: PracticeRecord[] | null;
  summary: string;
  tags: string[] | null;
  title: string;
  updated_at: string;
  user_id: string;
};

type SettingsRow = {
  created_at: string;
  difficulty: AppSettings['difficulty'];
  language: AppSettings['language'];
  mask_probability: number;
  theme: AppSettings['theme'];
  updated_at: string;
  user_id: string;
};

const DEFAULT_SETTINGS: AppSettings = {
  difficulty: 'medium',
  language: 'en',
  maskProbability: 0.4,
  theme: 'system',
};

export class SupabaseRepository implements ArticlesRepository {
  private client: SupabaseClient;

  constructor(url: string, secretKey: string) {
    this.client = createClient(url, secretKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  async listArticles(userId: string): Promise<Article[]> {
    const { data, error } = await this.client
      .from('articles')
      .select('id, user_id, title, summary, content, tags, practices, created_at, updated_at')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (error) throw error;
    return (data ?? []).map((row) => this.mapArticle(row as ArticleRow));
  }

  async getArticle(userId: string, id: string): Promise<Article | null> {
    const { data, error } = await this.client
      .from('articles')
      .select('id, user_id, title, summary, content, tags, practices, created_at, updated_at')
      .eq('user_id', userId)
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data ? this.mapArticle(data as ArticleRow) : null;
  }

  async createArticle(
    userId: string,
    input: { title: string; summary?: string; content: string; tags?: string[] }
  ): Promise<Article> {
    const { data, error } = await this.client
      .from('articles')
      .insert({
        content: input.content,
        summary: input.summary ?? '',
        tags: input.tags ?? [],
        title: input.title,
        user_id: userId,
      })
      .select('id, user_id, title, summary, content, tags, practices, created_at, updated_at')
      .single();

    if (error) throw error;
    return this.mapArticle(data as ArticleRow);
  }

  async updateArticle(
    userId: string,
    id: string,
    input: {
      title?: string;
      summary?: string;
      content?: string;
      tags?: string[];
      practices?: PracticeRecord[];
    }
  ): Promise<Article | null> {
    const payload: Partial<ArticleRow> = {};

    if (input.title !== undefined) payload.title = input.title;
    if (input.summary !== undefined) payload.summary = input.summary;
    if (input.content !== undefined) payload.content = input.content;
    if (input.tags !== undefined) payload.tags = input.tags;
    if (input.practices !== undefined) payload.practices = input.practices;

    const { data, error } = await this.client
      .from('articles')
      .update(payload)
      .eq('user_id', userId)
      .eq('id', id)
      .select('id, user_id, title, summary, content, tags, practices, created_at, updated_at')
      .maybeSingle();

    if (error) throw error;
    return data ? this.mapArticle(data as ArticleRow) : null;
  }

  async deleteArticle(userId: string, id: string): Promise<boolean> {
    const { data, error } = await this.client
      .from('articles')
      .delete()
      .eq('user_id', userId)
      .eq('id', id)
      .select('id');

    if (error) throw error;
    return (data ?? []).length > 0;
  }

  async importArticles(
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
  ): Promise<{ imported: number }> {
    const { data, error } = await this.client
      .from('articles')
      .insert(
        items.map((item) => ({
          content: item.content,
          created_at: item.createdAt,
          practices: item.practices ?? [],
          summary: item.summary ?? '',
          tags: item.tags ?? [],
          title: item.title,
          updated_at: item.updatedAt ?? item.createdAt,
          user_id: userId,
        }))
      )
      .select('id');

    if (error) throw error;
    return { imported: (data ?? []).length };
  }

  async getSettings(userId: string): Promise<AppSettings> {
    const row = await this.fetchSettingsRow(userId);
    return this.mapSettings(row);
  }

  async updateSettings(userId: string, input: Partial<AppSettings>): Promise<AppSettings> {
    const payload: Partial<SettingsRow> = {};

    if (input.theme !== undefined) payload.theme = input.theme;
    if (input.difficulty !== undefined) payload.difficulty = input.difficulty;
    if (input.language !== undefined) payload.language = input.language;
    if (input.maskProbability !== undefined) payload.mask_probability = input.maskProbability;

    const existing = await this.fetchSettingsRow(userId);

    const { data, error } = await this.client
      .from('user_settings')
      .update(payload)
      .eq('user_id', existing.user_id)
      .select('*')
      .single();

    if (error) throw error;
    return this.mapSettings(data as SettingsRow);
  }

  private mapArticle(row: ArticleRow): Article {
    return {
      content: row.content,
      createdAt: row.created_at,
      id: row.id,
      practices: Array.isArray(row.practices) ? row.practices : [],
      summary: row.summary ?? '',
      tags: Array.isArray(row.tags) ? row.tags : [],
      title: row.title ?? '',
      updatedAt: row.updated_at,
    };
  }

  private mapSettings(row: SettingsRow): AppSettings {
    return {
      difficulty: row.difficulty ?? DEFAULT_SETTINGS.difficulty,
      language: row.language ?? DEFAULT_SETTINGS.language,
      maskProbability: row.mask_probability ?? DEFAULT_SETTINGS.maskProbability,
      theme: row.theme ?? DEFAULT_SETTINGS.theme,
    };
  }

  private async fetchSettingsRow(userId: string): Promise<SettingsRow> {
    const { data, error } = await this.client
      .from('user_settings')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) throw error;
    if (data) return data as SettingsRow;

    const { data: created, error: createError } = await this.client
      .from('user_settings')
      .insert({ user_id: userId })
      .select('*')
      .single();

    if (createError) throw createError;
    return created as SettingsRow;
  }
}
