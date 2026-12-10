# FOUNDATIONS closure candidate — 2026-12-10

## Meaningful changes

- Core controls consume canonical typography: leaf text uses Typography; control parts that cannot render it (table, list options, menu items, chips, tooltip and help panels, error summary) use new role classes `v7-role-body`, `v7-role-label` and `v7-role-caption` defined from the role tokens; table headings and footers take medium weight from the table rule; the code-entry input uses `--type-code-entry-size`. Tooltip text moves from a 20px to the caption 18px line height and help panel content from 24px to the body line height: intentional consolidation.
- 101 spacing utilities equal to 0.5rem now use `--space-compact` (static under every density, so no visual change) across core controls and compositions; analytics-owned files untouched.
- Dispositions: `scripts/foundation-dispositions.mjs` classifies every open audit finding by ordered, reviewable rules (legitimate with evidence, or routed to a registered assignment); the audit artifact carries owner, rule and reason per finding; `docs/development/FOUNDATION-ROUTING.md` records counts and the acknowledgment; three tests enforce completeness, registered owners, no stale rules and the record's accuracy.
- The scanner records `foundationStyle(...)` style forwarding as guarded rather than unresolved.
- Captures: thirteen foundation and archetype cases plus a new right-to-left script story at all nine governance widths.
- FOUNDATIONS closure record and migration inventory added to the specification.

## Verification

Local, Windows, Node 24.10.0: full `test:storybook` (157 files, 627 tests), all eight reference journeys, `naming:check`, `typecheck`, `test:unit`, `test:foundations` (186, including probes that an unmapped finding and a reference override fail), `build`, `test:package`, `docs:check`, `docs:test`, `reference:design`, `audit:foundations`, eslint and prettier on `src`, `scripts`, `tests`, `docs` and the reference app; boundaries 0 violations; `build-storybook`; local captures of the RTL script story (320, 1024, 1280, 2560) and product shell at 2560 inspected. `test:size`: whole library 185.9/150 kB still failing.

## Follow-up: top bar check at the added widths

CI run 48609016890 on `b87c41eb` failed the capture at the newly captured 430px: the product top bar check required the account to wrap below the workspace context at every width under 640px. The approved shell wraps by content (`6b6c4b2a`): the account shares the row only when the context fits untruncated, which it does at 430px. The check now tests that rule directly: no overlap and no ellipsis-truncated text in the context, at every width. Verified locally: passes the current shell at 320, 390, 430 and 768px, and fails the previous 6rem-basis defect at 390px (`truncated: true`).

## Remaining work

Owner decisions in the pixel gate (impact-document-768; added views; intentional typography changes); then independent re-review against this candidate. Out of FOUNDATIONS scope and noted: the whole-main focus outline (NAVIGATION) and the standard-width page leaving most of a 2560px screen empty (PHYSICAL-LAYOUT); localization fonts for Arabic and Hebrew (COPY).

## References

- [FOUNDATIONS specification](../../work/FOUNDATIONS.md#closure-record--2026-12-10)
- [Foundation routing record](../../FOUNDATION-ROUTING.md)
- [Independent review](2026-12-10-foundations-independent-review.md)
