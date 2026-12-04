# HágaleCRM API

HágaleCRM API: Clerk auth, MongoDB with Mongoose. Lives in the monorepo; see the root `AGENTS.md`.

## Commands

- From the root: `pnpm db:up` (MongoDB in Docker) · `pnpm db:down`.
- Here: `pnpm dev` · `pnpm build` · `pnpm typecheck` · `pnpm lint` · `pnpm format` · `pnpm test` · `pnpm test:e2e`
- Unit tests in `test/unit/` cover domain and application with in-memory fakes of the ports (`test/support/`).
- End to end tests in `test/e2e/` boot the real `AppModule` against MongoDB and Redis in memory (the first run compiles Redis, which takes a few minutes). `SESSION_VERIFIER` and `IDENTITY_PROVIDER` are replaced by fakes; sign a request in with `authHeader(userId)`.
- Tests import with `@/` (src) and `@test/` (test). Never `../`.

## How to write code here

- Write for a junior developer: short functions, descriptive names, early returns, one use case per class.
- No comments. If code needs a comment, rename or split it until it explains itself.
- Imports use the `@/` alias (points to `src`; `nest build` rewrites it). Never `../`.

## Architecture: strict hexagonal

Each module in `src/modules/<name>/` has three layers:

- `domain/`: entities, rules and ports (interfaces + injection symbols). No imports from packages, Nest, Mongoose or Clerk.
- `application/`: one class per use case, plain TypeScript, depends only on domain ports.
- `infrastructure/`: adapters (http controllers, persistence, Clerk, email) and the Nest module that wires ports to adapters with `useFactory`.

`eslint-plugin-boundaries` fails the lint if a dependency points outwards or if domain/application import a package. `src/shared/` follows the same layers (`DomainError`, env, filters, auth decorators).

Modules talk through ports, never through each other's classes. Example: the auth guard verifies tokens through the `SessionVerifier` port, whose adapter is Clerk.

## Rules

- Throw `DomainError` (`NOT_FOUND`, `INVALID`, `CONFLICT`); the global filter maps it to HTTP.
- Validate input in controllers with schemas from `@hagalecrm/shared` (`@Body({ schema })`, `@Query({ schema })`).
- Controllers return contract types from `@hagalecrm/shared` and map domain objects to them (dates with `toISOString()`). Domain and application never import the shared package.
- Every route is private unless marked `@Public()`. Webhooks are public, skip throttling and verify signatures on the raw body (that is why `main.ts` enables `rawBody`).
- Env is validated at boot in `shared/infrastructure/config/env.ts`.
- Redis: one shared client (`REDIS_CLIENT`) in `shared/infrastructure/redis/`. Use cases cache through the `Cache` port (`shared/domain/cache.ts`); every value needs a TTL and is stored as JSON (dates come back as strings). The rate limiter keeps its counters in Redis so it holds across replicas. Queues (BullMQ) arrive in F6 on the same Redis, which runs with `noeviction`.
- Unit tests of use cases that cache use `InMemoryCache` from `test/support/`.

## Endpoints

`GET /health` (public, reports database and cache) · `GET /me` · `POST /webhooks/clerk`
