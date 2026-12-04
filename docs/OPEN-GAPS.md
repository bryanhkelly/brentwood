# Brentwood V1 open gaps and acceptance decisions

Current technical package candidate: [verified package baseline](VERIFIED-PACKAGE-BASELINE.md), exact source ff793e5. Cross-foundation snapshot findings: [crosswalk](workstreams/CROSS-FOUNDATION-CROSSWALK.md). Older counts below are historical. On December 4, 2026, the owner expressly closed non-reporting manual accessibility review and owner visual approval for this candidate; see [review record](VISUAL-REVIEW-CHECKLIST.md#owner-acceptance-decision--december-4-2026).

Status: **acceptance revision is in the tree**; whole-system technical lock remains open until exact-revision CI, rendered evidence review and integration verification are complete. Both workstreams and stable release have owner approval as of December 4, 2026. Package `@becomuna/brentwood@1.0.0-alpha.1`. The named export freeze includes the authorized enterprise controls. Historical baselines, including `ba41e104` and other `design-system` artifacts, are not the current contract.

Current integration candidate: exact ff793e5 artifact 15850006336. Later code corrections must pass fresh CI and independent provenance/checksum verification before changing the pin.

## Dual acceptance (required)

Do **not** declare the entire V7 design system locked until both tracks complete:

| Track | Acceptance | Owner decision |
| --- | --- | --- |
| Shared foundations + non-reporting | Package delivery and Pass 1 contract ready; 360 browser tests and 460 captures; 58 rendered views reviewed; owner closed manual accessibility review and visual approval | **Accepted by owner, December 4, 2026 (non-reporting)** |
| Intelligence / analytics | Analytical tables, coordinated exploration, geographic intelligence, executive dashboard, funding and community impact. Browser stories for those references passed in this revision's 258-test run. Capture cases A1–A6 are in the same matrix. | **Accepted by owner, December 4, 2026 (intelligence); final technical verification pending** |

**Whole-system lock/tag:** _both owner approvals recorded; technical release clearance pending_

## Non-reporting freeze (active)

Applies only to shared foundations and non-reporting experiences:

- Owner has authorized product-completeness and the missing enterprise interaction patterns. The named freeze in `scripts/public-api-freeze.mjs` includes those controls. Do not add a second implementation of the same pattern.
- Named freeze lists: `scripts/public-api-freeze.mjs` (not count-only).
- Defects fixed in owning non-reporting components.

## Analytics workstream (not frozen)

The intelligence agent may continue changing analytics-owned components, stories, contracts, and analytics capture cases. Coordinate before editing those paths from other agents. Preserve concurrent main changes in shared files. Named analytics baseline includes `ReportHeatmap` / `ReportHeatmapSpec` / `ReportColorScale`.

## Open gaps — non-reporting

1. Verify the committed toast accessible-name correction and reconcile the resulting package artifact before promotion. Manual accessibility review and owner visual approval are closed by owner decision; remaining evidence limitations are recorded, not represented as exhaustive accessibility certification. Compact identity is accepted for this release under the non-reporting approval.
2. Consuming-app Pass 1 in the rebuilt Becomuna application against the pinned verified tarball ([APPLICATION-INTEGRATION.md](APPLICATION-INTEGRATION.md)). Package delivery and installed-consumer browser proof are complete; the rebuilt app itself is outside this repository.

**Non-reporting package readiness:** _ready for Pass 1 implementation against this revision's verified tarball_  
**Non-reporting owner acceptance:** **Complete** (manual accessibility and visual approval, owner decision December 4, 2026).

## Open gaps — analytics

The intelligence references called for by `docs/ANALYTICS-CONTRACT.md` are present and covered by interaction tests: coordinated analytical report, geographic evidence (table owns selection; unavailable is distinct from zero), executive dashboard print tables, national funding and community impact, plus the curated chart recipes in the capture matrix. Expanded institutional references passed intermediate verification run 47351995602. Versioned measures, scope recovery and structured report documents require exact-head verification and rendered review. Owner approval is recorded. Application metric calculation, authorization and issued-report versioning remain outside the design system.

**Analytics acceptance:** _owner approved; final technical verification and integration pending_

## Accepted limitations (candidate)

- No stable API or version claim for the whole system.
- Storybook fixtures are not application/SDK parity.
- Overflow-clean screenshots are not visual approval. The 320px named table scroll regions intentionally reveal additional columns through scrolling; long closed native-select labels may truncate (full campaign sender is shown in the projection).
- Experimental wrappers remain non-preferred for new routes.
- Narrow operational tables may still require horizontal scrolling inside the named region; edge fades mark remaining content.
- Compact product mark (B) is accepted for this release; no separate brand redesign is implied.
