import { Injectable, computed, signal } from '@angular/core';
import {
  createClient,
  type EmailOtpType,
  type Session,
  type SupabaseClient,
  type User,
} from '@supabase/supabase-js';

type RuntimeConfig = {
  authEnabled: boolean;
  storageBucket: string;
  supabasePublishableKey: string;
  supabaseUrl: string;
};

const DEFAULT_POST_AUTH_PATH = '/';
const DEFAULT_EMAIL_OTP_TYPE: EmailOtpType = 'email';
export const MIN_EMAIL_OTP_LENGTH = 6;
export const MAX_EMAIL_OTP_LENGTH = 10;

export function buildAuthStorageKey(supabaseUrl: string): string {
  try {
    return `recitura.auth.${new URL(supabaseUrl).host}`;
  } catch {
    return 'recitura.auth';
  }
}

export function normalizeEmailOtpType(value: string | null | undefined): EmailOtpType {
  switch (value) {
    case 'email':
    case 'recovery':
    case 'invite':
    case 'email_change':
      return value;
    default:
      return DEFAULT_EMAIL_OTP_TYPE;
  }
}

export function sanitizeAuthNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return DEFAULT_POST_AUTH_PATH;
  }

  return value;
}

export function normalizeEmailOtpToken(value: string | null | undefined): string {
  return (value ?? '').replace(/\D+/g, '');
}

export function isValidEmailOtpToken(value: string | null | undefined): boolean {
  const token = normalizeEmailOtpToken(value);
  return token.length >= MIN_EMAIL_OTP_LENGTH && token.length <= MAX_EMAIL_OTP_LENGTH;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private client: SupabaseClient | null = null;
  private initPromise: Promise<void> | null = null;

  initialized = signal(false);
  authEnabled = signal(false);
  session = signal<Session | null>(null);
  storageBucket = signal('user-assets');
  user = computed<User | null>(() => this.session()?.user ?? null);

  async init(): Promise<void> {
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = this.loadAndInitializeClient();
    return this.initPromise;
  }

  async signIn(email: string, password: string): Promise<void> {
    await this.init();
    const client = this.getRequiredClient();
    const { error } = await client.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
  }

  async signUp(email: string, password: string): Promise<void> {
    await this.init();
    const client = this.getRequiredClient();
    const { error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: {
          app_name: 'Recitura',
        },
        emailRedirectTo: this.getEmailConfirmationUrl(),
      },
    });

    if (error) throw error;
  }

  async resendSignUpConfirmation(email: string): Promise<void> {
    await this.init();
    const client = this.getRequiredClient();
    const { error } = await client.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: this.getEmailConfirmationUrl(),
      },
    });

    if (error) throw error;
  }

  async signOut(): Promise<void> {
    if (!this.client) return;
    const { error } = await this.client.auth.signOut();
    if (error) throw error;
  }

  async getAccessToken(): Promise<string | null> {
    await this.init();
    if (!this.client) return null;
    const { data } = await this.client.auth.getSession();
    return data.session?.access_token ?? null;
  }

  getClient(): SupabaseClient | null {
    return this.client;
  }

  getEmailConfirmationUrl(nextPath = DEFAULT_POST_AUTH_PATH): string {
    const url = new URL('/auth/confirm', window.location.origin);
    const next = sanitizeAuthNextPath(nextPath);

    if (next !== DEFAULT_POST_AUTH_PATH) {
      url.searchParams.set('next', next);
    }

    return url.toString();
  }

  getAuthHostLabel(): string {
    return window.location.host;
  }

  async confirmEmailLink(tokenHash: string, type: string | null | undefined): Promise<void> {
    await this.init();
    const client = this.getRequiredClient();
    const { error } = await client.auth.verifyOtp({
      token_hash: tokenHash,
      type: normalizeEmailOtpType(type),
    });

    if (error) throw error;

    const {
      data: { session },
    } = await client.auth.getSession();

    this.session.set(session);
  }

  async confirmEmailCode(
    email: string,
    token: string,
    type: string | null | undefined = DEFAULT_EMAIL_OTP_TYPE
  ): Promise<void> {
    await this.init();
    const client = this.getRequiredClient();
    const normalizedToken = normalizeEmailOtpToken(token);
    const { error } = await client.auth.verifyOtp({
      email,
      token: normalizedToken,
      type: normalizeEmailOtpType(type),
    });

    if (error) throw error;

    const {
      data: { session },
    } = await client.auth.getSession();

    this.session.set(session);
  }

  private async loadAndInitializeClient(): Promise<void> {
    try {
      const response = await fetch('/api/config');
      if (!response.ok) {
        throw new Error(`Failed to load runtime config: ${response.status}`);
      }

      const config = (await response.json()) as RuntimeConfig;
      this.authEnabled.set(config.authEnabled);
      this.storageBucket.set(config.storageBucket || 'user-assets');

      if (!config.authEnabled || !config.supabaseUrl || !config.supabasePublishableKey) {
        this.initialized.set(true);
        return;
      }

      this.client = createClient(config.supabaseUrl, config.supabasePublishableKey, {
        auth: {
          autoRefreshToken: true,
          detectSessionInUrl: true,
          persistSession: true,
          storageKey: buildAuthStorageKey(config.supabaseUrl),
        },
      });

      const {
        data: { session },
      } = await this.client.auth.getSession();

      this.session.set(session);
      this.client.auth.onAuthStateChange((_event, nextSession) => {
        this.session.set(nextSession);
      });
    } catch (error) {
      console.error('Failed to initialize Supabase auth:', error);
      this.authEnabled.set(false);
      this.session.set(null);
    } finally {
      this.initialized.set(true);
    }
  }

  private getRequiredClient(): SupabaseClient {
    if (!this.client) {
      throw new Error('Supabase client has not been initialized.');
    }

    return this.client;
  }
}
