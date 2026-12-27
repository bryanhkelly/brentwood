# December 27, 2026 — Launch approval end date, withdrawal and documents

The product owner approved letting a platform administrator end a site's launch approval, on a date or at once, and read the site's documents while deciding. This extends the existing [launch approval pages](2026-12-22-launch-approval.md); it adds no page.

## Meaningful changes

- `LaunchApprovalState` gains `withdrawn`. The site's leaders read the reason, what closed and Ask again; the review queue lists it with its decision and reason.
- `LaunchApprovalStatus.endsSoon` lets the site's leaders ask again while an approval is still in force.
- `LaunchApprovalDecisionDraft.validUntil` shows a Last day field when approving. A host that leaves it out sees no field.
- `LaunchApprovalsPage` takes `documents`, a slot in the selected request, and `withdrawal`, a form with a required reason (`LaunchApprovalWithdrawalDraft`, added to the freeze list).

## Verification

- Pass: `lint` on the changed files, `typecheck`, and the launch approval panel, launch approvals and site settings stories (36), with new stories Withdrawn, EndsSoon and LastDayAndWithdrawal.
- The other checks run on this revision are recorded in the Becomuna log of the same date.

## Limitations

- Visual baselines of the changed pages need the owner's review.
