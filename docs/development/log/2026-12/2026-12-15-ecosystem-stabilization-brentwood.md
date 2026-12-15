# 2026-12-15 — Ecosystem stabilization: Brentwood main repair

## Meaningful changes

`c5c853b` restored Prettier formatting in `STATE.json` and the reference demo log, and normalized `pilotGrantStaffIdForPersona`/`resolveGrantStaffId` to return `string | null`, so explicit acting-staff and persona-implied grants share one nullable contract (TS2345 at `apps/reference/main.tsx:772`).

## Verification

Main run [49638774862](https://github.com/bryanhkelly/brentwood/actions/runs/49638774862) at `c5c853b`: reference-application and all five cross-browser jobs pass. `verify` passes every step through build, package compatibility, publish, package smoke, Storybook build and tests, foundation and adaptation captures. Locally: `reference:test` 240/240, `test:storybook` 720/720 (171 files), package smoke at 320 and 1280 px.

## Remaining work

- Visual gate: 846 views compared with baseline run 48595057394, the last main run whose `verify` passed; 700 changed without a reviewed approval. Approval in `scripts/baselines/approved-visual-changes.json` is an owner or independent reviewer action.
- Performance: whole 208.2/150, core 51.3/49.5, patterns 174.5/160, domain 83.5/68 kB gzip; the job has failed on every sampled main run since at least December 8. Measurements: `tailwind-merge` contributes 11.3 kB to every entry, and instrumenting `cn()` across all 720 Storybook tests found 642 distinct class lists whose output depends on its conflict resolution, so it can only be replaced by a reduced configuration proven equivalent on those inputs. The full pattern dictionary (8.9 kB) is in the core entry. The root aggregate has 290 initial modules with no other dominant module, so the whole-library target also needs deferral of page compositions at their composition boundaries using the existing `DeferredContent` pattern. Budgets are not raised.

## References

- [Execution brief](../../intake/ecosystem-stabilization/EXECUTION-BRIEF.md)
