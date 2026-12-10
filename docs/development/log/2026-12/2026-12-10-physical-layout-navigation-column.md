# PHYSICAL-LAYOUT navigation column — 2026-12-10

## Meaningful changes

- RailLayout's `placement="start"` owns the leading navigation column: container query, 13–16rem bounds from new navigation tokens, first in reading order, caller-owned landmark, unaffected by the stacked-rail preference.
- AccountSettingsDirectory and ContentTabs' sidebar migrate from two viewport-breakpoint copies with different widths. RailLayout is classified as a core primitive (unexported).
- Layout Lab adds narrow, medium and wide navigation frames, asserting stacking order, logical-start placement in LTR and RTL, width bounds, and independence from the stacked-rail preference.

## Verification

Local, Windows, Node 24.10.0: Layout Lab in LTR and RTL, full `test:storybook` (157 files, 626 tests), all eight reference journeys, `lint`, `format:check`, `naming:check`, `typecheck`, `test:unit`, `test:foundations`, `build`, `test:package`, `docs:check` and `reference:design` passed; boundaries 0 violations. `test:size`: core entry 47.2/49.5 kB (47.0 before; RailLayout now ships with ContentTabs), other entries unchanged, whole library 185.9/150 still failing. Visual changes to account settings and calendar captures are expected and need owner approval in the pixel gate.

## Remaining work

Split-pane and three-column geometry (MasterDetailWorkspace, OperationalRecords' layout picker in FORMS), dashboard composition relation, full-canvas and focused geometries, rendered review across widths; independent review.

## References

- [PHYSICAL-LAYOUT specification](../../work/PHYSICAL-LAYOUT.md)
