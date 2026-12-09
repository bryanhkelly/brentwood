# Shared application shell refinement — 2026-12-08

## Meaningful changes

- Align the expanded desktop navigation brand divider with the measured top-bar height, including wrapped top-bar content.
- Omit empty navigation groups rather than show headings without authorized destinations.
- Apply compact and wide supplemental dock widths only when docked; full workspace presentation retains the entire available width. Preserve the originating workspace and existing panel ownership.
- Extend existing shell and Ask browser coverage and add a foundation assertion for dock sizing. Apply the exact six-file formatting remediation emitted by the previous CI run, checking every original blob prefix and hunk before applying it.

## Verification

Previous main `684d2c1` [CI run 48198805330](https://github.com/bryanhkelly/brentwood/actions/runs/48198805330) cleared lint, passed all five cross-browser jobs and advanced the reference browser through the discussion journey. Verify failed formatting; the reference browser later timed out after the catalog return on the legacy Launch Studio journey. Performance measured 181.9 kB gzip against the unchanged 150 kB whole-library limit. Exact formatting patches and guarded source edits applied; local build and rendered inspection are unavailable in the connector environment. New CI and browser verification remain required.

## Remaining work

Inspect the legacy Launch Studio return-navigation issue separately without altering the upstream launch contract. Review shell geometry across supported widths and panel states, continue shared interaction and dashboard composition refinement, and address the bundle budget independently. No new public exports, dependencies or analytics changes.

## References

- [Design excellence](../../../DESIGN-EXCELLENCE.md)
- [Product page standard](../../../engineering/PRODUCT-PAGE-STANDARD.md)
