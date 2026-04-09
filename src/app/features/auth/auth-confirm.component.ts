import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NeuButtonComponent } from '../../shared/components/neu-button/neu-button.component';
import { NeuCardComponent } from '../../shared/components/neu-card/neu-card.component';
import {
  AuthService,
  isValidEmailOtpToken,
  normalizeEmailOtpToken,
  sanitizeAuthNextPath,
} from '../../core/services/auth.service';

@Component({
  selector: 'app-auth-confirm',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, NeuButtonComponent, NeuCardComponent],
  template: `
    <section class="confirm-shell">
      <app-neu-card>
        <div class="confirm-panel">
          <p class="eyebrow">Recitura Account</p>

          @if (status() === 'verifying') {
            <h1 class="title">Confirming your email</h1>
            <p class="copy">
              We are securing your session and preparing your rehearsal workspace.
            </p>
          } @else if (status() === 'success') {
            <h1 class="title">Email confirmed</h1>
            <p class="copy">{{ detail() }}</p>
          } @else if (status() === 'form') {
            <h1 class="title">Enter your confirmation code</h1>
            <p class="copy">
              Some mail providers are aggressive about blocking long tokenized links. Enter the
              verification code from your email and we will finish confirmation in this browser.
            </p>

            <form class="form" (ngSubmit)="submitCode()">
              <label class="label" for="confirm-email">Email</label>
              <input
                id="confirm-email"
                name="email"
                type="email"
                [(ngModel)]="email"
                class="input"
                autocomplete="email"
                placeholder="you@example.com"
                required
              />

              <label class="label" for="confirm-code">Verification code</label>
              <input
                id="confirm-code"
                name="code"
                type="text"
                [(ngModel)]="code"
                class="input input-code"
                inputmode="numeric"
                autocomplete="one-time-code"
                maxlength="10"
                placeholder="123456"
                required
              />

              @if (formError()) {
                <p class="message error">{{ formError() }}</p>
              }

              <app-neu-button [primary]="true" type="submit" [disabled]="submitting()">
                {{ submitting() ? 'Verifying...' : 'Confirm email' }}
              </app-neu-button>
            </form>

            <div class="actions">
              <a routerLink="/" class="back-link">Back to sign in</a>
            </div>
          } @else {
            <h1 class="title">Confirmation link unavailable</h1>
            <p class="copy">{{ detail() }}</p>
            <div class="actions">
              <app-neu-button [primary]="true" routerLink="/">
                Return to sign in
              </app-neu-button>
            </div>
          }
        </div>
      </app-neu-card>
    </section>
  `,
  styles: [`
    .confirm-shell {
      min-height: calc(100vh - 4rem);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem 1rem 4rem;
    }

    .confirm-panel {
      width: min(100%, 28rem);
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .eyebrow {
      margin: 0;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--primary);
    }

    .title {
      margin: 0;
      font-size: 2rem;
      line-height: 1.15;
      color: var(--text-primary);
    }

    .copy {
      margin: 0;
      color: var(--text-secondary);
      line-height: 1.7;
    }

    .actions {
      padding-top: 0.5rem;
    }

    .form {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .label {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-secondary);
      margin-top: 0.25rem;
    }

    .input {
      width: 100%;
      padding: 0.9rem 1rem;
      border-radius: 0.85rem;
      border: 1px solid transparent;
      background: var(--bg-element);
      color: var(--text-primary);
      box-shadow: inset 3px 3px 6px var(--shadow-dark), inset -3px -3px 6px var(--shadow-light);
      font: inherit;
      outline: none;
    }

    .input:focus {
      border-color: var(--primary-light);
    }

    .input-code {
      letter-spacing: 0.28em;
      text-align: center;
      font-weight: 700;
    }

    .message {
      margin: 0.2rem 0;
      font-size: 0.875rem;
      line-height: 1.6;
    }

    .message.error {
      color: #dc2626;
    }

    .back-link {
      color: var(--primary);
      text-decoration: none;
      font-weight: 600;
    }
  `],
})
export class AuthConfirmComponent {
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  status = signal<'verifying' | 'success' | 'form' | 'error'>('verifying');
  detail = signal('Checking your confirmation link...');
  formError = signal('');
  submitting = signal(false);

  email = '';
  code = '';

  constructor() {
    void this.processConfirmation();
  }

  private async processConfirmation(): Promise<void> {
    try {
      await this.authService.init();

      if (this.authService.session()) {
        await this.finishSuccessfully();
        return;
      }

      const tokenHash = this.route.snapshot.queryParamMap.get('token_hash');
      const type = this.route.snapshot.queryParamMap.get('type');
      const email = this.route.snapshot.queryParamMap.get('email')?.trim() ?? '';

      this.email = email;

      if (!tokenHash) {
        this.status.set('form');
        this.detail.set('Enter the code from your email to finish confirming this account.');
        return;
      }

      await this.authService.confirmEmailLink(tokenHash, type);
      await this.finishSuccessfully();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'We could not confirm this email. Request a fresh verification email and try again.';
      this.status.set('error');
      this.detail.set(message);
    }
  }

  async submitCode(): Promise<void> {
    const email = this.email.trim();
    const code = normalizeEmailOtpToken(this.code);

    if (!email || !code) {
      this.formError.set('Enter the same email address and the verification code from your confirmation email.');
      return;
    }

    if (!isValidEmailOtpToken(code)) {
      this.formError.set('Enter the numeric verification code from your email. Recitura accepts 6 to 10 digits.');
      return;
    }

    this.formError.set('');
    this.submitting.set(true);
    this.status.set('verifying');

    try {
      await this.authService.confirmEmailCode(email, code, 'email');
      await this.finishSuccessfully();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'We could not verify that code. Request a fresh email and try again.';
      this.status.set('form');
      this.formError.set(message);
    } finally {
      this.submitting.set(false);
    }
  }

  private async finishSuccessfully(): Promise<void> {
    this.status.set('success');
    this.detail.set('Your account is ready. Redirecting you back to Recitura now...');

    const nextPath = sanitizeAuthNextPath(this.route.snapshot.queryParamMap.get('next'));

    await new Promise((resolve) => window.setTimeout(resolve, 900));
    await this.router.navigateByUrl(nextPath);
  }
}
