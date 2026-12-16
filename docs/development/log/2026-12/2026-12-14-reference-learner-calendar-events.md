# Reference foundations slice 13: created learners' calendar, community events, messages and recommendations — 2026-12-14

## Baseline

- Continued the generalized operational foundations (execution brief section 8) from `8ed50d02` on `main`.
- After slice 11, created learners had their own workspace, but the following were unavailable to them:
  - the personal calendar, community events and messages;
  - in-app recommendations, which were off.
- The underlying records were keyed to fixed personas:
  - calendar event owner, invitees and responses;
  - community event registrants;
  - learning share sender and recipient;
  - saved learning, learning profile, institution follows, notes and enrollment history. Their restores accepted only seeded owners, so a created learner's entries were dropped on reload or refused when saved.

## Implemented

- **Calendar** (`calendar-state.ts`, `calendar.tsx`):
  - Personal events, invitees and responses accept any workspace. Restore keeps created learners that exist.
  - `ReferenceCalendar`, `CalendarRecordExperience` and the calendar projection read and write with the workspace, so drafts, events, invitations, responses, saved learning and preferences are the learner's own. Behavior follows `workspacePersona`.
  - The invitee picker includes created learners. Saving an event validates against the existing learners.
- **Community events** (`event-state.ts`, `events.tsx`):
  - Registrations and attendance accept created learners.
  - Visibility and registration rules follow the workspace persona: an adult learner sees public events.
  - Created learners cannot organize events.
  - Restore keeps only existing learners' registrations.
- **Messages:** the messages page is available. Messaging remains between the pilot learner and instructor, so an adult learner's workspace has no threads, as before. Draft keys use the workspace.
- **Recommendations:**
  - Learning shares accept created learners as sender and recipient.
  - The share dialog lists created learners, and in-app recommendations are on for everyone, sent as the signed-in learner.
  - Notifications label the sender by name.
- **Owner validation:** saved learning, learning profile, institution follows, learner notes and enrollment history restores accept created learner ids.
- **Removed:** the slice 11 "Not available yet" gating and its navigation filter, and the calendar projection's early return for created learners.

## Walked and verified

`public-community-and-sign-in`:

1. A second learner, Avery Lee, signs up.
2. Riley Morgan signs back in, opens **Calendar**, and creates **Budget study session** inviting **Avery Lee**. The event survives a reload.
3. Riley registers for the community open house (**Your place is confirmed.**) and recommends **Making Sense of Social Security** to Avery.
4. Avery's notifications show **Riley Morgan · Making Sense of Social Security** and the **Budget study session** invitation. The open house still offers Avery **Register**, because Riley's place is Riley's.

Unit test (`learner-workspace.test.ts`): created learners keep their own calendar, invitations, event places, shares, saved learning and notes. It covers invitee filtering, unknown owners, responses, registration, the refused event creation, persistence through restore, and dropped records for learners that do not exist.

## Verification

- `reference:test` passed 206/206. Reference typecheck, ESLint (`apps/reference`), Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser`: eleven journeys passed. `learner-dashboard-and-workspace-primitives` timed out waiting for the media mini-player, a surface this slice does not change, and then passed on two consecutive reruns. This intermittent failure has now occurred twice and is recorded as an open issue to investigate. It is not counted as a pass.
- GitHub CI was not observed.

## Not covered (still open)

- Messaging threads for created learners: pilot messaging is between the pilot learner and instructor only.
- Conferences, which are guardian and teacher only.
- The intermittent mini-player timeout above.
