import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { StorageService } from './storage.service';

describe('StorageService', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('falls back to local cache when backend is unavailable', (done) => {
    const service = TestBed.inject(StorageService);

    const health = httpMock.expectOne('/api/health');
    health.error(new ProgressEvent('error'), { status: 0 });

    service.createArticle({ title: 't', summary: 's', content: 'hello' }).subscribe((article) => {
      expect(article.title).toBe('t');
      expect(article.summary).toBe('s');
      expect(article.tags).toEqual([]);
      service.getArticles().subscribe((articles) => {
        expect(articles.length).toBe(1);
        expect(articles[0].content).toBe('hello');
        expect(articles[0].summary).toBe('s');
        expect(articles[0].tags).toEqual([]);
        done();
      });
    });
  });

  it('imports local articles to backend when backend is empty', () => {
    localStorage.setItem(
      'memoria_articles',
      JSON.stringify([
        {
          id: 'local-1',
          title: 'local',
          summary: 'local summary',
          content: 'local content',
          tags: ['faith/psalm'],
          createdAt: new Date('2026-03-16T00:00:00.000Z').toISOString(),
          updatedAt: new Date('2026-03-16T00:00:00.000Z').toISOString(),
          practices: [],
        },
      ])
    );

    const service = TestBed.inject(StorageService);
    expect(localStorage.getItem('recitura_articles')).toContain('"local-1"');

    const health = httpMock.expectOne('/api/health');
    health.flush({ ok: true });

    const firstList = httpMock.expectOne('/api/articles');
    firstList.flush({ articles: [] });

    const importReq = httpMock.expectOne('/api/articles/import');
    expect(importReq.request.method).toBe('POST');
    expect(importReq.request.body.articles.length).toBe(1);
    expect(importReq.request.body.articles[0].content).toBe('local content');
    expect(importReq.request.body.articles[0].summary).toBe('local summary');
    expect(importReq.request.body.articles[0].tags).toEqual(['faith/psalm']);
    importReq.flush({ imported: 1 });

    const secondList = httpMock.expectOne('/api/articles');
    secondList.flush({
      articles: [
        {
          id: 'server-1',
          title: 'local',
          summary: 'local summary',
          content: 'local content',
          tags: ['faith/psalm'],
          createdAt: new Date('2026-03-16T00:00:00.000Z').toISOString(),
          updatedAt: new Date('2026-03-16T00:00:00.000Z').toISOString(),
          practices: [],
        },
      ],
    });

    const settings = httpMock.expectOne('/api/settings');
    settings.flush({
      settings: {
        theme: 'system',
        difficulty: 'medium',
        language: 'en',
        maskProbability: 0.4,
      },
    });

    let latest: any[] = [];
    service.getArticles().subscribe((items) => {
      latest = items;
    });

    expect(latest.some((a) => a.id === 'server-1')).toBeTrue();
    expect(localStorage.getItem('recitura_articles')).toContain('"server-1"');
  });

  it('updates local article metadata when backend is unavailable', (done) => {
    const service = TestBed.inject(StorageService);

    const health = httpMock.expectOne('/api/health');
    health.error(new ProgressEvent('error'), { status: 0 });

    service
      .createArticle({ title: 'before', summary: 'before summary', content: 'hello world' })
      .subscribe((article) => {
        service.updateArticle(article.id, {
          title: 'after',
          summary: 'after summary',
          tags: ['memory/quote'],
        }).subscribe((updated) => {
          expect(updated.title).toBe('after');
          expect(updated.summary).toBe('after summary');
          expect(updated.tags).toEqual(['memory/quote']);

          service.getArticles().subscribe((articles) => {
            expect(articles[0].title).toBe('after');
            expect(articles[0].summary).toBe('after summary');
            expect(articles[0].tags).toEqual(['memory/quote']);
            done();
          });
        });
      });
  });
});
