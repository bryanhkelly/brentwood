# Launch Studio website rendering recovery

Replaced the label-only preview with one saved-revision public-site renderer used by both private and locally published previews. Seven retained design identities have distinct home compositions; five page views, desktop/mobile sizing, actual palette colors, typography defaults, optional heading/body fonts, and original fictional media are rendered. The 12 curated CAN OS palettes join the six previously retained palettes. Eight finite font options use installed system fallbacks. The editor uses existing Brentwood controls and the canonical palette selector.

Public partner branding is intentionally separate from the fixed authenticated product, as required by PRODUCT-PAGE-STANDARD.md. The renderer is in src/reference/public-site, not the design-system package or the authenticated adapter. Only catalog-defined colors, fonts and original asset IDs are accepted. Removed the inherited fixture className override reported by reference:design in run 47731304343. No compliance gate was weakened.

The same immutable revision stores media IDs, alternative text and font selections; invalid or arbitrary media references and missing alternative text are rejected. Added state and browser regression cases. Publication is still independent of enrollment.

This is a synthetic reference renderer, not an exact reproduction of every CAN OS template and interior layout or a deployed public website. Historical brand-kit palettes, true upload and rights workflow, page composition, multi-page public URLs, dynamic authorized program/faculty projections, production SDK and domain verification remain outstanding. Exact-head formatting, build and browser evidence is pending. No live API, storage or publishing action occurred.
