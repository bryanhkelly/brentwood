# Shared page gutters — 2026-12-08

Standardize PageFrame outer top and inline gutters at 16px desktop/tablet and 12px mobile, removing dashboard-specific and large-screen overrides. Align shared RecordLayout major gaps to 12px; preserve content width, panel interiors and print behavior. Add token regression coverage and computed gutter assertions to existing reference captures. Update permanent standards. No new exports, screens, dependencies or consumer overrides.

Baseline `a9ff1f2` [CI run 48206444221](https://github.com/bryanhkelly/brentwood/actions/runs/48206444221) passed all five cross-browser jobs but failed package smoke, reference browser and bundle budget. Guarded edits applied; fresh CI and rendered review required because local npm and browser execution are unavailable through the connector. No manual deployment.

See [product page standard](../../../engineering/PRODUCT-PAGE-STANDARD.md) and [dashboard standard](../../../product/DASHBOARD-EXPERIENCE-STANDARD.md).
