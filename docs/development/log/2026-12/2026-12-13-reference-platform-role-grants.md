# Reference journey 17: platform role-grant administration — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from `33ee10c7` on `main`.
- The platform administrator workspace (`/platform/accounts`) combines organization administration, scoped role grants, identity binding, guardian authority, global account status and system announcements. Browser coverage only loaded the page and exercised system announcements. The role-grant lifecycle and global account status had never been run in a browser.
- The pinned CAN OS route `src/routes/platform.tsx` maps to `administration.accounts`, which this page provides.

## Walked and verified

The `administration-routes` journey now continues on **Organization administration**:

1. As **Organization administrator**, create a Registrar invitation for Alex Morgan at North site. **Grant history** records the invitation. Effective workspaces stay **Instructor · North site**, and the global account is **Active**.
2. As **Selected person**, accept the Registrar invitation. Effective workspaces become **Instructor · North site, Registrar · North site**, and this survives a reload.
3. As **Platform account administrator**, disable the global account. The status reads **Disabled** and effective workspaces become **None**. Re-enabling restores both assignments.
4. As **Organization administrator**, revoke **Registrar · North site**. Effective workspaces return to **Instructor · North site**, and after a reload the assignment shows **Revoked**.

## Gap fixed

- **Global account status** showed internal values (`active`, `disabled`, `pending`). It now reads **Active**, **Disabled** and **Pending**. The fix is in the owning fixture `src/reference/fixtures/operational-examples.tsx`.

## Catalog

- `src/routes/platform.tsx` set to `reference-journey-implemented`, journey `platform-administration`. OPEN-GAPS item 9 is now 18 of 196.

## Verification

- `reference:test` passed 188/188; reference and library typecheck, focused ESLint, Prettier and `reference:design` (0 violations) passed.
- Storybook `platform-accounts-page` and `brentwood-operational-experiences` passed 11/11.
- Full `reference:browser` passed all 11 journeys (run with `BRENTWOOD_REFERENCE_PORT=4194`). `docs:check` and `docs:test` (6/6) passed.
- Full `npm run check` and GitHub CI were not run for this slice.

## Not covered

- Identity binding, organization suspension and guardian authority on this page are not exercised in a browser.
- Grants are registry records only. They do not change which reference workspaces the workspace switcher offers, by design: no production authorization in the reference.
