# PHYSICAL-LAYOUT rail geometry — 2026-12-10

## Meaningful changes

- New internal `RailLayout` owns the two-column main-plus-rail geometry (container query, rail token bounds, logical end, stacked preference, optional sticky/divided/hidden rail). Not a public export.
- RecordLayout, GuidedSetupShell, WorkspaceShell, enrollment registration and LearnerClassPage migrate to it, removing four viewport-breakpoint copies with differing tracks and the record-only grid CSS.
- Layout Lab story added; STATE activates PHYSICAL-LAYOUT under the integration owner.

## Verification

Local, Windows, Node 24.10.0, Chromium: full `test:storybook` (156 files, 625 tests, including the Layout Lab geometry assertions), `lint`, `format:check`, `naming:check`, `typecheck`, `test:unit`, `test:foundations`, `audit:foundations`, `build`, `test:publish`, `test:package`, `docs:check`, `reference:design`, `reference:build` and `reference:browser` passed. Foundation audit: 994 review candidates (999 before; spacing 508 from 514). `test:size`: whole library 186.5/150 kB, unchanged; Button 14.6/16, core 25.1/28. The Layout Lab's first run caught duplicate landmark names in the story itself, corrected before commit.

## Remaining work

See the [PHYSICAL-LAYOUT specification](../../work/PHYSICAL-LAYOUT.md#two-column-rail-geometry--2026-12-10): dashboard, split-pane, left-navigation, three-column, full-canvas and focused geometries; rendered review across widths and RTL; independent review.

## References

- [PHYSICAL-LAYOUT specification](../../work/PHYSICAL-LAYOUT.md)
- [Page archetypes](../../../PAGE-ARCHETYPES.md)
