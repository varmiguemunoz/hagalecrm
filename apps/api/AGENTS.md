# HágaleCRM API

HágaleCRM API: Clerk auth, MongoDB with Mongoose. Lives in the monorepo; see the root `AGENTS.md`.

## Commands

- From the root: `pnpm db:up` (MongoDB in Docker) · `pnpm db:down`.
- Here: `pnpm dev` · `pnpm build` · `pnpm typecheck` · `pnpm lint` · `pnpm format` · `pnpm test` · `pnpm test:e2e`
- Unit tests in `test/unit/` cover domain and application with in-memory fakes of the ports (`test/support/`).
- End to end tests in `test/e2e/` boot the real `AppModule` against a MongoDB replica set and Redis in memory (the first run compiles Redis, which takes a few minutes). `SESSION_VERIFIER` and `IDENTITY_PROVIDER` are replaced by fakes; sign a request in with `authHeader(userId)`.
- Tests import with `@/` (src) and `@test/` (test). Never `../`.
- Events written to the outbox are not sent during a request. In e2e call `drainOutbox(app)` before checking notifications or emails.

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

Domain and application talk to other modules only through ports. Example: the auth guard verifies tokens through the `SessionVerifier` port, whose adapter is Clerk. An infrastructure controller may compose use cases of several modules (`GET /me` joins the user with its workspaces).

## Multi-tenancy

- Organizations are `agency` or `crm`. A CRM may belong to an agency (`parentAgencyId`) or stand alone. Memberships give a user a role per organization: `owner`/`agency_admin` in an agency, `admin`/`seller` in a CRM.
- Agency owners and admins act as `admin` in every CRM of their agency. Nobody sees another agency. The rules live in `organizations/domain/workspace-access.ts`.
- Routes under an agency: `@AgencyRoute()` on `agencies/:agencyId/...` and read `@CurrentAgencyAccess()`. Routes under a CRM: `@CrmRoute()` on `crms/:crmId/...` and read `@CurrentCrmAccess()`. Gate actions with `@RequirePermission('...')`; the matrix is `can()` in `@hagalecrm/shared`. Modules that use these guards import `OrganizationsModule`.
- No access, unknown id or invalid id all answer 403, so ids cannot be probed.
- Every collection that holds CRM data stores `crmId` and applies `crmScopedPlugin`: a query, update, delete or aggregation without `crmId` throws.
- Important changes are recorded through the `AuditLog` port (`shared/domain/audit-log.ts`).
- A client CRM reached under an agency route (`agencies/:agencyId/crms/:crmId`) must belong to that agency: use cases call `assertCrmOfAgency`, which answers 403 like any other missing access.
- Onboarding (`/onboarding/agency`, `/onboarding/crm`) only works for a user with no workspace yet (409 otherwise). New CRMs get their pipeline stages from a template (`pipelines/domain/pipeline-templates.ts`: rentals, b2b, generic, in es or en).
- The commercial agreement of a CRM lives in `crm_agreements` (money in cents). The agency edits it; the client CRM admin reads it (`crm:agreement:read`); sellers don't see it.

## Rules

- Throw `DomainError` (`NOT_FOUND`, `INVALID`, `CONFLICT`); the global filter maps it to HTTP.
- Validate input in controllers with schemas from `@hagalecrm/shared` (`@Body({ schema })`, `@Query({ schema })`).
- Controllers return contract types from `@hagalecrm/shared` and map domain objects to them (dates with `toISOString()`). Domain and application never import the shared package.
- Every route is private unless marked `@Public()`. Webhooks are public, skip throttling and verify signatures on the raw body (that is why `main.ts` enables `rawBody`).
- Env is validated at boot in `shared/infrastructure/config/env.ts`.
- Redis: one shared client (`REDIS_CLIENT`) in `shared/infrastructure/redis/`. Use cases cache through the `Cache` port (`shared/domain/cache.ts`); every value needs a TTL and is stored as JSON (dates come back as strings). The rate limiter keeps its counters in Redis so it holds across replicas. BullMQ queues share that Redis, which runs with `noeviction`.
- Unit tests of use cases that cache use `InMemoryCache` from `test/support/`.

## Leads

