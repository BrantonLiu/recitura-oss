# Security Notes

This project is intended to be published from a clean repository, not from the current git history.

## Open-Source Release Rules

- Never commit real API keys, tokens, passwords, or service credentials.
- Keep runtime secrets in ignored local env files only.
- Do not publish local sample data from `backend/data/`.
- Do not publish from a repo history you do not trust.

## Audit Snapshot

An open-source audit was performed on 2026-04-09.

Findings:

- A local `backend/.env` file contained live-looking 302AI and Supabase credentials.
- `backend/.env` is ignored, but local presence still means the keys should be rotated before public release.
- `backend/data/db.json` contains development content and should not be shipped in a public repo snapshot.
- The current tracked examples such as `backend/.env.example` are placeholders.
- Historical scans for common live-key shapes in tracked files did not surface a concrete reachable secret, but the repo already contains prior security-fix history and should still be treated conservatively.

## Required Release Path

1. Keep working in the local repo if needed.
2. Export a clean copy with `npm run oss:export`.
3. Inspect the clean copy in `/tmp/recitura-open-source`.
4. Create a new GitHub repository from that clean copy.
5. Rotate any local credentials that were ever used in development.
6. Update the landing-page repo URL before deployment.

## Files That Must Stay Out Of The Public Repo

- `backend/.env`
- `.env`
- `.env.local`
- `backend/data/`
- `node_modules/`
- build output such as `dist/` and `backend/dist/`
- local tool artifacts such as `docs/.DS_Store`

## Reporting

If you find a vulnerability after release, open a private channel with the maintainer instead of posting credentials or exploit details in a public issue.
