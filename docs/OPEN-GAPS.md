# Brentwood V1 open gaps and acceptance decisions

Current technical package candidate: [verified package baseline](VERIFIED-PACKAGE-BASELINE.md), exact source 7cd7741. Cross-foundation snapshot findings: [crosswalk](workstreams/CROSS-FOUNDATION-CROSSWALK.md). Older counts below are historical; owner acceptance of both workstreams was recorded on 2026-12-04.

Status: **acceptance revision is in the tree**; whole-system technical lock remains open until exact-revision CI, rendered evidence review and integration verification are complete. Package `@becomuna/brentwood@1.0.0-alpha.1`. The named export freeze includes the authorized enterprise controls. Historical baselines, including `ba41e104` and other `design-system` artifacts, are not the current contract.

Current integration candidate: the `integration-candidate` artifact from the green `Design system verification` run whose `provenance.json` `sourceRevision` is this commit.

## Dual acceptance (required)

Do **not** declare the entire V7 design system locked until both tracks complete:

| Track | Acceptance | Owner decision |
| --- | --- | --- |
| Shared foundations + non-reporting | Package delivery + Pass 1 contract ready; enterprise dismissal, keyboard and touch checks in the owning stories; assistant visual review recorded for this capture | _owner approved non-reporting items on 2026-12-04_ |
| Intelligence / analytics | Analytical tables, coordinated exploration, geographic intelligence, executive dashboard, funding and community impact. Browser stories for those references passed in this revision's 258-test run. Capture cases A1–A6 are in the same matrix. | _owner approved final acceptance and release on 2026-12-04; exact-revision technical verification pending_ |

**Whole-system lock/tag:** _both owner approvals recorded; technical release clearance pending_

## Non-reporting freeze (active)

Applies only to shared foundations and non-reporting experiences:

- Owner has authorized product-completeness and the missing enterprise interaction patterns. The named freeze in `scripts/public-api-freeze.mjs` includes those controls. Do not add a second implementation of the same pattern.
- Named freeze lists: `scripts/public-api-freeze.mjs` (not count-only).
- Defects fixed in owning non-reporting components.

## Analytics workstream (not frozen)

The intelligence agent may continue changing analytics-owned components, stories, contracts, and analytics capture cases. Coordinate before editing those paths from other agents. Preserve concurrent main changes in shared files. Named analytics baseline includes `ReportHeatmap` / `ReportHeatmapSpec` / `ReportColorScale`.

## Open gaps — non-reporting

1. Consuming-app Pass 1 in the rebuilt Becomuna application against the pinned verified tarball ([APPLICATION-INTEGRATION.md](APPLICATION-INTEGRATION.md)). Package delivery and installed-consumer browser proof are complete; the rebuilt app itself is outside this repository.

**Non-reporting package readiness:** _ready for Pass 1 implementation against this revision's verified tarball_  
**Non-reporting owner acceptance:** _approved 2026-12-04_

## Open gaps — analytics

The intelligence references called for by `docs/ANALYTICS-CONTRACT.md` are present and covered by interaction tests: coordinated analytical report, geographic evidence (table owns selection; unavailable is distinct from zero), executive dashboard print tables, national funding and community impact, plus the curated chart recipes in the capture matrix. The expanded institutional references passed the intermediate verification run 47351995602; subsequent changes add versioned measure definitions, scope recovery and structured report documents. Owner approval was recorded on 2026-12-04. Exact-head regression and rendered evidence review remain required before the technical lock. Application metric calculation, authorization and issued-report versioning remain outside the design system.

**Analytics acceptance:** _owner approved; final technical verification and integration pending_

## Accepted limitations (candidate)

- No stable API or version claim for the whole system.
- Storybook fixtures are not application/SDK parity.
- Overflow-clean screenshots are not visual approval.
- Experimental wrappers remain non-preferred for new routes.
- Narrow operational tables may still require horizontal scrolling inside the named region; edge fades mark remaining content.
- Compact product mark (B) is accepted for this design-system release as part of non-reporting approval; no separate brand redesign is implied.
