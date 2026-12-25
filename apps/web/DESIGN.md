---
name: HágaleCRM (theme hagale)
description: The lead desk as a working app. Charcoal ground, cream type, orange only for action; pixel mono for headings and numbers, Montserrat for everything people read.
colors:
  charcoal: 'oklch(0.197 0.005 67.5)'
  charcoal-raised: 'oklch(0.233 0.007 67.5)'
  charcoal-high: 'oklch(0.276 0.009 67.4)'
  rail: 'oklch(0.170 0.004 48.5)'
  line: 'oklch(0.332 0.012 72.4)'
  line-strong: 'oklch(0.549 0.028 81.0)'
  cream: 'oklch(0.932 0.042 90.8)'
  cream-dim: 'oklch(0.821 0.042 90.3)'
  orange: 'oklch(0.693 0.157 50.8)'
  orange-hover: 'oklch(0.736 0.134 55.3)'
  orange-soft: 'oklch(0.317 0.048 53.4)'
  sage: 'oklch(0.743 0.091 127.3)'
  mustard: 'oklch(0.792 0.128 88.3)'
  coral: 'oklch(0.700 0.135 29.9)'
  sky: 'oklch(0.760 0.095 236.0)'
  lilac: 'oklch(0.765 0.105 305.0)'
typography:
  page-title:
    fontFamily: 'Departure Mono, ui-monospace, monospace'
    fontSize: '2.75rem'
    fontWeight: 400
    letterSpacing: '-0.02em'
  section-title:
    fontFamily: 'Departure Mono, ui-monospace, monospace'
    fontSize: '1.375rem'
    fontWeight: 400
  numeral-large:
    fontFamily: 'Departure Mono, ui-monospace, monospace'
    fontSize: '2.75rem'
    fontWeight: 400
  numeral-small:
    fontFamily: 'Departure Mono, ui-monospace, monospace'
    fontSize: '1.375rem'
    fontWeight: 400
  body:
    fontFamily: 'Montserrat, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.6
  control:
    fontFamily: 'Montserrat, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 600
  mark:
    fontFamily: 'Departure Mono, ui-monospace, monospace'
    fontSize: '0.6875rem'
    fontWeight: 400
    letterSpacing: '0.06em'
rounded:
  ui: '10px'
  pill: '9999px'
spacing:
  unit: '4px'
components:
  button-primary:
    backgroundColor: '{colors.orange}'
    textColor: '{colors.charcoal}'
    typography: '{typography.control}'
    rounded: '{rounded.ui}'
    height: '40px'
  button-primary-hover:
    backgroundColor: '{colors.orange-hover}'
  button-secondary:
    backgroundColor: '{colors.charcoal-raised}'
    textColor: '{colors.cream}'
    rounded: '{rounded.ui}'
    height: '40px'
  panel:
    backgroundColor: '{colors.charcoal-raised}'
    textColor: '{colors.cream}'
    rounded: '{rounded.ui}'
---

# Design System: HágaleCRM

## Overview

Creative north star: **The lead desk**, taken from the brand document (`docs/brand/DESIGN.md`) and translated from a landing page into a tool people operate all day. A dark, quiet desk where the work is visible: who just arrived, who is waiting for a call, what was delivered against what was promised. Scene: an agency operator at a laptop late in the afternoon, and a seller on a phone between calls, often in a car or a dim office, so the ground is dark and the type is warm and large.

Visitor mode is Operate on every authenticated screen: scanability, consistency and the real usage scene outrank expression. The brand lives in precise details: the pixel mono on headings and numbers, the orange that only ever means "act here", the cream type on charcoal.

## Colors

### Ground

- **Charcoal** (`paper`) is the page. Raised panels step to `surface` and `sunken`; hairlines are `line`, input and control borders `line-strong` (3.4:1 on panels).
- The **rail** is one step darker than the page, so the workspace reads as lit and the navigation as furniture.

### Type

- **Cream** (`ink`) for primary text, 13.7:1 on panels. **Cream-dim** (`muted`) for secondary text, 8.5:1 or more everywhere.

### Action and state

- **Orange** (`accent`) is action only: primary buttons, the active navigation item, focus rings, the one number that matters most on a screen. Text on orange is charcoal (6.3:1).
- **Sage** confirms (qualified, won, saved). **Mustard** warns (waiting too long, near the guarantee limit). **Coral** is loss and error. Each has a soft fill for badges and banners.

### Named Rules

- **The One Orange Rule.** If two oranges compete on a screen, one of them is not an action. Orange never decorates.
- **The Label Rule.** Every number is labelled as guaranteed or estimated where the difference matters.

## Typography

Two faces. **Departure Mono** carries page and section titles, numbers and small uppercase marks (badges, table column marks). **Montserrat** (self-hosted variable woff2, weight 100 to 900) carries every sentence people read, form labels and buttons at 600.

### Named Rules

- **The Eleven Rule.** Departure Mono is a pixel face drawn on an 11px grid. Use it only at 11, 22 and 44px (`label-text`, `text-section-title` / `text-numeral-sm`, `text-page-title` / `text-numeral-lg`), never at sizes in between.
- **The Mono Is Display Rule.** Departure Mono never sets a paragraph, a form label or a button.
- **The No Eyebrow Rule.** No small labels above headings.

## Layout

