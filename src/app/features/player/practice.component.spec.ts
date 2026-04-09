import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { PracticeComponent } from './practice.component';
import { Article, StorageService } from '../../core/services/storage.service';

describe('PracticeComponent', () => {
  const article: Article = {
    id: 'article-1',
    title: 'Psalm 23',
    summary: 'A short reflection on trust and provision.',
    content: 'The Lord is my shepherd; I shall not want.',
    tags: ['faith/psalm'],
    createdAt: '2026-03-20T10:00:00.000Z',
    updatedAt: '2026-03-21T12:30:00.000Z',
    practices: [],
  };

  function createComponent() {
    return TestBed.configureTestingModule({
      imports: [PracticeComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: 'article-1' }),
            },
            paramMap: of(convertToParamMap({ id: 'article-1' })),
          },
        },
        {
          provide: StorageService,
          useValue: {
            getArticles: () => of([article]),
            getSettings: () =>
              of({
                theme: 'system',
                difficulty: 'medium' as const,
                language: 'en' as const,
                maskProbability: 0.4,
              }),
            getCurrentSettings: () => ({
              theme: 'system',
              difficulty: 'medium' as const,
              language: 'en' as const,
              maskProbability: 0.4,
            }),
            addPracticeRecord: jasmine.createSpy('addPracticeRecord'),
            generateId: () => 'practice-1',
          },
        },
      ],
    }).createComponent(PracticeComponent);
  }

  it('renders the practice page with manage access', () => {
    const fixture = createComponent();

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.page-title')?.textContent?.trim()).toBe('Psalm 23');
    expect(fixture.nativeElement.querySelector('.manage-link')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.section-title')?.textContent?.trim()).toBe('Recall without peeking');
    expect(fixture.nativeElement.querySelector('.masked-token, .plain-token')).not.toBeNull();
  });
});
