# ACTIONS disabled navigation — 2026-12-09

## Meaningful changes

- Integrated PR #48 at `c4e0688b6cfad5b102951c10a65eb8d0fc337cf6` under explicit owner direction and continued directly on main.
- Corrected inactive native slotted Button anchors: remove href, retain accessible link semantics, guard click and auxiliary activation, and avoid pointer-event fallthrough to a containing command. Added regression assertions in the existing Button story.
- Removed the unused internal secondaryActionClassName helper; retained the public export prohibition. Documented inactive navigation semantics in the existing interaction contract.

## Verification

Source inspection only; no local checkout available. Exact-revision CI and rendered keyboard/pointer evidence remain required. PR #48 CI was in progress at owner-directed integration. No independent approval or release is claimed.

## Remaining work

Complete the consumer inventory and consolidation; reconcile accepted foundations, card and header contracts. Verify custom router-link adapters and all browser matrices; retain existing performance and package acceptance gates.

## References

- [PR #48](https://github.com/bryanhkelly/brentwood/pull/48)
- [ACTIONS specification](../../work/ACTIONS.md)
