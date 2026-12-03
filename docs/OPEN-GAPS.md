# V7 open gaps and acceptance decisions

Status: **candidate remains open** (not locked, not tagged). Package `7.0.0-alpha.0`.

Verified non-reporting cleanup revision: `018a6f2` — Actions run [47006752256](https://github.com/bryanhkelly/design-system/actions/runs/47006752256). Scoped freeze + named public API contracts: `40124b3` — Actions run [47008562180](https://github.com/bryanhkelly/design-system/actions/runs/47008562180) green. Intelligence/analytics continues as a separate authorized workstream (later analytics commits on main are intentional and not frozen).

## Dual acceptance (required)

Do **not** declare the entire V7 design system locked until both tracks complete:

| Track | Acceptance | Owner decision |
| --- | --- | --- |
| Shared foundations + non-reporting | Installed-package readiness + [VISUAL-REVIEW-CHECKLIST.md](VISUAL-REVIEW-CHECKLIST.md) (non-reporting rows) | _pending_ |
| Intelligence / analytics | Analytical tables, coordinated exploration, geographic intelligence, four institutional dashboards; analytics contracts/stories | _pending_ (active workstream) |

**Whole-system lock/tag:** _blocked until both rows are accepted_

## Non-reporting freeze (active)

Applies only to shared foundations and non-reporting experiences:

- No new non-reporting screens, non-analytics public exports, non-reporting capture cases, or dependencies without an intentional freeze-list update.
- Named freeze lists: `scripts/public-api-freeze.mjs` (not count-only).
- Defects fixed in owning non-reporting components.

## Analytics workstream (not frozen)

The intelligence agent may continue changing analytics-owned components, stories, contracts, and analytics capture cases. Coordinate before editing those paths from other agents. Preserve concurrent main changes in shared files.

## Open gaps — non-reporting

1. Assistant review of all 24 designated non-reporting images recorded in [VISUAL-REVIEW-CHECKLIST.md](VISUAL-REVIEW-CHECKLIST.md); owner approval remains open.
2. Owner decision on documented narrow-table scroll limitation and provisional compact identity.
3. Consuming-app Pass 1 in the rebuilt application: one product shell + page composition against the verified tarball ([APPLICATION-INTEGRATION.md](APPLICATION-INTEGRATION.md)). Installed consumer route-focus and package retention passed on `85b5498` ([run 47009563995](https://github.com/bryanhkelly/design-system/actions/runs/47009563995)); combined Storybook failed on the analytics-owned Analytical Scorecard assertion (202/203 passed). The integration-candidate artifact remains gated on a fully green workflow. Preserve package provenance/checksum in diagnostic evidence even when a later test fails; do not use diagnostic evidence as an approved package. Do not change the previous app.
4. Record non-reporting acceptance below when (1)–(3) are done.

**Non-reporting acceptance:** _pending_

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
