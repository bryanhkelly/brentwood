# December 22, 2026 — Online meeting pattern

Becomuna composed the online meeting of events and appointments itself from Panel, Field, Switch, Notice, RecordList and StatusBadge in four application components. The owner asked for one shared Brentwood component. This adds it as a pattern that Becomuna renders through the existing page slots (`EventProfilePage` `overviewContent` and Online tab, `PersonalCalendarEventPage` `meetingLink`).

## Meaningful changes

- [`online-meeting.tsx`](../../../../src/components/workspace/online-meeting.tsx) adds five public components:
  - `OnlineMeetingPanel`: the meeting as the people taking part see it. Its `meeting` view is `none`, `link` (Join meeting, new tab), `room` (the application's live room through the `room` slot) or `waiting` with a reason Brentwood words. `recording` shows the recording notice before the room or waiting notice; `recordingControl` gives organizers Record and Stop recording, with its own optional `pending`. Where setup lives in the panel (appointments), `onAdd`, `onRemove`, `waitingRoom` and `participants` sit there too; `onSetUp` points elsewhere.
  - `OnlineMeetingSettings`: how people join (none, Becomuna video, a link with https validation), with the reason Becomuna video is unavailable (`organization-off`, `connected-service`), and for Becomuna video the waiting room, recording, recordings and people through slots. The draft follows a saved change.
  - `OnlineMeetingParticipantList`, `OnlineMeetingRecordingList` and `OnlineMeetingRecordingNotice`.
- Registered in the patterns entry, the public API freeze (5 values, 13 types), component usage and guidance, and [COMPONENT-GUIDANCE](../../../COMPONENT-GUIDANCE.md).
- [Stories](../../../../src/components/workspace/online-meeting.stories.tsx) under "07 Product pages/Shared/Online meeting" with interactions for every state: no meeting, link, room recorded, organizer records, every waiting reason with Ask to join, an appointment owner adding and removing, link validation, a connected service, Becomuna video with the lists, and empty lists.

- Host-only recording, at the owner's decision on the recording work: `recording` is `{ mode, host }`, `recordingControl` offers Record only the host or Record only me (`host`, `recordsSelf`), Record whole meeting (`canRecordMeeting`) and `onStart(mode)`; the notice says only the host is recorded; recordings carry `mode` and `recorded`. `OnlineMeetingRecordingStatus` exports the recording region for class sessions; `OnlineMeetingPanel` gains a `recordings` slot for appointment owners. New stories HostOnlyRecorded and both commands in OrganizerRecords.
- `CalendarCreateForm` `organization-event` gains a `meetingHost` slot, rendered after "Who can see it": the meeting host is chosen when the event is created. The calendar story samples it. `OnlineMeetingSettings` gains the same `meetingHost` slot at the top of its Becomuna video panel, for changing the host later.

## Verification

- Typecheck, lint (tracked source), format, docs check and tests, page contracts, naming, foundations (243), unit tests (996), component boundaries (0 violations), build, `test:publish` and `test:package` pass locally.
- The ten online meeting stories pass in Chromium. Rendered review at 1280 and 375 px: settings with lists, every waiting reason, recording.
- The meeting address uses `useFormValidation`: Save stays available, and an invalid address is explained on the field with focus moved to it.
- `test:size` fails as it already does on main (whole library 315 kB against the 150 kB budget); this pattern adds a small part of the patterns entry.

## Limitations

- The live media room stays in Becomuna (`NativeMediaRoom`, bound to LiveKit) and is passed through the `room` slot; it is not part of this pattern.
- Who may join, when the room opens, and whether a meeting is recorded remain Becomuna's decisions; the pattern only presents them.
