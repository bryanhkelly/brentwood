# V7 open gaps and acceptance decisions

Status: **non-reporting package is implementation-ready for Pass 1**; whole-system lock remains open. Package `7.0.0-alpha.0`.

Pinned integration candidate remains `1e304bd` until the next green CI after the scroll-affordance / handoff revision replaces it (see APPLICATION-INTEGRATION.md). Scoped freeze: `40124b3` ([47008562180](https://github.com/bryanhkelly/design-system/actions/runs/47008562180)).

## Dual acceptance (required)

Do **not** declare the entire V7 design system locked until both tracks complete:

| Track | Acceptance | Owner decision |
| --- | --- | --- |
| Shared foundations + non-reporting | Package delivery + Pass 1 contract ready; assistant visual review recorded | _implementation-ready; owner visual signoff pending_ |
| Intelligence / analytics | Analytical tables, coordinated exploration, geographic intelligence, four institutional dashboards; analytics contracts/stories | _pending_ (active workstream) |

**Whole-system lock/tag:** _blocked until both rows are accepted_

## Non-reporting freeze (active)

Applies only to shared foundations and non-reporting experiences:

- No new non-reporting screens, non-analytics public exports, non-reporting capture cases, or dependencies without an intentional freeze-list update.
- Named freeze lists: `scripts/public-api-freeze.mjs` (not count-only).
- Defects fixed in owning non-reporting components.

## Analytics workstream (not frozen)

The intelligence agent may continue changing analytics-owned components, stories, contracts, and analytics capture cases. Coordinate before editing those paths from other agents. Preserve concurrent main changes in shared files. Named analytics baseline includes `ReportHeatmap` / `ReportHeatmapSpec` / `ReportColorScale`.

## Open gaps — non-reporting

1. Owner approval of the assistant-reviewed non-reporting checklist (and provisional compact identity).
2. Consuming-app Pass 1 in the rebuilt Becomuna application against the pinned verified tarball ([APPLICATION-INTEGRATION.md](APPLICATION-INTEGRATION.md)). Package delivery and installed-consumer browser proof are complete; the rebuilt app itself is outside this repository.
3. After the next green CI that includes table scroll-edge affordances, repin the integration candidate checksums in APPLICATION-INTEGRATION.md.

**Non-reporting package readiness:** _ready for Pass 1 implementation_  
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
