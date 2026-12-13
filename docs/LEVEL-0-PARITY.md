# Level 0: retained CAN OS product parity

Owner decision, December 6, 2026: the pre-rebuild CAN OS product is the minimum functional experience baseline. Complete retained Level 0 experiences before undertaking discretionary enrichment. Use Brentwood as visual authority and Becomuna as architectural authority. A reference demo must work entirely with fictional browser-local data, without live authentication, APIs or databases.

## Immutable source

- [CAN OS source](https://github.com/bryanhkelly/can-os/tree/e8a513cded5e3140551f92e2ef464444b49f3324), pinned to e8a513cded5e3140551f92e2ef464444b49f3324.
- [Route file inventory](level-0/can-os-routes.json): 196 source route paths and blob SHAs, enumerated from the non-truncated Git tree. This is immutable evidence, not another product-page catalog.
- Use the [canonical product-page catalog](product/page-catalog.json), recovered from PR #27 and PR #28. The pinned page and reference candidates are integrated into main; integration does not constitute acceptance. Reconcile existing work before developing competing pages.
- The earlier CAN OS demo may inform connected journeys but cannot replace the pinned functional source.

## Acceptance

Every source route must have an explicit disposition: retained experience with canonical page identity, intentionally consolidated, layout/transport, superseded or out of scope with reason. Review actual component behavior and navigation, not just names. A retained capability is complete only when its canonical exported page (or embedded pattern) has a reachable demo path, realistic shared synthetic records, functional controls and meaningful states, executed browser journeys, responsive and accessible visual evidence, and passing existing engineering gates. Distinguish simulated operations from production integration. A mapped route or Storybook fixture is not acceptance.

Reuse existing controls and pages, maintain zero styling overrides, preserve native Classes and common credit/noncredit contracts. Public partner-site rendering, identity providers, authorization, persistence and API clients remain outside the library; demonstrate the appropriate presentation and adapter boundaries. No new runtime dependencies. Owner approved a 150 kB whole-library gzip budget; smaller consumer and other release gates remain unchanged.

## First slice: account access

The pinned `src/routes/access.index.tsx` supports email access-link requests, synthetic access-code sign-in, registration, site creation and public discovery. Recover those presentation modes with a caller-controlled AccountAccessPage, retaining the existing password/recovery/session-expiry reference. The library must not determine eligibility, validate credentials, send links or grant access. The reference consumer starts logged out, preserves intended destinations and returns to login on logout. Personal registration and access verification use dedicated presentation variants of AccountAccessPage, separate from Class registration. The connected reference journey covers adult acknowledgement, invalid input, missing-link recovery, access-link confirmation, site creation, public discovery, browser-local identity preferences, session reload and logout. This is an implemented-unverified reference slice; independent exact-revision review and integrated acceptance remain outstanding.

## Program and Class operations slice

Program creation is connected to the existing guided Program and Class setup with a program-scoped deep link and browser-local draft. The planning record owns its selected curriculum source, adopted version, pinned Class version and local deployment; shared validation is also used by the original pilot. Configured records are projected into Programs, Classes and Deployments without changing the pilot or implicitly opening registration. Missing-record recovery, invalid capacity, impossible schedule dates, delivery compatibility, reload persistence and later-version pin retention are covered by the existing state and browser suites.

A valid direct-registration Program can now be published explicitly, with registration initially closed and opened through a separate guarded transition. The shared offering projection connects adult discovery, public details, personal registration and Classes, account records, home measures, exports, calendars and reporting. The browser journey covers registration, reload, pinned-version teacher readback, placement counts and retained learner access after registration closes. Published Program save/share actions use that same projection; saved IDs and recipient-scoped in-app recommendations survive restoration, and public links contain only class metadata. Guardian-managed and application-based profiles retain their existing journeys. All state is fictional and browser-local. This remains an implementation candidate with exact-revision local integration evidence; CI, independent review and integration-owner acceptance remain outstanding.

## Distributed Class readiness and evidence slice

The existing Local Congregation deployment now has separate, independently persisted actions to confirm site readiness and assign Jordan Williams as facilitator. Either action may occur first, but the pinned distributed Class keeps registration closed until both are complete and a site leader explicitly opens registration. Closing registration blocks new enrollment while preserving an existing learner’s Class access and evidence. The same browser-local records drive one represented learner’s attendance, a guarded 0–5 assessment, activity completion, reviewed completion and credential issuance. National, regional and local reports reconcile operational readiness, attended-session evidence, recorded assessments and reviewed completions; missing evidence remains unavailable rather than zero. State restoration rejects malformed evidence, and the browser journey covers prerequisites, reload, workspace transitions and responsive reporting. This is an implementation candidate, not route or Level 0 acceptance; exact-revision CI, independent review and integration-owner acceptance remain outstanding.

## Verification

Run `npm run test:level-zero` for the immutable inventory contract. Run `npm run level-zero:report`; it reports source mapping coverage and unresolved entries, not parity. The existing package, visual, accessibility and consumer acceptance requirements remain unchanged. No Level 0 completion is claimed until all retained experiences have evidence.

## Integration order

1. Resolve the active draft branches' verification and deployment blockers; preserve their implemented work.
2. Assemble the login-first reference consumer using canonical pages.
3. Reconcile the remaining catalog and complete the retained Class, SIS, Launch Studio, communications, commerce and intelligence journeys with connected synthetic records.
4. Verify every retained disposition and record exact-revision evidence before enrichment.

## Page inventory recovery

All 69 canonical identities are now accounted for in the page catalog: 68 implementation candidates and one contextual consolidation (workspace home role dispatch). This is not Level 0 acceptance. The candidate contracts and synthetic scenarios still require complete route-by-route functional comparisons, interaction, accessibility, visual and lifecycle verification. The catalog must not mark acceptance verified simply because a presentation export exists.
