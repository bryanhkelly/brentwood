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
- ClassroomDisplayPage: strings are now localized, and it adds `title`, `activityTitle`, `join.qr`, `results`, `timer` and `scale="projector"`.
- The new names were added to the public API freeze list, component usage guidance and catalog registries. The stories are in `03 Components/Room supervision`.

Verification (local): typecheck, ESLint on changed files, library build and catalog, `naming:check`, `docs:check` and `docs:test` passed.

`test:foundations` has one failure, `shell-dialog-reset` disposition matches nothing. It is identical on main 4b96fdc, so it is not from this change.

`test:size`: main already fails the whole-library, core, patterns and domain budgets. This slice adds about 3.6 kB gzip to the whole library and 3.8 kB to the domain entry. Its shared strings also move the analytics entry from 62.2 to 63.3 kB, over its 63 kB budget.

`test:package` and `test:storybook` were not run: the environment's Playwright browser build does not match the installed version. No independent review, rendered visual review or exact-revision CI has been done.

Not included: DevicePairingPanel device type, site and category inputs (no consuming API yet). Promoting a new package artifact into Becomuna needs a CI-built candidate.
