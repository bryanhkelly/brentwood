# Discovery and editorial architecture — 2026-12-11

DISCOVERY implementation candidate. Original source baseline: `06714282` on main. Integrated through the canonical media revision `9238d7e4` and the rich communications revision `75549cef`. No open pull requests existed at assignment start. Status: implementation and migration candidate, not independently reviewed or accepted.

## Inventory and architecture

- `src/components/workspace/shared-reference-pages.tsx`: the exported `DiscoveryPage` was a single-offering list with registration callbacks. Replaced by the typed page composition in `discovery-page.tsx`; `NotFoundPage` and `PersonalActivityPage` remain in the shared module.
- `src/components/workspace/dashboard-widgets.tsx`: `RotatingDashboardBanner` and `DashboardBannerItem` mixed dashboard naming with editorial presentation used by discovery. Removed and replaced by `EditorialFeature` / `EditorialFeatureItem`. `DashboardMediaTile` remains the canonical compact interactive tile.
- `apps/reference/learning-discovery.tsx`: local search grid, mobile filter sheet, result count, featured banner and card-grid composition migrated to `DiscoveryCollection`. Fictional matching, recommendation reasons, save/share and registration behavior remain reference-owned.
- `src/components/workspace/marketplace-operations.stories.tsx`: anonymous result panels and local filter layout migrated to `DiscoveryCollection` and `EntityCard`. Purchase, entitlement and registration workflows are unchanged.
- Dashboard actions/widgets stories, section gallery and reference home editorial projections migrated to the canonical editorial component and item type. Existing dashboard rotation tests explicitly opt in; discovery never does.
- `CatalogPage` remains an administrative curriculum/adoption page, not learner discovery. `FilterBar` remains the generic directory control and is still used by enrollment administration. Existing `EntityCard`, `PersonCard`, `CardCollection`, `PageSection`, `QueryState`, `EmptyState`, media, profile and record contracts are consumed rather than replaced.
- Existing related-class, educator, institution, site, program and event cards already delegate to canonical cards. Their record/profile destinations and caller-owned navigation remain unchanged.

## Canonical contracts

- `DiscoveryPage`: full wide page with optional `browse` content hidden in `focused` mode. This keeps unrelated editorial promotion out of focused results.
- `DiscoveryCollection`: embedded named section with controlled query, filters and sort; supplied result count and cards; applied-filter summary; clear-all recovery; mobile sheet; bounded/fill/shelf/featured/list/ranked collections; caller-supplied empty, loading and error content.
- `EditorialFeature`: entity-neutral tile, hero, feature and banner presentations. Rotation is opt-in and defaults off; previous/next controls, focus/hover pause and reduced-motion behavior are retained for consumers that explicitly enable rotation.
- No search engine, recommendation logic, pricing, enrollment, routing, persistence or authorization entered the library.

## Migration and deletion inventory

- Removed exports: `RotatingDashboardBanner`, `DashboardBannerItem`.
- Replaced exports: `DiscoveryPage`, `DiscoveryPageProps`.
- Added exports: `DiscoveryCollection` and controlled discovery types; `EditorialFeature` and editorial types.
- Migrated consumers: reference learning discovery, marketplace discovery story, dashboard actions story, dashboard widgets story, section gallery, reference home editorial projection and discovery page story.
- Retired implementation paths and permanent aliases: none retained. Public freeze, approved-break ledger and changeset updated together.
- Automated enforcement rejects retired names, a `LearningDiscovery` implementation that does not delegate to `DiscoveryCollection`, and automatic editorial rotation in discovery files. Positive and negative tests are in `tests/discovery-boundaries.test.mjs`.

## Design proof and boundaries

The discovery story exercises class and educator cards, missing artwork, long titles, free/paid/subsidized and credit/noncredit-adjacent supplied metadata, controlled search/filter/sort, no results, loading/error, hero, feature and banner layouts. Existing reference fixtures cover South Hayward Community University, independent educators, extensive/sparse catalogs, recommendations, save/share, registration and related learning without duplicating the fictional ecosystem.

