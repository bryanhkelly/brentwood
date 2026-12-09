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

## System-wide closure checkpoint

Reviewed rendered evidence from [run 48220221788](https://github.com/bryanhkelly/brentwood/actions/runs/48220221788), reference application PNG artifact 16244154990, source revision `69f576b`. The archive contains 131 PNG captures; visually inspected 32 selected viewport crops covering learner, teacher, guardian, older adult, registrar, reporting, messaging, calendar, profiles, discovery, credentials, account, Ask, notification, Launch Studio and meeting experiences. Not all captured pages or full-page states have been independently reviewed. Existing baseline screenshots show full-page blue focus rings on route arrival, mobile announcement dismissal wrapping, repetitive record eyebrows, excessive mobile panel spacing, and narrow profile/header composition. They are baseline evidence, not validation of later code.

Through `e28edf0`: canonical compact PanelFrame and ActionFooter spacing, shared navigation clearance for pinned learning media and sticky forms, compact profile headers and rich media cards, title-level route arrival focus (retain keyboard focus for controls), shared filter and directory spacing, learner hero hierarchy and collection filters, mobile calendar defaults, announcement layout, compact Ask composer, and enrollment navigation consolidation. No new public exports or consumer CSS overrides. Preserve analytics-owned implementation; reporting design remains with its owner.

Run [48220874195](https://github.com/bryanhkelly/brentwood/actions/runs/48220874195) on `0d2d147`: documentation checks/tests and page-review succeeded; lint failed on the intentionally keyboard-focusable scroll region, reference browser failed on public SHCU site shared edges, and whole-library size was 185.1 kB vs 150 kB. Dark and compact Chromium stories passed; remaining browsers were canceled on newer pushes. Corrected lint locally in source and added computed geometry diagnostics; neither correction is verified at this checkpoint. Local Git DNS failure was reproduced. Latest exact-revision CI, complete screenshot inspection, rich authoring, remaining modules and visual acceptance are outstanding; do not mark any experience accepted from this checkpoint.
