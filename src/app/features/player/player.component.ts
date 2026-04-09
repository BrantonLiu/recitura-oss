import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { NeuButtonComponent } from '../../shared/components/neu-button/neu-button.component';
import { NeuCardComponent } from '../../shared/components/neu-card/neu-card.component';
import { Article, PracticeRecord, StorageService } from '../../core/services/storage.service';
import { formatTagLabel } from '../../core/utils/tag.utils';

@Component({
  selector: 'app-player',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, NeuButtonComponent, NeuCardComponent],
  template: `
    <div class="player-container">
      @if (article(); as currentArticle) {
        <div class="player-shell">
          <div class="topbar">
            <a routerLink="/library" class="back-link">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
              </svg>
              Back to Scripts
            </a>
            <div class="topbar-actions">
              <a [routerLink]="['/player', currentArticle.id]" class="action-link">
                <app-neu-button size="sm" [primary]="true">Open Drill</app-neu-button>
              </a>
              <a routerLink="/add" class="action-link">
                <app-neu-button size="sm">Add New Script</app-neu-button>
              </a>
            </div>
          </div>

          <div class="hero-grid">
            <div class="hero-copy">
              <p class="eyebrow">Script Detail</p>

              @if (!isEditingMetadata()) {
                <h1 class="page-title">{{ getDisplayTitle(currentArticle) }}</h1>
                <p class="meta-line">{{ getCreatedLabel(currentArticle.createdAt) }}</p>
                <p class="summary-text">{{ getDisplaySummary(currentArticle) }}</p>

                @if (currentArticle.tags.length > 0) {
                  <div class="tag-list">
                    @for (tag of currentArticle.tags; track tag) {
                      <span class="tag-chip">{{ formatTag(tag) }}</span>
                    }
                  </div>
                }

                <div class="meta-actions">
                  <app-neu-button size="sm" (click)="openMetadataEditor(currentArticle)">
                    Edit Title & Summary
                  </app-neu-button>
                </div>
              } @else {
                <form class="metadata-editor" (ngSubmit)="saveMetadata(currentArticle)">
                  <label class="editor-label">
                    Title
                    <input
                      [ngModel]="editableTitle()"
                      (ngModelChange)="editableTitle.set($event)"
                      name="editableTitle"
                      maxlength="100"
                      class="editor-input"
                    />
                  </label>

                  <label class="editor-label">
                    Summary
                    <textarea
                      [ngModel]="editableSummary()"
                      (ngModelChange)="editableSummary.set($event)"
                      name="editableSummary"
                      rows="4"
                      maxlength="300"
                      class="editor-textarea"
                    ></textarea>
                  </label>

                  @if (metadataError()) {
                    <p class="editor-error">{{ metadataError() }}</p>
                  }

                  <div class="editor-actions">
                    <app-neu-button type="button" size="sm" (click)="cancelMetadataEdit(currentArticle)">
                      Cancel
                    </app-neu-button>
                    <app-neu-button type="submit" size="sm" [primary]="true" [disabled]="isUpdatingMetadata()">
                      @if (isUpdatingMetadata()) {
                        Saving...
                      } @else {
                        Save Changes
                      }
                    </app-neu-button>
                  </div>
                </form>
              }
            </div>

            <app-neu-card>
              <div class="mastery-panel">
                <span class="mastery-label">Current readiness</span>
                <strong class="mastery-value" [class]="getMasteryClass(currentArticle)">
                  {{ getMasteryScore(currentArticle) }}%
                </strong>
                <p class="mastery-caption">{{ getPracticeHeadline(currentArticle) }}</p>
              </div>
            </app-neu-card>
          </div>

          <div class="content-grid">
            <app-neu-card>
              <div class="section-header">
                <h2 class="section-title">Saved Script</h2>
                <span class="section-note">Exact words</span>
              </div>
              <div class="content-body">
                <p class="article-content">{{ currentArticle.content }}</p>
              </div>
            </app-neu-card>

            <app-neu-card>
              <div class="section-header">
                <h2 class="section-title">Recent Sessions</h2>
                <span class="section-note">Latest 5 drills</span>
              </div>

              @if (currentArticle.practices.length > 0) {
                <div class="practice-list">
                  @for (practice of getRecentPractices(currentArticle); track practice.id) {
                    <div class="practice-item">
                      <div class="practice-row">
                        <span class="practice-score">{{ practice.masteryScore }}%</span>
                        <span class="difficulty-chip">{{ formatDifficulty(practice.difficulty) }}</span>
                      </div>
                      <p class="practice-meta">
                        {{ getFullDate(practice.timestamp) }} ·
                        {{ practice.maskedWords }} hidden words ·
                        {{ formatDuration(practice.duration) }}
                      </p>
                    </div>
                  }
                </div>
              } @else {
                <div class="empty-practice-state">
                  <p class="empty-practice-title">No sessions yet</p>
                  <p class="empty-practice-copy">
                    This script is saved. Session history appears here after you complete a drill.
                  </p>
                </div>
              }
            </app-neu-card>
          </div>
        </div>
      } @else {
        <app-neu-card>
          <div class="not-found">
            <p class="eyebrow">Script Detail</p>
            <h1 class="not-found-title">Script not found</h1>
            <p class="not-found-copy">
              The selected script does not exist, or the script list has not finished loading yet.
            </p>
            <a routerLink="/library">
              <app-neu-button [primary]="true">Back to Scripts</app-neu-button>
            </a>
          </div>
        </app-neu-card>
      }
    </div>
  `,
  styles: [`
    .player-container {
      max-width: 80rem;
      margin: 0 auto;
      padding: 2rem 1rem 3rem;
    }

    .player-shell {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .back-link,
    .action-link {
      text-decoration: none;
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--text-secondary);
      font-weight: 600;
    }

    .topbar-actions {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
      justify-content: flex-end;
    }

    .hero-grid {
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(20rem, 1fr);
      gap: 2rem;
      align-items: stretch;
    }

    .hero-copy {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      padding: 0.5rem 0;
    }

    .eyebrow {
      margin: 0;
      font-size: 0.8rem;
      font-weight: 800;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: var(--primary);
    }

    .page-title,
    .not-found-title {
      margin: 0;
      color: var(--text-primary);
      line-height: 1.1;
      letter-spacing: -0.02em;
    }

    .page-title {
      font-size: clamp(2.25rem, 5vw, 3.5rem);
      font-weight: 800;
    }

    .meta-line {
      margin: 0;
      color: var(--text-muted);
      font-size: 1rem;
      font-weight: 500;
    }

    .summary-text,
    .not-found-copy,
    .mastery-caption {
      margin: 0;
      color: var(--text-secondary);
      line-height: 1.8;
      font-size: 1.1rem;
    }

    .tag-list {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
      margin-top: 0.5rem;
    }

    .tag-chip {
      padding: 0.35rem 0.8rem;
      border-radius: 0.65rem;
      background: var(--bg-element);
      color: var(--text-secondary);
      font-size: 0.8rem;
      font-weight: 700;
      box-shadow: 2px 2px 4px var(--shadow-dark), -2px -2px 4px var(--shadow-light);
    }

    .meta-actions {
      margin-top: 0.5rem;
    }

    .metadata-editor {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      padding: 1.5rem;
      border-radius: 1.25rem;
      background: rgba(255, 255, 255, 0.25);
      box-shadow: inset 3px 3px 6px var(--shadow-dark), inset -3px -3px 6px var(--shadow-light);
    }

    .editor-label {
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      color: var(--text-secondary);
      font-size: 0.85rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .editor-input,
    .editor-textarea {
      width: 100%;
      border: 1px solid transparent;
      border-radius: 0.9rem;
      padding: 1rem 1.125rem;
      font: inherit;
      color: var(--text-primary);
      background: var(--bg-element);
      box-shadow: inset 4px 4px 8px var(--shadow-dark), inset -4px -4px 8px var(--shadow-light);
      outline: none;
      transition: all 0.2s ease;
    }

    .editor-input:focus,
    .editor-textarea:focus {
      border-color: var(--primary-light);
      box-shadow: inset 5px 5px 10px var(--shadow-dark), inset -5px -5px 10px var(--shadow-light);
    }

    .editor-textarea {
      min-height: 9rem;
      line-height: 1.7;
      resize: vertical;
    }

    .editor-error {
      margin: 0;
      color: #dc2626;
      font-size: 0.9rem;
      font-weight: 600;
    }

    .editor-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
    }

    .mastery-panel {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
      min-height: 100%;
      gap: 1rem;
      padding: 1rem 0;
    }

    .mastery-label,
    .section-note {
      font-size: 0.8rem;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--text-muted);
    }

    .mastery-value {
      font-size: clamp(3.5rem, 8vw, 5.5rem);
      font-weight: 900;
      line-height: 1;
      letter-spacing: -0.04em;
      text-shadow: 2px 2px 4px var(--shadow-dark);
    }

    .mastery-high {
      color: #16a34a;
    }

    .mastery-medium {
      color: #f97316;
    }

    .mastery-low {
      color: #dc2626;
    }

    .mastery-none {
      color: var(--text-muted);
      opacity: 0.5;
    }

    .mastery-caption {
      font-size: 0.95rem;
      max-width: 16rem;
    }

    .content-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.8fr) minmax(22rem, 1fr);
      gap: 2rem;
      align-items: start;
    }

    .not-found {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      align-items: flex-start;
      padding: 2rem;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 1rem;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
    }

    .section-title {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--text-primary);
      letter-spacing: -0.01em;
    }

    .article-content {
      margin: 0;
      white-space: pre-wrap;
      word-break: break-word;
      color: var(--text-primary);
      line-height: 2;
      font-size: 1.125rem;
    }

    .practice-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .practice-item {
      padding: 1.25rem 1.5rem;
      border-radius: 1.25rem;
      background: var(--bg-element);
      box-shadow: 4px 4px 8px var(--shadow-dark), -4px -4px 8px var(--shadow-light);
      transition: transform 0.2s ease;
    }

    .practice-item:hover {
      transform: scale(1.02);
    }

    .practice-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      margin-bottom: 0.6rem;
    }

    .practice-score {
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--text-primary);
      letter-spacing: -0.02em;
    }

    .difficulty-chip {
      padding: 0.3rem 0.85rem;
      border-radius: 9999px;
      background-color: rgba(255, 255, 255, 0.45);
      color: var(--text-secondary);
      font-size: 0.8rem;
      font-weight: 700;
      box-shadow: inset 1px 1px 2px var(--shadow-dark), inset -1px -1px 2px var(--shadow-light);
    }

    .practice-meta,
    .empty-practice-copy {
      margin: 0;
      color: var(--text-muted);
      font-size: 0.9rem;
      line-height: 1.6;
    }

    .empty-practice-state {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      min-height: 15rem;
      justify-content: center;
      text-align: center;
      padding: 1rem;
    }

    .empty-practice-title {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    @media (max-width: 900px) {
      .hero-grid,
      .content-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 640px) {
      .player-container {
        padding: 1.5rem 0.75rem 2.5rem;
      }

      .page-title {
        font-size: 2rem;
      }

      .editor-actions {
        flex-direction: column-reverse;
      }

      .editor-actions app-neu-button {
        width: 100%;
      }
    }
  `]
})
export class PlayerComponent {
  private route = inject(ActivatedRoute);
  private storageService = inject(StorageService);