`DiscoveryDetailPage` appears only as a catalog route candidate and has no exported implementation. Existing class, educator, institution, site, program and event detail pages remain the owning record compositions; this slice does not invent another detail page. The intake's split, paired and mosaic editorial examples are composed through the four `EditorialFeature` presentations and canonical `CardCollection` arrangements rather than separate dedicated variants; that architectural disposition remains subject to independent review. Search/detail context restoration, real assistive-technology review and downstream Becomuna migration remain integration-acceptance gates, not claims of this implementation candidate.

## Verification

All implementation results below were run on the integrated `75549cef` source before the discovery commit.

- `npx vitest run --config vitest.storybook.config.ts src/reference/discovery-page.stories.tsx src/reference/page-pattern-gallery.stories.tsx`: 14/14 targeted Storybook tests passed.
- `npm run build-storybook`: passed.
- `node artifacts/discovery-review/capture.mjs`: passed and produced 14 fresh screenshots plus `artifacts/discovery-review/results.json`. All captures reported no page errors, axe violations or document overflow. Desktop keyboard interaction and mobile keyboard interaction at 320 px and 390 px passed, including Enter activation, Escape/focus return, live announcement, absent automatic-rotation controls, and empty/recovery behavior. Implementing-agent visual inspection covered representative desktop, mobile, filter-sheet, focused-results, dark, RTL and editorial captures.
- `npm run test:storybook`: 166 files and 695/695 tests passed.
- `npm run audit:foundations`: passed with `ENFORCEMENT 233`, `MEDIA 40`, `COMMUNICATIONS 49` and `PHYSICAL-LAYOUT 36`.
- `npm run test:foundations`: 212/212 tests passed.
- `npm run reference:test`: 164/164 tests passed.
- `npm run reference:build`: passed.
- `BRENTWOOD_REFERENCE_JOURNEYS=adult-home-and-credentials npm run reference:browser`: passed in 12 seconds.
- `npm run reference:browser`: all ten journeys passed: public community/sign-in, home personas, adult home/credentials, Ask integration, learner dashboard/workspace primitives, staff dashboards/records, administration routes, cross-workspace learner journey, page patterns and entity headers.
- `npm run test:package`: passed on the final integrated package. Public exports, typed consumer compilation, production bundling, SSR, compiled styles, fonts, runtime catalog, and installed-consumer browser behavior at 320 px and 1280 px were verified.
- `npm run check`: documentation checks and 6/6 documentation tests passed; lint completed with zero errors and the two existing analytics-owned warnings in `report-workspace.tsx` lines 194 and 215; formatting, naming, 212/212 foundation tests, 673/673 unit/SSR tests, typecheck, build and `test:publish` passed. The build generated 678 named public exports. The command then exited 1 at `npm run test:size`; its chained package, Storybook build and Storybook test steps did not run in that invocation and were verified separately as recorded above.

Final gzip measurements compare the candidate with a clean `75549cef` upstream worktree. Positive deltas mean the candidate is larger; budgets were not raised.

| Measurement     | Upstream gzip | Candidate gzip |  Delta |    Budget | Candidate result       |
| --------------- | ------------: | -------------: | -----: | --------: | ---------------------- |
| Whole library   |     196,588 B |      196,998 B | +410 B | 150,000 B | Fail by 46,998 B       |
| Core entry      |      49,595 B |       49,525 B |  -70 B |  49,500 B | Fail by 25 B           |
| Patterns entry  |     162,047 B |      162,524 B | +477 B | 160,000 B | Fail by 2,524 B        |
| Domain entry    |      69,507 B |       69,440 B |  -67 B |  68,000 B | Fail by 1,440 B        |
| Analytics entry |      60,619 B |       60,553 B |  -66 B |  63,000 B | Pass; 2,447 B headroom |

The same clean upstream already fails Whole library by 46,588 B, Core by 95 B, Patterns by 2,047 B and Domain by 1,507 B. The Patterns failure is therefore not attributable entirely to Discovery. `npm run check` remains blocked at these existing size budgets; no budget was weakened.

Commit identity: `Consolidate discovery and editorial experiences`. The full commit SHA is supplied in the implementation handoff rather than embedded as a misleading self-referential hash here.

## Acceptance

Independent API/architecture review, exact-revision visual and accessibility review, integrated main acceptance and coordinator retirement remain required. This agent does not self-approve closure.
