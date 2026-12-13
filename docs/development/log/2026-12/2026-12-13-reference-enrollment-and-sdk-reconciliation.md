# Reference enrollment adapters and two-way Becomuna reconciliation — 2026-12-13

## Baseline and scope

- Continued `REFERENCE-ACCEPTANCE` from exact revision `b13f1322` on `main`. The concurrent implementing agent was paused by the owner before this slice.
- Owner direction received during the slice: Becomuna is the authoritative owner of business contracts; reconciliation must be bidirectional with automated drift detection; simulated execution stays in the reference application and operational code must not enter the published library. This slice applies that direction and stops further family migration until the remaining decisions are made.
- Becomuna was read only, at pinned revision `42c74ca162d8c0083ec8b2b2414a3e9bd59a4c9a`.

## Implemented

- Enrollment simulation adapters (`enrollment-operations.ts`): direct registration (`enrollInClass`), pilot placement (`enrollInClass`), seat hold (`holdClassSeat`), waitlist (`joinClassWaitlist`), seat release (`releaseClassSeat`), leave waitlist (gap), admission submission (`submitApplication`) and approval (`decideApplication`), guardian consent (`acceptEnrollmentConsent`) and after-school placement approval (partial `enrollInClass`). The combined hold-or-waitlist function is split into the two Becomuna operations it represents.
- Removed `enrollDemo`, `registerPilotApplicant`, `holdPilotSeat`, `releasePilotSeat`, `submitAcademicAdmission`, `approveAcademicAdmission`, `consentAfterSchool` and `approveAfterSchool`. Migrated registrar review, public registration, learner and guardian registration, personal-workspace registration and Ask. Button availability comes from the adapter; registrar and registration surfaces show rejection reasons through the canonical `Notice`; Ask receipts state the actual reason a proposal was not applied.
- `reference-contracts.ts` registers all families. `sdk-reconciliation.ts` (`npm run reference:sdk`) reads Becomuna's OpenAPI document from a local checkout: it fails on a missing, mismatched or drifted binding at the pin or on current main, and reports every Becomuna operation without a reference binding by tag. Without a checkout it exits non-zero rather than passing. This replaces the hand-maintained operation list in `interaction-contract.test.ts`.
- `interaction-contract.test.ts` now also traverses the published library's import graph from `src/index.ts` and fails if it reaches any file outside `src/`, and asserts the package publishes only `dist`.
- Reworded `interaction-contract.ts`, the reference README and `DECISIONS.md`: these modules are simulation adapters; Becomuna is correct wherever they disagree.

## Verification

- `reference:test`: all tests passed (enrollment tests moved into `enrollment-operations.test.ts` with explicit status and message assertions). Reference typecheck, focused ESLint, `reference:design` (0 violations) and `reference:build` passed.
- `reference:sdk`: 22 simulated commands — 15 mapped, 4 partial, 3 gaps; all 15 bound operations match pinned and current Becomuna. Reverse direction: 15 of 416 Becomuna operations bound; 401 without binding or disposition (Learning 81, SIS 48, Launch 43, Instruction 37, Organization 35, Programs 29, Commerce 28, Communications 21, others 79).
- Full `reference:browser` passed all 11 journeys on the enrollment build (later changes in this slice are comments, tests, the reconciliation script and documentation, which do not enter the application bundle).
- `docs:check` passed. Not run: full `npm run check` size budgets and Storybook tests in a clean LF checkout; no library source changed.

## Decisions required before further migration

- How the reference app consumes Becomuna contracts: generated `@becomuna/sdk` types are in a private, unpublished package, so request/response schema conformance cannot be checked from Brentwood today.
- Queries and behavioral equivalence through shared acceptance scenarios across the reference and production adapters.
- Disposition of the 401 unbound Becomuna operations (bound, not user-facing, or missing experience), and whether the reference app moves to its own repository after functional completion.

No production readiness, authorization or API coverage is claimed. Independent review and integration-owner acceptance remain required.
