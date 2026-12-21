# HágaleCRM

Commercial CRM for Ali Muñoz Advisory and its clients: leads, pipeline, activities, notifications, multi-tenant by organization.

## Monorepo

- pnpm workspaces + Turborepo. Always `pnpm`, never npm or yarn.
- `apps/web`: React 19 + Vite. Rules in `apps/web/AGENTS.md`.
- `apps/api`: NestJS, MVC by role, MongoDB. `src/config`, `src/core` (shared infrastructure) and `src/modules/<module>/` with one folder per role (`controllers/`, `services/`, `entities/`, `repositories/`, `schemas/`…; the file suffix names the role); other modules are imported only through `@/modules/<module>` (its `index.ts`). Rules in `apps/api/AGENTS.md`.
- `apps/worker`: NestJS background worker, deployed as its own service. It relays the api outbox to BullMQ, processes the events and runs the scheduled jobs. It imports the api modules from the built package (`@hagalecrm/api/<path in src>`), so build the api first.
- `packages/shared`: API contracts (zod schemas + inferred types) used by web and api.
- `test/`: every test of the monorepo, as its own package (`@hagalecrm/test`). Layout `test/<app>/<kind>/<module>/` (the module folders mirror the app's `src`): `shared/`, `api/unit`, `api/e2e`, `api/support`, `worker/e2e`, `worker/support`, `web/unit`, `web/browser`. One Vitest project per app in `test/vitest.config.mts`; `@/` points to that app's `src`, `@test/` to `test/<app>/`.
- `infrastructure/`: Dockerfiles, local compose and the Railway project as code. Read `infrastructure/README.md`.
- `docs/plan-mvp.md`: MVP plan and task split. `docs/brand/DESIGN.md`: brand source for the CRM theme.

## Commands (from the root)

- `pnpm dev` · `pnpm build` · `pnpm typecheck` · `pnpm lint` · `pnpm format`
- `pnpm test` (unit) · `pnpm test:e2e` (API against MongoDB and Redis in memory) · `pnpm test:browser` (Playwright against the stack)
- `pnpm db:up` · `pnpm db:down` · `pnpm stack:up` · `pnpm stack:down`
- `pnpm infra:plan` · `pnpm infra:apply` (Railway)
- One package: `pnpm --filter @hagalecrm/web <script>`
- Worker alone: `pnpm --filter @hagalecrm/worker dev` (reads `apps/api/.env`). Only one test project: `pnpm --filter @hagalecrm/test exec vitest run --project <shared|api|api-e2e|worker-e2e|web>`.

## Contracts rule

- Every request body, query and response that crosses HTTP has a schema in `packages/shared/src/<feature>.contract.ts`, exported from `index.ts`.
- Schemas end in `Schema`; types use the same name without it (`leadSchema` → `Lead`).
- Dates travel as ISO strings (`isoDateSchema`). The api maps domain objects to contract types in its controllers.
- Web services parse responses with the shared schema. Api controllers validate input with the shared schema.
- Change the contract first, then both sides. `pnpm typecheck` must pass for the whole repo.
- Inside `packages/shared` files are flat and import siblings with `./name.js`.

## Code rules

- Write for a junior reader: short functions, descriptive names, early returns.
- No comments. If code needs more than two lines of comments, it is not readable: refactor it.
- Imports inside an app use the `@/` alias. Never `../`.
- Every service ships with unit tests, and every endpoint with end to end tests. Pure helpers in the web get unit tests.

## How we work

- Before writing code, present the plan (files, decisions, contracts, tests) and wait for approval.
- Edit directly in this repo. No branches or pull requests unless asked.
