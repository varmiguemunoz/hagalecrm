# HágaleCRM API

HágaleCRM API: Clerk auth, MongoDB with Mongoose. Lives in the monorepo; see the root `AGENTS.md`.

## Commands

- From the root: `pnpm db:up` (MongoDB in Docker) · `pnpm db:down`.
- Here: `pnpm dev` · `pnpm build` · `pnpm typecheck` · `pnpm lint` · `pnpm format` 
- Tests live outside the app, in `test/api/` at the repo root; run them from the root with `pnpm test` and `pnpm test:e2e`.
- Unit tests in `test/api/unit/<folder>/` mirror `src` (one folder per module, plus `core/` and `config/`) and cover domain and application with in-memory fakes of the ports (`test/api/support/`).
- End to end tests in `test/api/e2e/` boot the real `AppModule` against a MongoDB replica set and Redis in memory (the first run compiles Redis, which takes a few minutes). `SESSION_VERIFIER` and `IDENTITY_PROVIDER` are replaced by fakes; sign a request in with `authHeader(userId)`.
- Tests import with `@/` (`apps/api/src`) and `@test/` (`test/api`). Never `../`.
- Events written to the outbox are not sent during a request. In e2e call `drainOutbox(app)` before checking notifications or emails.

## How to write code here

- Write for a junior developer: short functions, descriptive names, early returns, one use case per class.
- No comments. If code needs a comment, rename or split it until it explains itself.
- Imports use the `@/` alias (points to `src`; `nest build` rewrites it). Never `../`.

## Architecture: hexagonal, one folder per job

```
src/
  main.ts, app.module.ts   bootstrap
  config/                  env, configure-app, cors, api-docs
  core/                    shared infrastructure: errors, audit, cache, database, email, whatsapp, events, http, health, time
  modules/<module>/
    <module>.module.ts     Nest wiring: binds each port token to its adapter
    index.ts               the public API: what other modules may import
    domain/                entities, value objects and pure rules
    ports/                 interfaces + injection tokens (what the module needs from outside)
    application/           one use case per file, @Injectable(), dependencies with @Inject(TOKEN)
    adapters/              port implementations, named <port>.<tech>.ts (lead.repository.mongo.ts, invitation-mailer.email.ts)
    http/                  controllers, presenters, request helpers
```

- One class per file. A use case receives its ports one by one in the constructor (`@Inject(LEAD_REPOSITORY) private readonly leads: LeadRepository`), so module files only list classes: `{ provide: TOKEN, useClass: Adapter }`.
- Time comes from the `CLOCK` token and the report time zone from `REPORT_TIME_ZONE` (`core/time/`), so tests pass fixed values.
- `eslint-plugin-boundaries` fails the lint if a dependency points outwards: `domain` → domain, core; `ports` → + ports; `application` → + application and `@nestjs/common`; `http` → + http, config and packages; `adapters` and module files → anything.
- Another module is imported only through its index (`@/modules/workspaces`), never by a deep path; inside a module, import files directly. Only module files and `app.module.ts` import `*.module` files. The lint enforces both rules.
- Modules from the base up: `workspaces` → `auth` → `pipelines` → `onboarding`/`team` → `leads` → `activities` → `intake`/`notifications`/`dashboards`. A module depends only on modules before it; a module that has to react to something later in the list listens to an outbox event instead of importing it. The one exception is `ActivityStoreModule`: leads writes its timeline straight into the activities collection.
- An http controller may compose use cases of several modules (`GET /me` joins the user with its workspaces).

## Multi-tenancy

