# Reference foundations slice 4: learner outcomes, recognition and evidence from Class records — 2026-12-13

## Baseline

- Continued the generalized operational foundations (execution brief section 8) from `cd8a3e42` on `main`.
- Open defects taken from earlier slices:
  - Instructor-confirmed completion of a Program Class was not shown to the learner and issued no credential.
  - Personal credentials came only from a fixed list of predetermined awards (`personalAwards`).
  - Site and organization records reported no Class evidence.
  - A Program Class with no public faculty relationship showed no instructor to learners.

## Implemented

- **Learner readback:** a Program Class page shows the learner's own **Attendance** (for example, "1 of 1 session attended", or "Not recorded yet") and **Completion** ("Confirmed by your instructor" or "In progress"). It names the assigned lead instructor when no public faculty relationship exists.
- **Recognition:**
  - `classCompletionCredentials` issues a noncredit completion certificate for each instructor-confirmed completion, issued by the Class's organization. Reopening the completion withdraws it.
  - `visibleCredentialRecords` (wallet, record detail and search) includes these certificates for the learner, and for a guardian through the learner. The detail cites attendance evidence and the completion criterion.
  - Ask, home intelligence and the learner data export now read the same projection instead of the fixed award list.
- **Evidence:**
  - `classEvidence` and `classEvidenceFacts` total published Classes, enrolled learners, attendance and completions for any set of sites, from the same per-Class records.
  - Every registry site record shows them for its site, and created organization records show them across their sites.
  - Attendance reads **Not recorded** until evidence exists, never zero.

## Walked and verified

`blank-slate-institution` continues after instruction:

1. **Danielle Mitchell** (completed): her Class page shows **1 of 1 session attended**, **Confirmed by your instructor** and **Priya Natarajan**. Her credentials show **Harbor money matters · Certificate of completion**, issued by Harbor Learning Collective.
2. **Evelyn Brooks** (absent): her Class page shows **0 of 1 session attended** and **In progress**, and she has no certificate.
3. Harbor Main Campus and Harbor Learning Collective both report 1 published Class, 2 enrolled learners, "1 of 2 recorded attended" and 1 completion. Harbor Annex reports attendance as **Not recorded**.

Unit test (in `class-instruction-state.test.ts`): credentials and site evidence derive from the same Class records. It covers totals before evidence, attendance and completion totals, isolation from other sites, certificate title and issuer, per-learner isolation, wallet inclusion, and withdrawal on reopening.

## Verification

- `reference:test` passed 196/196. Reference typecheck, ESLint (`apps/reference`), Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` run (`BRENTWOOD_REFERENCE_PORT=4194`): eleven journeys passed. `learner-dashboard-and-workspace-primitives` timed out waiting for the media mini-player, a surface this slice does not change. The same journey passed on two consecutive reruns. This is recorded as an intermittent failure, not a pass.
- GitHub CI was not observed.

## Not covered (still open)

- A reopened completion removes the credential rather than recording it as revoked with history.
- The Community Learning Center record, the site leader dashboard, organization reporting pages and national intelligence still use their existing pilot and seeded measures. Program Class evidence is shown only on registry site records and created organization records.
- The next gate step is a second cohort of the same curriculum through the UI, plus remaining open items in the slice 1 audit. These include sessions beyond the first, assessment, the pilot and distributed Class singletons, fixed learner identities, educator site types and Launch Studio for created sites.
