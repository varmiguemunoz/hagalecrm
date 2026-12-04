# HágaleCRM web

HágaleCRM frontend: React 19 + Vite, Clerk auth. Lives in the monorepo; see the root `AGENTS.md`. Talks to `apps/api`.

## Commands

- From the root: `pnpm --filter @hagalecrm/web <script>`, or `pnpm dev` for everything.
- `pnpm dev` · `pnpm build` · `pnpm typecheck` · `pnpm lint` · `pnpm format` · `pnpm test` · `pnpm test:browser`
- Unit tests (Vitest) live next to the code as `*.test.ts`. Browser tests (Playwright) live in `e2e/` and run against `pnpm stack:up`.

## How to write code here

- Write for a junior developer: short functions, descriptive names, early returns, one idea per component.
- No comments. If code needs a comment, rename or split it until it explains itself.
- Imports use the `@/` alias (points to `src`). Never `../`.
- React Compiler is on: no `useMemo`, `useCallback` or `memo`. `useEffect` only to sync with something outside React.

## Structure (screaming architecture)

- `src/app/`: the composition root. `App.tsx` (providers), `router.tsx`, `layouts/`, navigation.
- `src/modules/<feature>/`: `pages/ components/ hooks/ services/ lib/` as needed, plus `messages.ts` (es/en copy), `routes.tsx` and `index.ts` (public API).
- Other modules are imported only through their `index.ts`. Dependency direction: feature modules → `core`, and `auth` is used by all. Never import back up that chain.
- `core/`: design system, shells, http (axios), query client, i18n, app config.
- Data: `services/` call the API and parse with schemas from `@hagalecrm/shared` (never local schemas for API data); `hooks/*.queries.ts` expose TanStack `queryOptions`; route loaders prefetch; pages use `useSuspenseQuery` inside `Suspense` with a skeleton of the same shape.
- Modals and drawers: native `<dialog>` rendered with `createPortal` into `#overlay-root`.
- Icons: `react-icons/lu` only.

## Design rules

- UI work goes through the `impeccable` skill; frontend platform work through `modern-web-guidance`. Read `PRODUCT.md`, `DESIGN.md` and `.impeccable/surfaces/src.md` first.
- Components use semantic tokens only: colors (`bg-surface`, `text-muted`, `bg-accent`), type utilities (`title-display`, `text-page-title`, `text-section-title`, `label-text`, `numeric`, `text-numeral-lg`, `text-numeral-sm`) and `rounded-ui`. Tailwind's default palette and fonts are disabled.
- Themes are JSON files in `src/themes/` (registered in `src/themes/index.ts`), selected by name in `src/app.config.json`. `core/theme/apply-theme.ts` turns the JSON into `--app-*` variables at startup. In dev, `?theme=<name>` previews another theme.
- A theme chooses `layout`: `rail` (side navigation) or `topbar`. `core/components/shell/AppShell.tsx` picks the shell; pages don't know which one is active.
- Fonts available to themes (`core/design-system/fonts.css`, stacks in `core/theme/font-stacks.ts`): Public Sans, Alfa Slab One, Fira Sans, Fira Mono, Jersey 15, Montserrat, Bebas Neue, Departure Mono. A theme assigns them to four roles: `--app-font-display`, `--app-font-body`, `--app-font-label`, `--app-font-numeral`.
- Every screen has loading, empty, error and success states. All copy goes in `messages.ts` in both languages.

## API contract (`VITE_API_URL`)

Shapes live in `@hagalecrm/shared`. Bearer token from Clerk on every request. `401` sends the user to sign-in.

- `GET /me`
