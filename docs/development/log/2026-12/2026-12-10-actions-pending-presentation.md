# ACTIONS pending presentation — 2026-12-10

## Meaningful changes

- Applied the exact formatter diff from main CI to five files, preserving concurrent foundation changes.
- Unified Button pending label and spinner rendering for native and slotted actions. Existing disabled navigation guards remain in force. Extended the existing Loading interaction story to verify both slotted native buttons and links.

## Verification

Source baseline: `eb5c38218cabe6dd2a5de89005d60626733596e0`. Prior [main CI](https://github.com/bryanhkelly/brentwood/actions/runs/48496350917) passed all five cross-browser jobs but failed formatting, reference browser timeout and the whole-library performance budget (184.6 kB against 150 kB). Button and core budgets passed. The exact new revision requires CI, rendered evidence and independent review; no local execution or release approval claimed.

## Remaining work

Complete selection/command separation, action-group placement, icon sizing, consumer inventory and migration after foundational acceptance; preserve package budget and approved pin.

## References

- [ACTIONS specification](../../work/ACTIONS.md)
- [Interaction contracts](../../../INTERACTION-CONTRACTS.md)
