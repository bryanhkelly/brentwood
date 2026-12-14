# Brentwood release readiness

Current status, decisions and open gaps: [OPEN-GAPS.md](OPEN-GAPS.md). This page lists only what a release must satisfy. Verification history is in git and the [changelog](../CHANGELOG.md).

Do not lock, publish or tag a stable version without explicit owner approval recorded in OPEN-GAPS.md, and only after technical clearance of the exact revision.

## Scope decision

Intelligence and reporting remain a separately authorized, **active** workstream (not frozen). Owner acceptance was recorded December 4; technical clearance of subsequent changes remains pending. Non-reporting foundations have owner visual acceptance and manual accessibility review closure; the named freeze and exact-artifact verification remain active. Do not modify analytics-owned components, stories, or contracts without coordination. Whole-system lock waits on both acceptances.

## Canonical non-reporting compositions

| Experience             | Primary reference                                 | Contract                                                                                 |
| ---------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Learner                | Learner home, Instructional workspace, Assessment | Clear next action; reading and completion independent of playback                        |
| Guardian               | Guardian home                                     | Explicit authorized learner scope                                                        |
| Teacher / facilitator  | Teaching workspace, command centers               | Session/attendance and distinct review responsibilities                                  |
| Registrar              | Registrar command center                          | Searchable records and document review distinct from enrollment                          |
| Site operations        | Site leader, Launch Studio                        | Readiness, publication and enrollment remain separate                                    |
| Program administration | Program administration                            | Program scope and offerings; draft and availability distinct                             |
| Content creator        | Editor studio                                     | Ordered content, optional scored assessments, preview, validation and draft confirmation |

These are synthetic reference experiences, not application feature parity or authorization/persistence evidence. The December 12–14 operational reference initiative has additional browser-local journey evidence in OPEN-GAPS.md and the page catalog; it does not replace the exact-artifact release gates.

## Acceptance gates

- [x] GitHub Actions verification and integration-candidate artifact are green for the recorded ff793e5 package pin. Any subsequent code change requires its own green artifact before promotion.
- [x] Assistant inspection of 17 flagship and 12 new/changed states at 320 and 1280 recorded in [VISUAL-REVIEW-CHECKLIST.md](VISUAL-REVIEW-CHECKLIST.md); owner visual approval and manual accessibility review closed by explicit owner decision on December 4, 2026.
- [x] Named public names/types reconciled via `scripts/public-api-freeze.mjs` and package smoke. Classifications remain candidate-level.
- [x] Non-reporting owner visual approval and manual accessibility review accepted (scope and limitations in the visual review checklist; not exhaustive certification).
- [x] Owner's separate intelligence/reporting acceptance recorded December 4; new dark chart colors still require review.
- [ ] Confirm revised fonts, token usage, color, typography, control hierarchy and developer guidance (compact B accepted). Public websites and partner identity are outside V7.
- [x] Consuming-app Pass 1 contract and pinned tarball published in [APPLICATION-INTEGRATION.md](APPLICATION-INTEGRATION.md). Real rebuilt-app Pass 1 remains application-owned.
- [ ] Record technical clearance and approval of the exact new candidate, including fresh visual and screen-reader review, remaining limitations and downstream integration. Prior owner approval does not cover the unreleased changes.

## Release boundary

No new component family should be added merely to cover a persona. Prefer existing primitives and tested compositions. Preserve the current version until approval. No application mutation, live records or deployment is implied by the candidate.
