# HágaleCRM web

React 19 + Vite app, with Clerk for sign-in and TanStack Query for data.

```sh
cp .env.example .env   # VITE_API_URL and your Clerk publishable key
pnpm dev               # from the repo root: API, worker and web
```

- App on http://localhost:5173.
- Name, theme and default language: `src/app.config.json`. The only theme is `hagale` (`src/themes/hagale.json`); design rules live in `DESIGN.md`.
- Structure and conventions: `AGENTS.md`.

| Command | What it does |
|---|---|
| `pnpm test` | Unit tests |
| `pnpm test:browser` | Playwright tests against the full stack (`pnpm stack:up`) |
| `pnpm build` | Production build in `dist/` |

In production the build is served by Caddy (`infrastructure/docker/web.Dockerfile`) with the SPA fallback, compression and cache headers.
