# Infraestructura

Todo corre en Docker, igual en local y en Railway.

```
infrastructure/
  docker/
    api.Dockerfile     API: turbo prune → build → pnpm deploy --prod → node:22-alpine sin root
    worker.Dockerfile  Worker: igual que la API pero arranca apps/worker (sin puerto)
    web.Dockerfile     Web: build de Vite con las VITE_* como build args → Caddy
    Caddyfile          SPA, headers de seguridad, cache de /assets
    compose.yml        mongo (replica set rs0) y redis siempre; api, worker y web con el perfil "stack"
  railway/
    .railway/railway.ts   Proyecto de Railway como código (Infrastructure as Code)
```

Las imágenes se construyen siempre desde la raíz del repo (`context: .`).

## Local

| Comando | Qué hace |
|---|---|
| `pnpm db:up` | MongoDB y Redis en Docker, para usar con `pnpm dev` |
| `pnpm db:down` | Apaga los contenedores |
| `pnpm stack:up` | Construye y levanta mongo + redis + api (`:3000`) + worker + web (`:8080`) como en producción |
| `pnpm stack:down` | Apaga el stack |

`stack:up` lee `apps/api/.env` y `VITE_CLERK_PUBLISHABLE_KEY` de `apps/web/.env`.

## Railway

Un proyecto `hagalecrm` con el entorno `production` y cinco servicios (`staging` se crea cuando haga falta):

| Servicio | Origen | Dominio en producción | Notas |
|---|---|---|---|
| `web` | `infrastructure/docker/web.Dockerfile` | `app.hagalecrm.com` | Puerto 8080, healthcheck `/` |
| `api` | `infrastructure/docker/api.Dockerfile` | `api.hagalecrm.com` | Puerto 3000, healthcheck `/health`. Swagger en `/docs` solo con `DOCS_USER` y `DOCS_PASSWORD` |
| `worker` | `infrastructure/docker/worker.Dockerfile` | ninguno | Outbox, colas de BullMQ y tareas programadas. Mismas variables que la API, sin `PORT` |
| `mongo` | Imagen `mongo-ha/mongo:8.0` con un solo nodo en replica set (`rs0`) | ninguno | Solo red privada. El replica set es necesario para las transacciones: conserva `RS_ENABLED=true` y `RS_SEEDS=mongodb-1.railway.internal:27017`, y nunca uses "Revert to Standalone". Si el nodo cae, el CRM no abre hasta que reinicie y los leads del webhook esperan en Redis. Railway no da soporte a esta configuración y `railway.ts` no la modela: revisa el plan antes de aplicar. Backups diario, semanal y mensual |
| `redis` | Plantilla Redis de Railway (con volumen) | ninguno | Solo red privada; la API usa `${{redis.REDIS_URL}}`. Cache, rate limit y colas de BullMQ (`noeviction`). Guarda los leads del webhook que esperan a MongoDB, así que necesita `appendonly yes` y `appendfsync always`. Eso va en el comando de inicio del servicio, que `railway.ts` no modela: revisa el plan antes de aplicar. Nunca actives `appendonly` solo con el comando sobre un volumen que no lo tenía, porque Redis arranca vacío |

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
| `api` | `DOCS_USER` y `DOCS_PASSWORD` (opcional) | Acceso a `/docs`; sin ellas `/docs` no existe en producción |
| `api` y `worker` | `WASENDER_API_KEY` | API key de la sesión de WasenderAPI; sin ella los WhatsApp solo se escriben en el log |
| `api` y `worker` | `ALERT_EMAILS` (opcional) | Emails separados por coma que reciben las alarmas (evento del outbox que falló del todo, lead del webhook que no entró); sin ella solo se escriben en el log |
| `api` y `worker` | `SECRETS_KEY` (opcional) | 32 bytes en base64 (`openssl rand -base64 32`), el mismo valor en ambos; cifra los tokens de Meta conversions. Sin ella la conexión no está disponible y no se envía nada |
| `worker` | `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SIGNING_SECRET`, `RESEND_API_KEY`, `MONGODB_URI` | Los mismos valores que la API |
| `api` y `worker` | `MONGODB_URI` | `${{mongo.MONGO_URL}}`, conexión directa al nodo (`directConnection=true`) |
| `api` | `FRONTEND_URL` (solo staging) | Dominio de `web` en staging |
| `web` | `VITE_CLERK_PUBLISHABLE_KEY` | Clave pública de Clerk |
| `web` | `VITE_API_URL` (solo staging) | Dominio de `api` en staging |

5. Dominios: Railway entrega un registro CNAME para `app` y otro para `api`. Se crean en el DNS de Hostinger.
6. Webhook de Clerk: `https://api.hagalecrm.com/webhooks/clerk` con los eventos `user.created`, `user.updated` y `user.deleted`.
7. Backups: `mongo` tiene backup diario, semanal y mensual del volumen (se configura en el dashboard o con el conector de Railway).
