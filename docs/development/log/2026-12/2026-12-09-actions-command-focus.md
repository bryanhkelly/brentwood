# ACTIONS command focus — 2026-12-09

## Meaningful changes

- Correct the owning Toolbar's roving focus for pending slotted links, native disabled controls and dynamic availability; retain enabled control identity and isolate nested toolbars.
- Extend the existing core-controls interaction test with unavailable navigation, keyboard wrap and a command becoming disabled. No visual changes or new exports.
- Record the preliminary ownership inventory and dependency blocker in the active ACTIONS specification. No card, foundation or analytics files changed.

## Verification

Source baseline: `a1249863c5f4f7b77ee62a15a3946582ba2bec77`. Reviewed the active state, governance, current main and open PRs. No local checkout or dependency installation was available; source edits are not passing test or rendered evidence. The candidate PR must supply exact-revision CI and independent review. Existing performance budget and review gates remain unchanged.

## Remaining work

Complete the full ACTIONS inventory, migration and deletion work after FOUNDATIONS is accepted on main. Reconcile CARD-CLOSURE, PHYSICAL-LAYOUT and HEADERS with the integration owner. Keep this slice active until exact revision verification and integrated acceptance.

## References

- [ACTIONS specification](../../work/ACTIONS.md)
- [Engineering governance](../../../ENGINEERING-GOVERNANCE.md)
