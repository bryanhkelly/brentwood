# Reference journey 2: staff invitation and site access — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from journey 1 (site directory) on top of `78733f02`, under the owner's journey-focused direction.
- Walked People and site Staff tabs as the site leader. Staff came only from a checkbox selection of four fixed launch roles and appeared Active immediately. No specific person could be invited to a site, accept or have access deactivated.
- Compared pinned CAN OS `admin_.invite.tsx` and `admin_.people.tsx` (`ScopedAdminConsole`): invite a named person by email to an exact-site role from 11 local roles, an invited → accepted → qualified lifecycle, site access that can be deactivated, and a people directory showing each grant.

## Implemented

- `staff-state.ts`: fictional site staff invitations (name, email, role, site) with validation (required name, email format, no duplicate open invitation or access for the same email at the same site), the lifecycle invited → accepted → active ↔ inactive (acceptance cannot be skipped), and defensive restoration. All 11 CAN OS local roles are available. No email is sent and no account or authorization is created.
- People adds **Invite staff**, a canonical `ActionDialog` using `useFormValidation`, with inline field errors and focus on the first error instead of browser bubbles. Invited staff appear in the directory with role, host site and status. Row actions follow the lifecycle: record invitation acceptance, activate, deactivate and reactivate site access.
- Active staff appear on their host site's Staff tab (Center or East Bay). Inactive or not-yet-activated staff do not. Their person record shows the role, host site (linked) and access state consistently across the header and profile facts.
- Catalog: `admin_.invite.tsx` and `admin_.people.tsx` are `reference-journey-implemented` with this evidence. Page acceptance remains `not-verified`.

## Verification

- `reference:test`: 172/172, including three staff lifecycle tests (validation, duplicates, no skipped acceptance, restoration of malformed records, projection). Reference typecheck and focused ESLint passed.
- The `administration-routes` browser journey now invites with an empty submission (inline errors), creates a valid East Bay Registrar invitation, rejects a case-insensitive duplicate, and records acceptance. It verifies the person is absent from East Bay staff before activation, activates and reloads, opens the profile from the East Bay Staff tab, deactivates (removed from site staff) and reactivates. Reviewed `invited-staff-profile.png`.
- Full `reference:browser` passed all 11 journeys; `administration-routes` passed again on a rebuild after the role list was expanded to the 11 CAN OS roles.

## Remaining in journey 2

- Invitation acceptance is recorded by the site leader, standing in for the invitee's secure link. The invitee cannot yet sign in as a new persona.
- Assigning newly invited staff as Class instructors or facilitators is not yet connected; existing assignments still use the represented personas.
- Becomuna findings: the OpenAPI document includes `acceptAccessInvitation` and organization staff-assignment operations. Request and response conformance is for the Becomuna workstream.
