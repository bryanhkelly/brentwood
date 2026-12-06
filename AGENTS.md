# V7 implementation rules

Product design system only. No websites, partner branding, application routes, authentication, API clients, databases or business services. Use can-os as read-only reference. Preserve V6.1 visual language until changes are reviewed. One canonical component per capability; native HTML is encouraged where appropriate. Stories use fictional data and local state.

## Level 0 product parity

The owner has established [Level 0](docs/LEVEL-0-PARITY.md) as retained CAN OS experience parity at the pinned pre-rebuild revision. Close retained experience gaps before discretionary enrichment. Canonical controlled product-page exports and their synthetic reference consumers are authorized; keep application routing, simulated state and credentials outside the library. Update the named export freeze intentionally with an owning story and preserve all existing release gates. Reconcile the active page and reference-application work rather than creating a competing implementation.

## Foundation-first milestone

Prioritize independent installation, committed lockfile, typecheck, Storybook build, actual browser interactions, visual review, accessibility and package consumption. Do not expand reference screens until these foundational results are established. Resolve defects in the owning component rather than adding story-only workarounds. Do not declare validation successful from source inspection or CI configuration alone.

## Dual workstreams

V7 acceptance has two authorized tracks. Do **not** declare the entire design system locked until both have finished their acceptance reviews.

| Workstream                                     | Scope                                                                                                                                                       | Freeze                                                                                                                                       |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Shared foundations + non-reporting experiences | Tokens/primitives/controls, shells, collection/record/form/workflow/learning/admin references, installed-package readiness, non-reporting visual acceptance | Active: no new non-reporting screens, capture cases, dependencies, or non-analytics public exports without an intentional freeze-list update |
| Intelligence / analytics                       | Analytical tables, coordinated exploration, geographic intelligence, institutional dashboards, ReportChart/StatCard/geography contracts                     | **Active and not frozen.** Owned by the intelligence workstream                                                                              |

### Analytics ownership (do not edit without coordination)

Avoid modifying these without coordinating with the intelligence agent:

- `docs/ANALYTICS-CONTRACT.md`
- `src/components/workspace/report-*`, `stat-card*`, `geographic-evidence*`
- `src/reference/analytical-report.stories.tsx`, `geographic-reporting.stories.tsx`, `institutional-reporting.stories.tsx`, `executive-dashboard.stories.tsx` when changing chart/measure behavior
- Analytics capture cases in `scripts/capture-foundation-review.mjs` (metric/chart/funding/impact/dashboard plot waits)

Shared files (`scripts/smoke-package.mjs`, `scripts/capture-foundation-review.mjs`, readiness docs, `src/index.ts`, catalog generation): inspect latest `main`, preserve concurrent changes, and integrate cohesively. Do not overwrite analytics progress.

## Non-reporting freeze

Until non-reporting visual acceptance is recorded in [docs/OPEN-GAPS.md](docs/OPEN-GAPS.md) / [docs/VISUAL-REVIEW-CHECKLIST.md](docs/VISUAL-REVIEW-CHECKLIST.md):

- Do not add persona/reference screens, non-analytics public exports, non-reporting capture cases, or dependencies.
- Fix defects in owning non-reporting components; update status docs when state changes.
- Prefer one canonical composition per archetype. Role variants share one story factory and keep Interactive coverage; do not add parallel VisualReview stories unless capture needs a distinct non-reporting state.

## Public API

Follow [docs/COMPONENT-NAMING.md](docs/COMPONENT-NAMING.md). Use canonical public names in new code. Compatibility aliases must reference the same implementation and are removed only after downstream migration and owner acceptance.

Frozen **named** non-reporting exports and maturity contracts live in `scripts/public-api-freeze.mjs` and are enforced by `scripts/smoke-package.mjs`. Analytics baseline names must remain present; additional analytics exports are allowed. Changing frozen non-reporting names requires an owning story and an intentional freeze-list update. Catalog status stays `candidate` until both workstreams are accepted and the owner approves a tag.

## Working process

- Prefer a branch and pull request for multi-file work. Do not push one-file commits that leave main red between steps.
- Batch related changes: implementation + stories + docs + capture updates in one coherent revision.
- Run `npm run check` (lint, format, tokens, unit, typecheck, build, package smoke) and `npm run test:storybook` before pushing. Analytics-owned and shared capture/smoke scripts are excluded from Prettier.
- Keep status docs short (`FOUNDATION-READINESS`, `RELEASE-READINESS`, `OPEN-GAPS`). Do not append long agent pass journals there. `docs/OPEN-GAPS.md` is the single status page; record decisions in `docs/DECISIONS.md`.

## Interface contracts

Use semantic tokens and stable typed component props. Maintain accessible names, visible focus, keyboard operation, responsive layouts, and honest empty/loading/error states. Keep authorization, persistence and data fetching outside the design system. New components require demonstrated composition needs and documented interaction behavior.
