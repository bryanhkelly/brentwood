# Brentwood status and open gaps

**This page is the single source of truth for current status.** README, [foundation readiness](FOUNDATION-READINESS.md) and [release readiness](RELEASE-READINESS.md) link here instead of repeating it. Keep it short; history belongs in git and the [changelog](../CHANGELOG.md).

|                             |                                                                                                                                                                                                                                                                      |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Package                     | `@becomuna/brentwood@1.0.0-alpha.1` (private, catalog `status: candidate`)                                                                                                                                                                                           |
| Last verified pin           | ff793e5, recorded in [verified package baseline](VERIFIED-PACKAGE-BASELINE.md). Use only that artifact for application integration until a newer pin is recorded.                                                                                                    |
| Owner decisions             | December 4, 2026: non-reporting foundations accepted (visual approval and manual accessibility review closed); intelligence/analytics accepted; stable release approved. See [review record](VISUAL-REVIEW-CHECKLIST.md#owner-acceptance-decision--december-4-2026). |
| Technical release clearance | **Pending.** Needs exact-revision CI, rendered evidence review and integration verification.                                                                                                                                                                         |
| Unreleased changes          | The pending notes in [.changeset/](../.changeset/) (owner-requested December 5, 2026). These are **not** covered by the December 4 approvals and need fresh CI, a new pin and owner visual review.                                                                   |

## Dual acceptance

| Track                              | Owner decision            | Still needed                                                          |
| ---------------------------------- | ------------------------- | --------------------------------------------------------------------- |
| Shared foundations + non-reporting | Accepted December 4, 2026 | Review of the Unreleased changes (below)                              |
| Intelligence / analytics           | Accepted December 4, 2026 | Final technical verification; review of the dark report-series colors |

Do not declare the whole system locked or tag a stable version until technical clearance is recorded here.

## Freeze

- The named non-reporting API is `scripts/public-api-freeze.mjs`, enforced by package smoke. The December 5 additions (Popover, Link, ProgressBar, Spinner, NumberField, SegmentedControl, Toolbar, BrentwoodProvider) were added to it intentionally, under `CORE_CANDIDATE_VALUES`.
- One implementation per pattern. Drawer is the only drawer; extend it rather than adding another. Deprecated names are aliases of the canonical component ([naming contract](COMPONENT-NAMING.md)).
- The analytics workstream is not frozen. Coordinate before editing analytics-owned paths (see `AGENTS.md`).

## Open gaps: non-reporting

1. **Visual review of the Unreleased changes.** December 6, 2026: the owner approved the 42 changed foundation screenshots (of 470) on [PR #26](https://github.com/bryanhkelly/brentwood/pull/26), compared with main run 47355427809. Still to review: the dark theme and compact density adaptation captures (`artifacts/adaptation-review/` from `npm run review:adaptation`), which the baseline comparison does not cover.
2. **Screen-reader verification.** Run the full checklist, including the toast accessible-name correction and always-mounted live regions, with real assistive technology before promotion.
3. **Cross-browser baseline.** Firefox/WebKit and RTL are required candidate checks; exact-revision results remain pending.
4. **Interface text in patterns and domain components.** Non-analytics components read their built-in defaults from `BrentwoodProvider`; applications supply translations. Report numeric and currency presentation uses the provider locale and explicit source currency; analytical interface-copy translation remains a separate workstream.
5. **Whole-library size headroom.** Initial JavaScript is 99.6 of 100 kB gzip, so the next addition fails the gate. Largest contributors: `tailwind-merge` (about 17 kB, also in every single-component import), the pattern string dictionary (about 8 kB) and ReportChart. Becomuna page budgets now gate what users download (initial JavaScript fell 2.2% against the approved package). Next: a separate trial replacing `tailwind-merge` in `cn()` (about 9 kB on every page), adopted only if all screenshots stay identical and className-override tests pass. When a feature next needs room, raise the whole-library limit to about 105 kB with this measurement as the reason.
6. **Consuming-app Pass 1** against a pinned tarball ([application integration](APPLICATION-INTEGRATION.md)). This is application-owned.

## Open gaps: analytics (intelligence workstream)

Detailed requests with proposed approaches: [workstreams/INTELLIGENCE-REQUESTS.md](workstreams/INTELLIGENCE-REQUESTS.md).

1. Locale-aware report formatting and explicit ISO 4217 currencies are implemented; exact-revision tests and intelligence-owner acceptance are required.
2. Dark-theme values for `--report-series-1…4` were added so charts meet 3:1 contrast on dark cards. They need the intelligence owner's review.
3. Application metric calculation, authorization and issued-report versioning remain outside the design system.

## Accepted limitations

- No stable API or version claim for the whole system yet.
- Storybook fixtures are not application or SDK parity.
- Overflow-clean screenshots and passing automated checks are not visual approval.
- Narrow operational tables may scroll horizontally inside their named region; edge fades mark remaining content.
- Long closed native-select labels may truncate at 320px.
- Experimental wrappers remain non-preferred for new routes.
- The compact product mark (B) is accepted for this release; no brand redesign is implied.
