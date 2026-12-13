# Reference distributed-Class registration lifecycle — 2026-12-12

## Baseline and scope

- Continued `REFERENCE-ACCEPTANCE` from exact revision `ad90eb0404e8b40bb95f788bcdec8b9b69473828` on `main`.
- The preceding implementation required curriculum pinning, site confirmation and Jordan Williams’s facilitator assignment, but completing readiness also opened registration automatically and provided no close transition.
- This slice changes only the existing distributed-Class lifecycle and its fictional browser-local state. It preserves immutable Class curriculum pins, canonical components, application styling, dependencies, thresholds and the approved package pin.

## Implemented slice

- Added independently persisted `registrationOpen` state. Restoration permits it only for a pinned Class with a confirmed site and Jordan’s attribution; legacy or malformed snapshots restore registration as closed.
- Added guarded `Open local registration` and `Close local registration` transitions. Readiness alone no longer opens registration, and an unprepared Class cannot be opened through the command.
- Closing registration prevents new enrollment without removing the represented learner’s Class access, activity progress, attendance, assessment or completion evidence.
- Updated deployment and Class guidance so readiness, registration availability and evidence prerequisites remain explicit.

## State, browser and rendered verification

- All 166 `reference:test` tests passed, including blocked opening before readiness, explicit opening, replay safety, closure, restoration, retained learner progress and evidence after closure.
- `reference:build` passed with 2,441 modules transformed.
- The focused `cross-workspace-learner-journey` passed, followed by the full `reference:browser` suite with all 11 journeys passing. The journey proves direct registration remains unavailable after readiness, persists opening and closing across reloads, and retains `Open my class` after closure.
- Focused ESLint passed for all five changed implementation/test files. `reference:design` passed with zero direct violations and zero inherited fixture findings.
- All three `test:level-zero` tests and `naming:check` passed. `level-zero:report` still reports 196/196 mapped routes, 196 unresolved route dispositions and 0/69 accepted pages; this is coverage reporting, not acceptance.
- Reviewed `distributed-class-ready.png` and `distributed-class-ready-mobile.png`. Both captures show the confirmed site, Jordan’s attribution, independently held readiness actions, the enabled `Open local registration` action and the registration prerequisite without horizontal overflow at 390 px.

## Exact-revision integration verification

Pending verification of the implementation commit in the clean LF checkout. Results and the exact revision will be recorded after that run.

## Retained failures and acceptance

The preceding facilitator-assignment revision’s CI run `49071381937` completed as cancelled after its documentation follow-up push; this is retained as an exact-revision CI result, not represented as a pass. The earlier package-size failures and CI screenshot-comparison limitation remain unchanged and are not repaired or suppressed by this slice.

This is not reference or Level 0 acceptance. Exact-revision CI for this slice, independent reviewer findings and integration-owner acceptance remain required; no production readiness, issue closure or overall initiative completion is claimed.
