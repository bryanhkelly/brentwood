# Invitation password requirement and confirmation

Date: 2026-12-27. Product-owner directed, from a screenshot: an 11-character password on "Accept an invitation" showed only "The request could not be validated." The page never stated the 12-character minimum and had no confirmation field.

## Changes

- `AccountAccessPage` uses its existing `newPassword` contract for the `invitation` method: "Choose a password" with the stated requirement, "Confirm password", errors on each field and in the error summary, and one "Show passwords" control. Password reset and site registration already worked this way.
- `credentialLabel` is removed. The invitation method was its only use, and `credential` now holds only an existing password or access code.
- The `RegistrationAndVerification` story covers the stated requirement, a short password, a mismatched confirmation and acceptance.

- The product owner then asked for rules that turn green as they are met. `Field` takes `requirements`, a list of `FieldRequirement` items (new frozen type). An icon and hidden "met" or "not met" text carry the state as well as color, and a change is announced politely. `newPassword.requirements` and `newPassword.confirmationRequirements` replace the `requirement` text on all three methods that choose a password.

## Verification

- Passed locally (Node 24): `docs:check`, `docs:test`, `pages:contracts`, `lint`, `format:check`, `naming:check`, `test:foundations`, `test:unit`, `typecheck`, `build`, `test:publish`, `test:package` and the four account access stories.
- `test:size` still fails for the whole library, domain and analytics, the known exception under WS-ECOSYSTEM-STABILIZATION.

## Remaining work

- No independent review or visual acceptance has been recorded.

## References

- [Account access stories](../../../../src/reference/account-access-page.stories.tsx)
