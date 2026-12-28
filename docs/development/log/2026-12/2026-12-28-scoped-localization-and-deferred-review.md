# Scoped localization and deferred staff review

## Meaningful changes

- Keep the public complete dictionary and existing export surface, but make the 31 pattern namespaces independently tree-shakable. Shared and education components used by the domain/analytics entry graphs resolve only their actual English defaults; caller overrides still use the canonical merge. Partial nested overrides no longer erase untranslated query-state labels, and late page/domain registration refreshes already merged translations.
- ContentTabs supports the opt-in defer-until-selected contract. Its accessible panel exists immediately; expensive content mounts on first selection and stays mounted after switching. Staff curriculum, submissions, grade revisions, attendance and gradebook opt in. The first three use a selected-tab lazy module with shared controls supplied by the owner, avoiding an extra shared dependency chunk. All filters, callbacks, permission decisions and data remain caller-owned.
- Preserved concurrent main revision `349324d3890891b86a05ec338033748a779181ee` (page-control landmark names). No public export removed, budget relaxed, analytics-owned component changed, or package version/pin changed.

## Verification

- 26 focused unit and SSR tests passed, including partial translation, late registration, scoped default identity, and deferred tab SSR. All 31 namespace initializers are structurally identical to their prior definitions. Exact implementation build, focused lint/typecheck and component boundary check passed (zero runtime cycles or violations).
- Initial gzip in kB (previous measured candidate → this implementation on the refreshed main, unchanged limit): domain 96.3 → 94.1 / 68; analytics 78.3 → 72.8 / 63; whole library 193.4 → 194.1 / 150. Button 14.6 / 16; core controls 26.0 / 28; core 42.5 / 49.5; patterns 138.3 / 160. Pages 242.4 measured. The first naive lazy split increased the initial graph and was replaced with the shared-control handoff. The overall aggregate remains red and slightly larger; the domain and analytics reductions are real.
- Added a browser interaction story for first keyboard selection and draft state retention. Local focused browser execution was blocked by the host's network-interface permission error (`uv_interface_addresses`); no visual or cross-browser acceptance is claimed.

## Remaining work

- The three failed size caps remain release blockers. Further reduction requires decomposing the heavy domain/page and analytics compositions and reconciling narrower entry usage with affected consumers; do not raise caps or silently remove frozen public exports.
- Obtain exact-revision CI artifact provenance and independent accessibility/visual acceptance before approval and package promotion. No production pin or deployment change.

## References

- [Scoped localization](../../../../src/components/ui/core-context.ts)
- [Pattern namespaces](../../../../src/components/ui/pattern-strings.ts)
- [Tab panel lifecycle](../../../../src/components/workspace/tab-list.tsx)
- [Staff review tab content](../../../../src/components/workspace/staff-class-review-tab-content.tsx)
- [Focused tab SSR](../../../../tests/ssr/content-tabs.test.tsx)
- [Size budget checker](../../../../scripts/check-bundle-size.mjs)
- [Developer guide](../../../DEVELOPER-GUIDE.md)
