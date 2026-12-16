# Async state architecture — 2026-12-11

ASYNC-STATES implementation candidate, not accepted closure. Original source baseline: `0671428230e3708477fa99565e9db798a01a78b3`. Integrated through MEDIA base `9238d7e428a7881dec70a0ca371cdc041560bdb8`, previous integrated base `3e66f5bec5ceafc02210439c5595553dca018e08`, questionnaire base `10abca6771162eb86bd44f70689ff8cef9f4691e`, and final source base `a34050ef09ff523b1b4f05fd0dff4355adab9376`, including the calendar agenda consolidation and declaration-compatibility records.

Implementation revision: `73ea20224de36ec66d0e585a7a000f9817d28156` (`Implement canonical async state architecture`). The implementation contains 80 changed files, 1,636 inserted lines and 640 deleted lines. No implementation file was deleted, no capture case or dependency was added, no test or budget was weakened, and the downstream production package pin remains unchanged.

## Canonical contracts and ownership

- `QueryState` consumes required discriminated `QueryViewState`: not-loaded, loading, ready/empty, error, restricted, offline and unavailable. Retained ready content separately exposes refreshing, stale, offline, partial and error feedback. It does not infer fetching, connectivity, authorization or persistence.
- `Skeleton` owns named text, record, list, card, table and media loading structures, including accessible naming, busy state and reduced-motion behavior. `EmptyState` owns successful records, matches, first-use and unconfigured presentations.
- `queryProps` returns canonical `state`. `QueryViewState`, `RetainedQueryState` and `SkeletonKind` are public contracts. `DirectoryTable`, its card presentation and `NotificationsPage` consume the same vocabulary.
- Retry eligibility, live-region behavior, retained content, local draft preservation and independent section recovery are documented in `docs/INTERACTION-CONTRACTS.md`. `.changeset/async-state-architecture.md` records the breaking migration.

Removed contracts without compatibility aliases:

- `QueryState`: `restricted`, `loading`, `error`, `isEmpty` and top-level `retained` JSX properties.
- `DirectoryTable`: `restricted`, `loading` and `error` JSX properties.
- `NotificationsPage`: `loading` and `error`; it now accepts canonical `state` and not-loaded `actions`.
- `EmptyState` and `Skeleton`: local `className` overrides.

`scripts/async-state-boundaries.mjs` and `tests/async-state-boundaries.test.mjs` enforce retired-contract removal, canonical delegation and rejection of one-off pulse placeholders with positive and negative fixtures. The test runs in `test:foundations` and the boundary check runs in component-boundary enforcement.

## Consumer and deletion inventory

The diff contains 37 production `QueryState` consumers: `administrative-record-pages`, `artifact-preview`, `collaboration-pages`, `communication-fields`, `communications-pages`, `dashboard-actions`, `deferred-feature-boundary`, `directory-table`, `discovery-page`, `enrollment-pages`, `entity-picker`, `external-integration`, `guardian-dashboard-page`, `image-cropper-fields`, `import-review`, `instructional-media`, `learner-class-page`, `learner-dashboard-page`, `learner-records-pages`, `link-sharing`, `media-assets`, `my-learning-page`, `notification-feed`, `notifications-page`, `operational-records`, `people-directory-page`, `profile-pages`, `program-administration-page`, `questionnaire`, `registrar-dashboard-page`, `report-chart`, `rich-content`, `scheduling-fields`, `site-leader-dashboard-page`, `staff-instruction-pages`, `teaching-dashboard-page` and `text-annotations`.

Nine `queryProps` consumers were migrated: `administrative-record-pages`, `collaboration-pages`, `communications-pages`, `enrollment-pages`, `guardian-dashboard-page`, `learner-records-pages`, `profile-pages`, `staff-instruction-pages` and `window-state`.

Six `EmptyState`-only migrations cover `collection-operations`, `credential-card`, `dashboard-actions`, `my-learning-page`, `notification-feed-content` and reference `educator`. Associated story/reference coverage includes action-state, directory-table, feedback, link-sharing, media-assets, operation-feedback, record-layout, rich-content, classes-directory, deployments-directory, discovery-page, notifications-page, organizations-directory, `apps/reference/shared.tsx` and `apps/reference/browser-test.mjs`.

## Concurrent integration and defect repairs

