# Account access and site creation contracts

Date: 2026-12-18. Product-owner directed: Becomuna lets anyone create a site, and its sign-in page should offer email and password, an emailed code, password recovery, invitation acceptance and site creation as separate paths, email only (no third-party sign-in). Becomuna renders a Brentwood page export on every route, so both contracts are extended here first. Branch `claude/awesome-euler-xrnui9`, based on main `42d9a9f`.

## Meaningful changes

- **`AccountAccessPage`:**
  - New methods:
    - `email-code` (sign in with an emailed code).
    - `password-reset`.
    - `site-registration` (site details and names, then an emailed code and a chosen password).
    - The other methods are unchanged.
  - The request and confirmation steps share one method. Supplying `oneTimeCode` moves to the confirmation step. `newPassword` adds the chosen password and its confirmation, with a stated requirement.
  - New regions:
    - `alternatives`: other ways to complete the step, such as "Email me a code instead" and "Forgot password?".
    - `entryPoints`: separate journeys with a prompt, such as "New to Becomuna?" → "Create a site".
    - `footerLinks`: an "Account help" navigation.
    - `eyebrow` and `credentialLabel`.
  - The error summary now lists every field error, including site, name, code and password fields.
  - `registration.adultConfirmed` is optional. It is still required for personal registration only.
- **`SiteCreationPage` (new export, `administration.site-creation`):**
  - A signed-in person founds a site: site name, the responsible organization's name if different, in-person or online delivery, and time zone.
  - The page states an ownership note before creation, and handles field errors, a creation failure and a cancel link.
  - Site fields are shared with `site-registration` through an internal `SiteFoundingFields`. Delivery uses radio `SelectionCard`s.
- **Registers:**
  - Freeze list: `SiteCreationPage`, `SiteCreationPageProps`, `SiteFoundingDraft`, `AccountAccessMethod`.
  - Component guidance and usage entries.
  - Page catalog entry and route `/site/new`. The `shared.account` requirements now name site registration.
  - Reference application route `/sites/new`. The sign-in "Create a site" demo action opens it.
- **Stories:**
  - `PasswordCodeAndRecovery`: password errors, the emailed-code alternative, recovery with a mismatched confirmation, entry points and footer links.
  - `SiteRegistrationJourney`: site validation, delivery choice, changing details and creation.
  - Site creation `Interactive` and `CreationFailure`.

## Verification

- Passed locally (Node 24): `docs:check`, `docs:test`, `pages:contracts`, `lint`, `format:check`, `naming:check`, `test:unit`, `typecheck`, `build`, `test:publish`, `test:package` (installed consumer at 320 and 1280 px), `reference:pages`, `reference:design` and `reference:test`.
- `test:storybook` passes all 201 story files (856 tests), including the four account access stories and the two site creation stories. `reference:build` passes.
- The foundation audit reports no open findings in the new or changed components.

## Remaining work

- Two checks fail on main `42d9a9f` as well, so this change does not cause them:
  - `test:foundations`: the routing table in `FOUNDATION-ROUTING.md` is stale.
  - `test:size`: the whole-library and entry budgets.
- No independent review or visual acceptance has been recorded yet.

## References

- [Page catalog](../../../product/page-catalog.json)
- [Account access stories](../../../../src/reference/account-access-page.stories.tsx)
- [Site creation stories](../../../../src/reference/site-creation-page.stories.tsx)
