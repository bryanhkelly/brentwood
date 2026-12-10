# Media link banner restored to navy

The pixel gate on `828475ad` (run 48612458137) flagged `dashboard-actions` at 11.9–15.5% of pixels. `b58edb39` had replaced the `DashboardMediaTile` ink surface with the black media surface to fix white-on-light text in dark mode. That turned the light-mode banner from navy to black: a regression by the author of that change.

`--media-panel` is now a theme-invariant navy token with a `.can-media-panel` class, used only by `DashboardMediaTile`. Video surfaces keep black, as before.

Verified locally: the light-mode banner samples match the previous baseline exactly, and the dark theme renders the navy surface with white text. Foundation tests: 187 pass.

The remaining changed views in that run were sampled by side-by-side crop, not reviewed exhaustively. The samples show the canonical role line heights (tables 20→21px, tooltip, help panel, pairing code field). The rest of the flagged views are new captures. All still need owner approval.