- Foundation tests retain discovery, questionnaire, calendar, async-state and visual-ledger coverage. The approved-break ledger retains prior ACTIONS, DISCOVERY, QUESTIONNAIRE and ASYNC approvals and adds incoming CALENDAR approvals; stale upstream `DiscoveryPage` / `DiscoveryPageProps` approvals were not restored.
- Foundation routing was reconciled against the final audit: 269 files, including ENFORCEMENT 248, FORMS 22, INTELLIGENCE 126, LISTS-TABLES 26, QUESTIONNAIRE 6 and CALENDAR 26.
- Link-sharing, media-assets and discovery loading stories assert the `status` role by its accessible name rather than visible skeleton text. The existing feedback capture locator changed from visible `Loading…` text to the equivalently named `status`; no capture cases or assertions were removed.
- `src/components/ui/full-context.ts` keeps newly added communication, content, media and questionnaire strings optional for cross-workstream compatibility.
- `EnrolledClassCard` renders `DashboardProgress` only for `presentation === "history"`, avoiding duplicate resume feedback. `DiscoveryCollection` maps its existing public loading/error properties to canonical `QueryState` without redefining DISCOVERY's contract.
- `apps/reference/shared.tsx` remains CRLF. `tests/communication-boundaries.test.mjs` normalizes only its read string with `.replaceAll("\r\n", "\n")`; its markup assertion is unchanged.
- Incoming `questionnaire.tsx` maps loading, error and restricted projections to canonical `QueryState`.
- The reference meeting test clicks visible Speaker/Gallery labels and waits for the checked radio role, removing a timing-sensitive immediate checked-state read without weakening the interaction.
- The notification async reference demo uses canonical `Grid columns={2}` rather than a local grid class override. Reference design enforcement subsequently reported zero direct violations and zero inherited fixture findings.

## Verification on the integrated source

The following checks passed on the `a34050ef` integrated tree; Storybook and capture checks also followed the final canonical Grid repair:

- Documentation structure and 6/6 documentation tests; naming; typecheck; 225/225 foundation tests; and 675/675 unit tests across six files.
- Lint completed with zero errors and only the existing analytics-owned `report-workspace.tsx` warnings at lines 194 and 215.
- Component boundaries: 1,470 edges, zero cycles and zero violations. Foundation audit: 269 files with the routing totals above. Utilization audit generated the catalog for 697 exports and source audit for 321 canonical components.
- Library build, reference build (2,437 transformed modules), reference design check, 164/164 reference state tests, publication tests and package smoke passed. Package smoke reported 697 exports, 345 values, 331 frozen values and 327 frozen types, including 14 analytics values and 25 analytics types. Public exports, SSR, stylesheet, fonts, runtime catalog, typed production consumer and installed-browser consumers at 320 and 1280 pixels passed.
- Approved-package declaration compatibility reported `unapproved: []`, `staleApprovals: []` and no token breaks. Baseline checksum remains `a165c98ac6afba67191a27eb6550afa89794f0d61d458395c275a2e9d09e78bf`; its URL, source revision and downstream pin are unchanged.
- Full Storybook interaction tests passed 170 files and 717/717 tests. `build-storybook` passed with 2,650 transformed modules.
- The complete reference browser run passed all 11 journeys, including `async-state-transitions`.
- `git diff HEAD --check` passed before the implementation commit. Changed-file and whole-tree Prettier checks passed with `--end-of-line crlf`; no mass reformat was made.

Default `npm run check` remains limited by `format:check` in this Windows CRLF checkout. Its later stages were run separately with the actual results above. This is a checkout formatting limitation, not a claim that the default command is green.

## Rendered evidence

- `artifacts/foundation-visual-review/results.json`: 846 captured screenshots across 154 cases and widths 320, 390, 430, 768, 1024, 1280, 1440, 1920 and 2560 pixels. Zero failed captures, runtime-error entries, missing screenshots or document overflow; maximum overflow was 0 pixels.
- `artifacts/adaptation-review/results.json`: 141 views across 17 cases. Dark and RTL ran at 320 and 1280 pixels; text-spacing at 320 and 1280; compact, 200% text and forced-colors at 1280. Zero error entries, missing screenshots, clipped-text findings or document overflow; maximum overflow was 0 pixels.
- These matrices include collection, record, dashboard, form, notification, feedback and other affected compositions. Screenshots and automated accessibility assertions are evidence for independent review, not visual approval or a real-assistive-technology pass.

## Size gates and remaining acceptance

`npm run test:size` retains its approved limits and has four unresolved failures. No budget was raised or weakened.

| Measurement   | Initial gzip  | Budget        | Result                  |
| ------------- | ------------- | ------------- | ----------------------- |
| Whole library | 208,111 bytes | 150,000 bytes | Fail, 58,111 bytes over |
| Core entry    | 50,954 bytes  | 49,500 bytes  | Fail, 1,454 bytes over  |
| Patterns      | 174,466 bytes | 160,000 bytes | Fail, 14,466 bytes over |
| Domain        | 83,125 bytes  | 68,000 bytes  | Fail, 15,125 bytes over |

Button only passes at 14,624/16,000 bytes, core controls at 25,400/28,000 bytes and analytics at 62,080/63,000 bytes. Analytics retains its less-than-5%-headroom warning.

The public base run for `a34050ef` was GitHub Actions run 48930617189. Its `verify` job failed at `Compare approved API declarations, CSS classes and tokens`, and `performance` failed at `npm run test:size`; reference application and cross-browser jobs passed. The candidate compatibility check addresses the missing questionnaire approvals locally, but candidate CI must confirm that independently.

Independent exact-revision architectural, public-API, functional, accessibility and rendered-quality review remains required. Integration-owner acceptance, exact-revision CI, visual-change approval and downstream compatibility also remain open. The ASYNC-STATES intake, STATE ownership/status and coordinator disposition are unchanged; this implementation candidate does not claim integrated acceptance or closure.
