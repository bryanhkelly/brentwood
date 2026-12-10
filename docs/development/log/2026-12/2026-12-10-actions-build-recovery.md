# ACTIONS build recovery — 2026-12-10

Correct the missing Inline import in WebsiteBrandPage. It remains required by the deferred step controls object even though the direct JSX selector now uses SegmentedControl. Correct the historical legacy-name reference in the ACTIONS specification. No runtime redesign, compatibility waiver, or performance change.

Baseline `f4df74e7ba541c4960139458f12196f9e88965d4`: [CI 48533024755](https://github.com/bryanhkelly/brentwood/actions/runs/48533024755) failed TypeScript reference build with TS18004, Storybook setup import in all five browser jobs, and naming check. Build recovery takes precedence over additional migrations. Exact revision CI required; no claim of passing tests before evidence.
