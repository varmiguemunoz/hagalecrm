# HágaleCRM API

HágaleCRM API: Clerk auth, MongoDB with Mongoose. Lives in the monorepo; see the root `AGENTS.md`.

## Commands

- From the root: `pnpm db:up` (MongoDB in Docker) · `pnpm db:down`.
- Tests live outside the app, in `test/api/` at the repo root; run them from the root with `pnpm test` and `pnpm test:e2e`.
- Unit tests in `test/api/unit/<folder>/` mirror `src` (one folder per module, plus `core/` and `config/`) and cover services, entities and helpers with in-memory fakes (`test/api/support/`). A fake extends the real class (`super(null as never)`) and overrides its methods.
- End to end tests in `test/api/e2e/` boot the real `AppModule` against a MongoDB replica set and Redis in memory (the first run compiles Redis, which takes a few minutes). `ClerkClient` is replaced by `FakeClerkClient`; sign a request in with `authHeader(userId)`.
- Tests import with `@/` (`apps/api/src`) and `@test/` (`test/api`). Never `../`.
- Events written to the outbox are not sent during a request. In e2e call `drainOutbox(app)` before checking notifications or emails.

## Architecture: MVC by role, one folder per role

```
src/
  main.ts, app.module.ts   bootstrap
  config/                  env, configure-app, cors, api-docs
  core/                    shared infrastructure: errors, audit, cache, database, email, whatsapp, events, notifications, http, health, time
  modules/<module>/
    <module>.module.ts     Nest wiring: lists the classes of the module
    index.ts               the public API: what other modules may import
    controllers/   *.controller.ts   route, permission, input validation; calls a service and maps with a response
    services/      *.service.ts      opens unitOfWork.run(...) for writes and orders the steps
    entities/      *.entity.ts       a class with data and its rules; throws DomainError subclasses
    repositories/  *.repository.ts   reads and writes one collection through its Mongoose model
    schemas/       *.schema.ts       the Mongoose schema, its model name and document interface
    mappers/       *.mapper.ts       document to domain object and back
    responses/     *.response.ts     domain object to the contract type of @hagalecrm/shared
    types/         *.types.ts        interfaces and type aliases
    errors/        *.errors.ts       error factories
    events/        *.events.ts       outbox event names and payloads
    guards/ decorators/ clients/ subscribers/ helpers/   *.guard.ts, *.decorator.ts, *.client.ts (external APIs), *.subscriber.ts (outbox handlers), *.helper.ts (pure functions)
```

- The file suffix says its role and the folder is that suffix in plural. A folder with one file is fine. Never add `domain/`, `ports/`, `application/`, `adapters/` or `http/`.
- A request goes controller → service → entity or repository → response. Controllers never touch repositories, schemas or mappers; entities never import Nest, Mongoose or the shared package. The lint enforces both.
- A service groups the actions that change for the same reason (`LeadsService`, `LeadStatusService`), about 120 lines at most.
- Inject classes directly. Use an `abstract class` only when there are two real implementations (`EmailSender`, `WhatsappSender` in core). Time comes from the `CLOCK` token and the report time zone from `REPORT_TIME_ZONE` (`core/time/`), so tests pass fixed values.
- Injected classes are imported as values, never with `import type`, or Nest can't resolve them.
- Declare first and export once: a single `export { ... }` at the end of the file. Run `nest build` to catch a missing type; `tsc --noEmit` does not.
- Another module is imported only through its index (`@/modules/workspaces`), never by a deep path; inside a module, import files directly. Only module files and `app.module.ts` import `*.module` files. The lint enforces both rules.
- Modules from the base up: `workspaces` → `auth` → `pipelines` → `onboarding`/`team` → `leads` → `activities` → `intake`/`conversions`/`notifications`/`dashboards`. A module depends only on modules before it; a module that has to react to something later in the list listens to an outbox event instead of importing it. The one exception is `ActivityStoreModule`: leads writes its timeline straight into the activities collection.
- A controller may call services of several modules (`GET /me` joins the user with its workspaces).
- Controller class names and handler method names form the OpenAPI operationId: renaming them changes `/docs/json`.

## Multi-tenancy

