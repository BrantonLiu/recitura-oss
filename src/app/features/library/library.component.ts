import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize, switchMap } from 'rxjs/operators';
import { NeuCardComponent } from '../../shared/components/neu-card/neu-card.component';
import { NeuButtonComponent } from '../../shared/components/neu-button/neu-button.component';
import { StorageService, Article } from '../../core/services/storage.service';
import { AIService } from '../../core/services/ai.service';
import {
  formatTagLabel,
  getTagPrefixes,
  tagMatchesSelection,
} from '../../core/utils/tag.utils';

interface TagFilterOption {
  path: string;
  depth: number;
  count: number;
}

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [CommonModule, RouterLink, NeuCardComponent, NeuButtonComponent],
  template: `
    <div class="library-container">
      <div class="library-header">
        <div class="header-copy">
          <p class="page-eyebrow">Rehearsal Library</p>
          <div class="title-row">
            <h1 class="page-title">Scripts</h1>
            @if (articles().length > 0) {
              <span class="article-count">{{ getArticleCountLabel() }}</span>
            }
          </div>
          <p class="page-description">
            Keep the exact words you are actively trying to nail. This works best when the library
            stays close to real upcoming moments.
          </p>
        </div>

        @if (articles().length > 0) {
          <div class="header-actions">
            <app-neu-button size="sm" (click)="organizeTags()" [disabled]="isOrganizingTags()">
              @if (isOrganizingTags()) {
                Organizing Tags...
              } @else {
                Organize Tags
              }
            </app-neu-button>
          </div>
        }
      </div>

      @if (selectedTag()) {
        <p class="filter-status">
          Viewing {{ formatTag(selectedTag()!) }} and descendants · {{ filteredArticles().length }}
          {{ filteredArticles().length === 1 ? 'script' : 'scripts' }}
        </p>
      }

      @if (articles().length === 0) {
        <app-neu-card>
          <div class="empty-state">
            <div class="empty-icon">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
              </svg>
            </div>
            <p class="empty-text">Your rehearsal scripts will appear here</p>
            <p class="empty-hint">Add your first script to start drilling before the deadline.</p>
            <a routerLink="/add">
              <app-neu-button [primary]="true">Add Your First Script</app-neu-button>
            </a>
          </div>
        </app-neu-card>
      } @else {
        <app-neu-card>
          <div class="tag-browser">
            <div class="tag-browser-header">
              <div class="tag-browser-copy">
                <p class="tag-browser-title">Browse by Tag</p>
                <p class="tag-browser-hint">
                  Group pitches, demos, and talk tracks as the rehearsal library starts to grow.
                </p>
              </div>

              @if (selectedTag()) {
                <button type="button" class="clear-filter-btn" (click)="clearTagFilter()">
                  Clear Filter
                </button>
              }
            </div>

            @if (tagOptions().length > 0) {
              <div class="tag-filter-list">
                <button
                  type="button"
                  class="tag-filter-chip"
                  [class.active]="selectedTag() === null"
                  [style.--tag-depth]="0"
                  (click)="clearTagFilter()"
                >
                  <span class="tag-chip-text">
                    <strong class="tag-chip-label">All Scripts</strong>
                  </span>
                  <span class="tag-chip-count">{{ articles().length }}</span>
                </button>

                @for (tag of tagOptions(); track tag.path) {
                  <button
                    type="button"
                    class="tag-filter-chip"
                    [class.active]="selectedTag() === tag.path"
                    [style.--tag-depth]="tag.depth"
                    (click)="selectTag(tag.path)"
                    [title]="'Filter by ' + formatTag(tag.path)"
                  >
                    <span class="tag-chip-text">
                      @if (tag.depth > 0) {
                        <span class="tag-chip-parent">{{ formatAncestorTag(tag.path) }}</span>
                      }
                      <strong class="tag-chip-label">{{ formatLeafTag(tag.path) }}</strong>
                    </span>
                    <span class="tag-chip-count">{{ tag.count }}</span>
                  </button>
                }
              </div>
            } @else {
              <p class="tag-empty-state">
                No tags yet. Use Organize Tags to generate a shared taxonomy for your rehearsal
                scripts.
              </p>
            }
          </div>
        </app-neu-card>

        @if (filteredArticles().length === 0) {
          <app-neu-card>
            <div class="empty-filter-state">
              <p class="empty-text">No scripts match this tag yet</p>
              <p class="empty-hint">
                Clear the filter or reorganize your tags to regroup the library.
              </p>
            </div>
          </app-neu-card>
        } @else {
          <div class="articles-grid">
            @for (article of filteredArticles(); track article.id) {
              <div class="article-card-wrapper">
                <app-neu-card>
                  <div class="article-card">
                    <a [routerLink]="['/player', article.id]" class="article-link">
                      <div class="article-header">
                        <h2 class="article-title">{{ getDisplayTitle(article) }}</h2>
                        <div class="mastery-badge" [class]="getMasteryClass(article)">
                          {{ getMasteryScore(article) }}%
                        </div>
                      </div>
                      <p class="article-preview">{{ getPreview(article.summary || article.content) }}</p>

                      <div class="article-meta">
                        <span class="meta-time" [title]="getFullDate(article.createdAt)">
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="meta-icon">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                          </svg>
                          {{ getRelativeTime(article.createdAt) }}
                        </span>
                        @if (article.practices.length > 0) {
                          <span class="meta-practices">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="meta-icon">
                              <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                            </svg>
                            {{ article.practices.length }} {{ article.practices.length === 1 ? 'session' : 'sessions' }}
                          </span>
                        }
                      </div>
                    </a>

                    <div class="article-footer">
                      <div class="article-tags-scroll">
                        @if (article.tags.length > 0) {
                          <div class="article-tags">
                            @for (tag of article.tags; track tag) {
                              <button
                                type="button"
                                class="article-tag"
                                [class.active]="isTagActive(tag)"
                                (click)="filterByTag(tag, $event)"
                                [title]="'Filter by ' + formatTag(tag)"
                              >
                                {{ formatTag(tag) }}
                              </button>
                            }
                          </div>
                        }
                      </div>

                      <div class="card-actions">
                        <a [routerLink]="['/player', article.id, 'detail']" (click)="$event.stopPropagation()">
                          <app-neu-button size="sm" [round]="true" title="Manage script" aria-label="Manage script">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="action-icon">
                              <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931ZM19.5 7.125 16.875 4.5" />
                            </svg>
                          </app-neu-button>
                        </a>
                        <app-neu-button
                          size="sm"
                          [round]="true"
                          (click)="confirmDelete(article, $event)"
                          title="Delete script"
                          aria-label="Delete script"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="action-icon delete-icon">
                            <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                          </svg>
                        </app-neu-button>
                      </div>
                    </div>
                  </div>
                </app-neu-card>
              </div>
            }
          </div>
        }

        <div class="add-button-container">
          <a routerLink="/add">
            <app-neu-button [primary]="true" [round]="true" size="lg">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="add-icon">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Add New Script
            </app-neu-button>
          </a>
        </div>
      }

      @if (showDeleteModal()) {
        <div class="modal-overlay" (click)="cancelDelete()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <app-neu-card>
              <div class="modal-body">
                <h3 class="modal-title">Delete Script?</h3>
                <p class="modal-text">
                  Are you sure you want to delete
                  <strong>"{{ getDisplayTitle(articleToDelete()!) }}"</strong>?
                </p>
                <p class="modal-warning">This action cannot be undone.</p>
                <div class="modal-actions">
                  <app-neu-button (click)="cancelDelete()">Cancel</app-neu-button>
                  <app-neu-button [primary]="true" (click)="deleteArticle()">Delete</app-neu-button>
                </div>
              </div>
            </app-neu-card>
          </div>
        </div>
      }

      @if (showToast()) {
        <div class="toast" [class.show]="showToast()">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="toast-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
          {{ toastMessage() }}
        </div>
      }
    </div>
  `,
  styles: [`
    .library-container {
      max-width: 80rem;
      margin: 0 auto;
      padding: 2rem 1rem 4rem;
    }

    .library-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 2rem;
    }

    .header-copy {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      min-width: min(100%, 28rem);
    }

    .page-eyebrow {
      margin: 0;
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--primary);
    }

    .title-row {
      display: flex;
      align-items: baseline;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .page-title {
      font-size: 2.5rem;
      font-weight: 700;
      margin: 0;
      color: var(--text-primary);
    }

    .article-count {
      font-size: 1.25rem;
      color: var(--text-muted);
      font-weight: 400;
    }

    .page-description {
      margin: 0;
      color: var(--text-secondary);
      line-height: 1.7;
      max-width: 42rem;
    }

    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
    }

    .empty-icon {
      width: 4rem;
      height: 4rem;
      margin: 0 auto 1.5rem;
      color: var(--text-muted);
    }

    .empty-icon svg {
      width: 100%;
      height: 100%;
    }

    .empty-text {
      font-size: 1.25rem;
      margin-bottom: 0.5rem;
      color: var(--text-secondary);
    }

    .empty-hint {
      margin-bottom: 2rem;
      color: var(--text-muted);
    }

    .empty-state a {
      text-decoration: none;
    }

    .articles-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 2rem;
    }

    .article-card-wrapper {
      display: block;
      transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .article-card-wrapper:hover {
      transform: translateY(-8px);
    }

    .article-card {
      display: flex;
      flex-direction: column;
      height: 100%;
      min-height: 200px;
    }

    .article-link {
      display: block;
      text-decoration: none;
      color: inherit;
      flex: 1;
    }

    .article-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .article-title {
      font-size: 1.35rem;
      font-weight: 700;
      color: var(--text-primary);
      line-height: 1.3;
      margin: 0;
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }

    .mastery-badge {
      flex-shrink: 0;
      padding: 0.35rem 0.85rem;
      border-radius: 9999px;
      font-size: 0.8125rem;
      font-weight: 700;
      box-shadow: 4px 4px 8px var(--shadow-dark), -4px -4px 8px var(--shadow-light);
      border: 1px solid rgba(255, 255, 255, 0.1);
      transition: all 0.2s ease;
    }

    .mastery-high {
      background-color: var(--primary);
      color: #fff;
    }

    .mastery-medium {
      background-color: #f97316;
      color: #fff;
    }

    .mastery-low {
      background-color: #dc2626;
      color: #fff;
    }

    .mastery-none {
      background-color: var(--bg-element);
      color: var(--text-muted);
      box-shadow: inset 2px 2px 4px var(--shadow-dark), inset -2px -2px 4px var(--shadow-light);
    }

    .article-preview {
      font-size: 0.9375rem;
      color: var(--text-secondary);
      line-height: 1.65;
      margin-bottom: 1.25rem;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
    }

    .article-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 1.25rem;
      font-size: 0.8125rem;
      color: var(--text-muted);
      margin-bottom: 1.5rem;
    }

    .meta-time,
    .meta-practices {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .meta-icon {
      width: 1.1rem;
      height: 1.1rem;
      opacity: 0.7;
    }

    .article-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      margin-top: auto;
      padding-top: 1rem;
      border-top: 1px solid rgba(0, 0, 0, 0.05);
    }

    .article-tags-scroll {
      flex: 1;
      overflow: hidden;
      mask-image: linear-gradient(to right, black 85%, transparent);
    }

    .article-tags {
      display: flex;
      gap: 0.5rem;
      overflow-x: auto;
      scrollbar-width: none;
      padding-bottom: 0.25rem;
    }

    .article-tags::-webkit-scrollbar {
      display: none;
    }

    .article-tag {
      white-space: nowrap;
      padding: 0.3rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 700;
      background: rgba(15, 118, 110, 0.08);
      color: var(--primary);
      border: none;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .article-tag:hover {
      background: rgba(15, 118, 110, 0.15);
    }

    .article-tag.active {
      background: var(--primary);
      color: white;
    }

    .card-actions {
      display: flex;
      gap: 0.5rem;
      flex-shrink: 0;
    }

    .action-icon {
      width: 1.1rem;
      height: 1.1rem;
    }

    .delete-icon {
      color: #ef4444;
    }

    /* Tag Browser Styles */
    .tag-browser {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      margin-bottom: 2rem;
    }

    .tag-browser-header {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      align-items: flex-start;
      flex-wrap: wrap;
    }

    .tag-browser-copy {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .tag-browser-title {
      margin: 0;
      font-size: 0.85rem;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--primary);
    }

    .tag-browser-hint,
    .tag-empty-state {
      margin: 0;
      color: var(--text-secondary);
      line-height: 1.6;
      font-size: 0.95rem;
    }

    .tag-filter-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .tag-filter-chip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      width: 100%;
      border: none;
      border-radius: 1rem;
      padding: 0.9rem 1.25rem;
      padding-left: calc(1.25rem + (var(--tag-depth, 0) * 1.5rem));
      background: var(--bg-element);
      color: var(--text-primary);
      text-align: left;
      cursor: pointer;
      box-shadow: 4px 4px 8px var(--shadow-dark), -4px -4px 8px var(--shadow-light);
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
    }

    .tag-filter-chip::before {
      content: '';
      position: absolute;
      left: calc(1.25rem + (var(--tag-depth, 0) * 1.5rem) - 0.75rem);
      top: 50%;
      transform: translateY(-50%);
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: var(--primary);
      opacity: 0;
      transition: opacity 0.2s ease;
    }

    .tag-filter-chip[style*="--tag-depth"]:not([style*="--tag-depth: 0"])::before {
      opacity: 0.4;
    }

    .tag-filter-chip.active {
      color: white;
      background: var(--primary);
      box-shadow: inset 4px 4px 8px rgba(0,0,0,0.2);
    }

    .tag-filter-chip.active::before {
      background: white;
      opacity: 1;
    }

    .tag-filter-chip:not(.active):hover {
      transform: translateX(4px);
      color: var(--primary);
    }

    .tag-chip-text {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      min-width: 0;
    }

    .tag-chip-parent {
      color: var(--text-muted);
      font-size: 0.75rem;
      font-weight: 600;
    }

    .tag-filter-chip.active .tag-chip-parent {
      color: rgba(255, 255, 255, 0.7);
    }

    .tag-chip-label {
      font-size: 1rem;
      font-weight: 600;
    }

    .tag-chip-count {
      flex-shrink: 0;
      font-size: 0.85rem;
      font-weight: 700;
      padding: 0.25rem 0.6rem;
      border-radius: 0.5rem;
      background: rgba(0,0,0,0.05);
    }

    .tag-filter-chip.active .tag-chip-count {
      background: rgba(255,255,255,0.2);
    }

    .clear-filter-btn {
      border: none;
      background: transparent;
      color: var(--primary);
      font: inherit;
      font-weight: 700;
      cursor: pointer;
      font-size: 0.9rem;
      padding: 0.5rem;
      border-radius: 0.5rem;
    }

    .clear-filter-btn:hover {
      background: rgba(15, 118, 110, 0.05);
    }

    .filter-status {
      margin: -1rem 0 1.5rem;
      color: var(--text-secondary);
      font-size: 0.95rem;
      font-weight: 500;
    }

    .add-button-container {
      display: flex;
      justify-content: center;
      margin-top: 2rem;
    }

    .add-button-container a {
      text-decoration: none;
    }

    .add-icon {
      width: 1.25rem;
      height: 1.25rem;
    }

    .modal-overlay {
      position: fixed;
      inset: 0;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 100;
      padding: 1rem;
    }

    .modal-content {
      max-width: 400px;
      width: 100%;
    }

    .modal-body {
      text-align: center;
    }

    .modal-title {
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 1rem;
    }

    .modal-text {
      color: var(--text-secondary);
      margin-bottom: 0.5rem;
    }

    .modal-text strong {
      color: var(--text-primary);
    }

    .modal-warning {
      font-size: 0.875rem;
      color: var(--text-muted);
      margin-bottom: 1.5rem;
    }

    .modal-actions {
      display: flex;
      justify-content: center;
      gap: 1rem;
    }

    .toast {
      position: fixed;
      bottom: 2rem;
      left: 50%;
      transform: translateX(-50%);
      background-color: var(--bg-card);
      color: var(--text-primary);
      padding: 1rem 1.5rem;
      border-radius: 0.75rem;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
      display: flex;
      align-items: center;
      gap: 0.75rem;
      z-index: 200;
      animation: slideUp 0.3s ease;
    }

    .toast-icon {
      width: 1.25rem;
      height: 1.25rem;
      color: #16a34a;
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateX(-50%) translateY(1rem);
      }
      to {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
    }

    @media (max-width: 640px) {
      .page-title {
        font-size: 2rem;
      }

      .articles-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class LibraryComponent {
  private storageService = inject(StorageService);
  private aiService = inject(AIService);

  articles = signal<Article[]>([]);
  selectedTag = signal<string | null>(null);
  showDeleteModal = signal(false);
  articleToDelete = signal<Article | null>(null);
  isOrganizingTags = signal(false);
  showToast = signal(false);
  toastMessage = signal('');
  filteredArticles = computed(() => {
    const selectedTag = this.selectedTag();
    const articles = this.articles();

    if (!selectedTag) return articles;

    return articles.filter((article) =>
      article.tags.some((tag) => tagMatchesSelection(tag, selectedTag))
    );
  });
  tagOptions = computed(() => this.buildTagOptions(this.articles()));

  constructor() {
    this.storageService.getArticles().subscribe(articles => {
      // Sort by createdAt descending (newest first)
      const sorted = [...articles].sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      this.articles.set(sorted);

      const selectedTag = this.selectedTag();
      if (
        selectedTag &&
        !sorted.some((article) => article.tags.some((tag) => tagMatchesSelection(tag, selectedTag)))
      ) {
        this.selectedTag.set(null);
      }
    });
  }

  getArticleCountLabel(): string {
    const total = this.articles().length;
    const visible = this.filteredArticles().length;

    if (!this.selectedTag()) {
      return `(${total} ${total === 1 ? 'script' : 'scripts'})`;
    }

    return `(${visible} of ${total} scripts)`;
  }

  getDisplayTitle(article: Article): string {
    if (article.title && article.title.trim()) {
      return article.title;
    }
    const firstSentence = article.content.split(/[.!?。！？]/)[0]?.trim() ?? '';
    if (!firstSentence) {
      return 'Untitled script';
    }
    return firstSentence.length > 50 ? firstSentence.slice(0, 50) + '...' : firstSentence;
  }

  getPreview(content: string): string {
    return content.length > 150
      ? content.slice(0, 150) + '...'
      : content;
  }

  formatTag(tag: string): string {
    return formatTagLabel(tag);
  }

  formatLeafTag(tag: string): string {
    const leaf = tag.split('/').pop() ?? tag;
    return formatTagLabel(leaf);
  }

  formatAncestorTag(tag: string): string {
    const ancestor = tag.split('/').slice(0, -1).join('/');
    return formatTagLabel(ancestor);
  }

  selectTag(tag: string): void {
    this.selectedTag.set(tag);
  }

  clearTagFilter(): void {
    this.selectedTag.set(null);
  }

  filterByTag(tag: string, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.selectedTag.set(tag);
  }

  isTagActive(tag: string): boolean {
    const selectedTag = this.selectedTag();
    return selectedTag ? tagMatchesSelection(tag, selectedTag) : false;
  }

  organizeTags(): void {
    if (this.isOrganizingTags() || this.articles().length === 0) return;

    this.isOrganizingTags.set(true);

    this.aiService
      .organizeArticleTags(
        this.articles().map((article) => ({
          id: article.id,
          title: article.title,
          summary: article.summary,
          content: article.content,
          tags: article.tags,
        }))
      )
      .pipe(
        switchMap((result) => this.storageService.applyTagAssignments(result.assignments)),
        finalize(() => this.isOrganizingTags.set(false))
      )
      .subscribe({
        next: () => {
          this.showNotification('Tags organized successfully');
        },
        error: (error) => {
          console.error('Failed to organize tags:', error);
          this.showNotification('Failed to organize tags');
        },
      });
  }

  getMasteryScore(article: Article): number {
    if (article.practices.length === 0) return 0;
    const lastPractice = article.practices[article.practices.length - 1];
    return lastPractice.masteryScore;
  }

  getMasteryClass(article: Article): string {
    const score = this.getMasteryScore(article);
    if (article.practices.length === 0) return 'mastery-none';
    if (score >= 70) return 'mastery-high';
    if (score >= 40) return 'mastery-medium';
    return 'mastery-low';
  }

  getRelativeTime(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSecs < 60) return 'Just now';
    if (diffMins < 60) return `${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'} ago`;
    if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} ${Math.floor(diffDays / 7) === 1 ? 'week' : 'weeks'} ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  getFullDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  confirmDelete(article: Article, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.articleToDelete.set(article);
    this.showDeleteModal.set(true);
  }

  cancelDelete(): void {
    this.showDeleteModal.set(false);
    this.articleToDelete.set(null);
  }

  deleteArticle(): void {
    const article = this.articleToDelete();
    if (article) {
      this.storageService.deleteArticle(article.id).subscribe({
        next: () => {
          this.showDeleteModal.set(false);
          this.articleToDelete.set(null);
          this.showNotification('Script deleted successfully');
        },
        error: (error) => {
          console.error('Failed to delete article:', error);
          this.showDeleteModal.set(false);
          this.articleToDelete.set(null);
          this.showNotification('Failed to delete script');
        }
      });
    }
  }

  private buildTagOptions(articles: Article[]): TagFilterOption[] {
    const tagCounts = new Map<string, Set<string>>();

    for (const article of articles) {
      const prefixes = new Set<string>();
      for (const tag of article.tags) {
        for (const prefix of getTagPrefixes(tag)) {
          prefixes.add(prefix);
        }
      }

      for (const prefix of prefixes) {
        const current = tagCounts.get(prefix) ?? new Set<string>();
        current.add(article.id);
        tagCounts.set(prefix, current);
      }
    }

    return [...tagCounts.entries()]
      .map(([path, ids]) => ({
        path,
        depth: path.split('/').length - 1,
        count: ids.size,
      }))
      .sort((left, right) => this.compareTagPaths(left.path, right.path));
  }

  private compareTagPaths(left: string, right: string): number {
    const leftParts = left.split('/');
    const rightParts = right.split('/');
    const length = Math.min(leftParts.length, rightParts.length);

    for (let index = 0; index < length; index += 1) {
      const comparison = leftParts[index].localeCompare(rightParts[index], undefined, {
        numeric: true,
        sensitivity: 'base',
      });
      if (comparison !== 0) return comparison;
    }

    return leftParts.length - rightParts.length;
  }

  private showNotification(message: string): void {
    this.toastMessage.set(message);
    this.showToast.set(true);
    setTimeout(() => {
      this.showToast.set(false);
    }, 3000);
  }
}
