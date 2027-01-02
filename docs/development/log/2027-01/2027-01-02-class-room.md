# Class tools in the meeting room

The product owner approved the teacher, learner and room class screens from pictures ("images approved").

## Meaningful changes

- `MeetingRoom` takes side panels, an activity everyone looks at together, a raised hand, a note under the title and its own leave label. On phones with panels, People moves to the header.
- `ClassRoomActivity` shows a question with the viewer's own answer, or the counts once the teacher shows them. `ClassRoomActivities` and `ClassRoomAttendance` are the teacher's panels. Ending the class asks first. An absence asks for a reason; being present does not.
- `ClassroomScreen` is the screen at the front of a room: the activity, the teacher and the people online, without controls.
- The meeting window and the class panels load when somebody opens a meeting, so the pages that lead to one do not carry them.

## Verification

- Every static, unit, type and reference-application check in the workflow, the build and the size limits pass locally. The five class and five meeting stories pass in Chromium with accessibility checks.

## Remaining work

- Becomuna adopts these in its class pages. Reactions, captions and background blur are later.

## References

- [Meeting room](2027-01-02-meeting-room.md)