- Organizations are `agency` or `crm`. A CRM may belong to an agency (`parentAgencyId`) or stand alone. Memberships give a user a role per organization: `owner`/`agency_admin` in an agency, `admin`/`seller` in a CRM.
- Agency owners and admins act as `admin` in every CRM of their agency. Nobody sees another agency. The rules live in `workspaces/helpers/workspace-access.helper.ts`.
- Routes under an agency: `@AgencyRoute()` on `agencies/:agencyId/...` and read `@CurrentAgencyAccess()`. Routes under a CRM: `@CrmRoute()` on `crms/:crmId/...` and read `@CurrentCrmAccess()`. Gate actions with `@RequirePermission('...')`; the matrix is `can()` in `@hagalecrm/shared`. Modules that use these guards import `WorkspacesModule`.
- No access, unknown id or invalid id all answer 403, so ids cannot be probed.
- Every collection that holds CRM data stores `crmId` and applies `crmScopedPlugin`: a query, update, delete or aggregation without `crmId` throws.
- Important changes are recorded through the `AuditLog` class (`core/audit/audit-log.ts`).
- A client CRM reached under an agency route (`agencies/:agencyId/crms/:crmId`) must belong to that agency: services call `assertCrmOfAgency`, which answers 403 like any other missing access.
- Onboarding (`/onboarding/agency`, `/onboarding/crm`) only works for a user with no workspace yet (409 otherwise). New CRMs get their pipeline stages from a template (`pipelines/helpers/pipeline-template.helper.ts`: rentals, b2b, generic, services, products, courses, in es or en); without `pipelineTemplate` they get the one of their CRM type.
- Every CRM has a business type (`crmType`: lead_generation, services, in_person_products, courses, generic), chosen at creation and changed with `PATCH /crms/:crmId/type`. CRMs created before types existed have `null` and read as `lead_generation` (`crmTypeOf`). The catalog of types (their pipeline and dashboard template) is `CRM_TYPES` in `@hagalecrm/shared`.
- The commercial agreement of a CRM lives in `crm_agreements` (money in cents). Only the agency reads and edits it; the client CRM never gets it. The client admin only sees the guarantee progress on the dashboard (`crm:guarantee:read`).

## Rules

- Throw `DomainError` (`NOT_FOUND`, `INVALID`, `CONFLICT`); the global filter maps it to HTTP.
- Validate input in controllers with schemas from `@hagalecrm/shared` (`@Body({ schema })`, `@Query({ schema })`).
- Controllers return contract types from `@hagalecrm/shared` and map domain objects to them (dates with `toISOString()`). Domain and application never import the shared package.
- Every route is private unless marked `@Public()`. Webhooks are public, skip throttling and verify signatures on the raw body (that is why `main.ts` enables `rawBody`).
- Env is validated at boot in `config/env.ts`.
- Redis: one shared client (`REDIS_CLIENT`) in `core/cache/`. Services cache through the `Cache` class (`core/cache/cache.ts`); every value needs a TTL and is stored as JSON (dates come back as strings). The rate limiter keeps its counters in Redis so it holds across replicas. BullMQ queues share that Redis, which runs with `noeviction`.
- Unit tests of services that cache use `InMemoryCache` from `test/api/support/`.

## Leads

- A lead is unique per CRM by email or by `phoneKey` (last 10 digits of the phone). A duplicate answers 409 with `reason: duplicate_lead` and `existingLeadId`.
- `searchText` (name, company, email, phone digits) backs the search; `phoneKey` and `searchText` are recomputed on every update.
- A lead's `status` follows the category of its stage (`won`, `lost`, otherwise `open`) unless it is discarded. `Lead.moveTo` sets `firstContactedAt` and `qualifiedAt` the first time a lead reaches those categories; `wonAt` and `lostAt` only while it stays there.
- `PUT /stages` replaces the whole pipeline: leads of removed stages move to the first stage, and statuses are re-synced with the categories.
- `POST /leads` takes an optional `stageId` (a stage of the CRM, otherwise `unknown_stage`); without it the lead starts in the first stage. Its status and milestones follow that stage, as if it had moved there.
- Deleting is for good, only for `crm:leads:delete` (admins) and only for discarded leads (`lead_not_discarded`). In the same transaction it removes the lead and all its activity (notes, comments, calls, meetings, tasks, events) and publishes `lead.deleted`; on that event notifications deletes the in-app notices that link to the lead and intake deletes its `intake_events`. The audit log keeps `lead.deleted`. `lead.created`, `lead.owner_changed` and `task.assigned` events that run after the delete (a retry, a slow worker) notify nobody, so no notice comes back. Older leads deleted while it was soft still carry `deletedAt`, so reads keep filtering it. Discarding (archiving) keeps everything.

