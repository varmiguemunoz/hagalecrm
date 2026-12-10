# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Agency operators.** People who run a lead-generation or marketing agency and manage the CRMs of their clients: they create a CRM per client, set the commercial agreement (leads guaranteed per month, ad spend, price), watch delivery against that guarantee and step into any client CRM to fix or configure it. The first agency is Ali Muñoz Advisory, which sells renter-lead generation to landlords and property managers in the US.
- **Client teams.** The staff of each client: an admin who configures their CRM and invites users, and sellers who call the leads that arrive, move them through the pipeline and log what happened. They work from a phone as often as from a computer.
- **Standalone CRM users.** Small businesses that sign up without an agency and use one CRM for their own sales. They may later turn their account into an agency.

## Product Purpose

An open-source, multi-tenant CRM with an agency model, in the spirit of GoHighLevel. Leads arrive by webhook (forms built in dForms and other platforms), API or CSV, land in the right client CRM within seconds, and are worked through a pipeline with activities and notifications. Success means no lead is lost or left unattended, each client sees what was delivered to them, and the agency can prove and steer the results it promised.

## Positioning

Built by an agency for agencies that sell leads: delivery is measured against the guarantee in each client's agreement, lead quality and speed-to-contact are first-class metrics, and the agency console consolidates every client CRM without ever mixing their data.

## Operating Context

- A user with no organization chooses on first sign-in: only a CRM, or an agency account.
- Agency members land on the agency view, switch into any client CRM from the header and return with "Back to agency". CRM members land directly in their CRM.
- Sellers react to "new lead" alerts and call within minutes; admins configure stages, webhooks and users; the agency reviews delivery, quality and alerts, and sends a weekly report every Monday.
- Clients of the first agency are Spanish-speaking landlords in Houston; the product serves Spanish and English equally.

## Capabilities and Constraints

- Organizations are agencies or CRMs; roles are owner and agency admin in an agency, admin and seller in a CRM. Agency members act as admins in their clients' CRMs. No agency ever sees another agency.
- Only a standalone CRM can become an agency; a CRM created by an agency never can.
- Pipelines are configurable per CRM with templates (rentals, B2B, generic); every stage has a category (new, contacted, qualified, in progress, won, lost) that drives the metrics.
- Every number in reports is labelled as guaranteed or estimated.
- Stack: React 19 + Vite, TanStack Query, react-hook-form with zod, Tailwind v4 with semantic tokens and JSON themes; NestJS API with contracts shared through `@hagalecrm/shared`. Auth by Clerk. URLs use ids: `/agency/:agencyId`, `/crm/:crmId`.
- UI copy in Spanish and English; the initial language follows the browser (Spanish when the browser is Spanish, English otherwise).
- Payments are disabled for now (an optional donation may come later).

## Brand Commitments

- Name: HágaleCRM. Logo: cream isometric blocks with one orange tile (`public/logo.webp`, favicons in `public/`).
- The visual language comes from the brand document in `docs/brand/DESIGN.md` ("The lead desk"): charcoal ground, cream type, orange reserved for action, Departure Mono for headings, numbers and small marks, Montserrat for every sentence people read. Corporate B2B register: no mascot, no emoji, no countdowns, no invented proof.

## Evidence on Hand

None yet. No real customers, testimonials, metrics or logos may appear in the product; demonstration data must be labelled as sample data.

## Product Principles

1. A lead never waits: new leads, pending contacts and overdue tasks are the most visible things on every screen that holds them.
2. Show what was delivered against what was promised, and label every number as guaranteed or estimated.
3. Tenants never mix: the agency sees all its clients, a client sees only itself, and the interface always makes clear which workspace you are in.
4. Fast at a desk, usable on a phone: every flow works one-handed on mobile and with the keyboard on desktop.
5. Every state is designed: loading, empty, error and success exist for each screen.

## Accessibility & Inclusion

WCAG 2.2 AA: contrast, full keyboard use, visible focus, screen-reader labels, reduced motion respected. Bilingual Spanish and English throughout.
