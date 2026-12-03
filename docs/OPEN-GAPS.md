# Brentwood V1 open gaps and acceptance decisions

Status: **corrective and core-completeness pass is in the tree**; whole-system technical lock remains open until final exact-commit CI, capture and owner review. Package `@becomuna/brentwood@1.0.0-alpha.1`. The named export freeze was intentionally extended for the authorized enterprise controls. Historical baselines in older notes are not the current contract.

Pinned integration candidate: `ba41e104` — Actions run [47036248050](https://github.com/bryanhkelly/design-system/actions/runs/47036248050), artifact [15686257615](https://github.com/bryanhkelly/design-system/actions/runs/47036248050/artifacts/15686257615). Scoped freeze: `40124b3` ([47008562180](https://github.com/bryanhkelly/design-system/actions/runs/47008562180)).

## Dual acceptance (required)

Do **not** declare the entire V7 design system locked until both tracks complete:

| Track | Acceptance | Owner decision |
| --- | --- | --- |
| Shared foundations + non-reporting | Package delivery + Pass 1 contract ready; assistant visual review recorded | _implementation-ready; owner visual signoff pending_ |
| Intelligence / analytics | Analytical tables, coordinated exploration, geographic intelligence, four institutional dashboards; analytics contracts/stories | _pending_ (active workstream) |

**Whole-system lock/tag:** _blocked until both rows are accepted_

## Non-reporting freeze (active)

Applies only to shared foundations and non-reporting experiences:

- Owner has authorized product-completeness and the missing enterprise interaction patterns. The named freeze in `scripts/public-api-freeze.mjs` includes those controls. Do not add a second implementation of the same pattern.
- Named freeze lists: `scripts/public-api-freeze.mjs` (not count-only).
- Defects fixed in owning non-reporting components.

## Analytics workstream (not frozen)

The intelligence agent may continue changing analytics-owned components, stories, contracts, and analytics capture cases. Coordinate before editing those paths from other agents. Preserve concurrent main changes in shared files. Named analytics baseline includes `ReportHeatmap` / `ReportHeatmapSpec` / `ReportColorScale`.

## Open gaps — non-reporting

1. Owner approval of the assistant-reviewed non-reporting checklist (and provisional compact identity).
2. Consuming-app Pass 1 in the rebuilt Becomuna application against the pinned verified tarball ([APPLICATION-INTEGRATION.md](APPLICATION-INTEGRATION.md)). Package delivery and installed-consumer browser proof are complete; the rebuilt app itself is outside this repository.

**Non-reporting package readiness:** _ready for Pass 1 implementation_ (`ba41e104` pinned)  
**Non-reporting owner acceptance:** _pending_

## Open gaps — analytics (owned elsewhere)

1. Complete analytical tables, coordinated exploration, geographic intelligence, and the four flagship institutional dashboards.
2. Analytics visual/contract acceptance under `docs/ANALYTICS-CONTRACT.md`.
3. Record analytics acceptance when that workstream finishes.

**Analytics acceptance:** _pending_

## Accepted limitations (candidate)

- No stable API or version claim for the whole system.
- Storybook fixtures are not application/SDK parity.
- Overflow-clean screenshots are not visual approval.
- Experimental wrappers remain non-preferred for new routes.
- Narrow operational tables may still require horizontal scrolling inside the named region; edge fades mark remaining content.
- Compact product mark (B) remains provisional pending owner identity decision.
