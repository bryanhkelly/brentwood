# V7 candidate acceptance and handoff

Status: candidate, package 7.0.0-alpha.0. Do not lock, publish or tag a stable baseline without explicit approval.

## Scope decision

The owner reserved intelligence and reporting for a separate special pass. Keep existing reporting components and references intact; only execute their existing checks as part of ordinary regression verification. The current pass is focused on non-reporting experiences and shared foundations.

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

- [ ] Exact release candidate revision: clean install, foundations, typecheck, package build, installed-package verification, Storybook build, browser interactions and full responsive capture pass.
- [ ] Inspect actual rendered non-reporting flagship views at narrow and desktop widths and review intermediate widths, focusing on hierarchy, focus visibility, internal scrolling and readable actions. Record specific artifact IDs and unresolved defects; screenshots alone are not signoff.
- [ ] Reconcile intended public names/types with the generated catalog and installed package. Retain compatibility exports until explicit migration; experimental wrappers are not preferred. All classifications are candidate-level.
- [ ] Owner's separate intelligence/reporting pass and acceptance.
- [ ] Confirm fixed product identity (compact B remains provisional), fonts, token usage, color, typography, control hierarchy and developer guidance. Public websites and partner identity are outside V7.
- [ ] Consuming-app integration plan: database and canonical API remain outside this repository. Verify authorized application state separately; do not confuse local examples with persisted outcomes.
- [ ] Record approved exact commit, visual review decision, remaining accepted limitations and explicit version/release approval.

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

94e9268e036bfc1572fde0df37a5f1c96b2ac9cb passed full CI run 47003976003, including the installed typed consumer build, 193/193 browser tests, 315 captures and a catalog of 147 exports (94 runtime). Downloaded artifact 15669789728; manifest confirmed zero runtime/capture errors and zero document overflow. Reviewed current mobile calendar, notifications, Launch Studio, schedule, program administration, editor, assessment authoring, shell, learner and guardian compositions and desktop instructional staff/registrar/site leader compositions. Earlier corrected action placement and semantic borders hold in these views. Remaining full-size/intermediate visual review and owner identity acceptance are not implied. Added installed-consumer browser verification to the existing smoke pipeline, plus APPLICATION-INTEGRATION.md; its execution on the new revision remains to be verified. No intelligence/reporting implementation changes or version lock.
