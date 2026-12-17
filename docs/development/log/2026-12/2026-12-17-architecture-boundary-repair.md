# Repair the two component boundary violations on main

Date: 2026-12-17. Source: main `7e7b82f`. Branch `claude/elegant-ritchie-em7t4v`.

Main's `verify` job failed `scripts/check-component-boundaries.mjs` with two violations ([run 50063237127](https://github.com/bryanhkelly/brentwood/actions/runs/50063237127)).

## Meaningful changes

- `RoomHandoffPanel` take-over form: the submit button no longer disables itself when the reason is empty. It stays available, the form uses `noValidate` like the canonical `Form`, and `useFormValidation` shows "Reason for taking over (required)" on the field and focuses it. The `DirectTakeover` story now proves that an empty submission does not take over and that a reason completes it.
- Changeset added (minor; `WorkspaceShell` `eyebrow` removal is breaking for consumers that pass it).
- `WorkspaceShell` no longer accepts or forwards `eyebrow`. The header boundary rule treats a header eyebrow as obsolete. This reverses the compatibility restore for `WorkspaceShell` only (see `2026-12-17-restore-pinned-compatibility-props.md`). `PageHeader` and `RecordHeader` keep the prop for now.
- Downstream: Becomuna removed every `WorkspaceShell` `eyebrow` on its branch `claude/elegant-ritchie-em7t4v` (commit `8cc81aea`). Its pinned archive is unaffected; that change must land in Becomuna before the next Brentwood promotion.

## Verification

- `node scripts/check-component-boundaries.mjs`: 1508 edges, 0 cycles, 0 violations.
- `npm run typecheck`, ESLint and Prettier on the changed files: clean.
- `npm run test:unit`: 718 passed. `npm run test:foundations`: 244 passed.
- `npm run test:storybook` (Chromium): 174 files, 737 tests passed.
- Not run locally: cross-browser matrix or visual capture.

## Remaining work

- The `performance` job still fails five bundle budgets; that is separate work.
- Independent review of the exact integrated revision.
