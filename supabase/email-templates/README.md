# Supabase Auth Email Templates

## Confirm Sign Up

1. Open Supabase Dashboard -> Authentication -> Email Templates -> Confirm signup.
2. Paste the contents of `confirm-signup.html`.
3. Keep the CTA link format exactly as:

```html
{{ .RedirectTo }}
```

This template intentionally uses OTP confirmation instead of a tokenized magic link. The email contains `{{ .Token }}`, and the clean `{{ .RedirectTo }}` link opens the app's `/auth/confirm` page without triggering mailbox phishing heuristics as easily.

Supabase documentation currently describes `{{ .Token }}` as a 6-digit OTP, but the app now accepts numeric confirmation codes from 6 to 10 digits so stale dashboard settings or provider-side differences do not block the user.

## Why This Works Better

- Mail providers such as 126/163 are more likely to warn on long tokenized auth links.
- A clean app URL is less likely to be blocked.
- The user still finishes in the same browser, and Supabase session persistence keeps them signed in locally after verification.

## Redirect URLs

Supabase must allow every callback URL you expect `redirectTo` to use. Add these exact URLs in Authentication -> URL Configuration -> Redirect URLs:

- `http://localhost:4200/auth/confirm`
- `http://127.0.0.1:4200/auth/confirm`
- `https://recitura.pages.dev/auth/confirm`

If you use Pages preview deployments, also add a wildcard preview pattern that matches your active deployment shape.

## Site URL

Set the Supabase Site URL to your primary production app URL:

- `https://recitura.pages.dev`

The app still passes `redirectTo` explicitly at runtime, but a correct Site URL keeps dashboard previews and fallback links aligned.
