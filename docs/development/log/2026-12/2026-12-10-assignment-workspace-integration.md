# Assignment workspace integration repair

`b9b255f0` was written without a local build and left main red: the reference app did not compile, four files were unformatted, and two reference journeys failed once it compiled.

- Typed the recovered grade binding in `assignment-state.ts`; formatted the four files.
- Restored the instructor's "Back to calendar" link beside "Back to assignments". The redesign had removed it for staff, which broke the existing calendar round trip.
- Two test races: the journey now waits for the assignment reader to unmount before matching a title it repeats, and surface checks wait two frames after a viewport change. The exact gutter assertion is unchanged; the settled mobile gutter measures 12px.

`7992fa26` (PHYSICAL-LAYOUT) also added a story that failed in compact density because it required equal button tops. It now requires a shared row, and still fails against the previous footer.

The rendered desktop and mobile review that `b9b255f0` asks for is still outstanding.
