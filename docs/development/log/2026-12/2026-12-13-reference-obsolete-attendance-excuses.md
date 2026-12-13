# Reference journey 8: obsolete attendance-excuse closure — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from `83a9f897ff7a6bef8d472edb10ce2d07f7c16900` on `main` after the academic grade-correction slice.
- A family excuse request referenced its original daily-attendance record. If staff corrected that record before review, the approval controls disappeared but the request remained pending forever, with no terminal staff action or accurate family explanation.
- Compared the attendance lifecycle with pinned CAN OS revision `e8a513cded5e3140551f92e2ef464444b49f3324`. This patch addresses only the confirmed obsolete-request defect, not the entire attendance route.

## Implemented

- Added `closeObsoleteExcuse`: only a pending request whose known attendance record has been superseded can be closed, and a nonempty rationale is required. Current requests remain restricted to ordinary approval or denial.
- Closure preserves the current attendance mark, every attendance revision and the original request. The decision is explicitly `closed`; restoration rejects closed records without a rationale or with a current attendance reference.
- Staff see why approval and denial are unavailable and must enter a closure rationale. Staff and family readback labels the outcome `Closed after attendance correction`, retains the rationale and explains that closure is neither approval nor denial.
- Extended the existing cross-workspace journey to retain normal excuse approval and add correction-before-review, validation, staff closure, reload persistence and family readback. Added desktop and 390 px captures for both roles.

## Verification

- `reference:test`: 184/184 passed, including current-request closure rejection, stale approval/denial rejection, blank and unknown-request rejection, preserved attendance/request history, duplicate closure rejection, restoration and malformed-closure rejection.
- `reference:build`: passed with 2,451 modules transformed. Focused ESLint and Prettier checks passed for all four changed source/test files; `git diff --check` passed.
- Focused `cross-workspace-learner-journey`: passed in 62 seconds after the responsive captures were added. Full `reference:browser`: all 11 journeys passed in 193 seconds, including intelligence and Ask integration.
- `reference:design`: 0 direct violations and 0 inherited fixture findings. Foundation checks passed 237/237; unit/SSR checks passed 701/701; TypeScript passed. Documentation and catalog checks passed 6/6; naming checks passed.
- Full ESLint passed with 0 errors and retained the two existing `report-workspace.tsx` hook-dependency warnings. Package build, publication lint and installed-package consumption passed, including typed consumer build and browser checks at 320 px and 1280 px.
- Storybook build passed with 2,653 modules transformed; all 171 files and 720/720 interaction tests passed.
- Reviewed `daily-attendance-obsolete-excuse.png`, `daily-attendance-obsolete-excuse-mobile.png`, `family-attendance-obsolete-excuse.png` and `family-attendance-obsolete-excuse-mobile.png`. The closure controls and terminal explanation are readable at 1440 px and 390 px with no horizontal overflow; the family view retains revision 3 as Present.
- `test:size` retained its known failure: whole library 208.1/150 kB, Core 51.3/49.5 kB, Patterns 174.5/160 kB and Domain 83.4/68 kB gzip. Button, core controls and Analytics passed. No source package, budget or threshold changed.
- The Windows working-copy `npm run check` stopped at whole-tree Prettier because 982 files have CRLF working-copy line endings, including untouched files. No repository-wide reformat was performed. The exact committed revision will be checked in the clean LF checkout.
- `reference:sdk` could not run because no Becomuna checkout is available at the configured path. This patch adds no adapter or SDK binding and leaves the pinned reconciliation unchanged.

## Remaining journey 8 gaps and acceptance

- Attendance attachments, offline queued marks, synchronization conflicts, authorized Program/student/date scopes and authorized-child selection are not claimed from this focused patch.
- `teacher.gradebook.tsx` Class selection and exceptional states, independent student report-card/transcript loading and retries, guardian child selection/refresh/scoped states, and admissions transcript search/issuer constraints remain outstanding.
- The four SIS catalog rows remain unresolved and `OPEN-GAPS.md` remains at 10 resolved rows. This is not Level 0 acceptance, production readiness or initiative completion.
- Independent exact-revision review and integration-owner acceptance remain mandatory. Exact-revision LF and GitHub Actions results are recorded in the integration section after they exist.

## Integration

- Pending local commit, clean LF verification and exact-revision GitHub Actions inspection.
