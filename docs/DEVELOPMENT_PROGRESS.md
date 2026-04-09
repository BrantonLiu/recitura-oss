# Development Progress

**Project:** Recitura  
**Current framing:** Open-source fixed-content memory practice toolkit  
**Last updated:** 2026-04-09

## 1. Delivery Shift

Recitura is no longer being presented as a directly hosted product.

The current release model is:

- a public landing page
- a GitHub-first source release
- a reusable prompt asset
- an honest status board for the codebase

That means the repo now has two public layers:

1. **Prompt layer**  
   `prompts/recitura-core-memory-tool.md` publishes the build prompt for the core memory-tool slice.
2. **Engineering layer**  
   The Angular app, backend, workspace experiments, docs, and review artifacts are published as a reference implementation.

## 2. Current Status Board

| Area | Status | Notes |
| --- | --- | --- |
| Landing page | Done | Public-facing entry now points to GitHub-first delivery instead of hosted app claims |
| Prompt pack | Done | Core memory-tool prompt published |
| README / intro docs | Done | Repo introduction rewritten for open-source release |
| Security notes | Done | Public release guardrails documented |
| Clean export script | Done | Fresh repo export can be generated without git history |
| Angular prototype | Working | Intake, library, detail, practice flows remain in source |
| Express backend | Working | File-backed repo, settings, proxy, tests remain in source |
| Supabase integration | Partial | Auth/profile/storage work exists, but release hardening is not complete |
| Workspace experiments | Partial | `apps/` and `packages/` exist but are not the primary runtime path |
| Hosted product positioning | Retired | Public surface is now repo-first, not app-first |

## 3. Completed Work

### Product And Design

- Warm neumorphic design direction
- Home, library, intake, detail, and practice prototype screens
- Product and architecture docs across `docs/` and `docs/vNext/`
- Positioning reset toward fixed-content memory practice

### Frontend

- Angular standalone app shell
- Typed practice UI
- Content intake and library flows
- Tagging UI
- Auth and profile UI work
- Public landing-page reset for open-source delivery

### Backend

- Express server bootstrap
- Route layer for config, settings, articles, and AI proxying
- Local file-backed repository
- Repository contracts and tests
- Runtime config loading

### Shared / Workspace

- `apps/api` experimental API baseline
- `packages/contracts` shared contracts
- `packages/domain` practice scoring logic
- `packages/test-kit` test helpers

### Open-Source Packaging

- Prompt asset for rebuilding the core tool
- `README.md` rewrite
- `SECURITY.md`
- `LICENSE`
- clean export script

## 4. In Progress

| Track | What is happening now |
| --- | --- |
| Open-source hardening | Clarifying what should stay in the clean repo versus what should be omitted |
| Security cleanup | Keeping runtime secrets, local data, and accidental artifacts out of the public export |
| Documentation alignment | Updating old product docs so the repo reads as one coherent story |
| Repo topology cleanup | The project still carries both current runtime code and workspace-era experiments |

## 5. Not Done Yet

These items are intentionally not presented as finished:

- fully hardened hosted deployment
- clean one-command OSS bootstrap for every subsystem
- release-trimmed dependency tree
- final decision on whether Supabase remains part of the public default path
- public clean-history GitHub repo publication

## 6. Risks

| Risk | Why it matters | Current response |
| --- | --- | --- |
| Local secrets | A live local `backend/.env` exists and must never be published | Release from a clean export only, rotate keys before publishing |
| Private sample data | `backend/data/db.json` contains development content | Exclude `backend/data` from clean export |
| Mixed repo eras | Runtime app, backend, worker, and workspace experiments live together | Explain the status honestly in docs and keep export curated |
| Old history trust | The current repo history is not the right public release artifact | Publish a new repo without inherited history |

## 7. Next Steps

1. Run `npm run oss:export`.
2. Inspect the clean copy in `/tmp/recitura-open-source`.
3. Create a new GitHub repository for the clean export.
4. Update the landing-page repo URL constant before deployment.
5. Rotate the local 302AI and Supabase keys.
6. Decide whether the public repo is a frozen reference implementation or an actively maintained project.

## 8. Public Release Rule

Do not push from the current repository if the goal is a public open-source launch.

Use a fresh repo created from the clean export.
