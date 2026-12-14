# Reference foundations slice 26: the intermittent mini-player failure — 2026-12-14

## Baseline

Continued from `d70d6045` on `main`. `learner-dashboard-and-workspace-primitives` intermittently timed out waiting for `[data-mini-player="true"]`. A clean batch of 10 sequential runs of that journey failed 3 times.

## Investigation

The test scrolled once so that 55% of the recording was hidden, and waited for the pinned player. Temporary diagnostics (removed before commit) found two independent causes.

1. **Component defect (`LearnerClassPage`):**
   - Unpinned, the recording anchor holds the video with its chapters and transcript (about 812 px at 1280 × 640). When pinned, only the video's `aspect-video` box (about 510 px) stayed in the flow, so pinning shortened the page by about 300 px.
   - Near the end of the page the browser clamped the scroll position to the new maximum (observed `scrollY` 714 = 1354 − 640). That moved the anchor back under the unpin threshold, so the player unpinned, the page grew again, and the player could stay unpinned.
   - Instrumenting `scrollTo`, `scroll`, `scrollIntoView` and `focus` recorded no programmatic scrolling; the movement came from the clamp alone.
   - The code comment said the anchor "retains its full-size footprint"; it did not. A learner scrolling near the end of a lesson would see the same flicker.
2. **Test race:** after the viewport change and `scrollTo(0, 0)`, the player could still be pinned from the previous viewport for a frame, before the component recomputed. The test's wait accepted that stale pin, did not scroll, and then the player correctly unpinned at the top.

## Implemented

- `src/components/workspace/learner-class-page.tsx`: while unpinned, the component records the media container's height (also observed with the existing `ResizeObserver`); while pinned, the anchor keeps that height as its minimum. Pinning no longer changes the page length. A patch changeset (`.changeset/learner-class-mini-player-footprint.md`) records the behavior change.
- `apps/reference/browser-test.mjs`:
  - The journey waits for the player to settle unpinned at the top.
  - It then scrolls until the player pins, using the component's own geometry (the header counts only when sticky) and a target of 75% hidden, clear of the 0.5 pin threshold and its 0.4 hysteresis. The scroll is re-applied while layout settles.
  - New assertions: once pinned, the anchor holds a reserved height, and the player is still pinned two animation frames later.

## Verification

- `learner-dashboard-and-workspace-primitives`, sequentially: 15 of 15 passed after both corrections (before: 3 failures in 10). During diagnosis, some runs collided with a leftover batch on the same port; those runs were discarded and not counted.
- Storybook `src/reference/learner-class-page.stories.tsx`: 14/14 passed. Library typecheck, ESLint and Prettier (`--end-of-line auto`) passed for the changed files.
- `test:unit` passed 701/701 and `reference:test` 218/218; `reference:design` reported 0 violations. Full `reference:browser` passed 12/12 (`BRENTWOOD_REFERENCE_PORT=4194`).
- `docs:check` and `docs:test` passed.
- GitHub CI was not observed: `gh` is not installed and the GitHub MCP connector fails authorization. The full `npm run check` (including the documented performance-only size failures) was not run.

## Not covered

- Pinned-player behavior at other adaptation widths, and visual review of the pinned state, were not re-captured.
