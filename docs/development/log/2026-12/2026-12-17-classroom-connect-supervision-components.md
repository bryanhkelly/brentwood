# Classroom Connect supervision components

Added published presentation components for physical-room supervision in Classroom Connect. They were requested by Becomuna (WS-CLASSROOM-CONNECT) to replace application-local roster, release, handoff and device screens. Before this slice, these journeys existed only in the private reference app (`apps/reference/live-room.tsx`).

New domain exports, in `src/components/workspace/room-supervision.tsx`:

- RoomSupervisionRoster: a DirectoryTable of physical presence with check-in, check-out and release row actions. A learner whose caller-resolved `departure` is `release-required` gets a release action, never a check-out action. Adults the owner marks `self` may check out.
- LearnerReleasePanel: chooses an authorized adult and requires a verification checkbox. An empty authorized list blocks release.
- RoomHandoffPanel: request and accept are separate commands. Only `canAccept` (the incoming adult) sees the accept action. Pending, history and counts are owner readback.
- InstructionDeviceTable: site device registry with register and retire commands.
- SessionCountdown: the caller supplies remaining seconds. It has `role="timer"`, announces state changes only, and offers a display presentation.

Changes to existing components:

- ClassroomPromptComposer: `ClassroomPromptDraft` gains a required `title`, matching Becomuna's canonical prompt contract. Fixtures, stories and the reference browser test were migrated.
- ClassroomDisplayPage: adds `title`, `activityTitle`, `join.qr`, `results`, `timer` and `scale="projector"`. Its text stays component-local English, as on main, because moving it into the shared strings put the analytics entry over budget. The new classroom strings are optional in `BrentwoodStrings` until the downstream baseline is promoted.
- The new names were added to the public API freeze list, component usage guidance and catalog registries. The stories are in `03 Components/Room supervision`.

Also removed the stale `shell-dialog-reset` disposition, which matched nothing and was failing `test:foundations` on main 4b96fdc.

Verification (local): typecheck, lint, format, library build and catalog, `test:foundations`, `naming:check`, `docs:check` and `docs:test` all passed.

`test:size`: Analytics is at its budget, 63.0 kB. Main 4b96fdc already fails four budgets: whole library 208.7/150, core 51.3/49.5, patterns 175.0/160 and domain 83.5/68 kB. After this slice they are 212.1, 52.2, 175.8 and 87.1 kB. Those four budgets need an owner decision, either bundle reduction or new budgets. The CI candidate (publish) job cannot run until they pass.

`test:package` and `test:storybook` were not run locally because the Playwright browser builds do not match. No independent review has been done.

Not included: DevicePairingPanel device type, site and category inputs (no consuming API yet). Promoting a new package artifact into Becomuna needs a CI-built candidate.

## Becomuna contract fit

Follow-up, also on main: three changes so the components match Becomuna's canonical API.

- `RoomRosterLearner.departure` is optional. When it is absent, check-out is offered and the departure column is hidden, because Becomuna's roster read does not resolve departure eligibility.
- RoomHandoffPanel adds `takeover`, a direct take-over by the incoming adult with a required reason, matching Becomuna's single handoff command. The request-flow props and counts become optional.
- ClassroomPromptComposer adds `retry`: the draft stays frozen and the button repeats the unconfirmed release.

Checks run: `test:foundations` (244 passed), unit tests (709 passed), lint, format and `docs:check`.

Size: main c6f3a7e was already over the analytics budget at 63.8 kB. This follow-up adds about 0.3 kB to the whole library and the domain entry.
