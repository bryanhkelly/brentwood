# Integration main repair and main-first reconciliation — 2026-12-10

## Meaningful changes

- `d515fb91`: renamed the duplicate `topic` locator in the reference browser journey (introduced in `bbeb849b`), which had stopped both `lint` and `reference:browser` from compiling. Assertions are unchanged. ESLint now ignores `apps/reference/dist`, and the legacy-name docs check normalizes Windows paths, so local runs match CI.
- `f1f2b5ba`: the package compatibility gate compared builds against a stale package (`8c8da19f…`, source `ff793e5`). It now reads the actual downstream pin (source `43da2de`, SHA-256 `a165c98a…`) from `scripts/baselines/approved-breaks.json`, which lists the four reviewed ACTIONS breaks (`Button`, `ButtonProps`, `SaveButton` and its deprecated alias `SaveAction`: chip variants and sizes moved to `SelectionChip` in `432525d2`). Unlisted or stale breaks fail. No downstream consumer uses the removed values.
- Governance, AGENTS.md, the development README and STATE coordination now record the owner's main-first direction: coherent commits directly on main, red main repaired first, dependent work only after an exact-revision CI run on main.
- STATE reconciled with the repository: ACTIONS has been implemented on main since 2026-12-09 and is now `in-progress` under the integration owner; FOUNDATIONS implementation is owner-confirmed with only independent acceptance outstanding; ENFORCEMENT is active as a cross-cutting workstream.

## Verification

Local, Windows, Node 24.10.0 (CI uses 24.22.3), at `d515fb91` plus these changes: `docs:check`, `docs:test`, `lint`, `format:check`, `naming:check`, `test:foundations`, `audit:foundations`, `test:unit`, `typecheck`, `build`, `test:publish`, `test:package`, `reference:design`, `reference:test`, `reference:build` and `reference:browser` (Chromium) passed. The compatibility gate passed against the pinned archive and failed, as intended, with one listed break removed and with one stale entry added. `test:size` failed as before: whole library 186.3/150 kB; Button 14.6/16 and core controls 25.1/28 passed. Storybook, Firefox and WebKit were not run locally; they rely on CI.

## Remaining work

- Exact-revision CI for these commits, then independent review of FOUNDATIONS for acceptance.
- ACTIONS closure: per-finding dispositions, affected-consumer and deletion evidence, enforcement and independent review.
- Becomuna's `docs/setup/source-lock.json` still names Brentwood `c47d407`, not its installed `43da2de` package; Becomuna owns that correction.
- The whole-library performance budget remains a separate release requirement.

## References

- [ACTIONS specification](../../work/ACTIONS.md)
- [ENFORCEMENT specification](../../work/ENFORCEMENT.md)
- [Approved breaks](../../../../scripts/baselines/approved-breaks.json)
