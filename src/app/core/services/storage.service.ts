import { Injectable, effect, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, forkJoin, of, throwError } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { normalizeTagPaths } from '../utils/tag.utils';

export interface Article {
  id: string;
  title: string;
  summary: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  practices: PracticeRecord[];
}

export interface PracticeRecord {
  id: string;
  timestamp: string;
  difficulty: 'easy' | 'medium' | 'hard';
  maskedWords: number;
  masteryScore: number;
  duration: number;
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  difficulty: 'easy' | 'medium' | 'hard';
  language: 'en' | 'zh';
  maskProbability: number;
}

const STORAGE_KEYS = {
  ARTICLES: 'recitura_articles',
  SETTINGS: 'recitura_settings',
  VERSION: 'recitura_version',
  BACKEND_MIGRATED: 'recitura_backend_migrated',
} as const;

const LEGACY_STORAGE_KEYS = {
  ARTICLES: 'memoria_articles',
  SETTINGS: 'memoria_settings',
  VERSION: 'memoria_version',
  BACKEND_MIGRATED: 'memoria_backend_migrated',
} as const;

const CURRENT_VERSION = '1.2.0';
const API_BASE = '/api';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private http = inject(HttpClient);
  private authService = inject(AuthService, { optional: true });
  private articles$ = new BehaviorSubject<Article[]>([]);
  private settings$ = new BehaviorSubject<AppSettings>(this.getDefaultSettings());
  private backendAvailable = false;
  private activeUserId: string | null = null;

  constructor() {
    this.migrateLegacyStorage();
    this.loadFromLocalCache();
    this.checkVersion();

    if (this.authService) {
      effect(() => {
        const initialized = this.authService?.initialized() ?? false;
        const userId = this.authService?.user()?.id ?? null;

        if (!initialized) return;
        this.handleAuthStateChange(userId);
      });

      if (!this.authService.initialized()) {
        this.bootstrapBackendSync();
      }

      return;
    }

    this.bootstrapBackendSync();
  }

  getArticles(): Observable<Article[]> {
    return this.articles$.asObservable();
  }

  getArticle(id: string): Article | undefined {
    return this.articles$.getValue().find((a) => a.id === id);
  }

  createArticle(input: {
    title: string;
    summary?: string;
    content: string;
    tags?: string[];
  }): Observable<Article> {
    const authError = this.getAuthenticatedBackendError();
    if (authError) {
      return throwError(() => authError);
    }

    if (this.backendAvailable) {
      return this.http
        .post<{ article: Article }>(`${API_BASE}/articles`, {
          title: input.title,
          summary: input.summary ?? '',
          content: input.content,
          tags: normalizeTagPaths(input.tags),
        })
        .pipe(
          map((res) => this.normalizeArticle(res.article)),
          tap((article) => {
            this.articles$.next([...this.articles$.getValue(), article]);
            this.saveToLocalCache();
          })
        );
    }

    const now = new Date().toISOString();
    const article: Article = {
      id: this.generateId(),
      title: input.title,
      summary: input.summary ?? '',
      content: input.content,
      tags: normalizeTagPaths(input.tags),
      createdAt: now,
      updatedAt: now,
      practices: [],
    };

    this.articles$.next([...this.articles$.getValue(), article]);
    this.saveToLocalCache();
    return of(article);
  }

  updateArticle(
    id: string,
    input: {
      title?: string;
      summary?: string;
      content?: string;
      tags?: string[];
      practices?: PracticeRecord[];
    }
  ): Observable<Article> {
    const authError = this.getAuthenticatedBackendError();
    if (authError) {
      return throwError(() => authError);
    }

    if (this.backendAvailable) {
      return this.http
        .put<{ article: Article }>(`${API_BASE}/articles/${encodeURIComponent(id)}`, input)
        .pipe(
          map((res) => this.normalizeArticle(res.article)),
          tap((article) => this.replaceArticle(article))
        );
    }

    const current = this.getArticle(id);
    if (!current) {
      throw new Error(`Article ${id} not found`);
    }

    const updated: Article = {
      ...current,
      ...input,
      tags: input.tags !== undefined ? normalizeTagPaths(input.tags) : current.tags,
      updatedAt: new Date().toISOString(),
    };

    this.replaceArticle(updated);
    return of(updated);
  }

  deleteArticle(id: string): Observable<void> {
    const authError = this.getAuthenticatedBackendError();
    if (authError) {
      return throwError(() => authError);
    }

    if (this.backendAvailable) {
      return this.http.delete<void>(`${API_BASE}/articles/${encodeURIComponent(id)}`).pipe(
        tap(() => {
          this.articles$.next(this.articles$.getValue().filter((a) => a.id !== id));
          this.saveToLocalCache();
        })
      );
    }

    this.articles$.next(this.articles$.getValue().filter((a) => a.id !== id));
    this.saveToLocalCache();
    return of(void 0);
  }

  applyTagAssignments(assignments: Array<{ id: string; tags: string[] }>): Observable<Article[]> {
    if (assignments.length === 0) return of([]);

    return forkJoin(
      assignments.map((assignment) =>
        this.updateArticle(assignment.id, { tags: normalizeTagPaths(assignment.tags) })
      )
    );
  }

  addPracticeRecord(articleId: string, record: PracticeRecord): void {
    if (this.authService && !this.backendAvailable) return;

    const article = this.getArticle(articleId);
    if (!article) return;

    const updated: Article = {
      ...article,
      practices: [...article.practices, record],
      updatedAt: new Date().toISOString(),
    };

    this.replaceArticle(updated);

    if (!this.backendAvailable) return;
    this.http
      .put<{ article: Article }>(`${API_BASE}/articles/${encodeURIComponent(articleId)}`, {
        practices: updated.practices,
      })
      .pipe(
        map((res) => this.normalizeArticle(res.article)),
        tap((serverArticle) => this.replaceArticle(serverArticle)),
        catchError((err) => {
          console.warn('Failed to persist practice record to backend:', err);
          return of(null);
        })
      )
      .subscribe();
  }

  getSettings(): Observable<AppSettings> {
    return this.settings$.asObservable();
  }

  getCurrentSettings(): AppSettings {
    return this.settings$.getValue();
  }

  updateSettings(settings: Partial<AppSettings>): void {
    const current = this.settings$.getValue();
    this.settings$.next({ ...current, ...settings });
    this.saveToLocalCache();

    if (this.authService && !this.backendAvailable) return;
    if (!this.backendAvailable) return;
    this.http
      .put(`${API_BASE}/settings`, { ...current, ...settings })
      .pipe(
        catchError((err) => {
          console.warn('Failed to persist settings to backend:', err);
          return of(null);
        })
      )
      .subscribe();
  }

  private bootstrapBackendSync(): void {
    this.http
      .get<{ ok: boolean }>(`${API_BASE}/health`)
      .pipe(
        map((res) => res.ok === true),
        catchError(() => of(false)),
        tap((ok) => {
          this.backendAvailable = ok;
        }),
        switchMap((ok) => (ok ? this.syncFromBackend() : of(void 0)))
      )
      .subscribe();
  }

  private syncFromBackend(): Observable<void> {
    return this.http.get<{ articles: Article[] }>(`${API_BASE}/articles`).pipe(
      switchMap((res) => {
        const remoteArticles = res.articles.map((article) => this.normalizeArticle(article));
        const localArticles = this.readLocalArticles();
        const hasMigrated = localStorage.getItem(STORAGE_KEYS.BACKEND_MIGRATED) === '1';
        const shouldImport = !hasMigrated && remoteArticles.length === 0 && localArticles.length > 0;

        if (!shouldImport) return of(remoteArticles);

        return this.http
          .post<{ imported: number }>(`${API_BASE}/articles/import`, {
            articles: localArticles.map((a) => ({
              title: a.title,
              summary: a.summary,
              content: a.content,
              tags: a.tags,
              createdAt: a.createdAt,
              updatedAt: a.updatedAt,
              practices: a.practices,
            })),
          })
          .pipe(
            tap(() => localStorage.setItem(STORAGE_KEYS.BACKEND_MIGRATED, '1')),
            switchMap(() => this.http.get<{ articles: Article[] }>(`${API_BASE}/articles`)),
            map((r) => r.articles.map((article) => this.normalizeArticle(article)))
          );
      }),
      tap((articles) => {
        this.articles$.next(articles);
        this.saveToLocalCache();
      }),
      switchMap(() =>
        this.http.get<{ settings: AppSettings }>(`${API_BASE}/settings`).pipe(
          tap((res) => {
            this.settings$.next(res.settings);
            this.saveToLocalCache();
          }),
          catchError((err) => {
            console.warn('Failed to load settings from backend:', err);
            return of(null);
          }),
          map(() => void 0)
        )
      ),
      catchError((err) => {
        console.warn('Backend sync failed, staying on local cache:', err);
        return of(void 0);
      })
    );
  }

  private loadFromLocalCache(): void {
    this.articles$.next(this.readLocalArticles());
    const settings = this.readLocalSettings();
    if (settings) this.settings$.next(settings);
  }

  private migrateLegacyStorage(): void {
    this.copyLegacyStorageValue('ARTICLES');
    this.copyLegacyStorageValue('SETTINGS');
    this.copyLegacyStorageValue('VERSION');
    this.copyLegacyStorageValue('BACKEND_MIGRATED');
  }

  private handleAuthStateChange(userId: string | null): void {
    if (!userId) {
      if (this.activeUserId) {
        this.clearSessionCache();
      }

      this.activeUserId = null;
      this.backendAvailable = false;
      this.articles$.next([]);
      this.settings$.next(this.getDefaultSettings());
      return;
    }

    if (userId === this.activeUserId) return;

    this.activeUserId = userId;
    this.backendAvailable = false;
    this.loadFromLocalCache();
    this.bootstrapBackendSync();
  }

  private readLocalArticles(): Article[] {
    const raw = localStorage.getItem(STORAGE_KEYS.ARTICLES);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.map((article) => this.normalizeArticle(article))
        : [];
    } catch (error) {
      console.error('Failed to parse articles from storage:', error);
      return [];
    }
  }

  private readLocalSettings(): AppSettings | null {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AppSettings;
    } catch (error) {
      console.error('Failed to parse settings from storage:', error);
      return null;
    }
  }

  private normalizeArticle(raw: Partial<Article>): Article {
    return {
      id: raw.id ?? this.generateId(),
      title: raw.title ?? '',
      summary: raw.summary ?? '',
      content: raw.content ?? '',
      tags: normalizeTagPaths(raw.tags),
      createdAt: raw.createdAt ?? new Date().toISOString(),
      updatedAt: raw.updatedAt ?? raw.createdAt ?? new Date().toISOString(),
      practices: Array.isArray(raw.practices) ? raw.practices : [],
    };
  }

  private replaceArticle(article: Article): void {
    this.articles$.next(
      this.articles$.getValue().map((item) => (item.id === article.id ? article : item))
    );
    this.saveToLocalCache();
  }

  private saveToLocalCache(): void {
    localStorage.setItem(STORAGE_KEYS.ARTICLES, JSON.stringify(this.articles$.getValue()));
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(this.settings$.getValue()));
  }

  private clearSessionCache(): void {
    this.removeStorageValue('ARTICLES');
    this.removeStorageValue('SETTINGS');
    this.removeStorageValue('BACKEND_MIGRATED');
  }

  private checkVersion(): void {
    const version = localStorage.getItem(STORAGE_KEYS.VERSION);

    if (version !== CURRENT_VERSION) {
      this.migrateData(version);
      localStorage.setItem(STORAGE_KEYS.VERSION, CURRENT_VERSION);
    }
  }

  private migrateData(fromVersion: string | null): void {
    console.log(
      `Migrating data from version ${fromVersion || 'unknown'} to ${CURRENT_VERSION}`
    );

    this.articles$.next(this.readLocalArticles());
    this.saveToLocalCache();
  }

  private getDefaultSettings(): AppSettings {
    return {
      theme: 'system',
      difficulty: 'medium',
      language: 'en',
      maskProbability: 0.4,
    };
  }

  generateId(): string {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      return (crypto as Crypto).randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
  }

  exportData(): { articles: Article[]; settings: AppSettings } {
    return {
      articles: this.articles$.getValue(),
      settings: this.settings$.getValue(),
    };
  }

  clearLocalData(): void {
    this.removeStorageValue('ARTICLES');
    this.removeStorageValue('SETTINGS');
    this.removeStorageValue('BACKEND_MIGRATED');
    this.articles$.next([]);
    this.settings$.next(this.getDefaultSettings());
  }

  private copyLegacyStorageValue(key: keyof typeof STORAGE_KEYS): void {
    if (localStorage.getItem(STORAGE_KEYS[key]) !== null) return;

    const legacyValue = localStorage.getItem(LEGACY_STORAGE_KEYS[key]);
    if (legacyValue === null) return;

    localStorage.setItem(STORAGE_KEYS[key], legacyValue);
  }

  private removeStorageValue(key: keyof typeof STORAGE_KEYS): void {
    localStorage.removeItem(STORAGE_KEYS[key]);
    localStorage.removeItem(LEGACY_STORAGE_KEYS[key]);
  }

  private getAuthenticatedBackendError(): Error | null {
    if (!this.authService) return null;
    if (!this.authService.initialized()) return null;
    if (!this.authService.authEnabled()) return null;

    if (!this.authService.user()) {
      return new Error('Please sign in to continue.');
    }

    if (!this.backendAvailable) {
      return new Error('Recitura is still connecting to the backend. Please retry.');
    }

    return null;
  }
}
