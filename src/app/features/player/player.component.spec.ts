import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { PlayerComponent } from './player.component';
import { Article, StorageService } from '../../core/services/storage.service';

describe('PlayerComponent', () => {
  const article: Article = {
    id: 'article-1',
    title: 'Psalm 23',
    summary: 'A short reflection on trust and provision.',
    content: 'The Lord is my shepherd; I shall not want.',
    tags: ['faith/psalm', 'care/comfort'],
    createdAt: '2026-03-20T10:00:00.000Z',
    updatedAt: '2026-03-21T12:30:00.000Z',
    practices: [
      {
        id: 'practice-1',
        timestamp: '2026-03-21T12:00:00.000Z',
        difficulty: 'medium',
        maskedWords: 8,
        masteryScore: 82,
        duration: 95,
      },
    ],
  };

  function createComponent(routeId: string, articles: Article[]) {
    return TestBed.configureTestingModule({
      imports: [PlayerComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: routeId }),
            },
            paramMap: of(convertToParamMap({ id: routeId })),
          },
        },
        {
          provide: StorageService,
          useValue: {
            getArticles: () => of(articles),
          },
        },
      ],
    }).createComponent(PlayerComponent);
  }

  it('renders the selected article content as plain text', () => {
    const fixture = createComponent('article-1', [article]);

    fixture.detectChanges();

    const title = fixture.nativeElement.querySelector('.page-title') as HTMLHeadingElement | null;
    const summary = fixture.nativeElement.querySelector('.summary-text') as HTMLParagraphElement | null;
    const content = fixture.nativeElement.querySelector('.article-content') as HTMLParagraphElement | null;
    const meta = fixture.nativeElement.querySelector('.meta-line') as HTMLParagraphElement | null;

    expect(title?.textContent?.trim()).toBe('Psalm 23');
    expect(summary?.textContent?.trim()).toBe('A short reflection on trust and provision.');
    expect(meta?.textContent?.trim()).toContain('Added');
    expect(content?.textContent).toContain('The Lord is my shepherd; I shall not want.');
    expect(fixture.nativeElement.querySelector('.mastery-value')?.textContent?.trim()).toBe('82%');
    expect(fixture.nativeElement.querySelector('.not-found')).toBeNull();
    expect(fixture.nativeElement.querySelector('script')).toBeNull();
  });

  it('shows a not-found state when the route id does not match any article', () => {
    const fixture = createComponent('missing-id', [article]);

    fixture.detectChanges();

    const notFoundTitle = fixture.nativeElement.querySelector('.not-found-title') as HTMLHeadingElement | null;

    expect(notFoundTitle?.textContent?.trim()).toBe('Script not found');
    expect(fixture.nativeElement.querySelector('.article-content')).toBeNull();
  });
});
