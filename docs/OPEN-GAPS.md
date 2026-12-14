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

1. **Visual review of the Unreleased changes.** December 6, 2026: the owner approved the 42 changed foundation screenshots (of 470) on [PR #26](https://github.com/bryanhkelly/brentwood/pull/26), compared with main run 47355427809. December 12 candidate evidence adds 846 foundation, 141 adaptation, 116 overlay and 15 questionnaire captures with no machine-reported technical failures. Pixel comparisons remain unapproved; fresh owner review of the exact integrated revision is required, including dark, compact-density and other adaptation captures.
2. **Screen-reader verification.** Run the full checklist, including the toast accessible-name correction and always-mounted live regions, with real assistive technology before promotion.
3. **Cross-browser baseline.** Firefox/WebKit and RTL are required candidate checks; exact-revision results remain pending.
4. **Interface text in patterns and domain components.** Non-analytics components read their built-in defaults from `BrentwoodProvider`; applications supply translations. Report numeric and currency presentation uses the provider locale and explicit source currency; analytical interface-copy translation remains a separate workstream.
5. **Package size headroom.** December 12 measurements at reference implementation revision `04cf81d5` remain whole-library initial JavaScript 208,080/150,000 B gzip, Core 51,342/49,500 B, Patterns 174,512/160,000 B and Domain 83,445/68,000 B. Button 14,624/16,000 B, core controls 25,523/28,000 B and Analytics 62,170/63,000 B pass. Preserve every existing budget and report failures transparently; no new threshold or stable release clearance is authorized. Remaining work stays registered under the active ACTIONS performance checkpoint.
6. **Consuming-app Pass 1** against a pinned tarball ([application integration](APPLICATION-INTEGRATION.md)). This is application-owned.
7. **Communications candidate review.** Formatted composition, mentions, shallow replies and per-conversation restoration have an implementation candidate with implementing-agent responsive/rendered evidence. Exact-revision CI, owner visual approval, independent reviewer findings and integration-owner acceptance remain open; the approved package pin and assignment state are unchanged.
8. **Distributed Class candidate review.** Separate site-confirmation and facilitator-assignment transitions (any eligible active staff member, replaceable), explicit registration opening/closing, per-learner attendance, assessment and reviewed completion for every registered learner, and national/regional/local evidence reporting have implementing-agent state, browser and responsive captures. Either readiness action can persist first, but registration also requires an explicit open transition; closure retains existing learner access and evidence. These transitions now execute through typed reference interaction contracts with Becomuna SDK bindings and recorded gaps (see `apps/reference/README.md`). Exact-revision CI, independent review and integration-owner acceptance remain open; no Level 0 acceptance is implied.
9. **Reference journey completion.** The demo is being completed by user journey (owner direction, December 13). Journey evidence is recorded on catalog legacy rows as `reference-journey-implemented`, with dated logs; At the December 14 source audit, 18 of 196 legacy rows are marked `reference-journey-implemented` (not accepted closure): organization site directory and partner site record, staff invitation and site access, curriculum library, creation and authoring, Class creation at an approved site, learner withdrawal and transfer, guardian-requested exits completed by the registrar, missing work in the teacher gradebook, curriculum marketplace acquisition, guardian study group permission reaching the learner, guardian field trip permission, and platform role-grant administration. All 69 page acceptance fields remain `not-verified` pending independent review. The registered SHCU V2 supplement is proposed and not yet dispatched; it extends REFERENCE-ACCEPTANCE when authorized. Generalized operational foundations (execution brief section 8) are in progress. From a blank slate (`blank-slate-institution` journey) the application now creates, corrects and archives organizations and sites, and staffs them within their organization; Classes at any site with site time zones, capacity, seat-offer waitlists, substitution, assessment, outcomes and credentials; learner records through assisted registration and self-service sign-up, each with its own workspace, calendar, events, recommendations and editable record; independent faculty at any registry site; and per-site Launch Studio. The distributed Class supports any eligible facilitator and per-learner completion review. Implementing-agent evidence is in the December 13–14 reference logs. Organization administration derives from establishing actors and active Site leader grants, and created Site leaders can act within their grants. Curriculum and Programs belong to an organization, and a Program's Class uses only its organization's curriculum and sites. Reopening a Program Class completion revokes its certificate with a recorded reason, kept in the Class's completion history and on the learner's record. Created staff acting in a workspace use their own identity, account settings, notifications and conversations. Sites other than the Community Learning Center open registration only under their own recorded operating authorization, granted once an Instructor is active and revocable with a reason. Site staff merge a duplicate learner record into another, moving its Classes, Class records, certificates and history; the duplicate's id is retired. Personal learners register themselves for the distributed Class through its public page while local registration is open, and their registrations reach national, regional and local evidence. Still open: role-grant derivation for other roles and community pilot workspaces; the intermittent mini-player browser timeout. The pilot Class keeps seeded-learner records (assessment review, completion, applicant seat); created institutions use Program Classes for the full per-learner lifecycle.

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
