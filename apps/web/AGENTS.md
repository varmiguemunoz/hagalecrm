# HágaleCRM web

HágaleCRM frontend: React 19 + Vite, Clerk auth. Lives in the monorepo; see the root `AGENTS.md`. Talks to `apps/api`.

## Commands

- From the root: `pnpm --filter @hagalecrm/web <script>`, or `pnpm dev` for everything.
- Tests live outside the app. Unit tests (Vitest) in `test/web/unit/<module>/*.test.ts`, importing with `@/`. Browser tests (Playwright) in `test/web/browser/`, run against `pnpm stack:up`. From the root: `pnpm test` and `pnpm test:browser`.

## How to write code here

- React Compiler is on: no `useMemo`, `useCallback` or `memo`. `useEffect` only to sync with something outside React.
- Drag and drop in lists (the pipeline) goes through `@dnd-kit` (`core`, `sortable`, `utilities`): `useSortable` plus `CSS.Translate.toString(transform)` for the style, `arrayMove` for the new order. The dashboard grid uses `react-grid-layout` instead, because blocks move freely and resize from their edges. Never compute positions or transforms by hand.

## Structure (screaming architecture)

- `src/app/`: the composition root only: `App.tsx` (providers), `router.tsx` and `ClerkProviderWithLocale.tsx`.
- `src/modules/layouts/`: route layouts, error pages and the navigation of each workspace. It is the only module allowed to import several feature modules, and only `app/router.tsx` imports it.
- `src/modules/<feature>/` has these folders, each with one job:
  - `pages/`: one page per file. A page only calls hooks and composes components.
  - `components/`: one component per file. Group them in subfolders by area when a module has many (`leads/components/board/`).
  - `skeletons/`: loading states (skeletons, loading rows), one per file.
  - `types/`: the interfaces and types of the module (`<feature>.types.ts`). Only a component's own `Props` stay next to it.
  - `hooks/`: TanStack queries (`*.queries.ts`), mutations (`*.mutations.ts`) and UI hooks such as table columns.
  - `lib/`: pure functions, tested in `test/web/unit/<module>/`: helpers, paths, form schemas (`<name>-form.ts`).
  - `services/`: calls to the API.
  - `loaders/`: route loaders that prefetch data.
  - `messages.ts` (es/en copy), `routes.tsx` and `index.ts` (public API).
