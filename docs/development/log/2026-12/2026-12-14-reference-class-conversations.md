# Reference foundations slice 28: conversations for every Class — 2026-12-14

## Baseline

Continued from `496a8558` on `main`. Messaging was a pilot singleton:

- Threads had no Class and no people, only two roles (`learner`, `instructor`), so every conversation was between Alex Morgan and the seeded instructor in AI & Digital Skills.
- Program Classes had no conversations or discussions.
- An acting created Instructor's Messages page was empty.
- Message notifications went to the seeded instructor or Alex Morgan regardless of who wrote.
- The discussion panel, Messages page, conversation search and instructor work queue all hardcoded those two identities.

## Implemented

- **One model** (`message-state.ts`, replacing the role-only model):
  - Every thread belongs to a Class (`classId`). A private thread names its learner (`learnerId`).
  - Each post records its author as a participant: a learner workspace (persona or `learner-N`) or an instructor (`teacher` or `staff-N`).
  - Read positions are kept per participant.
  - Commands take a `ConversationScope` (the Class's lead instructor and roster) and an actor.
  - Learners write privately to the instructor. The instructor writes privately to a rostered learner, or opens a Class discussion and locks or moderates it. Learners never read another learner's private conversation.
  - `unreadPosts` and `canAccessThread` are the shared rules.
  - Thread ids are issued after the highest existing id. Restore accepts increasing ids, and a private thread restores only posts by its own learner and instructors.
  - The pilot's seeded welcome conversation and discussions are starting content (`markWelcomeRead`, `seedPilotDiscussions`).
- **Membership from shared records** (`class-instruction-state.ts`):
  - `classConversationScope`: the pilot's seeded learner and instructor, or a published Program Class's current lead and roster. A substitution therefore hands conversations to the new instructor, and a withdrawal ends a learner's access.
  - `workspaceParticipants`, `conversationScopes` and `visibleConversations` give the identity each workspace takes part as. The seeded instructor's workspace is both the instructor `teacher` and the learner `teaching`; `teaching:staff-N` is that staff member as instructor.
  - `participantName` and `conversationWorkspace` resolve names and workspaces.
- **Restore** (`state.ts`): conversations of Classes that no longer exist are dropped.
- **Notifications** (`notification-state.ts`): each new message notifies its actual recipients (the instructor, the private learner, or every rostered learner for a discussion) through an event `recipient`, which restore validates. Delivery history follows the same recipient.
- **UI:**
  - The Messages page (`shared.tsx`) lists every conversation the workspace takes part in across Classes, with the Class as context and links to the right Class page. **New message** picks the Class and, for its instructor, a private learner or a Class discussion. Draft keys include the participant, so two people never share a draft.
  - `ClassDiscussionThreads` serves any Class and participant. The instructor sees **Start a discussion**, lock and moderation.
  - Discussions appear on the learner's Program Class page and in the instructor's Program Class workspace (`StaffClassWorkspacePage` `discussions`).
  - The instructor work queue and conversation search use the same visibility rules.
  - `pilotMessageActor` is removed.
- **Defect fixed along the way:** the personal Class page receives a projected state (the learner's placements in Alex Morgan's slot) and an `update` that keeps only placements and notes. Building discussions there would have dropped every draft and message, and counted the learner as Alex. Discussions are now built in `main.tsx` from the full state and passed in (`discussions` prop).

## Walked and verified

`blank-slate-institution`, at the end of the journey:

1. Priya Natarajan opens the Spring Class's Discussions. **Start a discussion** refuses an empty title and prompt, then opens **Budget check-in**.
2. Danielle Mitchell sees the discussion on her Spring Class page and replies **I will track groceries.**
3. From Messages, Danielle starts a private conversation with Priya for the Spring Class (**Missed session**); it survives reload.
4. Rosa Alvarez-Reyes (a created learner) sees **Budget check-in** in her Messages but not Danielle's private conversation.
5. Priya sees **Missed session** from Danielle with one unread message and replies.
6. Danielle receives **New instructor message** in Notifications and sees the reply as unread.

The existing pilot message, discussion and instructor-panel journeys pass unchanged.

Unit coverage:

- Membership, private-conversation privacy and instructor-to-learner restrictions.
- Read state per participant and unread counts.
- Discussions, locking and moderation.
- Substitution handing conversations over.
- Restore round trip, id gaps and private-thread restore rules.
- Formatted content.
- Pilot seeding.
- Conversation identities per workspace, and search records.

## Verification

- `reference:test` passed 220/220. Reference typecheck, `eslint apps/reference`, Prettier (`--end-of-line auto`) and `reference:design` (0 violations) passed.
- Full `reference:browser` passed 12/12 (`BRENTWOOD_REFERENCE_PORT=4194`). An earlier full run failed once in `blank-slate-institution` at a slice 20 step that read the Class setup's curriculum choices before the setup page had rendered; that step and the site-choice read after it now wait for the page, and the journey then passed three consecutive runs and the full suite.
- `docs:check` and `docs:test` passed.
- GitHub CI was not observed: `gh` is not installed and the GitHub MCP connector fails authorization.

## Not covered

- The distributed Class has no conversations; its facilitator and roster are not yet a conversation scope.
- Message attachments, and dates (posts show "Date unavailable", as before).
