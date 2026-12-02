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