## Deleting a CRM

- `DELETE /crms/:crmId` needs `crm:delete` (admins). A client CRM can only be deleted by its agency (owner or agency admin), never by the client's admin (`agency_only`), even though agency people act as admins inside it.
- `CrmDeletionService` (workspaces) removes the agreement, every membership and the organization in one transaction, records `crm.deleted` in the audit log (of the agency for a client CRM) and publishes `crm.deleted`. Each later module deletes its own data in a `*-crm-events.subscriber.ts`: leads (leads and activities), pipelines (stages), intake (integration and receptions), conversions (Meta connection and sent events), dashboards (layout), notifications (notices and settings) and team (invitations). The handlers are idempotent `deleteMany` by `crmId`.
- People keep their accounts; they only lose access to that CRM.
- `invitation.sent` carries the `organizationId`; if that organization no longer exists when the event runs, no email goes out. Older events without it are still sent.
- The webhook answers 404 for a deleted CRM from the moment of the delete, before its integration is cleaned, so no lead lands after it. Deploy the worker no later than the api: an old worker has no `crm.deleted` handler.

## Activities

- Types: `note`, `comment`, `call`, `meeting`, `task` (with `dueAt` and `assigneeId`) and `event` (automatic: `lead_created`, `stage_changed`, `owner_changed`, `lead_discarded`, `lead_restored`, `duplicate_received`).
- `LeadHistory` writes the timeline through `ActivityRepository`; `ActivityStoreModule` owns the collection so `LeadsModule` and `ActivitiesModule` don't import each other in a cycle.
- Only the author edits or deletes an activity, admins included; the assignee can also complete a task. Events can't be changed.
- Every task belongs to a lead. `GET /crms/:crmId/tasks?assignee=` takes `me` (default), `all`, `unassigned` or a user id; only `crm:tasks:read_all` (admins) can ask for anything but `me` (`not_allowed`).
- The history pages with a cursor (`_id` descending).

## Lead capture

- `POST /intake/:key`: the key alone decides the CRM; `crmId` or similar fields in the payload are dropped. `readLeadPayload` maps common Spanish and English field names (also nested ones) and keeps the rest as `attributes`.
- 201 created, 200 duplicate (adds a `duplicate_received` activity to the existing lead), 400 `invalid_payload` (recorded with the payload), 404 unknown key. Every reception lands in `intake_events` (kept 90 days).
- A webhook lead is never dropped because MongoDB fails. Any error that is not a `DomainError`, or no answer in 8 seconds, puts the lead in the BullMQ queue `intake-retries` (`IntakeRetryQueue`: key hash, payload and reception date) and answers 202 `queued`. `IntakeWorker` runs `LeadIntakeService.process` every 30 seconds until it gets in. An unknown key or invalid payload is not retried; the job stays 90 days in the failed set. Only when Redis fails too does the request answer 500.
- The rate limiter lets requests through while Redis is down, so a Redis outage alone does not stop the webhook.
- Only the key hash is stored; the key is returned once when it's created or rotated.
- Import and export need `crm:leads:transfer` (admins). Imports arrive in batches of 500 rows and answer one result per row; exports are CSV with a BOM and formula-safe cells, with every lead (discarded ones too), its dates (created, updated, first contact, qualified, won, lost, discarded), the discard category and reason, and one column per attribute.
- `configureApp` (helmet, CORS, shutdown hooks) runs in `main.ts` and in the e2e app, so tests cover the same setup as production.

## Meta conversions

