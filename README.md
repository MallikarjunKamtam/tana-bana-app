# Textile operations portal

Working name: `tana-bana-app`. The product name and domain are not final, so no product name is used in the code. Packages use the neutral scope `@app/*`.

This repo is project setup only. There is no product code yet. The full design is in [docs/DESIGN.md](docs/DESIGN.md). The clickable mock of the screens is in [design/mock](design/mock): open `design/mock/index.html` in a browser.

## What is inside

| Path              | What                                      | Port |
| ----------------- | ----------------------------------------- | ---- |
| `apps/web`        | Next.js web app (React, Tailwind)         | 3000 |
| `apps/api`        | NestJS API (Drizzle ORM, Postgres)        | 4000 |
| `packages/shared` | Types and zod schemas used by web and API | -    |

Tools: pnpm workspaces, Turborepo, TypeScript, Vitest, Prettier, ESLint (web), oxlint (API and shared), Docker Compose for Postgres 16 and Redis 7.

## First run

You need Node 22 or newer, pnpm (through Corepack) and Docker.

```bash
corepack enable
pnpm install
cp .env.example .env
pnpm db:up        # starts Postgres and Redis
pnpm dev          # web on http://localhost:3000, API on http://localhost:4000
```

Check that it works:

- `http://localhost:3000` shows "API is up".
- `http://localhost:4000/health` answers `{"status":"ok",...}`.
- `http://localhost:4000/health/db` answers `ok` when Postgres is running, and 503 when it is not.

The web app reads `NEXT_PUBLIC_API_URL` from `apps/web/.env.local`. Without it, it uses `http://localhost:4000`.

## Commands

Run these from the repo root.

| Command                              | What it does                                       |
| ------------------------------------ | -------------------------------------------------- |
| `pnpm dev`                           | Runs web, API and the shared package in watch mode |
| `pnpm build`                         | Builds everything                                  |
| `pnpm lint`                          | Lints everything                                   |
| `pnpm typecheck`                     | Type-checks everything                             |
| `pnpm test`                          | Runs unit tests and the API end-to-end test        |
| `pnpm format`                        | Formats all files with Prettier                    |
| `pnpm db:up` / `pnpm db:down`        | Starts or stops Postgres and Redis                 |
| `pnpm --filter @app/api db:generate` | Creates a migration from `src/db/schema.ts`        |
| `pnpm --filter @app/api db:migrate`  | Applies migrations                                 |

## Branches

- `master`: stable code.
- `dev`: daily work. Commit and push here.

CI runs format check, lint, typecheck, tests and build on every push and pull request to `dev` and `master`.

## Notes for coding agents

`apps/web/AGENTS.md` and `apps/api/AGENTS.md` come from the Next.js and NestJS generators. Both frameworks are newer than most training data: read those files before writing code in either app.
