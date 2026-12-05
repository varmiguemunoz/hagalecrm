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
- Redis: one shared client (`REDIS_CLIENT`) in `shared/infrastructure/redis/`. Use cases cache through the `Cache` port (`shared/domain/cache.ts`); every value needs a TTL and is stored as JSON (dates come back as strings). The rate limiter keeps its counters in Redis so it holds across replicas. Queues (BullMQ) arrive in F6 on the same Redis, which runs with `noeviction`.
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
- `NotificationsCoreModule` holds persistence and the `LEAD_NOTIFIER`/`TASK_NOTIFIER` adapters so Leads and Activities can use them; `NotificationsModule` holds controllers, jobs and the weekly report. A failed notification is logged and never breaks the action that caused it.
- `JobScheduler` ticks every 5 minutes with a Mongo lock (`job_locks`): due-task reminders and the Monday 8:00 report in `REPORT_TIMEZONE`. Set `JOBS_ENABLED=false` to turn the jobs off (e2e does).
- Notifications belong to a user, not to a CRM, so the bell shows all of them; the collection is not CRM-scoped.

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

`GET /health` (public, reports database and cache) · `GET /me` · `PUT /me/last-context` · `POST /onboarding/agency` · `POST /onboarding/crm` · `GET /agencies/:agencyId` · `GET|POST /agencies/:agencyId/crms` · `GET|PATCH /agencies/:agencyId/crms/:crmId` · `PUT /agencies/:agencyId/crms/:crmId/agreement` · `GET /crms/:crmId` · `GET /crms/:crmId/agreement` · `POST /webhooks/clerk` · `GET /agencies/:agencyId/team` and `GET /crms/:crmId/team` with `POST invitations`, `DELETE invitations/:id`, `PATCH|DELETE members/:userId` · `GET /invitations/:token` (public) · `POST /invitations/:token/accept` · `POST /crms/:crmId/convert-to-agency` · `GET /crms/:crmId/stages` · `GET /crms/:crmId/people` · `GET|POST /crms/:crmId/leads` · `GET|PATCH|DELETE /crms/:crmId/leads/:leadId` · `POST /crms/:crmId/leads/:leadId/discard|restore|move` · `GET /crms/:crmId/board` · `PUT /crms/:crmId/stages` (admins) · `GET|POST /crms/:crmId/leads/:leadId/activities` · `PATCH|DELETE /crms/:crmId/activities/:activityId` · `GET /crms/:crmId/my-tasks` · `POST /intake/:key` (public, any origin) · `GET /crms/:crmId/integrations/webhook` · `POST /crms/:crmId/integrations/webhook/key` · `GET /crms/:crmId/intake-events` · `POST /crms/:crmId/leads-import` · `GET /crms/:crmId/leads-export` · `GET|POST /crms/:crmId/companies` · `GET|PATCH|DELETE /crms/:crmId/companies/:companyId` · `GET|POST /crms/:crmId/contacts` · `GET|PATCH|DELETE /crms/:crmId/contacts/:contactId` · `POST /crms/:crmId/leads/:leadId/contact` · `GET /crms/:crmId/activities?leadIds=` · `GET /notifications` · `GET /notifications/unread-count` · `POST /notifications/read-all` · `POST /notifications/:id/read` · `GET|PUT /crms/:crmId/notification-settings` (admins) · `POST /agencies/:agencyId/team/invitations/batch` and `POST /crms/:crmId/team/invitations/batch` (up to 20, result per email) · `PUT /crms/:crmId/integrations/webhook/settings` (admins) · `GET /crms/:crmId/activities/recent` · `GET /crms/:crmId/dashboard?from&to&timeZone` · `GET /agencies/:agencyId/dashboard?from&to&timeZone`

Modules: `auth`, `organizations` (agencies, CRMs, memberships, agreements, access), `pipelines` (stages), `onboarding` (HTTP that composes organizations and pipelines), `team` (members and invitations), `health`.

Email goes through the `EmailSender` port (`shared/domain/email-sender.ts`): Resend when `RESEND_API_KEY` is set, otherwise the email is printed in the log. Invitations store only a SHA-256 hash of their token, last 14 days, and are accepted only by an account whose email matches. A workspace always keeps someone in charge: an owner in an agency, an admin in a standalone CRM.