- `conversions/` sends won leads to Meta through the Conversions API (web events), so ads can optimize for leads that close.
- `lead.won` (`{ crmId, leadId, wonAt }`) is added to the outbox, in the same transaction, only when a lead enters a won stage: moving it or creating it there. Moves between won stages publish nothing, and neither does `PUT /stages` turning a stage into a won one: those sales already happened, and sending them dated now would mislead Meta.
- The webhook keeps the ad click apart from the attributes, in `adClick` on the lead (never returned by the API): `fbc`/`_fbc`, `fbp`/`_fbp`, or `fbclid`, from which `fbc` is built (`fb.1.<received ms>.<fbclid>`). A duplicate reception does not change it.
- The event is `Purchase`, `event_id` `won-<leadId>`, `action_source` `system_generated`. `user_data` carries SHA-256 of the trimmed lowercase email, phone (digits; ten digits get `57`), first and last name, city (letters and digits only) and lead id, plus `fbc` and `fbp` as they are. `custom_data` has the lead value (0 when it has none, because Meta requires a value on `Purchase`) and currency.
- A lead is sent once (`meta_conversion_events`, one record per lead: `sent`, `skipped` or `failed`); only `sent` is final. It is skipped, without error, when the win is older than 7 days, there is no email, phone or ad click, or the CRM has no connection. A connected CRM on a server without `SECRETS_KEY` is recorded as `failed`, so the settings page shows it.
- A 4xx from Meta is recorded in `lastError` and not retried. A 5xx, 408, 429, an error Meta marks `is_transient` or a network error records the lead as `failed` and fails the event, so the outbox retries it.
- `GET/PUT/DELETE /crms/:crmId/meta-conversions` needs `crm:settings:manage`. The access token is stored with AES-256-GCM under `SECRETS_KEY` (32 bytes in base64, same value in api and worker) and never comes back; answers carry only its last 4 characters. Without `SECRETS_KEY`, saving answers 409 `meta_not_available`.
- Pending (phase 2): Meta instant forms (Lead Ads) with `lead_id` and one event per pipeline stage.

## Notifications: modules publish, core/notifications sends

```
module ──EventOutbox.add('lead.created', data)──▶ outbox ──▶ NotificationDispatcher (core/notifications)
                                                               1. NotificationAudience: who receives it and with which data
                                                               2. in-app notice (NotificationInbox), if the event has one
                                                               3. one email and one WhatsApp per recipient, with the event's templates
```

