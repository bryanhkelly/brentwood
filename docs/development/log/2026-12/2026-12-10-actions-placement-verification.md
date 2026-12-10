# ACTIONS placement verification — 2026-12-10

## Meaningful changes

- Correct two newly added action-placement checks to measure actual logical trailing edges rather than the browser's serialized CSS keyword. Verify the primary control is within two pixels of the appropriate footer edge in LTR and RTL.
- Apply the exact formatter correction in Button without changing enforcement behavior.

## Verification

[Main run 48520455840](https://github.com/bryanhkelly/brentwood/actions/runs/48520455840), revision `50c95108ac45a7e807dd3ebafd51c237ff4dc8c9`: reference application passed. Chromium compact and RTL each passed 620 of 622 stories; the two failures were the action placement assertions. Verify failed formatting. Button and core budgets passed; whole-library 186.0/150 kB failed. Remaining browser jobs were in progress when inspected. Fresh exact-revision CI and independent review required. No budget, pin or acceptance changes.

## References

- [ACTIONS specification](../../work/ACTIONS.md)
