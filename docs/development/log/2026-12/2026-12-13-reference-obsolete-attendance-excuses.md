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
- The Windows working-copy `npm run check` stopped at whole-tree Prettier because 982 files have CRLF working-copy line endings, including untouched files. No repository-wide reformat was performed; the exact committed revision was checked in the clean LF checkout instead.
- `reference:sdk` could not run because no Becomuna checkout is available at the configured path. This patch adds no adapter or SDK binding and leaves the pinned reconciliation unchanged.

## Remaining journey 8 gaps and acceptance

- Attendance attachments, offline queued marks, synchronization conflicts, authorized Program/student/date scopes and authorized-child selection are not claimed from this focused patch.
- `teacher.gradebook.tsx` Class selection and exceptional states, independent student report-card/transcript loading and retries, guardian child selection/refresh/scoped states, and admissions transcript search/issuer constraints remain outstanding.
- The four SIS catalog rows remain unresolved and `OPEN-GAPS.md` remains at 10 resolved rows. This is not Level 0 acceptance, production readiness or initiative completion.
- Independent exact-revision review and integration-owner acceptance remain mandatory. Exact-revision LF and GitHub Actions results are recorded in the integration section after they exist.

## Integration

- Pushed implementation revision `47faaaf7face9a1ce0db7d688ff74543b7227494` directly to `main` after confirming that the refreshed remote `83a9f897ff7a6bef8d472edb10ce2d07f7c16900` was its ancestor.
- In the clean LF checkout, `npm run check` passed documentation, formatting, lint, naming, foundations, unit, typecheck, build and publication checks before stopping at the preserved size budgets above. `npm run test:package && npm run build-storybook && npm run test:storybook` exited 0, again passing all 171 files and 720/720 interaction tests.
- Component-boundary enforcement passed with 1,477 edges, 0 runtime cycles and 0 violations.
- Exact-revision GitHub Actions run [49112960451](https://github.com/bryanhkelly/brentwood/actions/runs/49112960451) completed with `failure` for `47faaaf7face9a1ce0db7d688ff74543b7227494`. All five cross-browser jobs passed. `page-review`, `visual`, `consumer` and `candidate` were skipped under the existing push-workflow conditions and dependencies.
- `verify` reached its final visual gate after the preceding package, Storybook and evidence steps. It compared 846 views with baseline run `48595057394` and reported 700 changed, added or removed views, all 700 without approval. No visual baseline or approval ledger was changed.
- `performance` retained the measured size failures listed above: whole library 208.1/150 kB, Core 51.3/49.5 kB, Patterns 174.5/160 kB and Domain 83.4/68 kB gzip; Button, core controls and Analytics passed. No budget or threshold was changed.
- `reference-application` passed utilization, design compliance, 184 state tests and the reference build. Its browser run passed 10/11 journeys, including `cross-workspace-learner-journey` in 59 seconds with the new closure flow. The separate `learner-dashboard-and-workspace-primitives` journey failed after a 30-second wait for `[data-mini-player="true"]` to become visible. The same full browser suite passed locally; this CI failure is recorded rather than hidden or patched in this documentation-only follow-up.
- Independent exact-revision review and integration-owner acceptance remain required. The red CI gates, skipped downstream jobs and remaining journey 8 SIS gaps prevent a Level 0, production-readiness or initiative-completion claim.
