# Meeting room

Base revision: `32c430e7`. The product owner held a first live meeting in Becomuna, asked for an interface "like any other zoom/teams/google meet", and approved the meeting room from desktop and phone pictures on January 2 as the shared base for meetings and classes.

## Meaningful changes

- `MeetingRoom` and `MeetingRoomPreview` ship from `@becomuna/brentwood/pages`: a full-window live meeting and the step before joining. They draw what the application gives them; the connection, who may join and the media stay with the application.
- The meeting covers the window above the page it was opened from. What is behind it cannot be reached until it closes, and focus returns to where it was.
- People see their own picture mirrored. Live pictures fill their frame through one shared rule; `MediaImage` still owns stored images.
- The reference application opens a simulated meeting at `/meetings/planning`.
- The foundation routing record counts the new file's spacing literals.

## Verification

- Every static, unit, server-render, type and reference-application check in the workflow, the build, the size limits (Pages 298 of 301 kB), the five stories in Chromium with accessibility checks, and the meeting-room and page-patterns browser journeys pass locally.
- Becomuna's video component was run against this build and a local LiveKit server with two browsers: each heard and saw the other by name, and a shared screen, muting, stopping video and leaving all reached the other side.

## Remaining work

- Class tools inside the meeting, a projector view and a learner's phone view in the room need the owner's approval first.
- The pages entry has 2.6 kB left.

## References

- [Page catalog](../../../product/page-catalog.json)