- A lead is unique per CRM by email or by `phoneKey` (last 10 digits of the phone). A duplicate answers 409 with `reason: duplicate_lead` and `existingLeadId`.
- `searchText` (name, company, email, phone digits) backs the search; `phoneKey` and `searchText` are recomputed on every update.
- A lead's `status` follows the category of its stage (`won`, `lost`, otherwise `open`) unless it is discarded. `MoveLead` sets `firstContactedAt` and `qualifiedAt` the first time a lead reaches those categories; `wonAt` and `lostAt` only while it stays there.
- `PUT /stages` replaces the whole pipeline: leads of removed stages move to the first stage, and statuses are re-synced with the categories.
- Deleting is soft (`deletedAt`) and only for `crm:leads:delete` (admins). Discarding keeps the lead with a category and a reason.

## Activities

- Types: `note`, `comment`, `call`, `meeting`, `task` (with `dueAt` and `assigneeId`) and `event` (automatic: `lead_created`, `stage_changed`, `owner_changed`, `lead_discarded`, `lead_restored`, `duplicate_received`).
- Lead use cases write events through the `LEAD_TIMELINE` port; `ActivityPersistenceModule` owns the collection so `LeadsModule` and `ActivitiesModule` don't import each other in a cycle.
- Only the author or an admin edits or deletes an activity; the assignee can also complete a task. Events can't be changed.
- The history pages with a cursor (`_id` descending).

## Lead capture

- `POST /intake/:key`: the key alone decides the CRM; `crmId` or similar fields in the payload are dropped. `readLeadPayload` maps common Spanish and English field names (also nested ones) and keeps the rest as `attributes`.
- 201 created, 200 duplicate (adds a `duplicate_received` activity to the existing lead), 400 `invalid_payload` (recorded with the payload), 404 unknown key. Every reception lands in `intake_events` (kept 90 days).
- Only the key hash is stored; the key is returned once when it's created or rotated.
- Import and export need `crm:leads:transfer` (admins). Imports arrive in batches of 500 rows and answer one result per row; exports are CSV with a BOM and formula-safe cells.
- `configureApp` (helmet, CORS, shutdown hooks) runs in `main.ts` and in the e2e app, so tests cover the same setup as production.

## Contacts and companies

- `directory` module. Leads carry `contactId` and `companyId`; `LEAD_DIRECTORY` checks they belong to the CRM (`unknown_contact`, `unknown_company`).
- `DirectoryPersistenceModule` owns the collections so `LeadsModule` can use them without a cycle.
- `POST /leads/:leadId/contact` reuses a contact with the same email or phone and a company with the same name, or creates them, and links the lead.
- Deleting a contact or company (admins) unlinks its leads and contacts instead of deleting them.

## Notifications and jobs

