# Brentwood V1 candidate acceptance and handoff

Technical package verification on 7cd7741 is green (331 browser tests, 425 captures, 308 named exports); see [verified package baseline](VERIFIED-PACKAGE-BASELINE.md) for authoritative provenance. Historical evidence below does not replace this pin. Owner visual and analytics acceptance remain open.

Status: candidate, package `@becomuna/brentwood@1.0.0-alpha.1`. Do not lock, publish or tag the stable `1.0.0` baseline without explicit approval.

**Current policy:** The named non-reporting API lives in `scripts/public-api-freeze.mjs` and now includes the authorized enterprise controls (menus, combobox, multiselect, pagination, toasts, skeleton, date range, breadcrumbs, switch, announcement banner, form error summary, unsaved-changes protection and the rotating dashboard banner). That extension is deliberate. Intelligence/analytics remains an active separate workstream. Whole-system lock still requires both tracks in [OPEN-GAPS.md](OPEN-GAPS.md) plus owner review. Do not treat older 210-test or 150-export notes as the current baseline.

## Scope decision

Intelligence and reporting remain a separately authorized, **active** workstream (not frozen). Non-reporting foundations continue toward visual acceptance and installed-package readiness under freeze. Do not modify analytics-owned components, stories, or contracts without coordination. Whole-system lock waits on both acceptances.

## Canonical non-reporting compositions

| Experience | Primary reference | Contract |
| --- | --- | --- |
| Learner | Learner home, Instructional workspace, Assessment | Clear next action; reading and completion independent of playback |
| Guardian | Guardian home | Explicit authorized learner scope |
| Teacher / facilitator | Teaching workspace, command centers | Session/attendance and distinct review responsibilities |
| Registrar | Registrar command center | Searchable records and document review distinct from enrollment |
| Site operations | Site leader, Launch Studio | Readiness, publication and enrollment remain separate |
| Program administration | Program administration | Program scope and offerings; draft and availability distinct |
| Content creator | Editor studio | Ordered content, optional scored assessments, preview, validation and draft confirmation |

These are synthetic reference experiences, not application feature parity or authorization/persistence evidence.

## Acceptance gates

- [ ] GitHub Actions `Design system verification` is green for this exact commit, and its `integration-candidate` artifact is the package pin (`provenance.json` `sourceRevision` equals the commit). Local preflight for the same gates is not a substitute. Historical green runs (`8b21149`, `ba41e104`) are not this pin.
- [x] Assistant inspection of flagship views recorded in [VISUAL-REVIEW-CHECKLIST.md](VISUAL-REVIEW-CHECKLIST.md); owner signoff still required.
- [x] Named public names/types reconciled via `scripts/public-api-freeze.mjs` and package smoke. Classifications remain candidate-level.
- [ ] Owner's separate intelligence/reporting pass and acceptance.
- [ ] Confirm fixed product identity (compact B remains provisional), fonts, token usage, color, typography, control hierarchy and developer guidance. Public websites and partner identity are outside V7.
- [x] Consuming-app Pass 1 contract and pinned tarball published in [APPLICATION-INTEGRATION.md](APPLICATION-INTEGRATION.md). Real rebuilt-app Pass 1 remains application-owned.
- [ ] Record approved exact commit, visual review decision, remaining accepted limitations and explicit version/release approval (whole-system).

## Release boundary

No new component family should be added merely to cover a persona. Prefer existing primitives and tested compositions. Preserve the current version until approval. No application mutation, live records or deployment is implied by the candidate.

## Verified baseline and visual findings

- Revision 04be57982d586a6fa0413854e0e5290f1e73b07b, run 46994781916, artifact 15666507304: full CI green, 163/163 browser tests, 260 captures, generated catalog 146 entries (94 runtime, 52 types).
- Inspected all five widths of program administration, editor studio and assessment authoring (15 actual renders); found primary offering edit controls off the initial horizontal viewport and save controls after the learner preview. Corrective composition changes on main await fresh capture and review.
- Earlier corrected flagship renders reviewed on ab6182b; no blanket assertion that every non-reporting artifact has been independently visually approved. Intelligence/reporting explicitly reserved. No release/version change.

## Non-reporting integration pass

Reviewed the successful c2db4bd9fabf719ec50f2709c7b813600d4a4a2c baseline (run 46999507604, artifact 15669571160): 166/166 browser tests and 260 responsive captures. Non-reporting capture inspection identified unnecessarily dark calendar grid and empty-state boundaries. Calendar month/week dates now include full localized labels in accessible names without removing the visible short label. Product navigation passes the native activation event to the existing owner callback and leaves modified clicks to native links, allowing router integration without a design-system router. Installed-package smoke now compiles and builds a typed external consumer using public imports and compiled styles only. These corrective changes require their own CI. No analytics implementation changed; final acceptance and release remain pending.

Additional review of narrow-screen actual captures exposed the same inherited currentColor border in notification feeds, guided configuration, the lesson rail and Launch Studio. Use existing semantic border tokens on those surfaces; preserve strong navy control outlines and semantic status borders. No component expansion. These are targeted visual consistency fixes, not blanket visual approval.

## Verified integration baseline

Prior integration baseline 94e9268 (run 47003976003) and follow-up 4319c13 (run 47005072803) were green with the expanded matrix and installed consumer browser smoke. This cleanup reduces capture to 260 flagship images and adds owning-component stories; it needs its own CI before any lock discussion. Remaining full visual review and owner identity acceptance are not implied. No version lock.
