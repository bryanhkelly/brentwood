# Reference Program learning actions — 2026-12-12

## Baseline and ownership

- Continued the registered `REFERENCE-ACCEPTANCE` initiative from Program publication integration revision `17121a3da12af6d21a52010ee1aea33dba8d369c` on `main`.
- The preceding slice published dynamic Programs into shared discovery, registration and learner workflows, but their save/share actions still resolved only the static public catalog.
- This slice connects existing canonical reference surfaces and fictional browser-local state. All accounts, offerings, recommendations and operations are fictional and browser-local; no production authentication, authorization, persistence, API or external delivery is claimed.

## Implemented slice

- Added optional shared offering projections to saved-learning and share restoration/actions so published dynamic Programs use the same records as discovery, public and personal Classes, calendars, operational views and fallback sharing.
- Saved a published dynamic Program by its stable ID and restored that saved state across registration and reload. Public share URLs contain only public class metadata, not private learner or recipient state.
- Connected Program recommendations to recipient-scoped in-app notifications using the same offering projection. Notification status, read, dismiss and bulk actions use the projected offering, including notification-tray read-all behavior.
- Rejected restricted or unknown offerings during state restoration and recommendation actions. Existing static-catalog and guardian-managed or application-based journeys remain unchanged.
- Extended the browser journey to save `program-1`, inspect its public link, recommend it to Evelyn Brooks, verify saved state after registration/reload, confirm the recipient notification, mark it read and verify read persistence after another reload.

## State and rendered verification

- All 164 `reference:test` tests passed, including dynamic save/share restoration, recipient scoping, read status and restricted/unknown-offering rejection.
- `reference:build` passed with 2441 modules transformed. The focused `cross-workspace-learner-journey` passed, and the final full `reference:browser` run passed all 11 journeys.
- `reference:design` passed with zero direct violations and zero inherited fixture findings. Focused ESLint passed for every changed TypeScript, TSX and browser-test file.
- `docs:check`, all six `docs:test` tests, `naming:check`, all three `test:level-zero` tests and `git diff --check` passed. `level-zero:report` still reports 196/196 mapped routes, 196 unresolved route dispositions and 0/69 accepted pages; this is coverage reporting, not parity or acceptance.
- Reviewed four updated desktop and 390 px captures: `planned-program-public-details.png`, `planned-program-public-details-mobile.png`, `planned-program-registered-class.png` and `planned-program-registered-class-mobile.png`. Canonical layouts and visible save/share controls remain intact without horizontal overflow.

## Exact-revision integration verification

- Implementation revision `5023b406d5c4396fa226ba29168ac422e2c4aef6` was fast-forwarded into the clean LF checkout. `npm run check` passed documentation, lint (two existing analytics React Hook warnings), formatting, naming, 237 foundation tests, 701 unit tests, typecheck, library build, catalog generation for 697 exports and strict publish validation before stopping at `test:size`.
- Actual size failures were whole library 208,080/150,000 B gzip, Core 51,342/49,500 B, Patterns 174,512/160,000 B and Domain 83,445/68,000 B. Button 14,624/16,000 B, core controls 25,523/28,000 B and Analytics 62,170/63,000 B passed. No threshold or performance check was changed; performance optimization remains deferred and the failures remain visible blockers.
- Package smoke passed with 697 public exports, typed consumer compilation, production bundling and browser checks at 320 px and 1280 px. Storybook built successfully with 2653 modules transformed, and all 171 files / 720 interaction tests passed. Existing deferred-load recovery and asynchronous-test warnings remained non-fatal.

## Remaining acceptance

This is not reference or Level 0 acceptance. Exact-revision CI, independent reviewer findings and integration-owner acceptance remain required. The preceding exact-revision CI run also retained a separate screenshot-comparison failure; local capture review does not resolve that CI comparison. Package-size and visual-comparison failures must remain distinct and visible. No production readiness, issue closure or overall initiative completion is claimed.
