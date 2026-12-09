# Shared entity card refinement and verification recovery — 2026-12-08

## Meaningful changes

- Compact entity cards now retain the caller-supplied status and wrap long identities; rich whole-card destinations place metadata and the single continuation chevron on the same trailing row. Existing navigation, independent links, actions and density contracts are unchanged.
- Extend the existing compact and enrolled card stories to verify visible status and co-located metadata/continuation affordance without nested controls.
- Correct the learner focus player state reset flagged by React hooks lint. Scope observation and dismissal to the current activity and presentation, preserving the observer-driven pinning and explicit video pause on dismissal.
- Update the discussion browser selector to accept the required-field accessible label rather than expect the bare word Message. Preserve the existing posting and persistence assertions.

## Verification

Previous main `cd17e2d` CI [run 48196269653](https://github.com/bryanhkelly/brentwood/actions/runs/48196269653) passed five cross-browser jobs and failed the verify job at learner-class synchronous effect state updates; reference browser timed out filling the exact Message label; performance measured 181.8 kB gzip versus the unchanged 150 kB whole-library budget. Reviewed source and job logs and applied guarded changes to the owning code and existing tests. The new revision has not been locally built or visually inspected: network checkout and installed dependency tree are unavailable in this editing environment. Fresh CI, browser and rendered verification are required.

## Remaining work

Confirm the new CI results and rendered card composition at all widths; continue shared shell and interaction refinements. Resolve the separate whole-library budget failure without changing the budget or removing existing functionality. Preserve analytics ownership and the non-reporting export freeze.

## References

- [Design excellence](../../../DESIGN-EXCELLENCE.md)
- [Product page standard](../../../engineering/PRODUCT-PAGE-STANDARD.md)
