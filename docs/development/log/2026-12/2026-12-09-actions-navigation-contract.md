# ACTIONS navigation contract — 2026-12-09

## Meaningful changes

- Normalize external Link behavior for native and slotted anchors; preserve safe relationship tokens, override conflicting child target, and retain the indicator and spoken hint. Extend the existing core-controls story.
- Remove the unused buttonVariants module export after secondaryActionClassName removal; keep the package prohibition on this styling escape hatch.
- Preserve all concurrent foundation and card changes. Document the navigation contract in existing guidance.

## Verification

Source baseline: `ccf7f39b52b7f7963773c739a8a9cb04ef8ff790`. Previous ACTIONS run 48495662149 was cancelled by later main activity. Source inspection and search only; current exact-revision CI, browser results and independent review remain required. No release or approved pin change.

## Remaining work

Complete the action-family inventory, placement and selection/command migration with accepted foundation contracts. Retain existing budgets and integration gates.

## References

- [ACTIONS specification](../../work/ACTIONS.md)
- [Interaction contracts](../../../INTERACTION-CONTRACTS.md)
