import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NeuButtonComponent } from '../../shared/components/neu-button/neu-button.component';
import { NeuCardComponent } from '../../shared/components/neu-card/neu-card.component';
import {
  AuthService,
  isValidEmailOtpToken,
  normalizeEmailOtpToken,
} from '../../core/services/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule, NeuButtonComponent, NeuCardComponent],
  template: `
    <div class="auth-shell">
      <app-neu-card>
        <div class="auth-panel">
          <p class="eyebrow">Recitura Account</p>
          <h1 class="title">Sign in to your rehearsal workspace</h1>
          <p class="description">
            Your scripts, session history, settings, and private uploads now live in Supabase.
          </p>

          <div class="mode-switch">
            <button
              type="button"
              class="mode-button"
              [class.active]="mode() === 'sign-in'"
              (click)="setMode('sign-in')"
            >
              Sign In
            </button>
            <button
              type="button"
              class="mode-button"
              [class.active]="mode() === 'sign-up'"
              (click)="setMode('sign-up')"
            >
              Create Account
            </button>
          </div>

          <form class="form" (ngSubmit)="submit()">
            <label class="label" for="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              [(ngModel)]="email"
              class="input"
              placeholder="you@example.com"
              required
            />

            <label class="label" for="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              [(ngModel)]="password"
              class="input"
              placeholder="At least 6 characters"
              required
              minlength="6"
            />

            @if (errorMessage()) {
              <p class="message error">{{ errorMessage() }}</p>
            }

            @if (infoMessage()) {
              <p class="message info">{{ infoMessage() }}</p>
            }

            <app-neu-button [primary]="true" type="submit" [disabled]="submitting()">
              {{ submitting() ? 'Please wait...' : mode() === 'sign-in' ? 'Sign In' : 'Create Account' }}
            </app-neu-button>

            @if (pendingConfirmationEmail() || showOtpEntry()) {
              <div class="otp-panel animate-in">
                <p class="otp-copy">
                  Enter the confirmation code from your email to finish verification in this browser.
                </p>

                <label class="label" for="confirmation-code">Confirmation code</label>
                <input
                  id="confirmation-code"
                  name="confirmationCode"
                  type="text"
                  [(ngModel)]="confirmationCode"
                  class="input input-code"
                  inputmode="numeric"
                  autocomplete="one-time-code"
                  maxlength="10"
                  placeholder="123456"
                  (keydown.enter)="confirmPendingCode(); $event.preventDefault()"
                />

                <div class="otp-actions">
                  <app-neu-button type="button" [disabled]="submitting()" (click)="confirmPendingCode()">
                    {{ submitting() ? 'Please wait...' : 'Confirm with code' }}
                  </app-neu-button>

                  <button
                    type="button"
                    class="resend-button"
                    (click)="resendConfirmation()"
                    [disabled]="submitting()"
                  >
                    Resend confirmation email
                  </button>
                </div>
              </div>
            } @else {
              <div class="otp-toggle">
                <button type="button" class="text-button" (click)="showOtpEntry.set(true)">
                  Already have a confirmation code?
                </button>
              </div>
            }

            <p class="footnote">
              Confirmation returns to {{ authService.getAuthHostLabel() }} and keeps you signed in on this browser.
            </p>
          </form>
        </div>
      </app-neu-card>
    </div>
  `,
  styles: [`
    .auth-shell {
      min-height: calc(100vh - 4rem);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem 1rem 4rem;
    }

    .auth-panel {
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

    .description {
      margin: 0;
      color: var(--text-secondary);
      line-height: 1.7;
    }

    .mode-switch {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.5rem;
      padding: 0.35rem;
      border-radius: 1rem;
      background: rgba(255, 255, 255, 0.22);
      box-shadow: inset 2px 2px 4px var(--shadow-dark), inset -2px -2px 4px var(--shadow-light);
    }

    .mode-button {
      appearance: none;
      border: 0;
      background: transparent;
      color: var(--text-secondary);
      padding: 0.8rem 1rem;
      border-radius: 0.8rem;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .mode-button.active {
      background: rgba(255, 255, 255, 0.72);
      color: var(--text-primary);
      box-shadow: 2px 2px 4px var(--shadow-dark), -2px -2px 4px var(--shadow-light);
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

    .message {
      margin: 0.2rem 0;
      font-size: 0.875rem;
      line-height: 1.6;
    }

    .message.error {
      color: #dc2626;
    }

    .message.info {
      color: #0f766e;
    }

    .resend-button {
      appearance: none;
      border: 0;
      background: transparent;
      color: var(--primary);
      font: inherit;
      font-size: 0.95rem;
      font-weight: 600;
      padding: 0.2rem 0;
      text-align: left;
      cursor: pointer;
    }

    .resend-button:disabled {
      opacity: 0.6;
      cursor: wait;
    }

    .otp-panel {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding: 1.25rem;
      border-radius: 1rem;
      background: rgba(255, 255, 255, 0.45);
      box-shadow: inset 2px 2px 4px var(--shadow-dark), inset -2px -2px 4px var(--shadow-light);
      margin-top: 0.5rem;
    }

    .animate-in {
      animation: fadeInSlide 0.4s ease-out forwards;
    }

    @keyframes fadeInSlide {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .otp-copy {
      margin: 0;
      color: var(--text-secondary);
      font-size: 0.9rem;
      line-height: 1.7;
    }

    .input-code {
      letter-spacing: 0.22em;
      text-align: center;
      font-weight: 700;
    }

    .otp-actions {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      align-items: flex-start;
    }

    .otp-toggle {
      display: flex;
      justify-content: center;
      margin-top: 0.5rem;
    }

    .text-button {
      appearance: none;
      background: transparent;
      border: 0;
      color: var(--primary);
      font: inherit;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      padding: 0.5rem;
    }

    .text-button:hover {
      text-decoration: underline;
    }

    .footnote {
      margin: 0.5rem 0 0;
      color: var(--text-muted);
      font-size: 0.82rem;
      line-height: 1.6;
      text-align: center;
    }
  `],
})
export class AuthComponent {
  authService = inject(AuthService);

