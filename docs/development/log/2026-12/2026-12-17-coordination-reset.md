# Coordination reset

Date: 2026-12-17. Source: main `7e7b82f`. Branch `claude/elegant-ritchie-em7t4v`.

The product owner paused implementation agents for a controlled reset across Becomuna, Brentwood, Website Templates and SHCU. This entry records Brentwood's part.

## Meaningful changes

- STATE.json gains a `baseline` record (main revision, exact CI result, page catalog counts) and an `integrationCoordinator` record. The product owner holds authority over package promotion to Becomuna's pin, the public API freeze, visual baseline approvals, bundle budgets, shared capture and smoke scripts, and merges to main. Owner fields that name a role are roles, not running agents.
- WS-ECOSYSTEM-STABILIZATION is reassigned from the ended `claude/clever-euler-r6p0z4` session to this session. Its blocker now carries current measurements. The bundle budgets are recorded as a known, owned exception that does not block other workstreams.
- CALENDAR no longer lists PR 44 (merged 2026-12-09). INTELLIGENCE no longer lists PR 41 (closed unmerged 2026-12-11); its branch is archived as a tag.
- OPEN-GAPS item 5 carries the December 17 measurements and the measured cause of the core overage.
- Branch cleanup script prepared for the owner (this session cannot push other refs).

## Verification

- Main run 50063237127 at `7e7b82f`: reference-application and five cross-browser jobs pass; verify fails only the two boundary violations; performance fails five budgets; page-review and visual skipped.
- `npm run docs:check`: passed. `npm run docs:inventory`: 69 pages, 94 routes, 196 legacy routes; 68 implementation-candidate, 1 contextual-consolidation, all not-cut-over and not-verified.
- Local measurement after build: whole library 214.8/150, core 53.0/49.5, patterns 178.6/160, domain 88.3/68, analytics 63.8/63 kB gzip. `BrentwoodProvider` and `Skeleton` import the full pattern dictionary, so removing exports alone does not shrink core.
- Branch inventory against full history, 38 branches besides main and this session's: 21 have tips already in main, and merging 2 closed-unmerged ones (#60, #63) into main changes nothing. #30, #32, #42 and #43 were squash-merged at their PR heads. Closure notes place #46 on main at `8225c63f` and #59 at `c6f3a7e`. The remaining nine have no recorded disposition: `feature/unified-my-learning`, `keep/chore-brentwood-naming-migration`, `keep/claude-gifted-darwin-y0wyoy`, `keep/intelligence-interaction-pass-8`, `keep/perf-brentwood-governance-bench`, `keep/perf-brentwood-release-experiment`, `kimi/reference-distributed-outcomes-wip-20261214`, `kimi/reference-multiclass-shcu-20261214`, `shcu-executive-workspace`. The cleanup script archives every branch not fully in main (15) as `archive/<branch>` before deleting, so nothing is lost. A dry run on a local copy left only main and this session's branch.

## Remaining work

- Exact-revision CI for the boundary repair, then independent review.
- Owner decisions: provider string loading (core budget) and deferral at composition boundaries or a budget decision (whole library).
- Visual gate approval for changed views.
- The five `keep/*` and two `kimi/*` branches and PRs #38 and #41 are preserved only as tags after cleanup. Their owners should recover anything still wanted.
