# Reference foundations slice 31: distributed Class completion correction and withdrawal, walked — 2026-12-14

## Baseline

Continued from `b1ab39e3` on `main`. The gap list from slice 28 said the distributed Class's reviewed completion had no reopening transition, and that withdrawal and transfer out of it had not been walked. Re-checking the code before implementing:

- **Reopening exists.** The distributed Class's per-learner completion page (`/completion/network-local`, optionally `?learner=`) uses the shared completion review (`learning-operations.tsx`, `completion-state.ts`). A completed decision can be voided through an evidence-backed correction (request with a reason of at least ten characters, simulated independent approval, record), and the decision history is kept. Reporting counts a completion only while the learner's last decision is `completed` (`offeringCompletion(...).confirmed`). The gap was in my list, not the code; it had never been walked in a browser.
- **Withdrawal** from the distributed Class goes through the same personal enrollment change as other direct-registration Classes. Since slice 25, personal learners register through the shared command and open the Class from their workspace.

No application code changed in this slice.

## Walked and verified

`cross-workspace-learner-journey`:

1. **Correction.**
   - After Alex Morgan's distributed completion is confirmed and its achievement issued, the completion page records a correction: **Practice activity was marked complete by mistake.**, then simulated approval, then **Record correction**.
   - After reload the reason is in the decision history, and the Class roster no longer shows Alex's completion as confirmed.
   - **Confirm noncredit completion** confirms it again, and the roster shows it. The journey's later national completion metric and distributed evidence assertions pass unchanged.
2. **Withdrawal.**
   - After the national, regional and local evidence assertions, Danielle Mitchell (self-registered in slice 25) withdraws from the distributed Class through **Change enrollment**. The Class appears in her learning history.
   - The deployment no longer lists her attendance.
   - National reporting shows **2** Class registrations.

## Integrated on current main — 2026-12-26

The walks were written on 2026-12-14 and left uncommitted. They were carried unchanged onto `7d6a2655` and re-verified there. At that revision three journeys failed before reaching them: the calendar change `93d5d9f5` had intentionally altered the interface without updating the browser suite. The suite now follows it:

- `blank-slate-institution`: planning an event fills Date, Start, Duration (End time), End date and End time.
- `public-community-and-sign-in`: **Add appointment** is scoped to the New appointment dialog, because the selected date now offers the same action.
- `cross-workspace-learner-journey`: the month chip's name includes its calendar, Assignments.

No assertion was removed.

The same commit exported an internal helper, `calendarDayStartMinute`, through `/patterns`, which failed the frozen-API check in `test:package`. Nothing outside `calendar-views.tsx` uses it, so it is no longer exported. Behavior and the freeze list are unchanged.

## Verification

- Full `reference:browser` on `7d6a2655` with this slice: all 14 journeys passed.
- `reference:build`, `reference:design` (0 direct violations) and `reference:test` (250 of 250) passed.
- `docs:check`, `docs:test`, lint, typecheck, naming, foundations, unit, `pages:contracts`, `reference:pages`, build, `test:publish` and `test:package` passed.
- Storybook interactions: 1,106 of 1,106 passed, on a build made before the unused export was removed.
- `test:size` fails the whole-library, domain and analytics budgets, the known exception recorded under WS-ECOSYSTEM-STABILIZATION.
- CI has not run on this slice.

## Not covered

- Transfer out of the distributed Class was not walked.