- Events: `new_lead` (admins or the chosen recipients; never the actor; CSV imports don't notify), `lead_assigned`, `task_assigned`, `task_due` (60 minutes ahead, once per due date). Each one is an in-app notification plus an email through `EmailSender`.
- `NotificationsCoreModule` holds persistence and the `LEAD_NOTIFIER`/`TASK_NOTIFIER` adapters, which only write outbox events; `NotificationsModule` holds controllers, scheduled jobs and the weekly report.
- Notifications created from an outbox event carry its id as `sourceId` (unique per user), and emails send `Idempotency-Key`, so running an event twice repeats nothing.
- Notifications belong to a user, not to a CRM, so the bell shows all of them; the collection is not CRM-scoped.

## Transactions

- Every use case that creates, edits or deletes runs its body inside `UNIT_OF_WORK.run(...)` (`shared/domain/unit-of-work.ts`). If anything throws, every write of that call is undone. Nested calls join the outer transaction.
- MongoDB transactions need a replica set: docker runs `--replSet rs0`, local URIs end in `?directConnection=true`, Railway runs MongoDB HA.
- Inside a transaction, run database calls one after another (no `Promise.all`) and only through Mongoose models.
- Unit tests pass `immediateUnitOfWork` from `test/support/unit-of-work.ts`.

## Outbox and worker

- Side effects (emails, in-app notifications) never run inside a request. Use cases call a port whose adapter writes an event with `EVENT_OUTBOX.add(type, payload)` inside the same transaction (`outbox_events`).
- Each event type has a handler registered with `OutboxHandlers.on(type, handler)` in the `onModuleInit` of its module. Handlers must be idempotent: they receive the event id.
- The worker (`apps/worker`) relays due events to the BullMQ queue `outbox-events` every second and processes them with concurrency 5. A failed event retries after 30 s, 1, 2 and 4 min and stays `failed` after the 5th attempt with `lastError`. A lost job is queued again after 5 minutes. Done events drop their payload and expire after 30 days.
- Scheduled jobs are BullMQ job schedulers on the `schedules` queue: due tasks every 5 minutes and the weekly report on Monday 8:00 in `REPORT_TIMEZONE`.
- To add a side effect: a domain port, an outbox adapter that writes the event, a handler, and an e2e that calls `drainOutbox(app)`.

## Emails

- Templates live in `shared/infrastructure/email/templates/`: `layout.html`, `email.css` and one partial per shape (`message`, `weekly-report`, `stat-row`). `{{value}}` is escaped, `{{{html}}}` is inserted as is and only for parts already rendered. A missing value throws.
- `renderEmailHtml` fills the layout and inlines the CSS with juice. Each mailer exposes a pure function that returns the `Email` (subject, html, plain text) and a class that sends it.

## API docs

- Swagger UI at `/docs` and the OpenAPI JSON at `/docs/json`. Open in development; in production it exists only when `DOCS_USER` and `DOCS_PASSWORD` are set, behind Basic Auth.
- Every route has `@ApiContract({ summary, description?, response?, isPublic? })` as its first decorator, above `@Get`/`@Post`, and every controller has `@ApiTags`. Bodies and queries are documented from their `@Body({ schema })` and `@Query({ schema })`; `response` takes the shared zod schema. The status comes from `@HttpCode` or the verb.
- Summaries are short English sentences that say what the route does for the user. The e2e `api-docs` fails if a route has no summary.

## People of a CRM

- `WORKSPACE_MEMBERS` (organizations) is the only source of who works in a CRM: its own members plus the owner and admins of its agency (`source: 'agency'`). Leads owners, task assignees, intake, notifications and the CRM users page all read it. Agency people are managed from the agency team, never from the CRM.
- New-lead and weekly-report emails go to the CRM own admins by default, or to the agency people while the CRM has none.

## Webhook intake

- `readLeadPayload` maps known names (Spanish and English) and keeps every other field, nested objects included, as lead attributes. It also reads `responsable`/`owner_email` (assigned only if that email belongs to someone in the CRM), `valor` + `moneda` (thousand separators allowed) and `mensaje`/`comentario` (saved as a note in the history, also on duplicates).
- Webhook settings (default owner, source and campaign) apply only when the form doesn't send them. The key is stored as a hash and shown once.

## Dashboards

- `LEAD_STATS` (Leads) does the counting with indexed `countDocuments` and aggregations; `dashboards/` only combines it. `crmSnapshot` builds one CRM; the agency dashboard is the snapshots of its CRMs merged with `dashboard-math`.
- Leads count in the period by `createdAt`. Delivered = not invalid or duplicate. Unattended = open, no first contact, older than 24 h. The guarantee always uses the current month, whatever the period.
- Series buckets follow the `timeZone` query (the browser's) or `REPORT_TIMEZONE`; `fillSeries` adds the empty buckets so every chart has a continuous axis.
- Sellers don't see the guarantee or the "below pace" alert (`crm:agreement:read`). Cost per lead = ad spend / leads delivered this month.

## Endpoints

The full list, with bodies, queries and answers, is in `/docs`.

Modules: `auth`, `organizations` (agencies, CRMs, memberships, agreements, access), `pipelines` (stages), `onboarding` (HTTP that composes organizations and pipelines), `team` (members and invitations), `leads`, `activities`, `intake`, `directory`, `notifications`, `dashboards`, `health`.

Email goes through the `EmailSender` port (`shared/domain/email-sender.ts`): Resend when `RESEND_API_KEY` is set, otherwise the email is printed in the log. Invitations store only a SHA-256 hash of their token, last 14 days, and are accepted only by an account whose email matches. A workspace always keeps someone in charge: an owner in an agency, an admin in a standalone CRM.
