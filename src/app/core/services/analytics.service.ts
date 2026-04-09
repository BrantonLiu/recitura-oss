import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

interface AnalyticsEvent {
  category: string;
  action: string;
  label?: string;
  value?: number;
}

@Injectable({
  providedIn: 'root',
})
export class AnalyticsService {
  private initialized = false;
  private isProduction = environment.production;

  constructor() {
    this.init();
  }

  /**
   * Initialize Google Analytics
   */
  init(): void {
    if (this.isProduction && !this.initialized && environment.analytics.googleAnalyticsId) {
      // Load Google Analytics script
      const script = document.createElement('script');
      script.src = `https://www.googletagmanager.com/gtag/js?id=${environment.analytics.googleAnalyticsId}`;
      script.async = true;
      document.head.appendChild(script);

      // Initialize dataLayer
      (window as any).dataLayer = (window as any).dataLayer || [];

      this.gtag('js', new Date());
      this.gtag('config', environment.analytics.googleAnalyticsId);

      this.initialized = true;
      console.log('Analytics initialized');
    }
  }

  /**
   * Track a custom event
   */
  trackEvent(
    category: string,
    action: string,
    label?: string,
    value?: number
  ): void {
    if (!this.isProduction) {
      console.log('Analytics event:', { category, action, label, value });
      return;
    }

    if (this.initialized) {
      this.gtag('event', action, {
        event_category: category,
        event_label: label,
        value: value,
      });
    }
  }

  /**
   * Track page view
   */
  trackPageView(pageTitle: string, pagePath: string): void {
    if (!this.isProduction) {
      console.log('Page view:', { pageTitle, pagePath });
      return;
    }

    if (this.initialized) {
      this.gtag('event', 'page_view', {
        page_title: pageTitle,
        page_path: pagePath,
      });
    }
  }

  /**
   * Track errors
   */
  trackError(description: string, fatal?: boolean): void {
    if (this.initialized) {
      this.gtag('event', 'exception', {
        description: description,
        fatal: fatal || false,
      });
    }
  }

  /**
   * Track timing
   */
  trackTiming(category: string, variable: string, value: number, label?: string): void {
    if (this.initialized) {
      this.gtag('event', 'timing_complete', {
        name: variable,
        value: value,
        event_category: category,
        event_label: label,
      });
    }
  }

  // Private helper methods

  private gtag(...args: unknown[]): void {
    const dataLayer = (window as any).dataLayer;
    if (dataLayer) {
      dataLayer.push(args);
    }
  }
}

/**
 * Event constants for consistent tracking
 */
export const ANALYTICS_EVENTS = {
  // Article management
  ARTICLE_CREATED: { category: 'article', action: 'created' },
  ARTICLE_DELETED: { category: 'article', action: 'deleted' },
  ARTICLE_OPENED: { category: 'article', action: 'opened' },

  // AI features
  AI_TITLE_GENERATED: { category: 'ai', action: 'title_generated' },
  AI_TITLE_ACCEPTED: { category: 'ai', action: 'title_accepted' },
  AI_TITLE_REGENERATED: { category: 'ai', action: 'title_regenerated' },
  AI_ERROR: { category: 'ai', action: 'error' },

  // Practice
  PRACTICE_STARTED: { category: 'practice', action: 'started' },
  PRACTICE_COMPLETED: { category: 'practice', action: 'completed' },
  PRACTICE_ABANDONED: { category: 'practice', action: 'abandoned' },
  DIFFICULTY_CHANGED: { category: 'practice', action: 'difficulty_changed' },
  MASK_REGENERATED: { category: 'practice', action: 'mask_regenerated' },

  // Voice recognition
  VOICE_RECITE_STARTED: { category: 'voice', action: 'recite_started' },
  VOICE_RECITE_STOPPED: { category: 'voice', action: 'recite_stopped' },
  VOICE_ERROR: { category: 'voice', action: 'error' },

  // File import
  FILE_IMPORT_SUCCESS: { category: 'import', action: 'file_import_success' },
  FILE_IMPORT_ERROR: { category: 'import', action: 'file_import_error' },
  URL_IMPORT_SUCCESS: { category: 'import', action: 'url_import_success' },
  URL_IMPORT_ERROR: { category: 'import', action: 'url_import_error' },

  // UI interactions
  PEEK_USED: { category: 'ui', action: 'peek_used' },
  THEME_CHANGED: { category: 'ui', action: 'theme_changed' },
} as const;
