# Reference foundations slice 11: self-service learner accounts get their own workspace — 2026-12-14

## Baseline

- Continued the generalized operational foundations (execution brief section 8) from `024f7c34` on `main`.
- **Create a personal account** renamed the seeded learner Alex Morgan (`dashboard`), so every new account was the same identity.
- Learner workspace pages used the persona as both the workspace type and the key for per-learner data. A new learner signed in to the adult workspace would therefore have seen another learner's data. The data at risk was placements, program membership, saved learning, learning profile, notifications, waitlist position, recommendations shared with them, preferences, credentials, reporting and portrait.

## Implemented

- **Workspace and data key** (`persona.ts`):
  - `Workspace` is a persona or a created learner (`learner-N`). `workspacePersona` maps a created learner to the adult learner workspace for behavior.
  - Per-learner data is keyed by the workspace (`dataKey` in `main.tsx`).
  - Components and helpers that mixed the two now take `Workspace` and derive behavior from `workspacePersona`. These are notifications, search records, home intelligence and scoped reporting, the learning rail and home calendar, the calendar projection, the shared experience, credential profile and detail, account settings and the data export. Each reads data with the workspace.
- **Sign-up:**
  - Registration creates a learner record in the application state and signs in to the adult learner workspace as that learner. An email that already has a record is told to sign in.
  - Signing in with a created learner's email uses the demo access code and returns to the same learner.
  - The workspace switcher lists created learners.
  - Identity shows the learner's own name, email and photo or initials. It never shows the seeded portrait.
- **Leaks found and closed while walking:**
  - Program membership was projected with the persona, so the new learner saw the seeded learner's pathway.
  - Waitlist join, leave and position used the persona.
  - **Shared with me** read recommendations addressed to the persona.
  - In-app recommendations would have been sent as the persona.
  - Recent-destination preferences were written under the persona.
- **Not yet keyed to created learners, so unavailable rather than shared:**
  - The personal calendar, community events and messages show **Not available yet** and are left out of the learner's navigation.
  - The home calendar shows only the learner's own Classes. Community event discovery shows no events.
  - In-app recommendations are off. Public link sharing remains.

## Walked and verified

`public-community-and-sign-in` (Riley Morgan signs up through **Create a personal account**):

1. Riley lands in their own adult learner workspace, greeted by name. The switcher shows **Riley Morgan**, and the account menu shows initials, not a portrait.
2. **My Learning** loads with Total classes. Neither the seeded learner's program (**Community Wellness Pathway**) nor badge (**Budgeting and saving**) is present.
   - **Financial Wellness** still appears, but only in the public **Discover your next class** recommendations, which is correct. That was confirmed by locating it in the DOM after an initial assertion flagged it.
3. `/calendar` shows **Not available yet**.
4. After signing out, Riley signs back in with riley@example.test and the access code, and returns to the same workspace.

Unit test (`persona.test.ts`): a created learner uses the adult learner workspace while keeping its own data key.

## Verification

- `reference:test` passed 205/205. Reference typecheck, ESLint (`apps/reference`), Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` passed all twelve journeys in one run (`BRENTWOOD_REFERENCE_PORT=4194`).
- GitHub CI was not observed.

## Not covered (still open)

- Personal calendar events, community event registration, conferences, messages and in-app learning shares for created learners. These records are still keyed to seeded workspaces and need their own generalization.
- A created learner's own self-registration into a Program Class works through the same registration command. This slice does not separately browser-test that registration for a self-signed-up learner. Assisted registration was covered in slice 10.
