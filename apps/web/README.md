# React template

```bash
pnpm install
cp .env.example .env   # VITE_API_URL and your Clerk publishable key
pnpm dev
```

- Name, theme and default language: `src/app.config.json`.
- Themes: `cardroom` (default), `arcade`, `tobacco`, `noir`, `postal`. Preview any of them with `?theme=<name>` while running `pnpm dev`. How to add one: `DESIGN.md`, section Themes.
- Backend: `../nest` (same API contract). Conventions for agents and humans: `AGENTS.md`.
- Deploy on Vercel works as is (`vercel.json` adds the SPA rewrite and security headers). On another host, add the same rewrite and headers.
