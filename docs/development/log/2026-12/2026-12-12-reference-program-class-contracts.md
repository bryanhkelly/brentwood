# Reference Program Class interaction contracts — 2026-12-12

## Baseline and scope

- Continued `REFERENCE-ACCEPTANCE` from exact revision `fbbb5117` on `main` (interaction-contract foundation and distributed-Class family).
- Migrated the second operation family onto the canonical reference interaction contracts. No library component, token, styling, dependency, threshold or package pin changed.

## Implemented slice

- Added `program-class-operations.ts`: `program-class.publish` (`publishOffering`), `program-class.set-registration` (`setClassRegistration`), `pilot-class.pin-curriculum` (`adoptCurriculum`) and `pilot-deployment.adopt-curriculum` (recorded gap: no deployment-level adoption operation).
- Removed the superseded `transitionProgramClass`, `adoptCurriculum` and `pinClassCurriculum` from `state.ts`. Migrated every consumer: Programs (publish and registration, with availability derived from the contract and outcome feedback through the canonical `Notice`), curriculum catalog adopt/pin, and Program setup's adopt-then-pin composition, which still commits nothing when either step is rejected.
- Rejections are now explicit: opening registration before publication reports "Publish the Class before changing registration."; replaying a publish or pin reports `unchanged` with its reason.
- Added `interaction-contract.test.ts`, which checks unique identities, roles, effects and bindings across all registered families and that each bound operation identity exists in the reconciled Becomuna OpenAPI document. The Program journey now asserts the publication outcome and its changed workspaces.

## Verification

- `reference:test`: 168/168 passed. Reference typecheck and `reference:build` (2,444 modules) passed. `reference:design`: 0 direct violations, 0 inherited fixture findings. Focused ESLint passed for all changed files.
- Full `reference:browser` passed all 11 journeys, including the cross-workspace Program publication, registration, closure and distributed-Class journeys.
- Not run: full `npm run check` size budgets and Storybook interaction tests in a clean LF checkout; no library source changed. Previously recorded package-size failures remain open under their owning work.

## Remaining acceptance

Enrollment, assignments/assessment, academic records, credentials, commerce and communications transitions still use direct functions and migrate family by family. Exact-revision CI, independent review and integration-owner acceptance remain required. No production readiness, authorization or API coverage is claimed.