  private articleId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('id') ?? '' }
  );

  private articles = toSignal(this.storageService.getArticles(), {
    initialValue: [] as Article[],
  });

  article = computed(
    () => this.articles().find((item) => item.id === this.articleId()) ?? null
  );

  isEditingMetadata = signal(false);
  isUpdatingMetadata = signal(false);
  editableTitle = signal('');
  editableSummary = signal('');
  metadataError = signal('');

  openMetadataEditor(article: Article): void {
    this.isEditingMetadata.set(true);
    this.metadataError.set('');
    this.editableTitle.set(this.getDisplayTitle(article));
    this.editableSummary.set(article.summary.trim());
  }

  cancelMetadataEdit(article: Article): void {
    this.isEditingMetadata.set(false);
    this.metadataError.set('');
    this.editableTitle.set(this.getDisplayTitle(article));
    this.editableSummary.set(article.summary.trim());
  }

  saveMetadata(article: Article): void {
    const title = this.editableTitle().trim();
    const summary = this.editableSummary().trim();

    if (!title) {
      this.metadataError.set('Title cannot be empty.');
      return;
    }

    if (title.length > 100) {
      this.metadataError.set('Title must be 100 characters or less.');
      return;
    }

    if (!summary) {
      this.metadataError.set('Summary cannot be empty.');
      return;
    }

    if (summary.length > 300) {
      this.metadataError.set('Summary must be 300 characters or less.');
      return;
    }

    this.isUpdatingMetadata.set(true);
    this.metadataError.set('');

    this.storageService.updateArticle(article.id, { title, summary }).subscribe({
      next: () => {
        this.isUpdatingMetadata.set(false);
        this.isEditingMetadata.set(false);
      },
      error: (error) => {
        console.error('Failed to update article metadata:', error);
        this.metadataError.set('Failed to save changes. Please try again.');
        this.isUpdatingMetadata.set(false);
      },
    });
  }

  getDisplayTitle(article: Article): string {
    if (article.title.trim()) {
      return article.title;
    }

    const firstSentence = article.content.split(/[.!?。！？]/)[0]?.trim() ?? '';
    if (!firstSentence) {
      return 'Untitled script';
    }

    return firstSentence.length > 60 ? `${firstSentence.slice(0, 60)}...` : firstSentence;
  }

  getDisplaySummary(article: Article): string {
    if (article.summary.trim()) {
      return article.summary;
    }

    return article.content.length > 220 ? `${article.content.slice(0, 220)}...` : article.content;
  }

  formatTag(tag: string): string {
    return formatTagLabel(tag);
  }

  getCreatedLabel(dateString: string): string {
    return `Added ${new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })}`;
  }

  getMasteryScore(article: Article): number {
    if (article.practices.length === 0) return 0;
    return article.practices[article.practices.length - 1]?.masteryScore ?? 0;
  }

  getMasteryClass(article: Article): string {
    const score = this.getMasteryScore(article);
    if (article.practices.length === 0) return 'mastery-none';
    if (score >= 70) return 'mastery-high';
    if (score >= 40) return 'mastery-medium';
    return 'mastery-low';
  }

  getPracticeHeadline(article: Article): string {
    if (article.practices.length === 0) {
      return 'No drill sessions yet. Tighten the title and summary, then run the first script drill.';
    }

    const latest = article.practices[article.practices.length - 1];
    return `Last drill ${this.getRelativeTime(latest.timestamp)} · ${latest.maskedWords} hidden words`;
  }

  getRecentPractices(article: Article): PracticeRecord[] {
    return [...article.practices]
      .sort(
        (left, right) =>
          new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime()
      )
      .slice(0, 5);
  }

  formatDifficulty(difficulty: PracticeRecord['difficulty']): string {
    return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  }

  formatDuration(durationInSeconds: number): string {
    if (durationInSeconds < 60) {
      return `${durationInSeconds}s`;
    }

    const minutes = Math.floor(durationInSeconds / 60);
    const seconds = durationInSeconds % 60;
    return seconds === 0 ? `${minutes}m` : `${minutes}m ${seconds}s`;
  }

  getRelativeTime(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSecs < 60) return 'just now';
    if (diffMins < 60) return `${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'} ago`;
    if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
    if (diffDays === 1) return 'yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7);
      return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
    }

    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  getFullDate(dateString: string): string {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
