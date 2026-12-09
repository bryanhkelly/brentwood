# Focused recording mini-player threshold — 2026-12-08

Replace the complete-viewport-exit trigger in the shared LearnerClassPage with a sticky-header-aware 50% obscured threshold and a 40% restore threshold. Use scroll/resize observation and one scheduled frame; retain the original 16:9 footprint and video node. Preserve expand, dismiss and authorized recording activation. No artificial page height, alternate player or consumer override. Extend the existing reference recording journey to check that a partially visible frame becomes a floating player and restores the same video element when returning to the top.

Baseline `6e426a0`. Guarded source changes; local npm/browser execution unavailable through the connector. Fresh CI and deployed visual review required. Existing unrelated CI blockers remain; no manual deployment.

See [product page standard](../../../engineering/PRODUCT-PAGE-STANDARD.md).