- Organizations are `agency` or `crm`. A CRM may belong to an agency (`parentAgencyId`) or stand alone. Memberships give a user a role per organization: `owner`/`agency_admin` in an agency, `admin`/`seller` in a CRM.
- Agency owners and admins act as `admin` in every CRM of their agency. Nobody sees another agency. The rules live in `workspaces/domain/workspace-access.ts`.
- Routes under an agency: `@AgencyRoute()` on `agencies/:agencyId/...` and read `@CurrentAgencyAccess()`. Routes under a CRM: `@CrmRoute()` on `crms/:crmId/...` and read `@CurrentCrmAccess()`. Gate actions with `@RequirePermission('...')`; the matrix is `can()` in `@hagalecrm/shared`. Modules that use these guards import `WorkspacesModule`.
- No access, unknown id or invalid id all answer 403, so ids cannot be probed.
- Every collection that holds CRM data stores `crmId` and applies `crmScopedPlugin`: a query, update, delete or aggregation without `crmId` throws.
- Important changes are recorded through the `AuditLog` port (`core/audit/audit-log.ts`).
- A client CRM reached under an agency route (`agencies/:agencyId/crms/:crmId`) must belong to that agency: use cases call `assertCrmOfAgency`, which answers 403 like any other missing access.
- Onboarding (`/onboarding/agency`, `/onboarding/crm`) only works for a user with no workspace yet (409 otherwise). New CRMs get their pipeline stages from a template (`pipelines/domain/pipeline-templates.ts`: rentals, b2b, generic, in es or en).
- The commercial agreement of a CRM lives in `crm_agreements` (money in cents). Only the agency reads and edits it; the client CRM never gets it. The client admin only sees the guarantee progress on the dashboard (`crm:guarantee:read`).

## Rules

- Throw `DomainError` (`NOT_FOUND`, `INVALID`, `CONFLICT`); the global filter maps it to HTTP.
- Validate input in controllers with schemas from `@hagalecrm/shared` (`@Body({ schema })`, `@Query({ schema })`).
- Controllers return contract types from `@hagalecrm/shared` and map domain objects to them (dates with `toISOString()`). Domain and application never import the shared package.
- Every route is private unless marked `@Public()`. Webhooks are public, skip throttling and verify signatures on the raw body (that is why `main.ts` enables `rawBody`).
- Env is validated at boot in `config/env.ts`.
- Redis: one shared client (`REDIS_CLIENT`) in `core/cache/`. Use cases cache through the `Cache` port (`core/cache/cache.ts`); every value needs a TTL and is stored as JSON (dates come back as strings). The rate limiter keeps its counters in Redis so it holds across replicas. BullMQ queues share that Redis, which runs with `noeviction`.
- Unit tests of use cases that cache use `InMemoryCache` from `test/api/support/`.

## Leads

- A lead is unique per CRM by email or by `phoneKey` (last 10 digits of the phone). A duplicate answers 409 with `reason: duplicate_lead` and `existingLeadId`.
- `searchText` (name, company, email, phone digits) backs the search; `phoneKey` and `searchText` are recomputed on every update.
- A lead's `status` follows the category of its stage (`won`, `lost`, otherwise `open`) unless it is discarded. `MoveLead` sets `firstContactedAt` and `qualifiedAt` the first time a lead reaches those categories; `wonAt` and `lostAt` only while it stays there.
- `PUT /stages` replaces the whole pipeline: leads of removed stages move to the first stage, and statuses are re-synced with the categories.
- Deleting is soft (`deletedAt`), only for `crm:leads:delete` (admins) and only for discarded leads (`lead_not_discarded`). Discarding keeps the lead with a category and a reason.

## Activities

- Types: `note`, `comment`, `call`, `meeting`, `task` (with `dueAt` and `assigneeId`) and `event` (automatic: `lead_created`, `stage_changed`, `owner_changed`, `lead_discarded`, `lead_restored`, `duplicate_received`).
- Lead use cases write events through the `LEAD_TIMELINE` port; `ActivityStoreModule` owns the collection so `LeadsModule` and `ActivitiesModule` don't import each other in a cycle.
- Only the author edits or deletes an activity, admins included; the assignee can also complete a task. Events can't be changed.
- Every task belongs to a lead. `GET /crms/:crmId/tasks?assignee=` takes `me` (default), `all`, `unassigned` or a user id; only `crm:tasks:read_all` (admins) can ask for anything but `me` (`not_allowed`).
- The history pages with a cursor (`_id` descending).

## Lead capture