- A file in `components/`, `skeletons/` or `pages/` holds one component, its `Props` and UPPER_CASE constants. Helpers, hooks, types and schemas live in their folders. The lint rules in `eslint/structure-rules.js` enforce it.
- Other modules are imported only through their `index.ts`. Dependency direction: `layouts` → feature modules → `core`, and `auth` is used by all. Never import back up that chain.
- An `index.ts` exports only what other modules import. `package.json` declares `"sideEffects": ["**/*.css"]`, so whatever a page doesn't use stays out of the first bundle; keep modules free of import-time side effects.
- Navigation labels live in `layouts/messages.ts`, so the menu doesn't pull every module's copy into the first bundle.
- `core/` follows the same folders and holds the design system, shells, http (axios), query client, i18n and app config.
- Data: `services/` call the API and parse with schemas from `@hagalecrm/shared` (never local schemas for API data); `hooks/*.queries.ts` expose TanStack `queryOptions`; `loaders/` prefetch; pages use `useSuspenseQuery` inside `Suspense` with a skeleton of the same shape.
- Modals, drawers and `ConfirmDialog`: native `<dialog>` rendered with `createPortal` into `#overlay-root`. Anchored panels (menus, switchers) use the native `popover` attribute with the `anchored-popover` class. Never open a library popup from inside a drawer (Clerk's `UserButton`, for example): it mounts in `body`, behind the modal `<dialog>` and blocked by it. That is why `UserMenu` is our own.
- To focus a field when a `Modal` opens, mark it with `data-autofocus`. React's `autoFocus` runs before `showModal()`, which then moves the focus to the close button.
- Toasts: `toast` from `sonner` (`toast.success`, `toast.error`, `toast.promise`). `<AppToaster />` is mounted once in `App.tsx`; don't add another.
- Forms: `react-hook-form` + `zodResolver`, with `TextField`, `TextAreaField`, `SelectField` and `FormError` from `core/components/form/`. Spread `register('field')` into the field and pass `errors.field?.message` as `error`. Zod messages are localized in `core/lib/validation-messages.ts`.
- Lists: `DataTable` + `Pagination` from `core/components/table/`, `SearchInput` for search. Keep `page` and search in the URL with `useSearchParamState`.
- Icons: `react-icons/lu` only.
- Tables: page size lives in the URL (`?size=25|50`, 15 by default, via `usePageParams`). `DataTable` measures itself and only scrolls inside once it is taller than 70% of the screen. Mark long text columns with `wrap` so the table fits without a sideways scroll. Pass `renderCard` to show a list instead of the table below 768 px (see `LeadListItem`).
- Filters: a `FiltersButton` next to the search opens a `FiltersDrawer`; values stay in the URL and apply only on "Aplicar" (`useFiltersPanel`).
- Side panels with header, body and footer use `DrawerPanel`; multi-row forms in a modal use `Modal size="wide"`.
- Dashboards (`modules/dashboards`): the period lives in the URL (`?period=7d|90d|month`, 30 days by default) and ends at the start of tomorrow, so the query key is stable all day. Charts are plain SVG/CSS; every chart shows its numbers or has a "Ver los datos" table.
- The CRM dashboard draws the blocks the API answers (`dashboard.blocks`, each with `x`, `y`, `w`, `h`) in a 12-column `react-grid-layout` grid (`components/blocks/BlockGrid.tsx`) with vertical compaction (`BLOCK_COMPACTOR`), so blocks float up, never leave gaps and never stack on each other; `components/blocks/DashboardBlockContent.tsx` maps each block kind to its component and `lib/dashboard-editor.ts` holds the editing rules (grid item limits per kind, arrange, remove, add at the bottom, at most `MAX_DASHBOARD_BLOCKS` = 16, which blocks are left). Admins (`crm:dashboard:manage`) edit it in place on screens 768 px and wider: drag a block by its header (it starts after 8 px and stays inside the grid) and resize it from its sides, its bottom or its bottom corners (the top edge is the drag bar), between the minimum of its kind (`BLOCK_SIZES`) and the full width. The edit bar shows the live block count and icon-only actions with tooltips: add, restore the template, cancel and save. Narrower screens stack the blocks and can't edit. A new block needs its kind in `BLOCKS` (`@hagalecrm/shared`), a case in `DashboardBlockContent` and its `block_`/`blockHint_` copy.
- PWA: `public/manifest.webmanifest` and a hand-written `public/sw.js` (no plugin). The worker caches only the app shell and hashed `/assets/*`; it never touches other origins (API, Clerk) or non-GET requests, so no user data is ever cached. Bump `CACHE` in `sw.js` when the shell files change. `main.tsx` registers it in production builds only, and a new version takes over on its own (pages always come from the network first). The browser offers the install only once, at page load, so `core/lib/pwa-install.ts` keeps that offer from startup; `InstallAppPanel` (`/account`) shows the install button, the iPhone steps or "Instalada".
- The business type of a CRM (`CrmTypeField`, in `pipelines`) is chosen when creating it, preselects its pipeline template, and can be changed in the CRM settings.
- Choices that need a title and a description use `OptionSelect` (`core/components/form/`): a button plus a `popover` listbox with keyboard support (`core/lib/option-navigation.ts`). Wire it to react-hook-form with `Controller`.
- CRM settings is one page (`crm-settings`) made of `SettingsSection` rows: business type, lead capture (webhook, CSV import and, only when the CRM has leads, "Descargar leads", from `capture`), notices, convert to agency and the danger zone. There is no capture page; the CSV import lives at `settings/import`.
- The "Meta Ads" section (`modules/conversions`, right after lead capture) connects the CRM's pixel to the Conversions API (`/crms/:crmId/meta-conversions`): the access token is only ever sent, never read back.
- The danger zone deletes the CRM (`DELETE /crms/:crmId`). It shows only to who can do it (`lib/can-delete.ts`): admins of a standalone CRM, and only the agency for a client CRM. If the CRM has leads the dialog offers to download them as CSV first; then it deletes and moves the person to their next space (`lib/next-workspace.ts`: another CRM of theirs, else their agency). Only someone left with no space is signed out and sent to `/sign-in`.
- The pipeline's "+" button opens the same lead form as the leads page with a Stage field (the first stage by default), so a lead can start in any stage.
- Recepciones (intake events) is shown at the bottom of the notifications drawer, only inside a CRM and only for `crm:settings:manage`. `layouts` passes `CrmNotificationsFooter` down through `CrmLayout` and `WorkspaceShell`, so `workspaces` and `notifications` never import `capture`.
- Creating a client CRM doesn't require an agreement: after it is created, a dialog offers to add one now or go to the CRM without it.

## Design rules

- UI work goes through the `impeccable` skill; frontend platform work through `modern-web-guidance`. Read `PRODUCT.md`, `DESIGN.md` and `.impeccable/surfaces/src.md` first.
- Components use semantic tokens only: colors (`bg-surface`, `text-muted`, `bg-accent`), type utilities (`title-display`, `text-page-title`, `text-section-title`, `label-text`, `numeric`, `text-numeral-lg`, `text-numeral-sm`) and `rounded-ui`. Tailwind's default palette and fonts are disabled.
- Themes are JSON files in `src/themes/` (registered in `src/themes/index.ts`), selected by name in `src/app.config.json`. `core/theme/apply-theme.ts` turns the JSON into `--app-*` variables at startup.
- A theme chooses `layout`: `rail` (side navigation) or `topbar`. `core/components/shell/AppShell.tsx` picks the shell; pages don't know which one is active.
- Fonts: Departure Mono (display, label, numeral) and Montserrat (body), declared in `core/design-system/fonts.css` with stacks in `core/theme/font-stacks.ts`. `hagale` is the only theme.
- The installed iPhone app draws under the status bar. Anything stuck to a screen edge (headers, drawers) uses the `safe-area-*` utilities of `tokens.css`. Text that comes from outside (URLs, ids, emails) uses `wrap-anywhere`, and a mobile grid declares `grid-cols-1`, so one long value never widens the page. Text controls are 16 px on phones, otherwise iOS zooms in on focus.
- Every screen has loading, empty, error and success states. All copy goes in `messages.ts` in both languages.

## API contract (`VITE_API_URL`)

Shapes live in `@hagalecrm/shared`. Bearer token from Clerk on every request. `401` sends the user to sign-in.

- `GET /me`
