# Decision log

Short records of choices that shape the public contract. Add an entry when a decision would otherwise be re-argued. Newest first.

| Date | Decision | Reason | Consequence |
| --- | --- | --- | --- |
| 2026-12-06 | Dark theme and compact density are attribute-scoped (`data-theme`, `data-density`) token overrides, not separate stylesheets or props. | Works across server rendering, nested regions and Storybook globals with one stylesheet. | Components use semantic tokens only; literal colors fail review. Dark report-series colors need intelligence review. |
| 2026-12-06 | `ContextTray` is the drawer; no separate `Drawer`. | One canonical component per capability. | Side, size, description and footer are ContextTray props. |
| 2026-12-06 | Popovers, menus and listboxes use the native popover API and shared internal placement (`floating.ts`, `listbox.ts`); no positioning dependency. | Top-layer rendering, light dismiss and no new dependency during the freeze. | Browser floor rises to popover support (see APPLICATION-INTEGRATION). Helpers stay internal. |
| 2026-12-06 | Combobox Home/End move the text cursor, not the active option. | APG permits either; editable text is the common expectation. | Documented in INTERACTION-CONTRACTS; menu and listbox-only controls still use Home/End for options. |
| 2026-12-06 | Fonts ship as WOFF2 files referenced by `fonts.css`, not data URIs. | Cuts the stylesheet by about 85% and lets browsers cache fonts separately. | Consumers' bundlers must copy referenced assets. |
| 2026-12-06 | Interface strings and locale come from an optional `BrentwoodProvider`. | Localization without changing every component signature. | Core components are covered; pattern and domain strings are still English. Analytics formatting stays en-US until the intelligence workstream decides. |
| 2026-12-06 | Catalog entries carry a layer (core, pattern, domain, analytics) and stability. | Separates reusable controls from compositions and analytics ownership. | `smoke-package.mjs` enforces valid layers and analytics placement. |
| 2026-12-04 | Owner accepted non-reporting visual and manual accessibility review for ff793e5. | Recorded in VISUAL-REVIEW-CHECKLIST. | Later changes need their own review and artifact. |
| Earlier | Classes, not sections, are the instructional unit; participation, attendance, submission, review and grade are distinct. | Matches the application model. | See APPLICATION-INTEGRATION. |
