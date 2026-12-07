# Guided experiences first pass

## Meaningful changes

Added a controlled guided experience overlay, optional header suggestions, separate preference switches and an all-off action. Users may pause, dismiss, replay or complete a tour and mark an announcement as read. The reference uses nine synthetic persona guides and local persistence, with independent preference and versioned history keys. The public API freeze and catalog discovery rules were updated intentionally for this owner-requested capability.

The owner requested a visually recessive experience. Replaced the centered blocking modal with the canonical anchored, nonmodal Popover, subdued header suggestions and no backdrop. Ordinary workspace controls remain operable; closing the layer preserves progress. No change to transactional dialogs.

## Verification

Storybook interaction stories cover pause, dismiss, replay, completion, opt-out, manual update access and focus restoration and an outside workspace action while guidance is open. Source inspection is not executed test evidence. Full CI, package-size checks, reference browser tests and visual/accessibility review remain required before integration.

## Remaining work

Anchored coachmarks, interactive task completion, authoring studio and production persistence are outside this first pass. Validate small-screen shell density, storage failure behavior, keyboard and screen-reader interaction and reload/persona isolation in the browser.

## References

- [Interaction contracts](../../INTERACTION-CONTRACTS.md)
- [Guided experience component](../../../src/components/workspace/guided-experience.tsx)
- [Reference guidance](../../../apps/reference/guidance.tsx)
- [WAI-ARIA modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
