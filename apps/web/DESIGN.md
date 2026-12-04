---
name: Starter (theme postal)
description: Default theme of the React template. Credits printed like postage on a quiet working app.
colors:
  paper: 'oklch(0.982 0.004 255)'
  surface: 'oklch(1 0 0)'
  sunken: 'oklch(0.958 0.007 255)'
  ink: 'oklch(0.24 0.035 262)'
  muted: 'oklch(0.47 0.03 262)'
  line: 'oklch(0.9 0.01 262)'
  line-strong: 'oklch(0.66 0.025 262)'
  ultramarine-rail: 'oklch(0.33 0.13 266)'
  ultramarine-raised: 'oklch(0.4 0.13 266)'
  rail-ink: 'oklch(0.98 0.008 266)'
  rail-muted: 'oklch(0.83 0.045 266)'
  vermilion: 'oklch(0.55 0.19 33)'
  vermilion-deep: 'oklch(0.49 0.18 33)'
  vermilion-soft: 'oklch(0.95 0.028 33)'
  postal-green: 'oklch(0.48 0.11 155)'
  amber: 'oklch(0.5 0.11 70)'
  danger: 'oklch(0.5 0.19 20)'
typography:
  headline:
    fontFamily: 'Public Sans, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.5rem'
    fontWeight: 600
    letterSpacing: '-0.025em'
  title:
    fontFamily: 'Public Sans, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.125rem'
    fontWeight: 600
  body:
    fontFamily: 'Public Sans, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.5
  denomination:
    fontFamily: 'Public Sans, ui-sans-serif, system-ui, sans-serif'
    fontSize: '2.25rem'
    fontWeight: 700
    fontFeature: 'tnum'
  label:
    fontFamily: 'Public Sans, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.75rem'
    fontWeight: 500
    letterSpacing: '0.05em'
rounded:
  ui: '0.375rem'
  pill: '9999px'
spacing:
  unit: '4px'
components:
  button-primary:
    backgroundColor: '{colors.vermilion}'
    textColor: '{colors.surface}'
    rounded: '{rounded.ui}'
    height: '40px'
    padding: '0 16px'
  button-primary-hover:
    backgroundColor: '{colors.vermilion-deep}'
  button-secondary:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    rounded: '{rounded.ui}'
    height: '40px'
  nav-item-active:
    backgroundColor: '{colors.ultramarine-raised}'
    textColor: '{colors.rail-ink}'
    rounded: '{rounded.ui}'
    height: '40px'
---

# Design System: Starter

## Overview

Creative north star: **The Prepaid Counter**. Credits are prepaid value, so the app prints them the way a post office prints postage: a denomination with its value in the corner and a perforated edge. Everything else is a quiet, exact working product; the stamp is the only flourish. Light scene: people at a desk in daylight checking a balance and paying.

The sections below describe the component rules every theme shares, using the postal palette as the reference. The app ships five themes (see Themes); the default is `cardroom`. Components never change between themes, only the `--app-*` values.

## Colors

### Primary

- **Vermilion** (oklch(0.55 0.19 33)): primary actions, focus ring, the default stamp ink. Never on inactive states.
- **Ultramarine Rail** (oklch(0.33 0.13 266)): the navigation rail, the selected segment of segmented controls, the second stamp ink.

### Neutral

- **Cool Paper** (oklch(0.982 0.004 255)): page ground. **Surface** white for panels, tables and stamp faces. **Sunken** for skeletons and quiet chips.
- **Ink** (oklch(0.24 0.035 262)) for text; **Muted** (oklch(0.47 0.03 262)) for secondary text; **Line** and **Line Strong** for hairlines and control borders.

### State

- **Postal Green** for success and granted credits; **Amber** for payment problems; **Danger** for errors, always with an icon and words.

### Named Rules

- **The Ink Rule.** Stamp inks cycle vermilion, ultramarine, green across packs (`--app-stamp-1..3`). No other component borrows them as decoration.
- **The Token Rule.** Components only use semantic utilities (`bg-surface`, `text-muted`, `bg-accent`); Tailwind's default palette is switched off.

## Typography

One family, Public Sans (self-hosted variable font), at a tight 1.125–1.2 ratio. Headline 1.5rem/600 for page titles, title 1.125rem/600 for sections, body 0.875–1rem, label 0.75rem.

### Named Rules

- **The Tabular Rule.** Every amount of money or credits uses the `numeric` utility (numeral font, tabular figures) and right-aligns in tables. Dates and times use the body font with `tabular-nums` only.
- **The Denomination Rule.** Stamp values are bold, tight-tracked, with the unit in small uppercase beside them.

