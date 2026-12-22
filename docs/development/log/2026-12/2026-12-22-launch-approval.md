# December 22, 2026 — Site launch approval

The product owner decided that a platform administrator approves a site's launch (approves its qualification and grants its operating authorization) before the site places Classes, and that the site's leaders see their approval both in Launch Studio and in site settings. Becomuna adds the approval command and read; Brentwood had no presentation for either side, so this adds one.

## Meaningful changes

- `LaunchApprovalPanel` ([source](../../../../src/components/workspace/launch-approval.tsx)) is a site's approval for its own leaders: not requested, waiting for review (requested when and by whom), approved (by whom, when, the authorization's issuer and dates), not approved (the administrator's note and Ask again) and no longer in force (Ask again). The request command uses `PageCommandState`; without `canRequest` the approval is read only with a line that an organization manager asks. Loading and failure use `QueryViewState`. Timestamps render with `Timestamp` in the reader's time zone.
- `LaunchStudioPage` takes an optional `approval` (`LaunchApprovalPanelProps`) and shows it as an Approval panel after the section being set up. Without it the page is unchanged.
- `SiteSettingsPage` gains the `approval` section (`SiteSettingsSection`), listed as Launch approval in the Site group, and an optional `approval` prop; the section appears only when the prop is given.
- `LaunchApprovalsPage` is the platform administrators' review queue: a Waiting / Approved / Not approved / All filter, the request list with loading, failure and empty states (no requests waiting), the selected site with its request, decision, note and authorization, and the decision form (`AdministrationFormState<LaunchApprovalDecisionDraft>`) for a waiting request, whose note is required when declining and is seen by the site's leaders. The decision's outcome stays shown after the request leaves the filtered list. `available={false}` shows the same unavailable state as `PlatformAccountsPage`.
- The [page catalog](../../../product/page-catalog.json) gains `administration.launch-approvals` at `/platform/launch-approvals`. The reference application routes it for the platform administrator, with a primary navigation entry.
- The freeze list, component guidance and usage registry name `LaunchApprovalPanel`, `LaunchApprovalsPage` and their types (`LaunchApprovalState`, `LaunchApprovalStatus`, `LaunchApprovalAuthorization`, `LaunchApprovalPanelProps`, `LaunchApprovalItem`, `LaunchApprovalsFilter`, `LaunchApprovalDecisionDraft`, `LaunchApprovalsPageProps`).

## Stories

- Launch approval panel: NotRequested (asks), Pending, Approved, Declined (asks again), Expired, ReadOnly, RequestRefused, Loading, LoadFailed.
- Launch approvals: Interactive (approve), Decline (note required), DecisionRefused, History, NoPendingRequests, Loading, LoadFailed, Unavailable.
- Launch Studio guided setup: WithApproval, WithApprovalReadOnly, WithoutApproval.
- Site settings: LaunchApproval, LaunchApprovalReadOnly; the organization administrator's menu lists Launch approval and the unauthorized story has none.

## Verification

On branch `work/launch-approval` (from main `ea57646b`):

- Pass: `docs:check`, `docs:test`, `pages:contracts`, `lint`, `format:check`, `naming:check`, `test:foundations` (the [foundation routing record](../../FOUNDATION-ROUTING.md) counts one more routed ENFORCEMENT finding, the reference route's prop spread), `test:unit`, `typecheck`, `build`, `test:publish`, `test:package`, `build-storybook`, `test:storybook` (217 files, 1056 tests), `reference:pages`, `reference:design`, `reference:test` (245).
- Fail: `test:size`, the same budgets main already fails (whole library 314.7 kB gzip against 312.0 kB for the preceding main build; budget 150 kB).
- `test:package` retained the installed, browser-verified archive with its `provenance.json` and `SHA256SUMS` in `artifacts/consumer-package`.

## Limitations

- Not on main: the branch is for review and promotion into Becomuna; it has not been pushed.
- `siteKind` is a caller label ("In person", "Online"); Becomuna maps its stored values.
- Independent review of the rendered pages is still needed.
