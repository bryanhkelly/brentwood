# Dashboard composition refinement — 2026-12-08

## Meaningful changes

- Refine the canonical activity hero used for learner resume and teaching/facilitation sessions. Its actual allocated width determines the layout, including when a dashboard rail or contextual dock consumes desktop space. Stack with a horizontal divider at constrained widths; use a two-to-one split and logical vertical divider at wider widths. Keep the primary region full width if context is absent.
- Reduce unnecessary internal gaps in the functional hero and increase dashboard shortcut title readability. Preserve the editorial hero, task rail, role permissions, progress values and existing commands.
- Extend the existing persona/viewport browser matrix with actual activity-hero geometry, divider and content overflow checks. Update the dashboard experience standard.
- Apply the exact CI formatter remediation to ProductNavigation, checking the original blob prefix and all hunk contents.

## Verification

Previous main `bd31d09` [CI run 48199936898](https://github.com/bryanhkelly/brentwood/actions/runs/48199936898) passed all five cross-browser jobs and lint. Verify failed formatting on ProductNavigation; the reference browser still timed out after returning from catalog to the default Launch Studio instead of the legacy journey. Whole-library performance measured 182.0 kB gzip against the unchanged 150 kB budget. Applied guarded source changes and the reported formatting patch; local build, browser and visual inspection remain unavailable in the connector-only environment. The new revision requires fresh CI and rendered evidence.

## Remaining work

Confirm the new revision and inspect the learner, instructor and facilitator hero captures. Review existing dashboard hierarchies by role. Coordinate any Launch Studio navigation correction separately and preserve the analytics workstream ownership. The package-size budget remains open. No new exports, capture cases, dependencies or consumer overrides.

## References

- [Dashboard experience standard](../../../product/DASHBOARD-EXPERIENCE-STANDARD.md)
- [Design excellence](../../../DESIGN-EXCELLENCE.md)
