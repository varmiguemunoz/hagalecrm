# Infraestructura

Todo corre en Docker, igual en local y en Railway.

```
infrastructure/
  docker/
    api.Dockerfile     API: turbo prune → build → pnpm deploy --prod → node:22-alpine sin root
    web.Dockerfile     Web: build de Vite con las VITE_* como build args → Caddy
    Caddyfile          SPA, headers de seguridad, cache de /assets
    compose.yml        mongo siempre; api y web con el perfil "stack"
  railway/
    .railway/railway.ts   Proyecto de Railway como código (Infrastructure as Code)
```

Las imágenes se construyen siempre desde la raíz del repo (`context: .`).

## Local

| Comando | Qué hace |
|---|---|
| `pnpm db:up` | MongoDB y Redis en Docker, para usar con `pnpm dev` |
| `pnpm db:down` | Apaga los contenedores |
| `pnpm stack:up` | Construye y levanta mongo + api (`:3000`) + web (`:8080`) como en producción |
| `pnpm stack:down` | Apaga el stack |

`stack:up` lee `apps/api/.env` y `VITE_CLERK_PUBLISHABLE_KEY` de `apps/web/.env`.

## Railway

Un proyecto `hagalecrm` con el entorno `production` y cuatro servicios (`staging` se crea cuando haga falta):

| Servicio | Origen | Dominio en producción | Notas |
|---|---|---|---|
| `web` | `infrastructure/docker/web.Dockerfile` | `app.hagalecrm.com` | Puerto 8080, healthcheck `/` |
| `api` | `infrastructure/docker/api.Dockerfile` | `api.hagalecrm.com` | Puerto 3000, healthcheck `/health` |
| `mongo` | Plantilla MongoDB de Railway (imagen `mongo:8.0` con volumen) | ninguno | Solo red privada; la API usa `${{mongo.MONGO_URL}}`. Backup mensual |
| `redis` | Plantilla Redis de Railway (con volumen) | ninguno | Solo red privada; la API usa `${{redis.REDIS_URL}}`. Cache, rate limit y, desde F6, colas |

Cada servicio solo se redespliega si cambian sus archivos (`watchPatterns`).

### Comandos

| Comando | Qué hace |
|---|---|
| `pnpm infra:plan` | Muestra los cambios que haría en Railway sin aplicarlos |
| `pnpm infra:apply` | Aplica los cambios después de confirmarlos |

Requiere haber iniciado sesión con `pnpm --filter @hagalecrm/railway exec railway login` y enlazado el proyecto con `railway link`.

### Primera vez

1. Repo en GitHub con la rama `master` (`REPOSITORY` y `BRANCH` en `railway.ts`).
2. Proyecto `hagalecrm` en Railway, conectado a GitHub.
3. `pnpm infra:plan` y luego `pnpm infra:apply`.
4. Cargar los secretos en el dashboard (la configuración los deja como `preserve()` para que nunca estén en el código):

| Servicio | Variable | Valor |
|---|---|---|
| `api` | `CLERK_SECRET_KEY` | Clave secreta de Clerk |
| `api` | `CLERK_WEBHOOK_SIGNING_SECRET` | Secreto del webhook de Clerk |
| `api` | `FRONTEND_URL` (solo staging) | Dominio de `web` en staging |
| `web` | `VITE_CLERK_PUBLISHABLE_KEY` | Clave pública de Clerk |
| `web` | `VITE_API_URL` (solo staging) | Dominio de `api` en staging |

5. Dominios: Railway entrega un registro CNAME para `app` y otro para `api`. Se crean en el DNS de Hostinger.
6. Webhook de Clerk: `https://api.hagalecrm.com/webhooks/clerk` con los eventos `user.created`, `user.updated` y `user.deleted`.
7. Backups: `mongo` tiene backup mensual del volumen (se configura en el dashboard o con el conector de Railway).
