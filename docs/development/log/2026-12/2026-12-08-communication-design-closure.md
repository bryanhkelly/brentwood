# Communication workspace and design closure

## Meaningful changes

- Bounded conversation workspace, independent history scrolling, persistent reply area and explicit chat versus discussion rendering in shared components.
- Reused BackNavigation with a compact mobile treatment and reduced shared mobile PageHeader whitespace. No consumer CSS overrides.
- Updated the existing interaction story and reference browser journey; applied exact formatting corrections from CI. Established cross-consumer design closure in the existing product page standard.

## Verification

Baseline `1d02ad0` run [48217090355](https://github.com/bryanhkelly/brentwood/actions/runs/48217090355) failed formatting, messaging disclosure assertions across browsers, public SHCU page geometry and bundle size (184.3 kB versus 150 kB). Source reviewed through `5b1e8d0`. Local clone failed DNS resolution; revised browser tests and screenshots are not yet executed or reviewed. No visual acceptance or release clearance is claimed.

## Remaining work

Verify exact-revision CI, fix remaining failures, inspect actual desktop/mobile messaging and affected shared consumers, and finish rich editing integration with the owner-controlled content and attachment contracts. Continue closure across the other cataloged experience families. Preserve the bundle budget and coordinate analytics changes.

## References

- [Product page standard](../../../engineering/PRODUCT-PAGE-STANDARD.md)
- [Open gaps](../../../OPEN-GAPS.md)
