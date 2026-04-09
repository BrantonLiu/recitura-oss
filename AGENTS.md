# Repository Guidelines

## Project Structure & Module Organization
`src/` contains the Angular frontend. Put user flows in `src/app/features/` (`home`, `library`, `add-article`, `player`), cross-cutting services in `src/app/core/services/`, and reusable neumorphic UI in `src/app/shared/components/neu-*`. Keep environment-specific frontend config in `src/environments/` and static assets in `src/assets/`.

`backend/src/` contains the Express API. Route handlers live in `backend/src/http/routes/`, shared HTTP error handling in `backend/src/http/`, and persistence adapters in `backend/src/repos/`. `backend/src/server.ts` boots the app; file-backed data defaults to `backend/data/` unless `DATA_DIR` is set. Product and design notes live under `docs/`.

## Build, Test, and Development Commands
Run the frontend with `npm run dev`; it starts Angular and proxies `/api` to the backend via `proxy.conf.json`. Run the API with `npm run api:dev`, which watches `backend/src/server.ts` on port `8787`.

Use `npm run build` to create the production frontend bundle in `dist/recitura/browser`. Use `cd backend && npm run build` to compile the backend to `backend/dist/`.

Tests:
- `npm test`: frontend Karma/Jasmine tests
- `npm run test:coverage`: frontend tests with coverage in headless Chrome
- `cd backend && npm test`: backend Vitest suite
- `npm run test:all`: backend tests plus frontend coverage, matching CI intent

## Coding Style & Naming Conventions
Use TypeScript throughout, preserve the existing 2-space indentation, single quotes, and semicolons. Use `PascalCase` for classes, Angular components, and services; use `camelCase` for methods and variables; use kebab-case for feature/component directories such as `add-article` and `neu-button`.

Keep Angular tests beside the source as `*.spec.ts`. Keep backend tests in `backend/src/` as `*.test.ts`. No repository-wide Prettier or ESLint config is checked in, so match the surrounding file style and rely on build/test output before submitting changes.

## Commit & Pull Request Guidelines
Follow the existing Conventional Commit pattern from history: `feat(add-article): ...`, `fix(ui): ...`, `chore(security): ...`. Keep scopes short and subjects imperative.

Branch names must start with an East Asia / China Standard Time (UTC+8) timestamp. Use the format `feature/YYMMDD-HHMM-feat-xxxxxx`, for example `feature/260406-1530-feat-email-code-flow`. Keep the suffix lowercase and kebab-case. If the work is not a feature branch, keep the same timestamp prefix pattern and replace only the branch type / action segment as needed.

PRs should include a concise summary, linked issue when applicable, test evidence (`npm run test:all` when relevant), and screenshots or short recordings for UI changes.

## Security & Configuration Tips
Copy `backend/.env.example` to `backend/.env` for local setup. Keep `THIRTY_TWO_AI_API_KEY` on the server only; do not place real secrets in `src/environments/*.ts`. Frontend AI traffic should go through `/api/302ai/*`.

## MCP Usage Notes
This project must use only the `supabase-memoria` MCP server for any Supabase inspection or remote operations. Do not use the other local `supabase` MCP server because it points to a different project.

If the Recitura project's Supabase MCP auth expires or breaks, reconnect only this server:
`codex mcp login supabase-memoria`

If the server entry is missing, recreate it with:
`codex mcp add supabase-memoria --url https://mcp.supabase.com/mcp?project_ref=ziedzpwfkszuqncyryff`
