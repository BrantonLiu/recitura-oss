import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NeuCardComponent } from './components/neu-card.component';
import { NeuButtonComponent } from './components/neu-button.component';
import { NeuInputComponent } from './components/neu-input.component';

interface Theme {
  id: string;
  name: string;
  colors: {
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
  };
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, NeuCardComponent, NeuButtonComponent, NeuInputComponent],
  templateUrl: './app.component.html',
  styles: [`
    :host {
      display: block;
      height: 100%;
    }
  `]
})
export class AppComponent {
  themes: Theme[] = [
    {
      id: 'warm-earth',
      name: '大地色系 (Warm Earth)',
      colors: {
        primary: '#8b7355', primaryHover: '#6b563f', primaryLight: '#a89070',
        bgPage: '#faf8f5', bgCard: '#f5f1e8', bgElement: '#ebe4d6',
        textPrimary: '#2c2620', textSecondary: '#5c5045', textMuted: '#9a8a7a',
        shadowLight: '#ffffff', shadowDark: '#d4c8b8',
        success: '#2d7a3e', warning: '#b48a3e', error: '#c53d3d'
      }
    },
    {
      id: 'night-study',
      name: '深邃夜空 (Night Study)',
      colors: {
        primary: '#7c7ff8', primaryHover: '#5a5fd6', primaryLight: '#9ea2ff',
        bgPage: '#1a1b26', bgCard: '#24283b', bgElement: '#2e3c5a',
        textPrimary: '#e0e6f0', textSecondary: '#a0a8c0', textMuted: '#6a7080',
        shadowLight: '#3a4b6e', shadowDark: '#0f111a',
        success: '#4ade80', warning: '#fbbf24', error: '#f87171'
      }
    },
    {
      id: 'fresh-morning',
      name: '清新晨光 (Fresh Morning)',
      colors: {
        primary: '#0d9488', primaryHover: '#0f766e', primaryLight: '#14b8a6',
        bgPage: '#f0fdfa', bgCard: '#ffffff', bgElement: '#ccfbf1',
        textPrimary: '#134e4a', textSecondary: '#57606f', textMuted: '#94a3b8',
        shadowLight: '#ffffff', shadowDark: '#bcead8',
        success: '#059669', warning: '#d97706', error: '#dc2626'
      }
    },
    {
      id: 'pure-monochrome',
      name: '极简灰阶 (Monochrome)',
      colors: {
        primary: '#4b5563', primaryHover: '#374151', primaryLight: '#6b7280',
        bgPage: '#fafafa', bgCard: '#ffffff', bgElement: '#f3f4f6',
        textPrimary: '#111827', textSecondary: '#4b5563', textMuted: '#9ca3af',
        shadowLight: '#ffffff', shadowDark: '#d1d5db',
        success: '#374151', warning: '#6b7280', error: '#9ca3af'
      }
    },
    {
      id: 'academic-muted',
      name: '莫兰迪学术 (Academic)',
      colors: {
        primary: '#5b8a8a', primaryHover: '#4a7070', primaryLight: '#6b9a9a',
        bgPage: '#f7f9f8', bgCard: '#ffffff', bgElement: '#e8ece9',
        textPrimary: '#1f2937', textSecondary: '#4b5563', textMuted: '#9ca3af',
        shadowLight: '#ffffff', shadowDark: '#d1d5db',
        success: '#6b9080', warning: '#c9a66b', error: '#c1666b'
      }
    },
    {
      id: 'forest-library',
      name: '森林书院 (Forest Library)',
      colors: {
        primary: '#059669', primaryHover: '#047857', primaryLight: '#10b981',
        bgPage: '#f0fdf4', bgCard: '#ffffff', bgElement: '#dcfce7',
        textPrimary: '#14532d', textSecondary: '#3f6212', textMuted: '#6b7280',
        shadowLight: '#ffffff', shadowDark: '#bbf7d0',
        success: '#059669', warning: '#d97706', error: '#dc2626'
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
    };
  });

  setTheme(theme: Theme) {
    this.activeTheme.set(theme);
  }
}
