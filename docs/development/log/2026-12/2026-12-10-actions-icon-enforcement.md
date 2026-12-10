# ACTIONS icon geometry enforcement — 2026-12-10

## Meaningful changes

- Enforce Button icon hit-area size for known class and inline dimensions, including slotted children. Preserve unrelated composition properties.
- Add SSR positive/negative tests and extend the existing Variants story with square/relative-size browser assertions.

## Verification

Source baseline: `432525d2f561744e301a1a9897068f10bc95b4d2`. Source inspection only; exact CI, installed-consumer validation, rendered evidence and independent review outstanding. Scope is direct known geometry, not arbitrary CSS cascade or all action variants. Preserve approved package pin and budgets.

## References

- [ACTIONS specification](../../work/ACTIONS.md)
