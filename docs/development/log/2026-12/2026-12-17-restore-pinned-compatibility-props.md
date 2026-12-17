# Restore compatibility props from the pinned Becomuna archive

Date: 2026-12-17. Branch `claude/dazzling-mayer-slye76` (PR #64).

Becomuna's approved archive was built from source revision `b9a2d5c`: main `4b96fdc` plus "settings save confirmation and retained loading, error and eyebrow props". That revision was never pushed, so a build from main or this branch dropped props that about 60 Becomuna screens use (210 type errors). The props are recovered here from the archive's compiled output:

- `QueryState`: `loading`, `error` and `isEmpty` may stand in for `state`, which is now optional.
- `DirectoryTable`: `loading` and `error` may stand in for `state`.
- `PageHeader`, `RecordHeader` and `WorkspaceShell`: `eyebrow` renders `PageEyebrow` above the title.
- `InstitutionalSettingsPage`:
  - `onSave` may return a promise; the form shows saving, saved or failed.
  - New `breadcrumbs` and `children` slots.
  - The `InstitutionalSettings` type is exported.

New callers should keep using `state`. Evidence: library typecheck and ESLint on the changed files. No Storybook or browser run.
