# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Varies per app. This is a reusable starter for every new SaaS the owner builds from scratch; each app defines its own audience later. The template must serve both consumers buying credits for a tool and small teams using it at work, without assuming either.

## Product Purpose

A React + Vite starter that ships the parts every app repeats: sign-in with Clerk, subscriptions and one-time credit packs through Stripe Checkout, and a credit balance that gates paid actions. Success means a new app starts with working auth, payments and credits on day one, and its owner only builds the core feature.

## Positioning

Copy-paste starter paired with a NestJS backend template (hexagonal) that answers its API contract. Visual style is decoupled: themes are selected from `app.config.json`, so the same screens can wear different looks.

## Operating Context

Users arrive from a marketing page or an invite, sign in, land on a dashboard, buy a plan or a credit pack when they run out, and come back to billing to manage the subscription through the Stripe portal.

## Capabilities and Constraints

- Auth: Clerk (sign-in, sign-up, account). Payments: Stripe hosted Checkout and Customer Portal, no card fields in the app.
- Credits are consumed only by the backend; the frontend shows balance, history and an upsell when an action returns 402.
- Plans and credit packs come from the backend; nothing is hardcoded.
- UI copy in Spanish and English with a lightweight i18n layer; code in English.
- Stack: React 19, Vite, React Router (data mode), TanStack Query, axios, Tailwind v4, react-icons.
- Screaming architecture under `src/modules`.
- Phase 5 adds five selectable themes; components must only use semantic tokens.

## Evidence on Hand

None. No real customers, testimonials, logos, pricing or metrics exist; screens must not fabricate them. Placeholder brand name comes from `app.config.json`.

## Product Principles

1. The template disappears behind the app built on it: neutral, precise, no decoration that a new product would have to remove.
2. Money and credits are always explicit: the user knows their balance, plan and what an action costs before paying.
3. Every state is designed: loading, empty, error and success exist for each screen.
4. One look, many themes: structure lives in components, identity lives in tokens.

## Accessibility & Inclusion

WCAG 2.2 AA: contrast, full keyboard use, visible focus, screen-reader labels, reduced motion respected.
