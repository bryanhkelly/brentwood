# ACTIONS unavailable command semantics — 2026-12-10

## Meaningful changes

- Button now recognizes explicit aria-disabled on itself or its slotted child, applies the same unavailable appearance and blocks activation while preserving discoverable focus when not hard-disabled. Native disabled/loading remains native; remove pointer-events pass-through. Native slotted anchors cannot retain href while unavailable.
- Extend existing unavailable-action story with keyboard/pointer and child-supplied state regression assertions. Apply exact formatter corrections to class proposal and launch onboarding.

## Verification

Source baseline `b9e5295ede61af6e00205f238b48d4208e0e5104`. [Run 48526045138](https://github.com/bryanhkelly/brentwood/actions/runs/48526045138) reported formatting and whole-library budget failures; browser jobs still running when inspected. Source inspection only for the new revision. Independent review, exact CI, downstream and package compatibility remain open. No budget/pin changes. No new public component, token or dependency.

## References

- [ACTIONS specification](../../work/ACTIONS.md)
- [Cross-family coordination](https://github.com/bryanhkelly/brentwood/issues/51)
