# Reference foundations slice 29: community events organized by created staff — 2026-12-14

## Baseline

Continued from `07be85a4` on `main`. Community events recorded a persona as their organizer (`owner: Persona`). Slice 22 therefore refused event creation for created staff, rather than recording the seeded persona as the owner. Created Instructors and Site leaders could not organize events, and their route guard did not reach the events pages.

## Implemented

- **Owner** (`event-state.ts`): `CommunityEvent.owner` is the organizing workspace, either a seeded organizer persona or a created staff member's workspace key (`teaching:staff-N`, `siteHome:staff-N`).
  - `canManageEvents` derives from the workspace's role: site leaders, instructors and independent educators organize; registrars and learners do not.
  - Only the organizer edits, publishes, starts, completes or cancels an event, as before.
- **Restore:** an event is kept when its organizer is a seeded persona or an existing created staff record (`restoreEvents(raw, learnerIds, staffIds)`), and dropped when the organizer's record no longer exists.
- **Rooms and public site** (`events.tsx`): created staff name their location rather than booking the community's rooms. Only the seeded site leader's events are published on the community's public site, as before.
- **Names:** `workspaceName` (`learner-account-state.ts`) now resolves created staff workspaces to the staff member's own name, so events and calendars show the actual organizer. Its callers pass the state.
- **Access** (`main.tsx`): created Instructors and Site leaders reach the event pages within their route guard, and Events appears in their navigation.

## Walked and verified

`blank-slate-institution`, at the end of the journey:

1. Acting as Priya Natarajan, Community events → **Create event** saves **Harbor budgeting night** as a public draft and publishes it. After reload the organizer is Priya Natarajan, and she has **Cancel event**.
2. Danielle Mitchell registers for the event and sees **Your place is confirmed.**
3. The seeded classroom instructor can open the event but has no **Cancel event**.

Unit coverage:

- Organizer roles: created Instructor and Site leader yes, created Registrar and learners no.
- Creation and publishing by a created Instructor under her own key, with no community public-site placement.
- Organizer-only lifecycle.
- Restore keeping events whose organizer exists and dropping those whose organizer record is gone.

## Verification

- `reference:test` passed 221/221. Reference typecheck, `eslint apps/reference`, Prettier (`--end-of-line auto`) and `reference:design` (0 violations) passed.
- Full `reference:browser` passed 12/12 (`BRENTWOOD_REFERENCE_PORT=4194`).
- `docs:check` and `docs:test` passed.
- GitHub CI was not observed: `gh` is not installed and the GitHub MCP connector fails authorization.

## Not covered

- Created sites have no room inventory; events at created sites record a location only.
- Created staff events do not appear on any public site; created sites have no public site yet.
