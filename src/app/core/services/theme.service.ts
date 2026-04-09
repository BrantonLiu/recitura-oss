import { Injectable, signal, computed } from '@angular/core';

export interface ThemeColors {
  primary: string;
  primaryHover: string;
  primaryLight: string;
  bgPage: string;
  bgCard: string;
  bgElement: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  shadowLight: string;
  shadowDark: string;
  success: string;
  warning: string;
  error: string;
}

export interface Theme {
  id: string;
  name: string;
  colors: ThemeColors;
}

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  // Default theme - Warm Earth
  private themes: Theme[] = [
    {
      id: 'warm-earth',
      name: '大地色系 (Warm Earth)',
      colors: {
        primary: '#8b7355',
        primaryHover: '#6b563f',
        primaryLight: '#a89070',
        bgPage: '#faf8f5',
        bgCard: '#faf8f5',
        bgElement: '#ebe4d6',
        textPrimary: '#2c2620',
        textSecondary: '#5c5045',
        textMuted: '#9a8a7a',
        shadowLight: '#ffffff',
        shadowDark: '#d4c8b8',
        success: '#2d7a3e',
        warning: '#b48a3e',
        error: '#c53d3d'
      }
    }
  ];

  activeTheme = signal<Theme>(this.themes[0]);

  // Generate CSS Variables based on the active theme
  cssVariables = computed(() => {
    const t = this.activeTheme().colors;
    return {
      '--primary': t.primary,
      '--primary-hover': t.primaryHover,
      '--primary-light': t.primaryLight,
      '--bg-page': t.bgPage,
      '--bg-card': t.bgCard,
      '--bg-element': t.bgElement,
      '--text-primary': t.textPrimary,
      '--text-secondary': t.textSecondary,
      '--text-muted': t.textMuted,
      '--shadow-light': t.shadowLight,
      '--shadow-dark': t.shadowDark,
      '--success': t.success,
      '--warning': t.warning,
      '--error': t.error,
    } as Record<string, string>;
  });

  setTheme(theme: Theme) {
    this.activeTheme.set(theme);
  }
}
