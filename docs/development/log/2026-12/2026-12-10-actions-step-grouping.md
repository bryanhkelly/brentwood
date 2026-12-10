# ACTIONS step command grouping — 2026-12-10

## Meaningful changes

- Step ActionFooter owns explicit leading navigation and a contiguous trailing command group. Remove implicit distribute-between/last-child placement. Migrate all eight identified step consumers (including conditional navigation and draft commands) and extend the existing guided-configuration test.
- Correct stale native attendance radio locators in the staff class story and reference journey; apply the exact prior formatter corrections. Preserve workflow assertions.

## Verification

Source baseline `9a748266f9fd6681a9ff32f5a80de93ccb42e834`. [Run 48524192989](https://github.com/bryanhkelly/brentwood/actions/runs/48524192989) failed formatting, all five Storybook browser configurations on a stale attendance role locator, reference browser at line 1073 on a stale attendance role locator, and whole-library performance (186.1/150 kB). Button/core budgets passed. New revision requires exact CI, downstream compatibility and independent acceptance; source inspection only. No new tokens, components, dependencies, release or approved pin. Existing grade-release and package gates remain unchanged.

## References

- [ACTIONS specification](../../work/ACTIONS.md)
- [Cross-family coordination](https://github.com/bryanhkelly/brentwood/issues/51)
