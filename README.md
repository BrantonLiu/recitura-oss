# Recitura

Recitura is now an open-source fixed-content memory practice project.

It is no longer positioned as a directly hosted product. The public surface is a GitHub-first release made of two layers:

1. A reusable prompt that can recreate the core memory-tool slice.
2. The current engineering work, published honestly with clear status, finished areas, and unfinished areas.

## What This Repo Publishes

### Layer 1, Prompt Pack

The prompt asset lives in [prompts/recitura-core-memory-tool.md](./prompts/recitura-core-memory-tool.md).

It is meant for builders who want to recreate the core Recitura loop in another stack or with another coding agent:

- paste one fixed passage
- generate masked recall prompts
- support typed answers, peek, and remask
- save session results
- keep the scope on memory practice, not general study tooling

### Layer 2, Working Codebase

The source tree publishes the actual work that exists today:

- Angular frontend with the warm neumorphic UI shell and product prototype
- Express backend with local persistence and a server-side AI proxy
- Supabase auth/profile/storage integration work
- shared contracts and domain scoring logic in `apps/` and `packages/`
- product, architecture, and progress docs

This is intentionally not framed as a finished SaaS product. It is a transparent project archive plus reference implementation.

## Project Status

### Completed

- Warm neumorphic design system and Angular shell
- Content intake, library, detail, and typed practice prototype
- Express backend, worker proxy, file-backed repository, and backend tests
- Shared contracts and domain scoring utilities under `apps/` and `packages/`
- Product, architecture, office-hours, and review docs preserved in `docs/`
- Open-source landing page, prompt pack, security notes, and clean export script

### In Progress

- Tightening the public narrative from hosted tool to open-source memory toolkit
- Separating stable code from experiments and partially finished platform work
- Preparing a clean-history repo release without local secrets or private sample data

### Still To Do

- Publish from a fresh repo instead of reusing the current git history
- Rotate local 302AI and Supabase credentials before any public release
- Trim accidental repo baggage such as checked-in package artifacts and private sample data
- Decide whether the project stays a reference implementation or resumes product development

The detailed status board lives in [docs/DEVELOPMENT_PROGRESS.md](./docs/DEVELOPMENT_PROGRESS.md).

## Security And Open-Source Release

Do not publish this project straight from the current repository history.

During the open-source audit on 2026-04-09:

- a live `backend/.env` file was present locally with real-looking 302AI and Supabase credentials
- private sample content existed in `backend/data/db.json`
- historical commit messages showed prior secret-handling fixes, even though the current tracked examples are placeholders

Because of that, the intended release path is:

1. sanitize the working tree
2. export a clean copy without secrets, local data, build output, or git history
3. publish the clean copy in a new GitHub repository

See [SECURITY.md](./SECURITY.md) for the release guardrails.

## Clean Export

Generate a publishable copy in `/tmp/recitura-open-source`:

```bash
npm run oss:export
```

That export excludes:

- `.git`
- local `.env` files
- `node_modules`
- build output
- `backend/data`
- local theme-studio env files

If you want a different destination:

```bash
bash scripts/prepare-open-source-export.sh /tmp/your-clean-recitura-repo
```

## Local Development

### Prerequisites

- Node.js 20+
- npm

### Install

```bash
npm install
cd backend && npm install
```

### Run

In two terminals:

```bash
# Terminal A
npm run api:dev

# Terminal B
npm run dev
```

### Build

```bash
npm run build
cd backend && npm run build
```

### Tests

```bash
npm test
npm run test:coverage
npm run api:test
npm run test:all
```

## Configuration

Backend runtime configuration lives in `backend/.env`, copied from [backend/.env.example](./backend/.env.example).

Rules:

- keep real secrets on the server only
- do not embed 302AI keys in `src/environments/*.ts`
- do not commit local `.env` files
- do not publish private sample data in `backend/data/`

## Repository Map

```text
src/                     Angular app and landing page
backend/                 Express API and local persistence
apps/                    Workspace-era API/web experiments
packages/                Shared contracts, domain logic, test kit
supabase/                Migrations and auth email templates
prompts/                 Reusable build prompts
docs/                    Product, architecture, and progress docs
scripts/                 Release helpers such as clean export
```

## Key Files

- [prompts/recitura-core-memory-tool.md](./prompts/recitura-core-memory-tool.md)
- [docs/DEVELOPMENT_PROGRESS.md](./docs/DEVELOPMENT_PROGRESS.md)
- [docs/vNext/08-office-hours-20260409.md](./docs/vNext/08-office-hours-20260409.md)
- [SECURITY.md](./SECURITY.md)

## License

This project is released under the [MIT License](./LICENSE).
