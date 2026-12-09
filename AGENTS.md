# Brentwood agent instructions

This is the sole repository-wide standing instruction source. Start with [documentation index](docs/README.md), [development state](docs/development/STATE.json) and the assigned work specification. Explicit assignment dispatch references the registered [transient intake](docs/development/intake/README.md) entry point; read its linked execution brief before implementation. Review current main, the designated integration branch, open/draft PRs and existing work before changes. Product design system and authorized presentation page compositions only. No websites, partner branding, production application routes, authentication, API clients, databases or business services in the published library. Owner-authorized exception: apps/reference is a private, separately deployed static experience assembly using public exports, fictional data and browser-local state only. It must not implement competing pages, production business rules or live services. Use can-os as read-only reference. Preserve V6.1 visual language until changes are reviewed. One canonical component per capability; native HTML is encouraged where appropriate. Stories use fictional data and local state. Follow [product page standard](docs/engineering/PRODUCT-PAGE-STANDARD.md). The reference app is excluded from published package exports. Canonical page exports remain presentation-only; Becomuna owns application routing, authorization, business actions and persistence.

## Level 0 product parity

The owner established [Level 0](docs/LEVEL-0-PARITY.md) as the minimum retained CAN OS experience. Integrate on main, reuse canonical pages and defer discretionary enrichment until parity. The owner-approved whole-library initial gzip budget is 150 kB; smaller consumer budgets and other acceptance gates are unchanged.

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

The owner-authorized page-consolidation initiative may add the named page exports and owning stories on main, with explicit freeze-list updates and full verification. This is not a general removal of the freeze.

Until non-reporting visual acceptance is recorded in [docs/OPEN-GAPS.md](docs/OPEN-GAPS.md) / [docs/VISUAL-REVIEW-CHECKLIST.md](docs/VISUAL-REVIEW-CHECKLIST.md):

- Do not add persona/reference screens, non-analytics public exports, non-reporting capture cases, or dependencies.
- Fix defects in owning non-reporting components; update status docs when state changes.
- Prefer one canonical composition per archetype. Role variants share one story factory and keep Interactive coverage; do not add parallel VisualReview stories unless capture needs a distinct non-reporting state.

## Public API

Follow [docs/COMPONENT-NAMING.md](docs/COMPONENT-NAMING.md). Use canonical public names in new code. The owner authorizes breaking V1 consolidation changes. Migrate all affected consumers and remove obsolete properties, aliases and implementation paths in the same coherent migration; do not restore legacy contracts to fix regressions. Coordinate downstream package migration without silently changing the approved production pin.

Frozen **named** non-reporting exports and maturity contracts live in `scripts/public-api-freeze.mjs` and are enforced by `scripts/smoke-package.mjs`. Analytics baseline names must remain present; additional analytics exports are allowed. Changing frozen non-reporting names requires an owning story and an intentional freeze-list update. Catalog status stays `candidate` until both workstreams are accepted and the owner approves a tag.

## Binding architecture and acceptance constitution

The [engineering governance](docs/ENGINEERING-GOVERNANCE.md) acceptance gates and ownership rules are mandatory for every agent. The owner authorizes consolidation, deletion of technical debt and the active card/page closure program on main. Discretionary expansion remains frozen. One design decision has one authoritative owner; no application presentation overrides, competing implementations or permanent compatibility paths. A commit, source inspection, build, or individual passing test is not acceptance. Independent review of the exact integrated revision is required; implementing agents cannot self-approve closure. Do not mark work complete until all affected consumers, removed contracts, enforcement and rendered evidence are reconciled. Record actual blockers and do not weaken gates.

## Working process

- Use one coherent, short-lived PR targeting main per assignment or independently verifiable slice; include implementation, consumer migration, obsolete code deletion, stories, tests, docs and capture updates together. Keep corrections in that PR until accepted and merged.
- Integration before progression: merge the verified predecessor to main and refresh main before beginning the next dependent assignment or slice. Never develop against an unmerged predecessor or stacked PR. Follow the [main-first integration rule](docs/ENGINEERING-GOVERNANCE.md#main-first-integration-and-progression). Independent non-overlapping work requires coordinator approval.
- Run `npm run docs:check` and `npm run docs:test` for documentation and catalog changes. Use `npm run docs:status`, `npm run docs:log` and `npm run docs:inventory` to read the current local projections.
- Run `npm run check` (lint, format, tokens, unit, typecheck, build, package smoke) and `npm run test:storybook` before pushing. Analytics-owned and shared capture/smoke scripts are excluded from Prettier.
- For initiative work, update the existing product catalog and permanent guidance; record a unique dated development log entry with actual verification, limitations and exact revision. Remove accepted work specifications and state records through the coordinator. No archive directory or competing inventory.
- Keep status docs short (`FOUNDATION-READINESS`, `RELEASE-READINESS`, `OPEN-GAPS`). Do not append long agent pass journals there. `docs/OPEN-GAPS.md` is the single status page; record decisions in `docs/DECISIONS.md`.

## Interface contracts

Use semantic tokens and stable typed component props. Maintain accessible names, visible focus, keyboard operation, responsive layouts, and honest empty/loading/error states. Keep authorization, persistence and data fetching outside the design system. New components require demonstrated composition needs and documented interaction behavior.
