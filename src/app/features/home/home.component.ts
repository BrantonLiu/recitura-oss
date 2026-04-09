import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NeuCardComponent } from '../../shared/components/neu-card/neu-card.component';
import { NeuButtonComponent } from '../../shared/components/neu-button/neu-button.component';
import {
  OPEN_SOURCE_PROGRESS_URL,
  OPEN_SOURCE_PROMPT_URL,
  OPEN_SOURCE_REPO_LABEL,
  OPEN_SOURCE_REPO_URL,
  OPEN_SOURCE_SECURITY_URL,
} from '../../core/open-source-links';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, NeuCardComponent, NeuButtonComponent],
  template: `
    <div class="home-container" id="overview">
      <section class="hero-shell">
        <div class="hero-copy">
          <p class="hero-eyebrow">Open Source Reset</p>
          <h1 class="hero-title">Recitura is now a public memory-practice project, not a hosted app.</h1>
          <p class="hero-description">
            The product thesis stayed interesting, the hosted-tool value did not. This release
            turns Recitura into a GitHub-first package: a fixed-content memory practice prototype,
            a reusable build prompt, and a transparent record of what has been built versus what is
            still unfinished.
          </p>

          <div class="hero-actions">
            <a [href]="repoUrl" target="_blank" rel="noreferrer">
              <app-neu-button [primary]="true" [size]="'lg'">View GitHub Repo</app-neu-button>
            </a>
            <a [href]="promptUrl" target="_blank" rel="noreferrer">
              <app-neu-button [size]="'lg'">Open Core Prompt</app-neu-button>
            </a>
            <a href="#progress">
              <app-neu-button [size]="'lg'">See Progress</app-neu-button>
            </a>
          </div>

          <div class="hero-chips">
            <span class="hero-chip">Fixed-content memory drills</span>
            <span class="hero-chip">Prompt pack included</span>
            <span class="hero-chip">Clean-history repo release</span>
          </div>
        </div>

        <app-neu-card>
          <div class="workflow-panel">
            <p class="workflow-kicker">What ships now</p>
            <div class="workflow-step">
              <span class="workflow-index">01</span>
              <div>
                <p class="workflow-title">Prompt Pack</p>
                <p class="workflow-copy">
                  A reusable prompt that can rebuild the core fixed-content memory tool in another
                  coding agent or stack.
                </p>
              </div>
            </div>
            <div class="workflow-step">
              <span class="workflow-index">02</span>
              <div>
                <p class="workflow-title">Working Codebase</p>
                <p class="workflow-copy">
                  Angular frontend, Express backend, contracts, domain logic, Supabase work, and
                  design docs are published as a reference implementation.
                </p>
              </div>
            </div>
            <div class="workflow-step">
              <span class="workflow-index">03</span>
              <div>
                <p class="workflow-title">Clean Release Path</p>
                <p class="workflow-copy">
                  No direct hosting, no inherited git history, and no checked-in runtime secrets in
                  the public repo.
                </p>
              </div>
            </div>
          </div>
        </app-neu-card>
      </section>

      <section class="signal-section" id="open-source">
        <div class="section-copy">
          <p class="section-eyebrow">Open-Source Layers</p>
          <h2 class="section-title">Two public assets, one honest project surface.</h2>
          <p class="section-description">
            The landing page explains the project. The repo carries both the prompt asset and the
            in-progress engineering work, with the unfinished parts called out instead of hidden.
          </p>
        </div>

        <div class="signal-grid">
          <app-neu-card>
            <div class="signal-card">
              <p class="signal-title">Layer 1, Prompt Pack</p>
              <p class="signal-copy">
                Publish a build prompt that recreates the core memory-tool slice: intake, masking,
                typed recall, peek, remask, summary, and session history.
              </p>
              <a class="signal-link" [href]="promptUrl" target="_blank" rel="noreferrer">
                Prompt file
              </a>
            </div>
          </app-neu-card>

          <app-neu-card>
            <div class="signal-card">
              <p class="signal-title">Layer 2, Working Codebase</p>
              <p class="signal-copy">
                Open the current Angular, Express, worker, Supabase, contract, and domain work with
                clear notes on what is stable, experimental, or still incomplete.
              </p>
              <a class="signal-link" [href]="progressUrl" target="_blank" rel="noreferrer">
                Progress doc
              </a>
            </div>
          </app-neu-card>

          <app-neu-card>
            <div class="signal-card">
              <p class="signal-title">Release Guardrail</p>
              <p class="signal-copy">
                Publish from a fresh repo only. Local runtime secrets and private sample data stay
                out of the public export.
              </p>
              <a class="signal-link" [href]="securityUrl" target="_blank" rel="noreferrer">
                Security notes
              </a>
            </div>
          </app-neu-card>
        </div>
      </section>

      <section class="status-section" id="progress">
        <div class="section-copy">
          <p class="section-eyebrow">Project Status</p>
          <h2 class="section-title">What is done, what is usable, what still needs work.</h2>
          <p class="section-description">
            This repo should read like an honest engineering log, not a polished product claim.
          </p>
        </div>

        <div class="status-grid">
          <app-neu-card>
            <div class="status-card">
              <p class="status-title">Completed</p>
              <ul class="status-list">
                @for (item of completedItems; track item) {
                  <li>{{ item }}</li>
                }
              </ul>
            </div>
          </app-neu-card>

          <app-neu-card>
            <div class="status-card">
              <p class="status-title">In Progress</p>
              <ul class="status-list">
                @for (item of inProgressItems; track item) {
                  <li>{{ item }}</li>
                }
              </ul>
            </div>
          </app-neu-card>

          <app-neu-card>
            <div class="status-card">
              <p class="status-title">Next / Not Shipping</p>
              <ul class="status-list">
                @for (item of nextItems; track item) {
                  <li>{{ item }}</li>
                }
              </ul>
            </div>
          </app-neu-card>
        </div>
      </section>

      <section class="repo-section">
        <app-neu-card>
          <div class="repo-card">
            <div>
              <p class="workflow-kicker">GitHub-first delivery</p>
              <h2 class="section-title repo-title">The public entry point is the repo, not a hosted workflow.</h2>
              <p class="section-description">
                Use the GitHub repo for source, prompt, docs, and release notes. Keep the landing
                page small. Keep the claims honest. Keep the history clean.
              </p>
            </div>

            <div class="repo-actions">
              <a [href]="repoUrl" target="_blank" rel="noreferrer">
                <app-neu-button [primary]="true" [size]="'lg'">Open {{ repoLabel }}</app-neu-button>
              </a>
              <a [href]="securityUrl" target="_blank" rel="noreferrer">
                <app-neu-button [size]="'lg'">Read Security Notes</app-neu-button>
              </a>
            </div>
          </div>
        </app-neu-card>
      </section>
    </div>
  `,
  styles: [`
    .home-container {
      max-width: 78rem;
      margin: 0 auto;
      padding: 2.5rem 1rem 4rem;
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    app-neu-card {
      display: block;
      height: 100%;
    }

    .hero-shell {
      position: relative;
      display: grid;
      grid-template-columns: minmax(0, 1.3fr) minmax(20rem, 0.9fr);
      gap: 1.5rem;
      align-items: stretch;
      overflow: hidden;
      padding: 1rem 0;
    }

    .hero-shell::before {
      content: '';
      position: absolute;
      top: -2rem;
      left: 15%;
      width: 24rem;
      height: 24rem;
      border-radius: 9999px;
      background: radial-gradient(circle, rgba(15, 118, 110, 0.18) 0%, rgba(15, 118, 110, 0) 72%);
      pointer-events: none;
      filter: blur(8px);
    }

    .hero-copy,
    .workflow-panel,
    .signal-card,
    .status-card,
    .repo-card {
      position: relative;
      z-index: 1;
    }

    .hero-copy {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 1rem;
      padding: 1.5rem 0;
      max-width: 42rem;
    }

    .hero-eyebrow,
    .section-eyebrow,
    .workflow-kicker {
      margin: 0;
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--primary);
    }

    .hero-title {
      margin: 0;
      font-size: clamp(2.75rem, 5.5vw, 4.6rem);
      line-height: 1.02;
      letter-spacing: -0.04em;
      color: var(--text-primary);
    }

    .hero-description {
      margin: 0;
      font-size: 1.1rem;
      color: var(--text-secondary);
      line-height: 1.8;
      max-width: 36rem;
    }

    .hero-actions {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .hero-actions a {
      text-decoration: none;
    }

    .hero-chips {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .hero-chip {
      display: inline-flex;
      align-items: center;
      min-height: 2.4rem;
      padding: 0.55rem 0.9rem;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.32);
      box-shadow: inset 2px 2px 4px var(--shadow-dark), inset -2px -2px 4px var(--shadow-light);
      color: var(--text-secondary);
      font-size: 0.88rem;
      font-weight: 600;
    }

    .workflow-panel {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      height: 100%;
      justify-content: center;
    }

    .workflow-step {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 0.9rem;
      align-items: flex-start;
      padding: 1rem 0;
      border-top: 1px solid rgba(15, 23, 42, 0.08);
    }

    .workflow-step:first-of-type {
      border-top: none;
      padding-top: 0.25rem;
    }

    .workflow-index {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.4rem;
      height: 2.4rem;
      border-radius: 9999px;
      background: rgba(15, 118, 110, 0.12);
      color: var(--primary);
      font-size: 0.8rem;
      font-weight: 800;
      letter-spacing: 0.08em;
    }

    .workflow-title,
    .signal-title {
      margin: 0;
      font-size: 1.05rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .workflow-copy,
    .section-description,
    .signal-copy {
      margin: 0;
      color: var(--text-secondary);
      line-height: 1.7;
    }

    .signal-section {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .status-section,
    .repo-section {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .section-copy {
      max-width: 38rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .section-title {
      margin: 0;
      font-size: clamp(1.8rem, 3vw, 2.6rem);
      line-height: 1.08;
      color: var(--text-primary);
    }

    .signal-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1rem;
    }

    .status-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1rem;
    }

    .signal-card {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      min-height: 100%;
    }

    .signal-link {
      color: var(--primary);
      font-weight: 700;
      text-decoration: none;
    }

    .signal-link:hover {
      text-decoration: underline;
    }

    .status-card {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      min-height: 100%;
    }

    .status-title {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .status-list {
      margin: 0;
      padding-left: 1.1rem;
      color: var(--text-secondary);
      line-height: 1.75;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
    }

    .repo-card {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 1.5rem;
      align-items: center;
    }

    .repo-title {
      max-width: 34rem;
    }

    .repo-actions {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      justify-content: flex-end;
    }

    .repo-actions a {
      text-decoration: none;
    }

    @media (max-width: 900px) {
      .hero-shell,
      .signal-grid,
      .status-grid,
      .repo-card {
        grid-template-columns: 1fr;
      }

      .hero-copy {
        max-width: none;
      }

      .repo-actions {
        justify-content: flex-start;
      }
    }

    @media (max-width: 640px) {
      .home-container {
        padding: 1.5rem 0.75rem 3rem;
      }

      .hero-actions {
        flex-direction: column;
      }

      .hero-actions a,
      .hero-actions app-neu-button,
      .repo-actions a,
      .repo-actions app-neu-button {
        width: 100%;
      }
    }
  `]
})
export class HomeComponent {
  repoUrl = OPEN_SOURCE_REPO_URL;
  repoLabel = OPEN_SOURCE_REPO_LABEL;
  promptUrl = OPEN_SOURCE_PROMPT_URL;
  progressUrl = OPEN_SOURCE_PROGRESS_URL;
  securityUrl = OPEN_SOURCE_SECURITY_URL;

  completedItems = [
    'Warm neumorphic design system and Angular shell.',
    'Article intake, library, detail, and typed practice prototype.',
    'Express backend, local file repository, worker proxy, and shared contracts.',
    'Supabase auth, profile, and storage integration work in source.',
    'Spec, architecture, and product-positioning docs preserved for reference.',
  ];

  inProgressItems = [
    'Clarifying the product from hosted tool to open-source memory toolkit.',
    'Separating stable code, experiments, and unfinished platform work in docs.',
    'Preparing a clean-history repo export without local secrets or sample data.',
  ];

  nextItems = [
    'Publish from a separate GitHub repository, not from the current history.',
    'Rotate local 302AI and Supabase keys before any public release.',
    'Tighten the runnable open-source setup and trim accidental repo baggage.',
    'Decide whether the project stays a reference implementation or grows again.',
  ];
}