Strict 4px grid. App shell: a 16rem rail plus a work column capped at 72rem; below `lg` the rail becomes a drawer opened from the mobile header. Phone and desktop are equally important: every flow is designed at 390px and at 1440px. More space above a section heading than below it.

## Elevation & Depth

Flat panels with hairlines. Depth comes from the three ground steps, not shadows. Only things that float above the page carry the ambient shadow (`shadowColor`): modals and toasts.

## Shapes

`--app-radius` 10px on controls and panels; badges are pills.

## Components

### Buttons

- **Primary:** orange fill, charcoal text, Montserrat 600, 40px high (32px small). **Secondary:** raised charcoal with a strong hairline. **Danger:** coral fill for destructive confirmations only. **Ghost** and **Rail** variants for low emphasis and the rail.
- **Loading:** spinner replaces the icon, the button keeps its size and is `aria-busy`.

### Badges

- Pill, soft state fill, Departure Mono mark at 11px uppercase.
- Activity types each keep one tone so they read at a glance: task orange (`accent`), note lilac (`highlight`), call sky (`info`), meeting sage (`success`), comment mustard (`warning`). Automatic events carry no badge.

### Navigation

- Rail order: logo, workspace switcher, "Back to agency" (only inside a client CRM the user reaches through their agency), sections, then user menu and language at the bottom.
- Rail items 40px, icon plus label; the active item uses the raised fill and weight 600, never a side bar.
- **Workspace switcher:** a bordered rail button showing the workspace kind as a mark and its name. It opens a `popover` panel anchored below it (CSS anchor positioning, flips at viewport edges, centered fallback where unsupported) with a search box and groups for agencies, the agency's client CRMs (searched on the server) and the user's own CRMs. The current workspace carries a check and `aria-current`.
- On a phone the header shows the logo mark and the workspace name, stays fixed at the top while scrolling and starts below the status bar of the installed app; the full rail lives in the drawer, which scrolls on short screens.
- Rail items are 44px high in the drawer.
- **User menu:** avatar and name open an `anchored-popover` with account, WhatsApp alerts, install the app and sign out. It is our own component on every screen size.

### Overlays

- Modal, Drawer and Confirm dialog are native `<dialog>` elements rendered through a portal to `#overlay-root`; the browser provides focus trap, Esc and focus return. Fade/scale or slide, 180ms, reduced motion respected. A confirm dialog names the object and the consequence, and uses the danger button only for destructive actions.
- **Toasts** (sonner) sit bottom right on the raised surface with a strong hairline: a state icon (sage, coral, mustard), a 600 title and an optional muted line, plus an orange action such as "Deshacer". They confirm what just happened; errors that block a form also show inside the form.

### Forms

- Label above the control (Montserrat 600, 14px), 40px controls on the charcoal ground with the strong hairline, hint below in muted text, error below in coral with an icon, wired through `aria-describedby` and `aria-invalid`. Optional fields say so in the hint. Validation messages are written as instructions ("Escribe un correo válido…") in both languages.

### Tables

- Hairline frame, header row on the raised surface with 11px Departure Mono marks, rows separated by hairlines, numbers right aligned with tabular figures, cells that don't wrap (the table scrolls sideways inside its frame). A table with `renderCard` becomes a list below 768px: one hairline frame, one row per record, no sideways scroll; the leads list uses it, with the phone as a 44px tap-to-call link. Loading shows skeleton rows of the same shape; empty shows a state message inside the frame. Pagination sits below: range on the left ("11–20 de 47"), previous / page / next on the right, hidden when there are no rows.

## Assets

- `public/logo.webp`: the HágaleCRM mark, supplied by the owner. `public/logo-mark.webp`: the same mark cropped to its edges and resized to 96px high (about 4 KB) for the rail and headers; regenerate it from `logo.webp` when the mark changes.
- Favicons in `public/` are pending the owner's final set.

## Themes

A theme is a JSON file in `src/themes/`. `src/app.config.json` picks one by name; `applyTheme` validates it with zod and writes it to CSS custom properties before the first render. In development, `?theme=<name>` previews any theme without editing the config.

`hagale` is the only theme. Its fonts (Departure Mono and Montserrat) are the only faces shipped in `src/assets/fonts/`.

### Named Rules

- **The Role Rule.** Components ask for a role (`title-display`, `font-sans`, `label-text`, `numeric`), never for a font family.
- **The Contrast Rule.** Body text 4.5:1 or more on `paper` and `surface`; `accentInk` on `accent` 4.5:1 or more; control borders 3:1 or more.

### Adding a theme

1. Copy the closest JSON in `src/themes/` and rename it.
2. Register it in `src/themes/index.ts`.
3. Preview with `?theme=<name>` in `pnpm dev`, check contrast, then set it in `src/app.config.json`.
4. A new font family needs its files in `src/assets/fonts/`, an `@font-face` in `src/modules/core/design-system/fonts.css` and an entry in `src/modules/core/theme/font-stacks.ts`.

## Do's and Don'ts

### Do:

- **Do** keep loading, empty, error and success states in the same frame as the content they replace.
- **Do** make the workspace you are in obvious on every screen.
- **Do** keep focus visible on every interactive element.

### Don't:

- **Don't** use orange for anything that is not an action or the single most important number.
- **Don't** set Departure Mono at sizes off its 11px grid, or in paragraphs, labels or buttons.
- **Don't** use raw Tailwind colors or hex values in components; add a token instead.
- **Don't** add a mascot, emoji, countdowns or invented proof.
