# Reference foundations slice 21: Program Class completion revocation history — 2026-12-14

## Baseline

Continued from `81856ccb` on `main`. Before this slice, an instructor could reopen a confirmed Program Class completion from the roster with one click. The completion and its certificate simply disappeared: no reason, no actor, no time, and nothing on the learner's record showed that a certificate had been issued and withdrawn.

## Implemented

- **Record** (`class-instruction-state.ts`): each Program Class keeps `completionHistory`, an ordered list of completion decisions: **confirmed** or **reopened**, with the learner, the acting instructor and a UTC instant; a reopening also carries its reason.
- **Command:** `setClassCompletion(state, classId, learnerId, confirmed, actorId, { at, reason })`. Confirming and reopening append to the history. Reopening requires a reason (`completionReopenError`: required, at most 500 characters), and both require a valid instant. Existing rules are unchanged: only the Class's lead instructor with active access, and confirmation only when eligible. `learnerCompletionHistory` reads one learner's decisions.
- **Revoked certificates:** `classCompletionCredentials` now also projects a certificate whose last decision was a reopening, with status **Revoked** and detail **Revoked: _reason_**. Confirming again reissues it as **Confirmed**. `credentialInForce` (`record-access.ts`) is the single rule for whether a certificate is held: the learner home's **Credentials earned** and Ask's issued-credentials answer exclude revoked ones. Site evidence counts only current completions, as before.
- **Restore:** history rows need an existing learner, an instructor id (`teacher` or `staff-N`), a valid instant and, for reopenings, a valid reason. Each learner's history must alternate confirmed → reopened and end in the learner's restored completion status; otherwise that learner's history is dropped.
- **UI** (`program-class-teaching.tsx`, `learner-record.tsx`): **Reopen completion** opens a destructive `ActionDialog` with a **Reason** field (`description="Required."`, `useFormValidation`). A **Completion history** tab lists decisions newest first with the canonical `StatusTimeline`, in the site's time zone. The created learner's record lists a revoked certificate with its reason.

## Walked and verified

`blank-slate-institution`, on Harbor money matters · Spring:

1. Priya confirms Rosa Alvarez's completion. **Reopen completion** refuses an empty reason (**Enter why the completion is being reopened.**), then records **Second session attendance belongs to another learner.** Rosa's roster row returns to **Enrolled**.
2. After reload, Rosa's learner record lists the certificate with **Revoked: Second session attendance belongs to another learner.**
3. The **Completion history** tab shows the reopening with its reason and the two confirmations (Rosa's and Danielle's).
4. Confirming again shows a third confirmation; the record lists the certificate in force, and the existing correction steps continue.

Unit coverage: invalid instant, missing or blank reason, ordered confirmed → reopened → confirmed history with trimmed reason, reissued certificate, isolation from other Classes and learners, restore round trip, and restore dropping an inconsistent learner history, an unknown actor and an unknown learner. The existing credential test now asserts the revoked certificate, its reason, `credentialInForce` and the unchanged completion count.

## Verification

- `reference:test` passed 213/213. Reference typecheck, `eslint apps/reference`, Prettier (`--end-of-line auto`) and `reference:design` (0 violations) passed.
- Full `reference:browser` passed 12/12 (`BRENTWOOD_REFERENCE_PORT=4194`), including `learner-dashboard-and-workspace-primitives`.
- `docs:check` and `docs:test` passed.
- GitHub CI was not observed: `gh` is not installed and the GitHub MCP connector fails authorization.

## Not covered

- The pilot Class keeps its own credential workflow with its existing revocation (`credential-controls.tsx`); the distributed Class's reviewed completion has no reopening transition.
- The learner's own credential wallet shows the revoked certificate through the shared projection; its detail page was not separately walked.