  mode = signal<'sign-in' | 'sign-up'>('sign-in');
  submitting = signal(false);
  errorMessage = signal('');
  infoMessage = signal('');
  pendingConfirmationEmail = signal('');
  showOtpEntry = signal(false);

  email = '';
  password = '';
  confirmationCode = '';

  setMode(nextMode: 'sign-in' | 'sign-up'): void {
    this.mode.set(nextMode);
    this.errorMessage.set('');
    this.infoMessage.set('');

    if (nextMode === 'sign-in') {
      this.pendingConfirmationEmail.set('');
      this.confirmationCode = '';
      this.showOtpEntry.set(false);
    }
  }

  async submit(): Promise<void> {
    this.errorMessage.set('');
    this.infoMessage.set('');
    this.submitting.set(true);

    try {
      const email = this.email.trim();

      if (this.mode() === 'sign-in') {
        await this.authService.signIn(email, this.password);
      } else {
        await this.authService.signUp(email, this.password);
        this.pendingConfirmationEmail.set(email);
        this.infoMessage.set(
          `We sent a confirmation email to ${email}. Open the email, then either tap the Recitura link or enter the verification code in this browser to finish sign-in.`
        );
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Authentication failed.';
      const normalized = message.toLowerCase();

      if (this.mode() === 'sign-in' && normalized.includes('email not confirmed')) {
        const email = this.email.trim();
        this.pendingConfirmationEmail.set(email);
        this.infoMessage.set(
          `This account still needs email confirmation. Open the link we already sent to ${email}, or enter the verification code below.`
        );
      }

      this.errorMessage.set(message);
    } finally {
      this.submitting.set(false);
    }
  }

  async resendConfirmation(): Promise<void> {
    const email = (this.pendingConfirmationEmail() || this.email).trim();
    if (!email) {
      this.errorMessage.set('Enter your email address first so we know where to send the confirmation link.');
      return;
    }

    this.errorMessage.set('');
    this.infoMessage.set('');
    this.submitting.set(true);

    try {
      await this.authService.resendSignUpConfirmation(email);
      this.pendingConfirmationEmail.set(email);
      this.infoMessage.set(
        `A fresh confirmation email is on its way to ${email}. Use the clean Recitura link in that email, or type the verification code here if your mailbox blocks direct jumps.`
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'We could not resend the confirmation email.';
      this.errorMessage.set(message);
    } finally {
      this.submitting.set(false);
    }
  }

  async confirmPendingCode(): Promise<void> {
    const email = (this.pendingConfirmationEmail() || this.email).trim();
    const code = normalizeEmailOtpToken(this.confirmationCode);

    if (!email) {
      this.errorMessage.set('Enter your email address before confirming the verification code.');
      return;
    }

    if (!isValidEmailOtpToken(code)) {
      this.errorMessage.set('Enter the numeric verification code from your email. Recitura accepts 6 to 10 digits.');
      return;
    }

    this.errorMessage.set('');
    this.infoMessage.set('');
    this.submitting.set(true);

    try {
      await this.authService.confirmEmailCode(email, code, 'email');
      this.confirmationCode = '';
      this.pendingConfirmationEmail.set('');
      this.infoMessage.set('Email confirmed. Recitura is opening your synced workspace now.');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'We could not verify that confirmation code.';
      this.errorMessage.set(message);
    } finally {
      this.submitting.set(false);
    }
  }
}
