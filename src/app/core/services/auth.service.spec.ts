import {
  buildAuthStorageKey,
  isValidEmailOtpToken,
  MAX_EMAIL_OTP_LENGTH,
  MIN_EMAIL_OTP_LENGTH,
  normalizeEmailOtpToken,
  normalizeEmailOtpType,
  sanitizeAuthNextPath,
} from './auth.service';

describe('AuthService helpers', () => {
  it('builds a stable auth storage key from the Supabase host', () => {
    expect(buildAuthStorageKey('https://ziedzpwfkszuqncyryff.supabase.co')).toBe(
      'recitura.auth.ziedzpwfkszuqncyryff.supabase.co'
    );
  });

  it('falls back to a generic auth storage key when the URL is invalid', () => {
    expect(buildAuthStorageKey('not-a-url')).toBe('recitura.auth');
  });

  it('accepts only safe in-app next paths', () => {
    expect(sanitizeAuthNextPath('/library')).toBe('/library');
    expect(sanitizeAuthNextPath('https://example.com')).toBe('/');
    expect(sanitizeAuthNextPath('//evil.example.com')).toBe('/');
    expect(sanitizeAuthNextPath('')).toBe('/');
  });

  it('normalizes unsupported OTP types back to email', () => {
    expect(normalizeEmailOtpType('email')).toBe('email');
    expect(normalizeEmailOtpType('recovery')).toBe('recovery');
    expect(normalizeEmailOtpType('signup')).toBe('email');
    expect(normalizeEmailOtpType(null)).toBe('email');
  });

  it('strips formatting from OTP tokens before verification', () => {
    expect(normalizeEmailOtpToken('12 34-56')).toBe('123456');
    expect(normalizeEmailOtpToken('  87 65 43 21  ')).toBe('87654321');
  });

  it('accepts numeric OTP tokens between the supported bounds', () => {
    expect(isValidEmailOtpToken('123456')).toBeTrue();
    expect(isValidEmailOtpToken('12345678')).toBeTrue();
    expect(isValidEmailOtpToken('1'.repeat(MIN_EMAIL_OTP_LENGTH - 1))).toBeFalse();
    expect(isValidEmailOtpToken('1'.repeat(MAX_EMAIL_OTP_LENGTH + 1))).toBeFalse();
    expect(isValidEmailOtpToken('12ab56')).toBeFalse();
  });
});
