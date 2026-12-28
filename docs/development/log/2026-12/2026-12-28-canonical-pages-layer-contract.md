# December 28 — canonical page entry contract

## Meaningful changes

- Owner explicitly approved moving canonical page compositions to `/pages`, including domain, analytics and product directory pages, without raising any size budget.
- Moved 17 named page exports and their page-specific types. The reusable classroom controls, pairing and playback types, reporting primitives and generic directory layout remain on their existing layer entries. Design ownership and allowed component dependencies are unchanged.
- Catalog entry metadata now uses actual TypeScript export ownership, including mixed modules. The boundary check requires each catalogued production page to be exported only from `/pages` and rejects duplicate names even for type-only exports. Published root remains the four non-page layers.
- Page entry changes are a breaking import-location contract, not a visual or behavioral redesign.

## Verification

- Node 24 local build and TypeScript check passed; the generated catalog has 1,196 public exports. Component boundary check: 2,409 edges, no runtime cycles and no violations. Documentation, page contracts, foundations (247 tests), lint, format, naming, package publication metadata and installed typed consumer build passed. The installed browser smoke could not launch: the sandbox has neither the pinned Playwright Chromium nor a working system Chromium binary. Exact CI is still required.
- Against baseline 039375643c73b35faa7ade23dec9afcc2fc84289, gzip size changed from 194.4 to 169.6 kB aggregate (150 limit), 94.2 to 71.5 kB domain (68 limit), and 72.9 to 46.7 kB analytics (63 limit). Other enforced budgets pass. The whole-library and domain checks remain failed; no threshold changed. The separate pages entry measures 289.9 kB without a budget.

## Remaining work

- Exact-revision independent CI and package compatibility/visual review, then coordinated promotion and consumer migration. Do not replace the approved Becomuna archive or lockfile until the exact candidate has passed its promotion gates.
- Reduce domain and aggregate initial bundles further. Verify application route-level downloads after promotion; full pages entry measurement is not the actual route download.

## References

- [Decision log](../../../DECISIONS.md)
- [Application integration](../../../APPLICATION-INTEGRATION.md)
- [Product page catalog](../../../product/page-catalog.json)
