# Enrollment page wording

Date: 2026-12-27. The product owner asked for plain wording and no typed ids on Becomuna's Enrollment page.

## Meaningful changes

- `EnrollmentOperationsPage`: every form title, description, label and button uses plain words. The class enrollments table shows Learner, Class, Site program, Status and Credit type.
- `EnrollmentPlacementRow.enrollment` is now `learner`, the learner's name. The caller passes names and readable statuses, never record ids. `EnrollmentPlacements.description` says whose enrollments are listed.
- The held seat form no longer asks for the learner. The held seat the caller lists already names one, so `claimSeat.personId` is set by the caller.
- The stories choose every record by name. A story test refuses a label that asks for an ID or a reference.

## Verification

Lint, format, naming, copy, documentation, page contract, foundation and unit tests, typecheck and the reference application typecheck passed locally on Node 24. The 10 Enrollment page stories passed in Chromium.

## Remaining work

The full CI matrix and the visual baselines have not run on this revision.