## Layout

Strict 4px grid. App shell: 16rem ultramarine rail plus a work column capped at 72rem; below `lg` the rail becomes a left drawer. Page header (title, description, actions) is followed by the work area; more space above a section heading than below it.

## Elevation & Depth

Flat, hairline-bordered panels. The only shadows are the stamp's soft drop shadow and the modal's ambient shadow.

### Shadow Vocabulary

- **Stamp lift** (`drop-shadow(0 1px 2px oklch(0.24 0.035 262 / 0.18))`): follows the perforated outline.
- **Modal** (`box-shadow: 0 12px 40px oklch(0.24 0.035 262 / 0.18)`).

## Shapes

`--app-radius` 0.375rem on controls and panels; badges are pills. Stamps are square-cornered with a perforated mask edge.

## Components

### Buttons

- **Primary:** vermilion fill, white text, 40px high (32px small). **Secondary:** white with strong hairline. **Ghost** and **Rail** variants for low emphasis and the rail.
- **Loading:** spinner replaces the icon, button stays the same size and is `aria-busy`.

### Navigation

- Rail items 40px, icon + label; active is the raised ultramarine fill with semibold text. Focus ring on the rail is rail-ink instead of vermilion for contrast.

### Overlays

- Modal and Drawer are native `<dialog>` elements rendered through a portal to `#overlay-root`; the browser provides focus trap, Esc and focus return. Fade/scale or slide, 180ms, reduced-motion respected.

### Stamp (signature component)

- Perforated edge cut with a CSS mask, colored inner frame, value in the corner. Used only for the balance and credit packs. Spent rows in the ledger carry a vermilion cancellation wave beside the amount.

## Themes

A theme is a JSON file in `src/themes/`. `src/app.config.json` picks one by name; `applyTheme` validates it with zod and writes it to CSS custom properties before the first render. In development, `?theme=<name>` previews any theme without editing the config.

Every theme defines: `colorScheme`, `layout` (`rail` or `topbar`), `rootFontSize`, `radius`, four font roles (`display`, `body`, `label`, `numeral`), the type scale and 27 colors.

| Theme                | Scene                         | Layout | Display / body / label / numeral                              | Palette                                                       |
| -------------------- | ----------------------------- | ------ | ------------------------------------------------------------- | ------------------------------------------------------------- |
| `cardroom` (default) | Private card room after hours | rail   | Alfa Slab One / Fira Sans / Fira Mono / Jersey 15             | Deep felt green, brass accent, ivory ink, chip-colored stamps |
| `arcade`             | Cabinet glow in a dark room   | rail   | Jersey 15 / Fira Sans / Fira Mono / Jersey 15                 | Near black, maze-blue active rail, coin-yellow accent         |
| `tobacco`            | Humidor shop terminal         | topbar | Departure Mono / Montserrat / Departure Mono / Departure Mono | Dark leather brown, ember orange accent                       |
| `noir`               | Members' club bar             | topbar | Bebas Neue / Montserrat / Fira Mono / Bebas Neue              | Black, cream ink, oxblood accent, champagne focus ring        |
| `postal`             | Daylight desk, light mode     | rail   | Public Sans for all four                                      | Cool paper, ultramarine rail, vermilion accent                |

### Named Rules

- **The Role Rule.** Components ask for a role (`title-display`, `font-sans`, `label-text`, `numeric`), never for a font family. Changing a theme's fonts never touches a component.
- **The Contrast Rule.** Every theme keeps body text at 4.5:1 or more against `paper` and `surface`, and `accentInk` on `accent` at 4.5:1 or more. `focusRing` exists so a dark accent never hides focus.
- **The Numeral Rule.** Pixel and display numeral fonts are for amounts only. Dates, descriptions and long numbers in prose stay in the body font.

### Adding a theme

1. Copy the closest JSON in `src/themes/` and rename it.
2. Register it in `src/themes/index.ts`.
3. Preview with `?theme=<name>` in `pnpm dev`, check contrast, then set it in `src/app.config.json`.
4. A new font family needs its files in `src/assets/fonts/`, an `@font-face` in `core/design-system/fonts.css` and an entry in `core/theme/font-stacks.ts`.

## Do's and Don'ts

### Do:

- **Do** keep loading, empty, error and success states in the same frame as the content they replace.
- **Do** print the price per credit beside every price.
- **Do** keep focus visible on every interactive element.

### Don't:

- **Don't** put the stamp treatment on anything other than credit amounts.
- **Don't** use raw Tailwind colors or hex values in components; add a token instead.
- **Don't** add eyebrow labels above headings.
