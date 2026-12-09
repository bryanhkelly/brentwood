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

### Follow-up: regression closure and rich authoring

Run [48221882374](https://github.com/bryanhkelly/brentwood/actions/runs/48221882374) on `ffdb9ab` passed page review; Chromium compact passed 613 of 615 stories, but failed the My Learning heading order and obsolete record-eyebrow geometry assertion. Lint failed on PageTitle content, and the reference journey reached the mobile private conversation but failed reply clearance. Retrieved actual performance artifact 16245971471: 185,216 bytes initial gzip (35,216 bytes above budget), composed of entry 149,640, shared guidance chunk 35,281 and clsx 295. Recharts runtime remained lazy. Do not increase the budget or introduce cosmetic bundle-accounting changes.

Through `8cf2121`: corrected heading content and My Learning accessibility hierarchy; updated the existing record story to verify accessible, nonvisible eyebrows and aligned visible title/subtitle. Conversation layout now measures the rendered pane origin, viewport and actual navigation height rather than assuming a constant shell offset; browser journey captures the view and checks both input and send clearance. Intermediate run [48222503271](https://github.com/bryanhkelly/brentwood/actions/runs/48222503271) reported null computed padding for a public-site landmark. Updated the browser test to wait for a connected rendered landmark with finite computed padding, preserving the exact gutter assertion. Existing rich authoring control now remaps inline marks around text changes instead of discarding formatting on every keystroke; expanded the existing passage-formatting interaction test. No public export or storage-contract changes.

Local Git access still fails DNS. Source changes and regression tests are committed; final exact-revision build, browser tests and visual acceptance are not yet verified. Main remains unchanged. The outstanding bundle budget and other experience-family reviews remain open.

### Rendered confirmation and remaining gates

[Run 48222793637](https://github.com/bryanhkelly/brentwood/actions/runs/48222793637), revision `771fe12`: all five cross-browser Storybook jobs and page review passed. Reference application built and passed the new mobile reply/input and send-clearance assertions, calendar preference round trip, intelligence and Ask journeys. Retrieved and inspected reference PNG artifact 16247006664, specifically mobile-private-conversation.png (390 px width). The reply and send control are above bottom navigation; the text send button consumes excessive composer width. The screenshot is evidence of that revision only. The full reference journey still failed later because the catalog return leads to conversational Launch Studio rather than legacy stages. The browser regression now verifies the canonical return, opens Opening, and follows the existing operational authorization link before exercising the retained stages. No launch architecture or authorization changed. Applied exact CI-reported formatting fixes in five files; compact reply composer now uses the same arrow-up send convention as Ask, with accessible send/retry/pending names. Changes through `1389441` remain to be verified. Whole-library initial gzip measured 185.5 kB versus 150 kB; Button and core controls remain within budget. No acceptance threshold changed. Local Git DNS failure remains; no merge, package acceptance, or complete design closure claimed.

### Initial-payload optimization checkpoint

Run [48223649260](https://github.com/bryanhkelly/brentwood/actions/runs/48223649260) at `f4e6d84` passed page review and measured initial gzip 185.6 kB, with Button 13.5 kB and core controls 23.8 kB. Formatting failed only on the compact send control; applied the exact reported diff in `4ee4d64`. Remaining jobs in that run were canceled when superseded. Examined the earlier bundle inventory: the 35 kB shared guidance-named chunk contains common controls, tailwind-merge and pattern strings, not 35 kB of guidance code. Following the established deferred editor/feed convention, `834cfc6` and `80b0478` pass shared canonical controls into deferred guidance composition, eliminating direct runtime imports from that lazy module, and reuse the existing retryable deferred feature boundary. Public guidance props and owner state are unchanged. This targets chunk fragmentation; savings are not yet measured and no claim is made that the budget is met. Full-page and visual acceptance remain outstanding; local Git DNS failure reproduced. No changes to analytics-owned modules or budgets.
