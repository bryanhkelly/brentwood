# Reference journey 7: missing work and gradebook states — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from `b86134ce`; the first part landed as `2b7f9563`. Verified on combined `main` at `47faaaf7`, which also contains the concurrent journey 8 work (academic corrections and attendance excuses). Those files were not touched.
- Compared pinned CAN OS `teacher.missing-work.tsx` and `teacher.gradebook.tsx`: both redirect into the native Class assignment workspace ("Missing-work review and intervention now live in the authorized native Class assignment workspace").
- Gaps found:
  - Past-due unsubmitted work was never surfaced to the teacher or the learner.
  - The teacher gradebook showed every unsubmitted cell as "Draft", the same state as submitted work awaiting a score. That contradicts the rule that missing, draft and recorded work stay distinct.

## Implemented

- `assignmentPastDue`: published work with a due date before today, no submission and no released grade. Lifecycle status text is unchanged, so "Assigned" still means assigned.
- Teacher assignment review lists each past-due learner as "· Missing" in the learner selector, with an attention notice naming everyone who has not submitted. Learners see a late-submission notice on past-due work they can still submit.
- Teacher gradebook cells now read Not recorded (no submission), Draft labelled "Submitted" (submitted, not scored), Recorded or Released. A past-due cell displays "Missing", and zero remains a recorded value.
- Catalog: `teacher.gradebook.tsx` and `teacher.missing-work.tsx` are `reference-journey-implemented`.

## Verification

- `reference:test` passed (183), including a past-due test with fixed dates: not past due on the due date, past due afterwards, a submitted or draft assignment is never past due, and status is unchanged.
- Full `reference:browser` passed all 11 journeys on `47faaaf7`, which includes the past-due slice. `staff-dashboards-and-records` now asserts four "Not recorded" Evidence reflection cells and no "Draft" cells. The assertion is date-stable: after the due date those cells show "Missing" but their state stays "Not recorded". Reviewed `instructor-gradebook.png`.
- Full `reference:browser` for the gradebook change: 10 of 11 journeys passed. `learner-dashboard-and-workspace-primitives` timed out once waiting for the instructional media mini-player, on a page this change does not touch. It passed twice in isolated reruns on the same build, so this is recorded as an intermittent media-timing failure, not a pass.
- Known intermittent: the mini-player wait in `learner-dashboard-and-workspace-primitives` should be investigated under its owning media workstream.

## Remaining in journey 7

- No fixture learner is past due today, so no browser journey exercises the Missing notices yet; they are unit-tested. A dated scenario fixture would make them demonstrable.
- Missing-work intervention (reminders or messages to the learner) is not yet connected.
- Becomuna finding: `listClassSubmissions` and `listClassGradebook` exist; how the server represents missing versus not-yet-due work is for the Becomuna workstream.
