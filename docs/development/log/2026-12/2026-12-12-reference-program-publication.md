# Reference Program publication and personal enrollment — 2026-12-12

## Baseline and ownership

- Continued the registered `REFERENCE-ACCEPTANCE` initiative from program configuration verification revision `1b543b49` on `main`.
- The preceding slice configured a Program-scoped curriculum, Class and deployment but deliberately did not publish the Program, open registration or create learner placements.
- This slice connects the existing canonical reference surfaces and fictional browser-local state. It does not add production authorization, persistence, APIs or application-owned presentation.

## Implemented slice

- Added guarded schedule, publication and registration transitions. Publication requires a valid schedule and direct-registration profile; registration remains closed until opened explicitly. Impossible normalized dates such as `2026-02-30` are rejected during restoration.
- Added a shared offering projection so published dynamic Programs resolve in adult discovery, public details, demo registration, personal Classes, account records, home measures, exports, calendar previews and reporting.
- Personal registration creates a fictional placement in the active personal workspace. Registration counts combine institutional placement with each distinct enrolled personal workspace. Closing registration prevents new enrollment without removing an existing learner's Class.
- Projected the scheduled Class and pinned curriculum version into personal calendar and teacher portfolio readback. Programs and Classes report the resulting placement count while Deployments retain the configured record.
- Non-direct Program publication controls remain disabled. Guardian-managed and application-based profiles continue through their existing journeys. Dynamic Program save/share actions remain omitted because the shared learning actions resolve the static public catalog.

## State and rendered verification

- All 164 `reference:test` tests passed, including dynamic routes, invalid schedule restoration, personal registration and reload, and retained placement after closure.
- `reference:build` passed with 2441 modules transformed.
- The focused `cross-workspace-learner-journey` passed. It exercises invalid schedule input, draft reload, explicit publication and registration opening, adult discovery and registration, personal-Class access, calendar and teacher readback, placement reporting, closure and retained access.
- All 11 `reference:browser` journeys passed in the full regression run, including intelligence acceptance, account entry, adult credentials, Ask integration, asynchronous transitions, learner workspace, staff records, administration, cross-workspace learning, page patterns and entity headers.
- `reference:design` passed with zero direct violations and zero inherited fixture findings. Focused ESLint passed for every changed source and browser-test file.
- `docs:check`, all six `docs:test` tests, `naming:check`, all three `test:level-zero` tests and `git diff --check` passed. `level-zero:report` still reports 196/196 mapped routes, 196 unresolved route dispositions and 0/69 accepted pages; this is coverage reporting, not parity or acceptance.
- Reviewed seven new desktop and 390 px captures: `planned-program-published.png`, `planned-program-published-mobile.png`, `planned-program-public-details.png`, `planned-program-public-details-mobile.png`, `planned-program-registered-class.png`, `planned-program-registered-class-mobile.png` and `planned-program-registration-closed.png`. They retain the canonical layouts and expected publication, registration and closed-registration states without horizontal overflow.

## Remaining acceptance

This is not reference or Level 0 acceptance. Exact-revision integration verification and CI, independent reviewer findings and integration-owner acceptance remain required. Package and performance results must be recorded for the exact integrated revision; any budget failure remains a visible blocker and no threshold or test may be weakened. No production publication, enrollment, authorization or persistence is claimed.
