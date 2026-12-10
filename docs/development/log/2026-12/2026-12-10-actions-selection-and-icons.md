# ACTIONS selection and icon geometry — 2026-12-10

## Meaningful changes

- Move selection chip treatment out of Button into the existing controlled SelectionChip. Consume semantic foundation typography, control-height and icon tokens; preserve native button pressed semantics and disabled behavior. Migrate MyLearningPage, education attendance and reference room-presence selectors; delete obsolete command variants and sizes.
- Replace two direct 44px icon-button size overrides with the canonical Button comfortable icon size. No new component, dependency, token or public export.
- Extend the existing selection stories and record ownership and migration evidence.

## Verification

Source baseline: `439280b93d6c725bb5bfe32c5e81bdd8802254d6`. Prior run 48519801336 was in progress. Search-based consumer inventory and source inspection only; exact-revision CI, installed package checks, responsive and independent review remain required. No release or pin change. Chip height intentionally follows the foundation control scale; narrow/wrapping visual review required.

## Remaining work

Reconcile local-tab and outline-selected consumers with navigation, calendar and intelligence owners; complete icon/action override enforcement, placement inventory, downstream checks and acceptance.

## References

- [ACTIONS specification](../../work/ACTIONS.md)
- [Interaction contracts](../../../INTERACTION-CONTRACTS.md)
