---
"@becomuna/brentwood": minor
---

One canonical discovery and editorial architecture.

- `DiscoveryPage` composes editorial browsing and focused results, hiding its `browse` slot when `focused` is true.
- `DiscoveryCollection` provides controlled search, filters and sorting, mobile filter sheets, applied-filter summaries, result counts, caller-owned cards and shared empty/loading/error states.
- `EditorialFeature` supports tile, hero, feature and banner presentations for any supplied entity. Rotation is opt-in and paused by default.
- The reference learning and marketplace compositions consume the shared contracts; filtering, recommendations, registration and business rules remain caller-owned.

**Breaking**

- Replace `RotatingDashboardBanner` and `DashboardBannerItem` with `EditorialFeature` and `EditorialFeatureItem`. Set `autoAdvance` explicitly only where automatic rotation is intended.
- Remove the unused `strings.dashboard.reducedMotionNote` contract; reduced-motion behavior remains enforced by `EditorialFeature`.
- Replace the old single-offering `DiscoveryPageProps` with the new page composition contract: `title`, optional `subtitle`, `actions`, `breadcrumbs`, `browse`, `focused`, and `children`.
