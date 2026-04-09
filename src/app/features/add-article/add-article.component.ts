import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NeuCardComponent } from '../../shared/components/neu-card/neu-card.component';
import { NeuButtonComponent } from '../../shared/components/neu-button/neu-button.component';
import { StorageService } from '../../core/services/storage.service';
import { AIService } from '../../core/services/ai.service';
import { normalizeTagPath } from '../../core/utils/tag.utils';

@Component({
  selector: 'app-add-article',
  standalone: true,
  imports: [CommonModule, FormsModule, NeuCardComponent, NeuButtonComponent],
  template: `
    <div class="add-article-container">
      <div class="page-header">
        <p class="page-eyebrow">Script Intake</p>
        <h1 class="page-title">Start a new rehearsal script</h1>
        <p class="page-description">
          Paste the exact words you want to say in a pitch, demo, lesson, or talk. Recitura will
          generate a title, summary, and tags so the script is easy to revisit before the moment
          that matters.
        </p>
        <div class="moment-chips">
          <span class="moment-chip">Pitch</span>
          <span class="moment-chip">Product demo</span>
          <span class="moment-chip">Talk track</span>
          <span class="moment-chip">Speech segment</span>
        </div>
      </div>

      <app-neu-card>
        <form (ngSubmit)="saveArticle()" class="article-form">
          <div class="helper-card">
            <div class="helper-copy">
              <p class="helper-title">What happens after you save</p>
              <p class="helper-text">
                Recitura creates a concise cue title, a short refresher summary, and browseable
                tags first. If AI is temporarily unavailable, the script still saves with a local
                fallback draft.
              </p>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">
              Script
              <span class="required-tag">*</span>
            </label>
            <div class="textarea-wrapper">
              <textarea
                [(ngModel)]="content"
                name="content"
                [maxlength]="10000"
                rows="12"
                placeholder="Paste the script you need to be able to say out loud..."
                class="neu-textarea"
                [class.error]="contentError()"
                (paste)="onPaste($event)"
              ></textarea>
              <div class="textarea-footer">
                <span
                  class="char-count"
                  [class.warning]="content().length > 9500"
                  [class.error-text]="content().length < 10 && content().length > 0"
                >
                  {{ content().length.toLocaleString() }}/10,000 characters
                </span>
                @if (content().length > 0 && content().length < 10) {
                  <span class="min-chars">Minimum 10 characters required</span>
                }
              </div>
            </div>

            @if (contentError()) {
              <p class="error-message">{{ contentError() }}</p>
            }
          </div>

          <div class="form-actions">
            <app-neu-button type="button" (click)="cancel()">Cancel</app-neu-button>
            <app-neu-button type="submit" [primary]="true" [disabled]="!isFormValid() || isSaving()">
              @if (isSaving()) {
                <svg class="animate-spin btn-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {{ saveLabel() }}
              } @else {
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="btn-icon">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 10.5v6m3-3H9m4.06-7.19-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z" />
                </svg>
                Save Script
              }
            </app-neu-button>
          </div>
        </form>
      </app-neu-card>

      <div class="tips-section">
        <h3 class="tips-title">Tips for a better rehearsal</h3>
        <ul class="tips-list">
          <li>Paste one deliverable chunk at a time, not your entire knowledge base.</li>
          <li>Keep the wording close to what you plan to say in the room.</li>
          <li>Use the summary as a fast cue before each drill, not as a second script.</li>
          <li>Create separate scripts when different moments need different levels of polish.</li>
          <li>AI tags help group related pitches, demos, and talk tracks later.</li>
        </ul>
      </div>
    </div>
  `,
  styles: [`
    .add-article-container {
      max-width: 48rem;
      margin: 0 auto;
      padding: 2rem 1rem;
    }

    .page-header {
      margin-bottom: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .page-eyebrow {
      margin: 0;
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--primary);
    }

    .page-title {
      font-size: 2.5rem;
      font-weight: 700;
      margin: 0;
      color: var(--text-primary);
    }

    .page-description {
      margin: 0;
      color: var(--text-secondary);
      line-height: 1.7;
      max-width: 40rem;
    }

    .moment-chips {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .moment-chip {
      display: inline-flex;
      align-items: center;
      min-height: 2.2rem;
      padding: 0.45rem 0.8rem;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.28);
      box-shadow: inset 2px 2px 4px var(--shadow-dark), inset -2px -2px 4px var(--shadow-light);
      color: var(--text-secondary);
      font-size: 0.82rem;
      font-weight: 600;
    }

    .article-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .helper-card {
      padding: 1rem 1.125rem;
      border-radius: 1rem;
      background: rgba(255, 255, 255, 0.22);
      box-shadow: inset 2px 2px 4px var(--shadow-dark), inset -2px -2px 4px var(--shadow-light);
    }

    .helper-copy {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .helper-title {
      margin: 0;
      font-size: 0.9rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--primary);
    }

    .helper-text {
      margin: 0;
      color: var(--text-secondary);
      line-height: 1.6;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-label {
      font-size: 0.875rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-secondary);
      margin-left: 0.25rem;
    }

    .required-tag {
      color: #dc2626;
      margin-left: 0.25rem;
    }

    .textarea-wrapper {
      display: flex;
      flex-direction: column;
    }

    .neu-textarea {
      width: 100%;
      min-height: 280px;
      padding: 0.875rem 1rem;
      font-size: 1rem;
      font-family: inherit;
      line-height: 1.7;
      color: var(--text-primary);
      background-color: var(--bg-element);
      border: 1px solid transparent;
      border-radius: 0.75rem;
      outline: none;
      resize: vertical;
      transition: all 0.2s ease;
      box-shadow: inset 3px 3px 6px var(--shadow-dark), inset -3px -3px 6px var(--shadow-light);
    }

    .neu-textarea::placeholder {
      color: var(--text-muted);
    }

    .neu-textarea:focus {
      border-color: var(--primary-light);
      box-shadow: inset 5px 5px 10px var(--shadow-dark), inset -5px -5px 10px var(--shadow-light);
    }

    .neu-textarea.error {
      border-color: #dc2626;
    }

    .textarea-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 0.5rem;
      padding: 0 0.25rem;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .char-count {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .char-count.warning {
      color: #f97316;
    }

    .char-count.error-text,
    .error-message {
      color: #dc2626;
    }

    .min-chars {
      font-size: 0.75rem;
      color: #f97316;
    }

    .error-message {
      font-size: 0.8125rem;
      margin-top: 0.25rem;
      margin-left: 0.25rem;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      margin-top: 0.5rem;
      padding-top: 1rem;
      border-top: 1px solid var(--shadow-dark);
    }

    .btn-icon {
      width: 1.25rem;
      height: 1.25rem;
    }

    .animate-spin {
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .tips-section {
      margin-top: 2rem;
      padding: 1.5rem;
      background-color: var(--bg-card);
      border-radius: 1rem;
      box-shadow: 4px 4px 8px var(--shadow-dark), -4px -4px 8px var(--shadow-light);
    }

    .tips-title {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 0.75rem;
    }

    .tips-list {
      margin: 0;
      padding-left: 1.25rem;
      color: var(--text-secondary);
      font-size: 0.875rem;
      line-height: 1.8;
    }

    .tips-list li::marker {
      color: var(--primary);
    }

    @media (max-width: 640px) {
      .page-title {
        font-size: 2rem;
      }

      .form-actions {
        flex-direction: column-reverse;
      }

      .form-actions app-neu-button {
        width: 100%;
      }
    }
  `]
})
export class AddArticleComponent {
  private router = inject(Router);
  private storageService = inject(StorageService);
  private aiService = inject(AIService);

