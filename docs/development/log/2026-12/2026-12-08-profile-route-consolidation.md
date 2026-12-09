# Profile route consolidation — 2026-12-08

## Implemented

- Route authorized faculty-directory aliases to the same published instructor and independent educator profile compositions. Retain return context, role restrictions, and active center affiliation requirement for the independent faculty directory alias.
- Enrich authorized learner directory profiles using existing enrollment context and class portfolio, staff using assigned responsibilities, and independent educator using published services, class counts and active affiliations. Centralize context-rail placement in PersonProfilePage; do not reveal private learner data.
- Add bounded shared organization/site, deployment/class, class schedule/curriculum/team and program learning pathway/faculty previews. Replace the public program's bespoke preview composition with the canonical program previews, supplying published narrative and artwork. Keep full tables and authorized commands intact.
- Replace placeholder course objectives and resource/review text with fictional educational example content. The course and study group remain demonstration fixtures, not live projections.
- Extend existing reference journeys for alias parity and authorized learning portfolios. Scope the shared page-edge check to the visible accessible main landmark to address the prior strict locator error.

## Inventory and remaining work

Person self/private/public and directory profiles, institutions/sites, programs, deployments, classes, course, events, study groups and credentials were reviewed at source level. Remaining: public/admin institution presentation alignment, real course and study-group projections, richer guardian/learner self views, professional credentials/media, event agendas and authentic institutional content. Do not invent owner data or claim visual acceptance. No new routes, capture cases, public named exports, dependencies or overrides. No analytics-owned files touched.

Baseline `234ba5b` [CI 48210487287](https://github.com/bryanhkelly/brentwood/actions/runs/48210487287) passed five cross-browser jobs but failed formatting, reference browser (strict locator matched two main elements) and whole-library budget. Fresh verification required; local npm and visual inspection unavailable through connector. No manual deployment.

See [product page standard](../../../engineering/PRODUCT-PAGE-STANDARD.md).
