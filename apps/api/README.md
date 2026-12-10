# HágaleCRM API

NestJS API with hexagonal modules, MongoDB (replica set, for transactions) and Redis.

```sh
cp .env.example .env
pnpm db:up   # from the repo root: MongoDB and Redis in Docker
pnpm dev     # from the repo root: API, worker and web
```

- API on http://localhost:3000, docs on `/docs` (open in development; in production only with `DOCS_USER` and `DOCS_PASSWORD`).
- Every variable is listed in `.env.example`. Without `RESEND_API_KEY`, emails are printed in the log.
- Clerk: `CLERK_SECRET_KEY`, plus a webhook to `/webhooks/clerk` (`user.created`, `user.updated`, `user.deleted`) with its signing secret in `CLERK_WEBHOOK_SIGNING_SECRET`.
- Emails and scheduled jobs run in `apps/worker`, which reads this same `.env`.

| Command | What it does |
|---|---|
| `pnpm test` | Unit tests |
| `pnpm test:e2e` | End-to-end tests with in-memory MongoDB and Redis |
| `pnpm build` / `pnpm start` | Production build and run |

Architecture and conventions: `AGENTS.md`.
