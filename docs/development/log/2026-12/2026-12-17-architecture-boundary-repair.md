# Repair the two component boundary violations on main

Date: 2026-12-17. Source: main `7e7b82f`. Branch `claude/elegant-ritchie-em7t4v`.

Main's `verify` job failed `scripts/check-component-boundaries.mjs` with two violations ([run 50063237127](https://github.com/bryanhkelly/brentwood/actions/runs/50063237127)).

## Meaningful changes

- `RoomHandoffPanel` take-over form: the submit button no longer disables itself when the reason is empty. It stays available, the form uses `noValidate` like the canonical `Form`, and `useFormValidation` shows "Reason for taking over (required)" on the field and focuses it. The `DirectTakeover` story now proves that an empty submission does not take over and that a reason completes it.
- Changeset added (minor; `WorkspaceShell` `eyebrow` removal is breaking for consumers that pass it).
- `WorkspaceShell` no longer accepts or forwards `eyebrow`. The header boundary rule treats a header eyebrow as obsolete. This reverses the compatibility restore for `WorkspaceShell` only (see `2026-12-17-restore-pinned-compatibility-props.md`). `PageHeader` and `RecordHeader` keep the prop for now.
- Downstream: Becomuna removed every `WorkspaceShell` `eyebrow` on its branch `claude/elegant-ritchie-em7t4v` (commit `8cc81aea`). Its pinned archive is unaffected; that change must land in Becomuna before the next Brentwood promotion.

- Package compatibility (the step after the boundary check, so it never ran on main): main's own source already failed it. `ClassroomPromptComposer` and `ClassroomPromptDraft` changed incompatibly (required draft `title`, new `retry`) without ledger entries; both are now recorded in `scripts/baselines/approved-breaks.json` with their completed Becomuna migration. The `QueryStateProps` entry is removed because PR #64 made it compatible again.
- `check-package-compatibility.mjs` generic probe: type parameter constraints that name another type (`ProductDirectoryProps<T extends EntityRow>`) failed even when the baseline was compared with itself. The probe now imports exported constraint types and inlines private ones fully qualified.

## Verification

- `node scripts/check-component-boundaries.mjs`: 1508 edges, 0 cycles, 0 violations.
- `npm run typecheck`, ESLint and Prettier on the changed files: clean.
- `npm run test:unit`: 718 passed. `npm run test:foundations`: 244 passed.
- `npm run test:storybook` (Chromium): 174 files, 737 tests passed.
- Package compatibility against the ledger baseline: 0 unapproved, 0 stale. Baseline compared with itself: passes. An injected incompatible change to `ProductDirectoryProps` is detected.
- `npm run build`, `test:publish` and `test:package` (installed consumer at 320 and 1280 px) pass.
- Not run locally: cross-browser matrix or visual capture.

## Remaining work

- The ledger baseline (`43da2de`) is older than Becomuna's actual pin (`7e7b82f`, promoted in becomuna `36e8cb44`). Rebaselining also requires deciding how removed legacy names stay valid: `generate-catalog.mjs` requires a ledger "missing" entry for each removed legacy name, while the compatibility check rejects entries that no longer occur against the new baseline. This is a coordinator decision.

- The `performance` job still fails five bundle budgets; that is separate work.
- Independent review of the exact integrated revision.
