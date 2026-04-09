import { Component, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { NeuButtonComponent } from '../../shared/components/neu-button/neu-button.component';
import { NeuCardComponent } from '../../shared/components/neu-card/neu-card.component';
import { Article, PracticeRecord, StorageService } from '../../core/services/storage.service';

type Difficulty = PracticeRecord['difficulty'];

interface PracticeToken {
  id: string;
  text: string;
  isWord: boolean;
  isMasked: boolean;
  isVisible: boolean;
  wasPeeked: boolean;
}

@Component({
  selector: 'app-practice',
  standalone: true,
  imports: [CommonModule, RouterLink, NeuButtonComponent, NeuCardComponent],
  template: `
    <div class="practice-container">
      @if (article(); as currentArticle) {
        <div class="practice-shell">
          <div class="topbar">
            <a routerLink="/library" class="back-link">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
              </svg>
              Back to Scripts
            </a>

            <a [routerLink]="['/player', currentArticle.id, 'detail']" class="manage-link">
              <app-neu-button size="sm">Manage Script</app-neu-button>
            </a>
          </div>

          <div class="hero-grid">
            <div class="hero-copy">
              <p class="eyebrow">Script Drill</p>
              <h1 class="page-title">{{ getDisplayTitle(currentArticle) }}</h1>
              <p class="page-summary">{{ getDisplaySummary(currentArticle) }}</p>
              <p class="page-hint">
                Reveal a word only when you are stuck. Treat this like the real room: recall first,
                peek second.
              </p>
            </div>

            <app-neu-card>
              <div class="stats-panel">
                <div class="stat-row">
                  <span class="stat-label">Difficulty</span>
                  <strong class="stat-value">{{ formatDifficulty(difficulty()) }}</strong>
                </div>
                <div class="stat-row">
                  <span class="stat-label">Hidden words</span>
                  <strong class="stat-value">{{ maskedCount() }}</strong>
                </div>
                <div class="stat-row">
                  <span class="stat-label">Peeks</span>
                  <strong class="stat-value">{{ peekCount() }}</strong>
                </div>
                <div class="stat-row">
                  <span class="stat-label">Readiness</span>
                  <strong class="stat-value">{{ masteryPreview() }}%</strong>
                </div>
              </div>
            </app-neu-card>
          </div>

          <app-neu-card>
            <div class="control-bar">
              <div class="difficulty-group">
                @for (option of difficultyOptions; track option.value) {
                  <button
                    type="button"
                    class="difficulty-btn"
                    [class.active]="difficulty() === option.value"
                    (click)="setDifficulty(option.value)"
                  >
                    {{ option.label }}
                  </button>
                }
              </div>

              <div class="action-group">
                <app-neu-button size="sm" (click)="remask()">Re-mask</app-neu-button>
                <app-neu-button size="sm" [primary]="true" (click)="completePractice(currentArticle)">
                  Save Session
                </app-neu-button>
              </div>
            </div>
          </app-neu-card>

          <app-neu-card>
            <div class="practice-stage">
              <div class="stage-header">
                <h2 class="section-title">Recall without peeking</h2>
                <span class="section-note">Reveal only when you need it</span>
              </div>

              <div class="token-stream">
                @for (token of tokens(); track token.id) {
                  @if (!token.isMasked) {
                    <span class="plain-token">{{ token.text }}</span>
                  } @else {
                    <button
                      type="button"
                      class="masked-token"
                      [class.visible]="token.isVisible"
                      (click)="revealToken(token.id)"
                      [attr.aria-label]="token.isVisible ? 'Hide hint' : 'Reveal hint'"
                    >
                      {{ token.isVisible ? token.text : maskLabel(token.text) }}
                    </button>
                  }
                }
              </div>
            </div>
          </app-neu-card>

          @if (showToast()) {
            <div class="toast">
              {{ toastMessage() }}
            </div>
          }
        </div>
      } @else {
        <app-neu-card>
          <div class="not-found">
            <p class="eyebrow">Script Drill</p>
            <h1 class="page-title">Script not found</h1>
            <p class="page-hint">The selected script is unavailable.</p>
            <a routerLink="/library">
              <app-neu-button [primary]="true">Back to Scripts</app-neu-button>
            </a>
          </div>
        </app-neu-card>
      }
    </div>
  `,
  styles: [`
    .practice-container {
      max-width: 80rem;
      margin: 0 auto;
      padding: 2rem 1rem 4rem;
    }

    .practice-shell {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .topbar,
    .control-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .back-link,
    .manage-link {
      text-decoration: none;
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--text-secondary);
      font-weight: 600;
    }

    .hero-grid {
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(20rem, 1fr);
      align-items: stretch;
      gap: 2rem;
    }

    .hero-copy {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      padding: 0.5rem 0;
    }

    .eyebrow,
    .stat-label,
    .section-note {
      margin: 0;
      font-size: 0.8rem;
      font-weight: 800;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: var(--primary);
    }

    .page-title,
    .section-title {
      margin: 0;
      color: var(--text-primary);
      letter-spacing: -0.02em;
    }

    .page-title {
      font-size: clamp(2.25rem, 5vw, 3.5rem);
      font-weight: 800;
      line-height: 1.1;
    }

    .page-summary,
    .page-hint {
      margin: 0;
      color: var(--text-secondary);
      line-height: 1.8;
      font-size: 1.1rem;
    }

    .stats-panel {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      min-height: 100%;
      justify-content: center;
      padding: 0.5rem 0;
    }

    .stat-row {
      display: flex;
      justify-content: space-between;
      gap: 1.5rem;
      align-items: center;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid rgba(0,0,0,0.05);
    }

    .stat-row:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }

    .stat-label {
      color: var(--text-muted);
      font-weight: 700;
    }

    .stat-value {
      color: var(--text-primary);
      font-size: 1.35rem;
      font-weight: 800;
      letter-spacing: -0.01em;
    }

    .difficulty-group,
    .action-group {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .difficulty-btn {
      border: none;
      border-radius: 1rem;
      padding: 0.75rem 1.25rem;
      background: var(--bg-element);
      color: var(--text-secondary);
      box-shadow: 4px 4px 8px var(--shadow-dark), -4px -4px 8px var(--shadow-light);
      cursor: pointer;
      font: inherit;
      font-weight: 700;
      transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .difficulty-btn:hover {
      transform: translateY(-2px);
      color: var(--text-primary);
    }

    .difficulty-btn.active {
      color: white;
      background: var(--primary);
      box-shadow: inset 2px 2px 4px rgba(0,0,0,0.25);
      transform: translateY(1px);
    }

    .practice-stage {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      padding: 0.5rem 0;
    }

    .stage-header {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
      align-items: baseline;
      border-bottom: 1px solid rgba(0,0,0,0.05);
      padding-bottom: 1rem;
    }

    .token-stream {
      white-space: pre-wrap;
      line-height: 2.5;
      font-size: 1.25rem;
      color: var(--text-primary);
      padding: 0.5rem 0;
    }

    .plain-token {
      white-space: pre-wrap;
    }

    .masked-token {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 2rem;
      margin: 0 0.15rem;
      padding: 0.1rem 0.65rem;
      border: none;
      border-radius: 0.75rem;
      background: var(--bg-element);
      color: transparent;
      box-shadow: inset 3px 3px 6px var(--shadow-dark), inset -3px -3px 6px var(--shadow-light);
      cursor: pointer;
      font: inherit;
      transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
      vertical-align: middle;
      line-height: 1;
      position: relative;
      top: -0.1em;
    }

    .masked-token:hover {
      box-shadow: inset 4px 4px 8px var(--shadow-dark), inset -4px -4px 8px var(--shadow-light);
      transform: scale(1.05);
    }

    .masked-token.visible {
      color: var(--text-primary);
      background: var(--bg-card);
      box-shadow: 4px 4px 8px var(--shadow-dark), -4px -4px 8px var(--shadow-light);
      transform: translateY(-1px);
    }

    .toast {
      position: fixed;
      bottom: 2.5rem;
      left: 50%;
      transform: translateX(-50%);
      padding: 1.125rem 1.75rem;
      border-radius: 1rem;
      background: var(--bg-card);
      color: var(--text-primary);
      box-shadow: 0 15px 35px rgba(0, 0, 0, 0.25);
      z-index: 100;
      font-weight: 700;
      animation: slideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .not-found {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      align-items: flex-start;
      padding: 2rem;
    }

    @media (max-width: 900px) {
      .hero-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 640px) {
      .practice-container {
        padding: 1.5rem 0.75rem 2.5rem;
      }

      .page-title {
        font-size: 2rem;
      }

      .control-bar,
      .difficulty-group,
      .action-group {
        align-items: stretch;
      }
    }
  `]
})
export class PracticeComponent {
  private route = inject(ActivatedRoute);
  private storageService = inject(StorageService);

  readonly difficultyOptions = [
    { value: 'easy' as const, label: 'Easy' },
    { value: 'medium' as const, label: 'Medium' },
    { value: 'hard' as const, label: 'Hard' },
  ];

  private articleId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('id') ?? '' }
  );

  private articles = toSignal(this.storageService.getArticles(), {
    initialValue: [] as Article[],
  });

  private settings = toSignal(this.storageService.getSettings(), {
    initialValue: this.storageService.getCurrentSettings(),
  });

  article = computed(
    () => this.articles().find((item) => item.id === this.articleId()) ?? null
  );

  difficulty = signal<Difficulty>('medium');
  tokens = signal<PracticeToken[]>([]);
  peekCount = signal(0);
  sessionStartedAt = signal(Date.now());
  toastMessage = signal('');
  showToast = signal(false);

  maskedCount = computed(() => this.tokens().filter((token) => token.isMasked).length);
  masteryPreview = computed(() => {
    const masked = this.maskedCount();
    if (masked === 0) return 100;
    return Math.max(0, Math.round(((masked - this.peekCount()) / masked) * 100));
  });

  constructor() {
    effect(() => {
      const article = this.article();
      const defaultDifficulty = this.settings().difficulty;
      if (!article) return;
      this.difficulty.set(defaultDifficulty);
      this.startPractice(article.content, defaultDifficulty);
    });
  }

  setDifficulty(difficulty: Difficulty): void {
    this.difficulty.set(difficulty);
    const article = this.article();
    if (!article) return;
    this.startPractice(article.content, difficulty);
  }

  remask(): void {
    const article = this.article();
    if (!article) return;
    this.startPractice(article.content, this.difficulty());
  }

  revealToken(tokenId: string): void {
    let peeked = false;
    this.tokens.update((tokens) =>
      tokens.map((token) => {
        if (token.id !== tokenId || !token.isMasked) return token;
        if (!token.wasPeeked) peeked = true;
        return {
          ...token,
          isVisible: !token.isVisible,
          wasPeeked: token.wasPeeked || !token.isVisible,
        };
      })
    );

    if (peeked) {
      this.peekCount.update((count) => count + 1);
    }
  }

  completePractice(article: Article): void {
    const maskedWords = this.maskedCount();
    const now = Date.now();
    const duration = Math.max(1, Math.round((now - this.sessionStartedAt()) / 1000));

    const record: PracticeRecord = {
      id: this.storageService.generateId(),
      timestamp: new Date(now).toISOString(),
      difficulty: this.difficulty(),
      maskedWords,
      masteryScore: this.masteryPreview(),
      duration,
    };

    this.storageService.addPracticeRecord(article.id, record);
    this.showNotification('Session saved');
  }

  getDisplayTitle(article: Article): string {
    if (article.title.trim()) return article.title;
    const firstSentence = article.content.split(/[.!?。！？]/)[0]?.trim() ?? '';
    return firstSentence || 'Untitled script';
  }

  getDisplaySummary(article: Article): string {
    if (article.summary.trim()) return article.summary;
    return article.content.length > 180 ? `${article.content.slice(0, 180)}...` : article.content;
  }

  formatDifficulty(difficulty: Difficulty): string {
    return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  }

  maskLabel(text: string): string {
    const compactLength = Math.max(3, Math.min(10, Math.ceil(text.trim().length * 0.8)));
    return '•'.repeat(compactLength);
  }

  private startPractice(content: string, difficulty: Difficulty): void {
    this.peekCount.set(0);
    this.sessionStartedAt.set(Date.now());
    this.tokens.set(this.tokenizeAndMask(content, difficulty));
  }

  private tokenizeAndMask(content: string, difficulty: Difficulty): PracticeToken[] {
    const language = /[\u4e00-\u9fff]/.test(content) ? 'zh' : 'en';
    const probability = this.getProbability(difficulty);
    const segments = this.segmentText(content, language);

    return segments.map((segment, index) => ({
      id: `${index}-${segment.text}`,
      text: segment.text,
      isWord: segment.isWord,
      isMasked:
        segment.isWord && !this.isStopWord(segment.text, language) && Math.random() < probability,
      isVisible: false,
      wasPeeked: false,
    }));
  }

  private segmentText(
    content: string,
    language: 'en' | 'zh'
  ): Array<{ text: string; isWord: boolean }> {
    if ('Segmenter' in Intl) {
      const segmenter = new Intl.Segmenter(language, { granularity: 'word' });
      return Array.from(segmenter.segment(content)).map((segment) => ({
        text: segment.segment,
        isWord: segment.isWordLike ?? false,
      }));
    }

    const pattern = language === 'zh' ? /[\u4e00-\u9fff]+|[^\u4e00-\u9fff]+/g : /\w+|\W+/g;
    return Array.from(content.matchAll(pattern)).map((match) => ({
      text: match[0],
      isWord: language === 'zh' ? /[\u4e00-\u9fff]/.test(match[0]) : /\w/.test(match[0]),
    }));
  }

  private getProbability(difficulty: Difficulty): number {
    switch (difficulty) {
      case 'easy':
        return 0.3;
      case 'hard':
        return 0.5;
      default:
        return 0.4;
    }
  }

  private isStopWord(text: string, language: 'en' | 'zh'): boolean {
    const token = text.trim().toLowerCase();
    if (!token) return true;

    if (language === 'zh') {
      return new Set(['的', '了', '和', '是', '在', '有', '我', '不', '人', '这', '那']).has(token);
    }

    return new Set([
      'a', 'an', 'the', 'and', 'or', 'but',
      'is', 'are', 'was', 'were', 'be', 'been', 'being',
      'have', 'has', 'had', 'do', 'does', 'did',
      'to', 'of', 'in', 'on', 'at', 'by', 'for',
      'with', 'from', 'as', 'into', 'through',
      'i', 'you', 'he', 'she', 'it', 'we', 'they',
      'my', 'your', 'his', 'her', 'its', 'our', 'their',
      'this', 'that', 'these', 'those',
      'what', 'which', 'who', 'whom', 'whose',
      'when', 'where', 'why', 'how',
    ]).has(token);
  }

  private showNotification(message: string): void {
    this.toastMessage.set(message);
    this.showToast.set(true);
    setTimeout(() => this.showToast.set(false), 2500);
  }
}
