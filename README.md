# HágaleCRM

CRM open source con modelo de agencia. Monorepo con pnpm y Turborepo.

Sitio: https://www.hagalecrm.com · App: https://app.hagalecrm.com

```sh
pnpm install
pnpm db:up
pnpm dev
```

- `apps/web`: frontend (http://localhost:5173)
- `apps/api`: API (http://localhost:3000)
- `packages/shared`: contratos de la API
- `infrastructure/`: Docker y Railway (ver `infrastructure/README.md`)

| Comando | Qué hace |
|---|---|
| `pnpm test` | Pruebas unitarias |
| `pnpm test:e2e` | Pruebas e2e de la API con MongoDB y Redis en memoria |
| `pnpm stack:up` | Todo el stack en Docker, como en producción |
| `pnpm test:browser` | Pruebas de Playwright contra el stack |

Cada app lee su propio `.env` (ver `.env.example`).

## Licencia

MIT. Ver [LICENSE](LICENSE).