- `POST /intake/:key`: the key alone decides the CRM; `crmId` or similar fields in the payload are dropped. `readLeadPayload` maps common Spanish and English field names (also nested ones) and keeps the rest as `attributes`.
- 201 created, 200 duplicate (adds a `duplicate_received` activity to the existing lead), 400 `invalid_payload` (recorded with the payload), 404 unknown key. Every reception lands in `intake_events` (kept 90 days).
- Only the key hash is stored; the key is returned once when it's created or rotated.
- Import and export need `crm:leads:transfer` (admins). Imports arrive in batches of 500 rows and answer one result per row; exports are CSV with a BOM and formula-safe cells.
- `configureApp` (helmet, CORS, shutdown hooks) runs in `main.ts` and in the e2e app, so tests cover the same setup as production.

## Notifications and jobs

- Events: `new_lead` (admins or the chosen recipients; never the actor; CSV imports don't notify), `lead_assigned`, `task_assigned`, `task_due` (60 minutes ahead, once per due date). Each one is an in-app notification plus an email through `EmailSender`.
- Leads and activities only write outbox events (`lead-notifier.outbox.ts`, `task-notifier.outbox.ts`, event names in `ports/lead-events.ts` and `ports/task-events.ts`). `NotificationEventsSubscriber` in notifications turns them into notifications; `NotificationsModule` also holds the controllers, scheduled jobs and the weekly report.
- Notifications created from an outbox event carry its id as `sourceId` (unique per user), and emails send `Idempotency-Key`, so running an event twice repeats nothing.
- Notifications belong to a user, not to a CRM, so the bell shows all of them; the collection is not CRM-scoped.

## WhatsApp

- Every user saves their own phone with `PUT /me/phone` (E.164, `null` removes it). The phone belongs to the CRM, not to Clerk: syncing the profile keeps it.
- Only new leads go out by WhatsApp. After the in-app notification and the email, `NotificationEvents.newLead` writes one `notification.new_lead_whatsapp` event per recipient with a phone (same recipients as the email: the CRM's new-lead settings or its default admins).
- `SendNewLeadWhatsapp` reads the lead (fields, attributes, owner and the form message), sends it through `WHATSAPP_SENDER` and sets `whatsappSentAt` on the notification, so a repeated event never sends twice. A failed send retries through the outbox.
- `WHATSAPP_SENDER` (`core/whatsapp/`) is WasenderAPI when `WASENDER_API_KEY` is set (api and worker), otherwise the message is printed in the log.

## Transactions

- Every use case that creates, edits or deletes runs its body inside `UNIT_OF_WORK.run(...)` (`core/database/unit-of-work.ts`). If anything throws, every write of that call is undone. Nested calls join the outer transaction.
- MongoDB transactions need a replica set: docker runs `--replSet rs0`, local URIs end in `?directConnection=true`, Railway runs MongoDB HA.
- Inside a transaction, run database calls one after another (no `Promise.all`) and only through Mongoose models.
- Unit tests pass `immediateUnitOfWork` from `test/api/support/unit-of-work.ts`.

## Outbox and worker

- Side effects (emails, in-app notifications) never run inside a request. Use cases call a port whose adapter writes an event with `EVENT_OUTBOX.add(type, payload)` inside the same transaction (`outbox_events`).
- Each event type has a handler registered with `OutboxHandlers.on(type, handler)` in an `adapters/*-events.subscriber.ts` (`onModuleInit`) of the module that reacts to it. Handlers must be idempotent: they receive the event id.
- The worker (`apps/worker`) relays due events to the BullMQ queue `outbox-events` every second and processes them with concurrency 5. A failed event retries after 30 s, 1, 2 and 4 min and stays `failed` after the 5th attempt with `lastError`. A lost job is queued again after 5 minutes. Done events drop their payload and expire after 30 days.
- Scheduled jobs are BullMQ job schedulers on the `schedules` queue: due tasks every 5 minutes and the weekly report on Monday 8:00 in `REPORT_TIMEZONE`.
- To add a side effect: a port, an outbox adapter that writes the event, a subscriber with the handler, and an e2e that calls `drainOutbox(app)`.

## Emails

- Templates live in `core/email/templates/`: `layout.html`, `email.css` and one partial per shape (`message`, `weekly-report`, `stat-row`). `{{value}}` is escaped, `{{{html}}}` is inserted as is and only for parts already rendered. A missing value throws.
- `renderEmailHtml` fills the layout and inlines the CSS with juice. Each mailer exposes a pure function that returns the `Email` (subject, html, plain text) and a class that sends it.

## API docs

- Swagger UI at `/docs` and the OpenAPI JSON at `/docs/json`. Open in development; in production it exists only when `DOCS_USER` and `DOCS_PASSWORD` are set, behind Basic Auth.
- Every route has `@ApiContract({ summary, description?, response?, isPublic? })` as its first decorator, above `@Get`/`@Post`, and every controller has `@ApiTags`. Bodies and queries are documented from their `@Body({ schema })` and `@Query({ schema })`; `response` takes the shared zod schema. The status comes from `@HttpCode` or the verb.
- Summaries are short English sentences that say what the route does for the user. The e2e `api-docs` fails if a route has no summary.

## People of a CRM

- `WORKSPACE_MEMBERS` (workspaces) is the only source of who works in a CRM: its own members plus the owner and admins of its agency (`source: 'agency'`). Leads owners, task assignees, intake, notifications and the CRM users page all read it. Agency people are managed from the agency team, never from the CRM.
- New-lead and weekly-report emails go to the CRM own admins by default, or to the agency people while the CRM has none.

## Webhook intake

- `readLeadPayload` maps known names (Spanish and English) and keeps every other field, nested objects included, as lead attributes. It also reads `responsable`/`owner_email` (assigned only if that email belongs to someone in the CRM), `valor` + `moneda` (thousand separators allowed) and `mensaje`/`comentario` (saved as a note in the history, also on duplicates).
- A payload may wrap the lead in objects. The contact object is the least nested object that holds a phone or an email: the name (`name`, or first + last name) is read only from it, so a `form.name` or `company.name` never becomes the contact's name. Other known fields are read from the contact object first, then from the rest of the payload, least nested first. A name field outside the contact object is kept as additional data under its path (`form_name`). MongoDB maps reject `.` and a leading `$` in keys, so attribute keys replace `.` with `_` and drop a leading `$`.
- Webhook settings (default owner, source and campaign) apply only when the form doesn't send them. The key is stored as a hash and shown once.

## Dashboards

- `LEAD_STATS` (Leads) does the counting with indexed `countDocuments` and aggregations; `dashboards/` only combines it. `crmSnapshot` builds one CRM; the agency dashboard is the snapshots of its CRMs merged with `dashboard-math`.
- Leads count in the period by `createdAt`. Delivered = not invalid or duplicate. Unattended = open, no first contact, older than 24 h. The guarantee always uses the current month, whatever the period.
- Series buckets follow the `timeZone` query (the browser's) or `REPORT_TIMEZONE`; `fillSeries` adds the empty buckets so every chart has a continuous axis.
- Sellers don't see the guarantee or the "below pace" alert (`crm:guarantee:read`). Cost per lead = ad spend / leads delivered this month.

## Endpoints

The full list, with bodies, queries and answers, is in `/docs`.

Modules: `workspaces` (agencies, CRMs, memberships, agreements, access), `auth`, `pipelines` (stage templates and seeding), `onboarding` (HTTP that composes workspaces and pipelines), `team` (members and invitations), `leads` (also the stage editor), `activities`, `intake`, `notifications`, `dashboards`. Health lives in `core/health`.

Email goes through the `EmailSender` port (`core/email/email-sender.ts`): Resend when `RESEND_API_KEY` is set, otherwise the email is printed in the log. Invitations store only a SHA-256 hash of their token, last 14 days, and are accepted only by an account whose email matches. A workspace always keeps someone in charge: an owner in an agency, an admin in a standalone CRM.
