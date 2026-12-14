# Reference foundations slice 7: Class assessment counts toward completion — 2026-12-13

## Baseline

- Continued the generalized operational foundations (execution brief section 8) from `ef3c23ff` on `main`.
- Open defect: Program Classes had no assessment, so completion could only be attendance-based. The pilot's assessment is a singleton (`assessment`, `scores`) tied to the pilot Class.

## Implemented

- **Assessment records** (per Class in `class-instruction-state.ts`):
  - The lead instructor defines one assessment: a title, a maximum of 1 to 100 whole points, and a passing score within it.
  - Scores are whole points within the maximum, recorded for rostered learners. Zero is a recorded score, and a score can be cleared.
  - Completion requires attendance at every session and, when an assessment exists, at least the passing score.
  - A completed learner's score is locked. The definition cannot change while any completion is confirmed, and the maximum cannot fall below a recorded score.
  - Restore validates the definition and keeps only rostered, in-range scores before re-checking completions.
- **Gradebook tab:**
  - The instructor Class workspace uses the canonical `ClassScoreMatrix` through `StaffClassWorkspacePage`.
  - It offers **Set up assessment** or **Edit assessment**, a dialog with validation and field error, or a disabled button with the reason.
  - When no assessment exists, it says completion is attendance-only. The Class facts state the completion rule.
- **Learner readback:** the learner's Class page shows the assessment result (for example, **8 of 10 points**, or **Not scored yet**). The completion certificate's evidence and criteria include the assessment.

## Walked and verified

`blank-slate-institution` continues on the Summer cohort, taught by Priya Natarajan:

1. The Gradebook starts with the attendance-only notice.
2. A passing score above the maximum is rejected with a field error, and then corrected. The assessment is **Budget check** (10 points, passing 7).
3. Evelyn Brooks is recorded present and scored 5. The roster offers no completion action.
4. She is rescored 8, which survives a reload, and completion is confirmed. **Edit assessment** is then disabled with **Reopen confirmed completions before changing the assessment.**
5. Evelyn sees **8 of 10 points** and **Confirmed by your instructor**, and holds the Summer certificate.

Unit test (in `class-instruction-state.test.ts`): an assessment adds a passing score to completion and locks once completions exist. It covers lead-instructor scope, invalid definitions, out-of-range, fractional and off-roster scores, zero as a score, completion below and above passing, the maximum guard, cohort isolation, the completed-learner lock, the definition lock and persistence.

## Verification

- `reference:test` passed 200/200. Reference typecheck, ESLint (`apps/reference`), Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` passed all twelve journeys in one run (`BRENTWOOD_REFERENCE_PORT=4194`).
- GitHub CI was not observed.

## Not covered (still open)

- One assessment per Class. There are no multiple weighted assessments, release to learners before completion, or academic grading. Program Classes remain noncredit.
- Open items from the slice 1 audit:
  - The pilot and distributed Class singletons.
  - Fixed learner identities.
  - Educator site types.
  - Launch Studio for created sites.
  - The remaining Pacific labels.
  - Site leader dashboard and reporting measures for the seeded center.
