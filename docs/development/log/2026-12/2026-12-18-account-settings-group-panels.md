# Account settings groups use the canonical panel

Date: 2026-12-18. Owner-reported defect: on the Settings directory, row icons touched each group card's left edge and the first row sat directly under the group description.

- **Cause:** `AccountSettingsDirectory` hand-built each group card as a bordered section with padding on its heading only. It placed a `RecordList presentation="plain"` inside that card. A plain list adds no inline padding and drops the first row's top padding, because it expects the panel around it to pad it. Tokens are values only, so nothing reached the rows.
- **Fix:** each group is now a `Panel` with the group title and description, so its body padding and header divider come from the one panel owner. The group heading now uses the panel heading style instead of the section serif.
- **Compliance sweep:** a browser script measured every `presentation="plain"` list in all 852 built stories at 1440 and 390 px wide. It checked the inset from the nearest bordered ancestor on both sides and the gap above the first row. No other list sat against a border. Stories whose play functions end in an empty state were not measured in their populated state.
- **Regression check:** the `Directory` story now asserts rows are inset from the group border and sit below its heading.
- **Routing record:** `docs/development/FOUNDATION-ROUTING.md` was regenerated. FORMS drops from 22 to 21 because the removed literal was routed there. PAGE-TEMPLATES reads 7; the record said 6 on main before this change.
- **Verification:** lint, format, typecheck, unit, foundations, docs, build and package checks passed, along with the Storybook build and tests. `test:size` fails on whole-library, patterns, domain and analytics budgets with the same numbers as before this change; that failure is owner-deferred.
