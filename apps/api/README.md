# HágaleCRM API

NestJS API with MVC modules organised by role, MongoDB (replica set, for transactions) and Redis.

```sh
cp .env.example .env
pnpm db:up   # from the repo root: MongoDB and Redis in Docker
pnpm dev     # from the repo root: API, worker and web
```

- API on http://localhost:3000, docs on `/docs` (open in development; in production only with `DOCS_USER` and `DOCS_PASSWORD`).
- Every variable is listed in `.env.example`. Without `RESEND_API_KEY`, emails are printed in the log.
- Clerk: `CLERK_SECRET_KEY`, plus a webhook to `/webhooks/clerk` (`user.created`, `user.updated`, `user.deleted`) with its signing secret in `CLERK_WEBHOOK_SIGNING_SECRET`.
- Emails and scheduled jobs run in `apps/worker`, which reads this same `.env`.

| Command                     | What it does             |
| --------------------------- | ------------------------ |
| `pnpm build` / `pnpm start` | Production build and run |

Tests live in `test/api/` at the repo root (`pnpm test`, `pnpm test:e2e` from the root).

Code layout:

```
src/
  config/              env and app setup
  core/                shared infrastructure (errors, database, cache, email, events, http, time...)
  modules/<module>/    controllers/ services/ entities/ repositories/ schemas/ … + <module>.module.ts + index.ts
```

Modules from the base up: workspaces → auth → pipelines → onboarding/team → leads → activities → intake/notifications/dashboards.

Architecture and conventions: `AGENTS.md`.
