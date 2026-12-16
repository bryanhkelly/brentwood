# Reference account entry and verification — 2026-12-12

## Baseline and inventory

- Integrated baseline: `45c7dfbb2746ab2d728155b65cd96c93b7118dd0` on `main`; no open pull requests targeted `main` at inspection.
- Current source measurements: 69 canonical page identities (68 implementation candidates and one contextual consolidation), 118 named route IDs, 67 statically referenced catalog IDs, 12 personas, 145 unique legacy source references in the catalog, and 11 existing browser journeys. The immutable CAN OS inventory remains 196 source routes; catalog references are not a substitute for that inventory.
- Baseline `reference:design`, 164 reference state tests, `reference:build`, all 11 browser journeys, and the three Level 0 inventory tests passed. The existing performance failures and approved package pin remain unchanged.
- Source reconciliation used CAN OS `e8a513cded5e3140551f92e2ef464444b49f3324` (`access.index`, `access.verify`, and `access.register`), the canonical `AccountAccessPage`, its existing registration/verification story, and `docs/product/page-catalog.json` `shared.account`.

## Implemented slice

- Connected the signed-out reference gate to the existing access-code, access-link, registration, and verification variants without adding a page, styling override, dependency, authentication service, or network operation.
- Added personal adult registration validation, missing-link recovery, simulated confirmation, public program/location discovery, and site-creation entry into the existing Launch Studio.
- Registration creates only fictional browser-local preferred-name and sign-in-email preferences for the learner workspace. It does not create a production identity, enroll a learner, or grant an institutional role.
- Preserved intended destinations, session reload, sign-out, and the explicit fictional persona switcher. The switcher remains a demonstration projection, not authorization.
- Extended the existing `public-community-and-sign-in` journey rather than adding a competing harness. It now exercises public discovery, missing-link recovery, invalid registration input, adult confirmation, registration, verification, identity persistence, access-link entry, site creation, and sign-out.

## Verification evidence

- `npm run reference:build` passed after the implementation.
- Focused `BRENTWOOD_REFERENCE_JOURNEYS=public-community-and-sign-in npm run reference:browser` passed with no runtime or external-network errors.
- After the hook-order correction, a fresh `reference:build` and the complete `reference:browser` suite passed all 11 journeys with no runtime or external-network errors.
- `npm run reference:design` passed with zero direct and inherited findings; all 164 `reference:test` tests passed.
- `docs:check`, all six `docs:test` tests, and `naming:check` passed.
- Focused ESLint initially identified four hook declaration-order errors. The state declarations now precede the hash-change effect; the same focused ESLint check passes after correction.
- Rendered evidence: `artifacts/reference-application/personal-registration.png`, `personal-registration-mobile.png` (390 px), and `access-confirmation.png`. Implementing-agent inspection found one main landmark, no horizontal overflow, readable validation and confirmation states, and unchanged canonical presentation. This is not independent visual approval.

## Repository verification and integration

- Exact source revision `4cfa475e` adds only Prettier formatting to the execution brief. The implementation remains `b296c8d0`.
- The Windows checkout's `core.autocrlf=true` initially made Prettier report 972 files. A separate clean LF checkout isolated the one genuine source-formatting failure without a mass rewrite; the brief was formatted and committed separately.
- In the LF checkout, `npm run check` passed documentation, lint, formatting, naming, foundations, unit tests, typecheck, library build and publish validation, then stopped only at the four documented bundle-size failures: whole library 208.1/150 kB, Core 51.3/49.5 kB, Patterns 174.5/160 kB and Domain 83.4/68 kB gzip. No budget or threshold changed.
- `npm run test:package`, `npm run build-storybook`, and `npm run test:storybook` subsequently passed on the same revision; Storybook reported 171 files and 720 tests passed. Existing React hook warnings in analytics-owned `report-workspace.tsx` remain non-failing and unchanged.

## Remaining acceptance

This slice does not establish Level 0 or reference-application acceptance. The other retained routes, controls, exceptional states, production API/SDK mappings, full repository checks, exact integrated revision CI, independent reviewer findings, and integration-owner acceptance remain required. No production readiness, deployment, stable release, package promotion, or real account/email behavior is claimed.
