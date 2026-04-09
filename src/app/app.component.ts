import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/services/theme.service';
import { OPEN_SOURCE_REPO_LABEL, OPEN_SOURCE_REPO_URL } from './core/open-source-links';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  template: `
    <div class="app-wrapper" [style]="themeService.cssVariables()">
      <nav class="app-nav">
        <div class="nav-container">
          <a href="/" class="logo">Recitura</a>

          <div class="nav-links">
            <a href="#overview">Overview</a>
            <a href="#open-source">Open Source</a>
            <a href="#progress">Progress</a>
            <a [href]="repoUrl" target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </div>
      </nav>

      <main class="app-main">
        <router-outlet></router-outlet>
      </main>

      <footer class="app-footer">
        <p>Recitura is now shipped as an open-source memory practice project.</p>
        <p>
          Publish from a clean-history repo, then update the landing-page GitHub link to
          {{ repoLabel }}.
        </p>
      </footer>
    </div>
  `,
  styles: [`
    .app-wrapper {
      min-height: 100vh;
      background-color: var(--bg-page);
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      transition: background-color 0.3s ease;
    }

    .app-nav {
      position: sticky;
      top: 0;
      z-index: 20;
      padding: 1rem;
      background: rgba(250, 248, 245, 0.8);
      backdrop-filter: blur(18px);
    }

    .nav-container {
      max-width: 78rem;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .logo {
      font-size: 1.35rem;
      font-weight: 700;
      color: var(--text-primary);
      text-decoration: none;
      letter-spacing: -0.03em;
    }

    .logo:hover {
      color: var(--primary);
    }

    .nav-links {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      justify-content: flex-end;
    }

    .nav-links a {
      padding: 0.5rem 0.9rem;
      border-radius: 999px;
      color: var(--text-secondary);
      text-decoration: none;
      transition: all 0.3s ease;
      box-shadow: 3px 3px 6px transparent, -3px -3px 6px transparent;
    }

    .nav-links a:hover {
      color: var(--primary);
      background: var(--bg-card);
      box-shadow: 3px 3px 6px var(--shadow-dark), -3px -3px 6px var(--shadow-light);
    }

    .app-main {
      padding: 1rem;
    }

    .app-footer {
      padding: 0 1rem 2rem;
      text-align: center;
      font-size: 0.875rem;
      color: var(--text-muted);
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .app-footer p {
      margin: 0;
    }

    @media (max-width: 720px) {
      .app-nav {
        position: static;
      }

      .nav-container {
        justify-content: center;
      }

      .nav-links {
        justify-content: center;
      }
    }
  `]
})
export class AppComponent {
  repoUrl = OPEN_SOURCE_REPO_URL;
  repoLabel = OPEN_SOURCE_REPO_LABEL;

  constructor(public themeService: ThemeService) {
  }
}
