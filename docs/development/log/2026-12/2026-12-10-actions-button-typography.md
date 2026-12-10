# ACTIONS Button typography ownership — 2026-12-10

## Changes

- Reuse canonical label/caption typography roles and strong weight for native/slotted Button; remove independent size/weight utilities.
- Reconcile the seven Button type candidates in the exact foundation audit and extend shared static/runtime foundation enforcement to Button. Preserve calendar scheduled-day indication and underlying command authority. Use existing size contracts for compact mobile navigation and offering edit.
- Add computed typography assertions in the existing Variants story and negative SSR tests. No new component, token, dependency, compatibility alias or pin.

## Verification

Baseline `0b5d9967dffb2806ac41927f869932687d8d9834`; [run 48526893560](https://github.com/bryanhkelly/brentwood/actions/runs/48526893560) passed reference application and four browser jobs at inspection; compatibility and whole-library performance failed. [Exact foundation audit](https://github.com/bryanhkelly/brentwood/actions/runs/48526893560/artifacts/16398470448) reviewed (248 files, seven Button typography candidates, six spread-review candidates). New revision source inspection only; exact-revision CI, downstream, rendered review and independent acceptance outstanding. Keep performance budgets unchanged (#53).
