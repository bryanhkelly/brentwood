# Stable announcement editor and recording captures

Date: 2026-12-27. Product-owner directed. Revision: the commit that adds this entry.

`announcement-compose` and `recorded-learning` changed between identical captures and could fail the visual comparison on any commit. Main run 52059178041 failed on `announcement-compose-320` alone.

## Causes

- `announcement-compose` was captured once its dialog was visible. The announcement editor loads lazily after that, so some captures showed "Loading".
- `recorded-learning` and `learner-class-pilot` were captured once the video had metadata. The first frame and the browser's own loading spinner came later.
- Opening the recording left the pointer on the player, which changes the controls the browser draws.
- A full-page screenshot resizes the page and makes the browser redraw those controls. Waiting on a picture of the player alone therefore did not settle the saved image.

## Meaningful changes

- The capture script waits for the announcement editor, as it already did for `discussion-moderation`.
- For the two recording views it moves the pointer away, waits for the first frame, then waits until the full-page screenshot has stopped changing for about a second. It fails if that takes 20 seconds.
- Other views, components and stories are unchanged. Nothing was approved or quarantined.

## Verification

- Before: 15 captures at each of five widths gave two images for `announcement-compose` at 320, 390 and 768, and four to six images at every width for `recorded-learning`.
- After: 20 captures at each of five widths were byte-identical for `announcement-compose`, `recorded-learning` and `learner-class-pilot`.

## Remaining work

- The current baseline may hold an in-between state of these views. Any resulting difference needs the owner's visual approval.

## References

- [Visual review checklist](../../../VISUAL-REVIEW-CHECKLIST.md)
- [Chart label measurement](2026-12-27-chart-label-measurement.md)
