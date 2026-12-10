---
version: 1
slug: "src"
primary_target: "src"
related_targets: []
---

# App shells and screens (agency view and client CRMs)

Scope: every authenticated and public screen of HágaleCRM. Visitor mode: Operate.
Audience and job: agency operators who manage their clients' CRMs and watch delivery against each guarantee; client admins and sellers who work their leads from a phone or a desk. Real copy in es/en; demonstration data is labelled as sample data; no invented customers or metrics.

## Direction contract

THESIS: The lead desk. The interface is a quiet dark desk where the next lead to act on is always the most visible thing, and the workspace you are in is never in doubt. It refuses the grey SaaS dashboard of identical cards and pastel charts.
OWN-WORLD: Charcoal ground in three steps, cream type, orange only for action and the one number that matters, sage/mustard/coral for state. Departure Mono at 11/22/44px for titles, numbers and small uppercase marks; Montserrat for every sentence, label and button at 600. 10px radius, hairlines, no shadows except modals.
STORY: The user lands in their workspace, sees what needs them now, acts in one or two steps, and can always switch between the agency view and a client CRM.
FIRST VIEWPORT: Left rail (darker than the page): logo, workspace switcher, sections for the current workspace, user menu at the bottom. Work column: page title in Departure Mono 44px, the screen's work area below; the primary action in orange at the top right of the work area. On a phone the rail becomes a drawer behind a header that shows the workspace name.
FORM: seed: none (pinned) — "quiero que desarrolles todos los componentes de la UI y UX con impeccable … y seguir especificamente los patrones de diseño que te envio en el design.md" (brand document docs/brand/DESIGN.md, "The lead desk").
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Verdict (F1 finish review, 2026-12-04)
Pass, 19/20. Shell, workspace switcher, back to agency, select-workspace, 403, form fields, table with pagination, confirm dialog and sonner toasts are built, documented in DESIGN.md and clean under axe (WCAG 2.2 AA) at 1280px and 390px.

## Unresolved
- A toast fired while a modal dialog is open sits under the backdrop.
- Long page titles wrap to three lines at 44px on a phone.
- Not verified yet: Firefox/Safari anchor-positioning fallback, real Clerk/API session, a real screen reader.
