# Reference program and Class setup — 2026-12-12

## Baseline and ownership

- Continued the registered `REFERENCE-ACCEPTANCE` initiative from integrated account revision `a8cb5e68` on `main`.
- The account slice was pushed after its applicable local checks; its exact-revision CI and independent acceptance remain separate.
- The pre-change Programs route created only a planning record. Its sole destination was the generic catalog, while `/catalog/setup` wrote the singleton pilot curriculum, Class pin and deployment.

## Implemented slice

- Extended the existing `ProgramPlan` with an optional typed Class record: curriculum source, adopted version, pinned Class version and local deployment. Existing planning records remain valid.
- Extracted the existing local-deployment validator into a shared reference-state module; the original pilot and program-specific setup use the same contract.
- Added `configureProgramClass`, which validates the selected published curriculum, existing pin, intended delivery and capacity before atomically updating only the selected program. Unknown programs/courses, withdrawn pins, incompatible delivery and invalid capacity leave state unchanged.
- Extended the existing `ProgramClassSetup` instead of adding a page or presentation override. Program-scoped setup has a deep link, persistent draft, validation, review, missing-record recovery and explicit registration/authorization boundaries.
- Projected configured records into Programs, Classes and Deployments. Their directory actions return to the owning program setup rather than masquerading as the pilot records.
- Reused the existing curriculum authoring/publication flow. Setup does not create a duplicate pilot Class, publish a program, open registration or authorize operation.

## State and implementation verification

- `npm run reference:build` passed.
- `npm run reference:design` passed with zero direct and inherited findings.
- All 164 `reference:test` tests passed after adding program record, route, draft, restoration, invalid-transition, version-pin and pilot-isolation assertions.
- Focused ESLint passed for the changed implementation and browser-test files.
- The first focused browser run found that the work-draft whitelist rejected the new program-scoped key. The whitelist and regression assertions were corrected; no assertion was removed or weakened.
- The focused `cross-workspace-learner-journey` passed after its directory assertions were scoped to the configured record's actual link and table row.
- All 11 `reference:browser` journeys passed, including the complete existing pilot journey after program-specific setup.
- Reviewed `planned-program-class-setup.png`, `planned-program-class-setup-mobile.png` and `planned-program-configured.png` under `artifacts/reference-application/`. The desktop and 390 px captures retain the canonical shell, stacked mobile form and explicit registration/authorization boundaries; no application presentation overrides were introduced.
- `docs:check`, `docs:test`, `naming:check`, `test:level-zero`, focused ESLint and `git diff --check` passed for the integrated change set.
- In the clean LF checkout at implementation revision `bcd678a0`, `npm run check` passed documentation, lint (two pre-existing analytics warnings), formatting, naming, 237 foundation tests, 701 unit tests, typecheck, build and publish validation. It stopped at the unchanged performance-only budgets: whole library 208.1/150 kB gzip, Core 51.3/49.5 kB, Patterns 174.5/160 kB and Domain 83.4/68 kB. No threshold or check was changed.
- Package smoke passed with 697 public exports. Storybook built successfully and all 171 files / 720 interaction tests passed.

## Remaining acceptance

This is not reference or Level 0 acceptance. Exact-revision CI, production API/SDK reconciliation, independent reviewer findings and integration-owner acceptance remain required. No production persistence, authorization, publication or deployment is claimed.