- A module never sends anything. It publishes an event with `EventOutbox.add(type, payload)` and stops there. Only `core/notifications` uses `EmailSender` and `WhatsappSender`; the lint fails if a module imports `core/email` or `core/whatsapp`.
- `core/notifications/notification.registry.ts` is the one table to read: per event, whether it has an in-app notice, its email template and its WhatsApp template. The channels of an event are the templates it has.
- Templates: emails in `core/email/templates/*.template.tsx`, WhatsApp texts in `core/whatsapp/templates/*.template.ts`. Each one is a pure function of its data.
- `core` cannot read modules, so it declares two abstract classes that `NotificationsModule` implements: `NotificationAudience` (`NotificationAudienceService`: recipients and template data per event) and `NotificationInbox` (`NotificationInboxService`: saves the in-app notice).
- To add a notification: the module publishes its event; add the event to `NotificationEvent`, its templates in `core/email/templates` or `core/whatsapp/templates`, one line in the registry, one case in `NotificationAudienceService`, and an e2e that calls `drainOutbox(app)`.
- `newLeadRecipients` in the notification settings only accepts agency people (`not_agency_person`): the CRM team is not optional. The rule lives in `notifications/helpers/new-lead-recipients.helper.ts`.
- Events: `invitation.sent` (email to the invited address), `lead.created` (always every member of that CRM, sellers included, plus the agency people chosen in its notification settings; the agency gets it only while the CRM has no members of its own; never another CRM, never the actor; CSV imports don't publish it), `lead.owner_changed`, `task.assigned`, `task.due` (60 minutes ahead, once per due date) and `report.weekly`. Notices only reach current members of the CRM.
- Scheduled jobs (`DueTasksService`, `WeeklyReportService`) call `NotificationDispatcher.dispatch(...)` directly.
- Notifications created from an outbox event carry its id as `sourceId` (unique per user); emails send `Idempotency-Key` (`notification-<id>`, `invitation-<event id>`); a WhatsApp sets `whatsappSentAt`. So running an event twice repeats nothing.
- If any email or WhatsApp of an event fails, the others still go out and the event fails, so the outbox retries it; what already went out is not repeated.
- Notifications belong to a user, not to a CRM, so the bell shows all of them; the collection is not CRM-scoped.

## Alarms

- `SystemAlarm` (`core/alerts/`) emails the addresses in `ALERT_EMAILS` (comma separated) when something breaks for good: an outbox event fails its last attempt (`OutboxProcessor`), or a webhook lead can't get in (`invalid_payload`, or neither MongoDB nor Redis could keep it), through `IntakeAlarmService`. A lead kept for a retry raises `intake_queued`.
- It sends straight through `EmailSender`, not the outbox, so it still works when the outbox is the thing that broke. It never throws, it always logs, and it sends one email per kind and CRM every 15 minutes (`Cache.claim`, Redis `SET NX`).
- Without `ALERT_EMAILS` it only logs. Modules use it through `SystemAlarm`; they still never import `core/email`.

## WhatsApp

- Every user saves their own phone with `PUT /me/phone` (E.164, `null` removes it). The phone belongs to the CRM, not to Clerk: syncing the profile keeps it.
- Only new leads go out by WhatsApp, to the same recipients as the email who saved a phone. The text carries the lead's fields, attributes, owner and the form message, read when the event runs.
- `notification.new_lead_whatsapp` is the old event of this flow; `NewLeadWhatsappService` still handles the ones left in the outbox.
- `WhatsappSender` (`core/whatsapp/`) is WasenderAPI when `WASENDER_API_KEY` is set (api and worker), otherwise the message is printed in the log.

## Transactions

- Every service method that creates, edits or deletes runs its body inside `UnitOfWork.run(...)` (`core/database/unit-of-work.ts`). If anything throws, every write of that call is undone. Nested calls join the outer transaction.
- MongoDB transactions need a replica set: docker runs `--replSet rs0`, local URIs end in `?directConnection=true`, Railway runs MongoDB HA.
- Inside a transaction, run database calls one after another (no `Promise.all`) and only through Mongoose models.
- Unit tests pass `immediateUnitOfWork` from `test/api/support/unit-of-work.ts`.

## Outbox and worker

- Side effects (emails, in-app notifications) never run inside a request. Services write an event with `EventOutbox.add(type, payload)` inside the same transaction (`outbox_events`).
- Handlers are registered with `OutboxHandlers.on(type, handler)` in `onModuleInit`: `NotificationDispatcher` registers every event of the registry; any other reaction goes in a `subscribers/*-events.subscriber.ts` of the module that reacts to it. An event may have several handlers (`lead.deleted` has two): all of them run even if one fails, and then the event fails and is retried whole, so every handler must be idempotent; they receive the event id.
- The worker (`apps/worker`) relays due events to the BullMQ queue `outbox-events` every second and processes them with concurrency 5. A failed event retries after 30 s, 1, 2 and 4 min and stays `failed` after the 5th attempt with `lastError`. A lost job is queued again after 5 minutes. Done events drop their payload and expire after 30 days.
- Scheduled jobs are BullMQ job schedulers on the `schedules` queue: due tasks every 5 minutes and the weekly report on Monday 8:00 in `REPORT_TIMEZONE`.
- To add a side effect that is not a notification: the event in `events/`, a service call to `EventOutbox.add`, a subscriber with the handler, and an e2e that calls `drainOutbox(app)`.

## Emails

- Emails use React Email (`react-email`). Every email has the same two files, with the same name: `core/email/data/<email>.data.ts` and `core/email/templates/<email>.template.tsx`.
- `data/` holds the input type (`LeadAssignedData`) and a pure function (`leadAssignedContent`) that returns the texts ready to show. No React here. Texts used by several emails live in `shared.data.ts`.
- `templates/` only arranges components with that content and calls `renderEmail(subject, <EmailLayout>...</EmailLayout>)`, which returns `{ subject, html, text }`; the plain text comes from the html, never written by hand. No texts, styles or formatting here, and a template never imports another template (the lint enforces it).
- `components/` holds every shared piece: `EmailLayout`, `Paragraph`, `DetailList`, `DetailRow`, `Callout`, `ActionButton`, `MultilineText`, and the palette in `email-colors.ts`. Each component keeps its own styles. React escapes every value.
- To add an email: its data file, its template, and a new component only if none of these fits.
- React stays inside `core/email`. `EmailChannel` awaits the template, adds the address and the idempotency key and sends it.

## API docs

- Swagger UI at `/docs` and the OpenAPI JSON at `/docs/json`. Open in development; in production it exists only when `DOCS_USER` and `DOCS_PASSWORD` are set, behind Basic Auth.
- Every route has `@ApiContract({ summary, description?, response?, isPublic? })` as its first decorator, above `@Get`/`@Post`, and every controller has `@ApiTags`. Bodies and queries are documented from their `@Body({ schema })` and `@Query({ schema })`; `response` takes the shared zod schema. The status comes from `@HttpCode` or the verb.
- Summaries are short English sentences that say what the route does for the user. The e2e `api-docs` fails if a route has no summary.

## People of a CRM

- `WorkspaceMembersRepository` (workspaces) is the only source of who works in a CRM: its own members plus the owner and admins of its agency (`source: 'agency'`). Leads owners, task assignees, intake, notifications and the CRM users page all read it. Agency people are managed from the agency team, never from the CRM.
- New-lead and weekly-report emails go to the CRM own admins by default, or to the agency people while the CRM has none.

## Webhook intake

- `readLeadPayload` maps known names (Spanish and English) and keeps every other field, nested objects included, as lead attributes. It also reads `responsable`/`owner_email` (assigned only if that email belongs to someone in the CRM), `valor` + `moneda` (thousand separators allowed) and `mensaje`/`comentario` (saved as a note in the history, also on duplicates).
- A payload may wrap the lead in objects. The contact object is the least nested object that holds a phone or an email: the name (`name`, or first + last name) is read only from it, so a `form.name` or `company.name` never becomes the contact's name. Other known fields are read from the contact object first, then from the rest of the payload, least nested first. A name field outside the contact object is kept as additional data under its path (`form_name`). MongoDB maps reject `.` and a leading `$` in keys, so attribute keys replace `.` with `_` and drop a leading `$`.
- The webhook setting (default owner) applies only when the form doesn't name one. Source and campaign come only from the form's own fields (`source`/`fuente`/`utm_source`, `campaign`/`utm_campaign`…). The key is stored as a hash and shown once.

## Dashboards

- `LeadStatsRepository` (leads) does the counting with indexed `countDocuments` and aggregations; `dashboards/` only combines it. `CrmMetricsService` reads the numbers of one CRM; the agency dashboard is the metrics of its CRMs merged with `merge-metrics.helper.ts`.
- Leads count in the period by `createdAt`. Delivered = not invalid or duplicate. Unattended = open, no first contact, older than 24 h. The guarantee always uses the current month, whatever the period.
- Series buckets follow the `timeZone` query (the browser's) or `REPORT_TIMEZONE`; `fillSeries` adds the empty buckets so every chart has a continuous axis.
- Sellers don't see the guarantee or the "below pace" alert (`crm:guarantee:read`). Cost per lead = ad spend / leads delivered this month.
- The CRM dashboard is made of blocks. The catalog is `BLOCKS` in `@hagalecrm/shared` (size, group, data section, permission); a type's template is `CRM_TYPES[type].blocks`. Adding a block or a type is one entry there, plus its copy and component in the web, plus its numbers if it needs new ones.
- Every block has a place in a 12-column grid (`x`, `y`, `w`, `h`). The contract rejects a block smaller than its kind's minimum (`BLOCK_SIZES`), wider than the grid, taller than 12 rows, overlapping another, or more than 16 blocks. Layouts saved before positions existed are placed with `placeBlocks` when read.
- `dashboard_layouts` keeps the blocks a CRM chose (one per CRM). Without one, `DashboardLayoutService` answers the template of the CRM type, so nothing is seeded at creation. `GET/PUT/DELETE /crms/:crmId/dashboard-layout`: reading needs `crm:read`, saving and going back to the template need `crm:dashboard:manage` (admins).
- `GET /dashboard` answers the blocks too and computes `sales` (won value, open pipeline, win rate, average ticket, won by owner) and `activity` (calls, meetings, overdue tasks) only when a block needs them; otherwise they are `null`. Blocks with a permission the viewer lacks (the guarantee for sellers) are left out of every answer and can't be saved by them.

## Endpoints

The full list, with bodies, queries and answers, is in `/docs`.

Email goes through the `EmailSender` abstract class (`core/email/email-sender.ts`): Resend when `RESEND_API_KEY` is set, otherwise the email is printed in the log. Invitations store only a SHA-256 hash of their token, last 14 days, and are accepted only by an account whose email matches. A workspace always keeps someone in charge: an owner in an agency, an admin in a standalone CRM.
