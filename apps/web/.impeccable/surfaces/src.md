---
version: 1
slug: "src"
primary_target: "src"
related_targets: []
---

# App shell and screens (auth, payments, credits)

Scope: every authenticated and public screen of the React template. Visitor mode: Operate.
Audience and job: any SaaS user signing in, checking credit balance, buying a plan or pack, managing billing. Content is real copy in es/en; no invented customers, prices or metrics (plans and packs come from the API).

## Direction contract

THESIS: Credits are prepaid value, so the app prints them like postage: the balance and every pack is a denomination with its value in the corner. It refuses the grey sidebar-plus-identical-cards dashboard and stays an exact, quiet working product.
OWN-WORLD: Cool near-white paper ground; ultramarine ink rail as the shell; vermilion for primary action, selection and focus; postal green for success, amber for warnings. One workhorse grotesk (Public Sans), tabular numerals everywhere money or credits appear. 1px hairlines, strict 4px grid. Perforated edge only on the balance stamp and pack stamps; wavy cancellation marks on spent rows of the ledger.
STORY: The user knows their balance and plan at a glance, buys more in two clicks through Stripe, and can audit every credit movement.
FIRST VIEWPORT: Left ultramarine rail: app name, nav (Dashboard, Credits, Billing), balance stamp near the bottom above the user button. Main column: page title, then the screen's work area; the primary action in vermilion at the top right of the work area.
FORM: assigned candidate 3 of 7 (postage stamps and franking). seed:dae505957aa52aea
Raises: tabular numerals in aligned columns (from datamatics); one visible 4px grid governs all spacing (from grid specimen); price per credit printed beside every price (from monochrome product); loading, empty, error and success share the exact same frame (from botanical folio); keyboard focus is a first-class, always-visible state (from streaming wall).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved
Phase 5 swaps palette, type and radius per theme through tokens; the stamp signature stays a component, its colours come from tokens.