  content = signal('');
  isSaving = signal(false);
  saveStage = signal<'metadata' | 'saving' | ''>('');
  contentError = signal('');

  isFormValid(): boolean {
    const contentValue = this.content().trim();
    return contentValue.length >= 10 && contentValue.length <= 10000;
  }

  saveLabel(): string {
    if (this.saveStage() === 'metadata') {
      return 'Generating title, summary, and tags...';
    }

    if (this.saveStage() === 'saving') {
      return 'Saving script...';
    }

    return 'Saving...';
  }

  onPaste(event: ClipboardEvent): void {
    const clipboardData = event.clipboardData;
    if (!clipboardData) return;

    const text = clipboardData.getData('text/plain');
    if (!text) return;

    event.preventDefault();
    const textarea = event.target as HTMLTextAreaElement;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentContent = this.content();
    const nextContent =
      currentContent.substring(0, start) + text + currentContent.substring(end);

    this.content.set(nextContent.substring(0, 10000));
  }

  saveArticle(): void {
    this.contentError.set('');

    const trimmedContent = this.content().trim();
    if (trimmedContent.length < 10) {
      this.contentError.set('Content must be at least 10 characters.');
      return;
    }

    if (trimmedContent.length > 10000) {
      this.contentError.set('Content must be 10,000 characters or less.');
      return;
    }

    this.isSaving.set(true);
    this.saveStage.set('metadata');

    this.aiService
      .generateArticleMetadata({
        content: trimmedContent,
        titleMaxLength: 60,
        summaryMaxLength: 180,
      })
      .subscribe({
        next: (metadata) => {
          this.persistArticle(trimmedContent, metadata.title, metadata.summary, metadata.tags);
        },
        error: (error) => {
          console.warn('Failed to generate article metadata, using fallback:', error);
          const fallback = this.buildFallbackMetadata(trimmedContent);
          this.persistArticle(trimmedContent, fallback.title, fallback.summary, fallback.tags);
        },
      });
  }

  cancel(): void {
    this.router.navigate(['/library']);
  }

  private persistArticle(content: string, title: string, summary: string, tags: string[]): void {
    this.saveStage.set('saving');

    this.storageService
      .createArticle({
        title,
        summary,
        content,
        tags,
      })
      .subscribe({
        next: (article) => {
          this.router.navigate(['/player', article.id, 'detail']);
        },
        error: (error) => {
          console.error('Failed to save article:', error);
          this.contentError.set('Failed to save script. Please try again.');
          this.isSaving.set(false);
          this.saveStage.set('');
        },
      });
  }

  private buildFallbackMetadata(content: string): { title: string; summary: string; tags: string[] } {
    const cleanContent = content.replace(/\s+/g, ' ').trim();
    const firstSentence = cleanContent.split(/[.!?。！？]/)[0]?.trim() ?? '';
    const title = firstSentence
      ? firstSentence.slice(0, 60)
      : cleanContent.slice(0, 60);
    const summary = cleanContent.length > 180 ? `${cleanContent.slice(0, 180)}...` : cleanContent;

    return {
      title: title || 'Untitled script',
      summary: summary || 'No summary available yet.',
      tags: this.buildFallbackTags(title, cleanContent),
    };
  }

  private buildFallbackTags(title: string, content: string): string[] {
    const asciiWords = `${title} ${content}`.toLowerCase().match(/[a-z0-9]+/g) ?? [];
    if (asciiWords.length > 0) {
      const candidate = normalizeTagPath(asciiWords.slice(0, 3).join('-'));
      return candidate ? [candidate] : [];
    }

    const compact = `${title}${content}`.replace(/\s+/g, '').slice(0, 10);
    const candidate = normalizeTagPath(compact);
    return candidate ? [candidate] : [];
  }
}
