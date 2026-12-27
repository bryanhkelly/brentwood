# December 27 — chart labels are measured at the size they are drawn

Revision: the commit that adds this entry. Product-owner directed, across the analytics ownership boundary.

## Meaningful changes

- **Symptom.** `operational-reporting` at 320, 390 and 768 flipped between one-line and two-line category labels in identical runs and was listed as known unstable since 2026-12-10.
- **Cause.** Recharts wraps a label by measuring it in one shared hidden span and caches the width for the life of the page. Two defects made that measurement use 16px instead of the 12px axis size, depending on what was measured before:
  - The axis font was passed as `fontSize` and `fontFamily` attributes. Recharts measures labels for wrapping with the tick's `style` only, so the span kept whatever size it last had. This affected every user.
  - Reduced motion gave every element a 0.01 ms transition. The span's new size therefore still computed as the old one when it was read in the same task.
- **Fix.** `ReportChartPlot` passes the axis font as a style with a unit. The two reduced-motion rules in `src/styles.css` use a transition duration of `0s`, so a style change applies at once. Nothing in the library listens for transition events.
- Labels that wrapped although they fit now stay on one line.
- `HorizontalGroupedComparison` asserts that category labels carry the axis size as a style.

## Verification

- Logged at the moment of measurement before the fix, the span had an inline size of 12px and a computed size of 16px. "communit…" measured 84.7px, and 63.5px when a later layout measured it at the right size.
- With either change alone the labels still flipped or were consistently measured at 16px. With both, 75 loads at 320, 390 and 768 with reduced motion, and 12 at 390 without, measured every category label at 12px and wrapped it the same way. Repeated screenshots were byte-identical per width.
- The font was not the cause: DM Sans was loaded at every measurement.
- The new story assertion fails without the fix.
- All 846 foundation captures were compared with `08d334e7`. Four views change beyond tolerance, in the same way on every run: `comparative-trend-320` gains its "March" label, `signed-variance-320` gains a "$7K" tick, and `national-funding` at 320 and 390 shifts its axis labels slightly. Tick labels had been dropped or offset because they were measured too wide. The owner approved these four views in chat on 2026-12-27 from before and after captures; the approval is in the visual ledger, bound to baseline run 52015829783.
- Main run 52052658253 confirmed those four and also reported `comparative-trend-390` and `grouped-comparison-320` at 0.12%, which were at or just under the limit locally: the top axis label lines up with its gridline. The owner approved both in chat on 2026-12-27.
- Passed locally on Node 24: `docs:check`, `docs:test`, `pages:contracts`, `lint`, `format:check`, `naming:check`, `test:foundations`, `test:unit`, `typecheck`, `build`, `test:publish`, `test:package`, `build-storybook` and all 1,115 Storybook interactions. `test:size` still fails for the whole library, domain and analytics, the known exception.

## Remaining work

- The `knownUnstable` entry for `operational-reporting` stays until a main run with this fix becomes the visual baseline. Until then the baseline can hold the wrongly wrapped state. Remove the entry after that run.
- `announcement-compose` and `recorded-learning` also differ between identical captures, on `08d334e7` as well as here. They are separate and unfixed, and can fail the visual comparison on any commit.

## References

- `src/components/workspace/report-chart-plot.tsx`, `src/components/workspace/report-chart-palette.ts`, `src/styles.css`, `src/components/workspace/report-chart.stories.tsx`
- `scripts/baselines/approved-visual-changes.json`
