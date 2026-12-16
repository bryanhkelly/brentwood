# Remove stale shell dialog audit disposition

## Meaningful changes

Remove the unused `shell-dialog-reset` foundation-disposition rule. The canonical `Modal` in `ProductShell` no longer carries the matched margin or padding classes. No visual change, new exception, acceptance-budget adjustment or relaxation of the foundation audit.

## Verification

Main revision `4b96fdc93ffab5f3d3bf9efad4a364a4c5e290ce`, run 49895563433: foundation test `every open foundation audit finding has a recorded disposition and a registered owner` passed its unclassified and ownership assertions, then failed solely because this rule matched no findings. The separate foundation-routing test passed. Corrective candidate awaits exact-revision CI and independent review. Bundle size failures are separate and remain open.

## References

- [Main verification run](https://github.com/bryanhkelly/brentwood/actions/runs/49895563433)
- `scripts/foundation-dispositions.mjs`
- `tests/foundations.test.mjs`
