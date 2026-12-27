# Stable recording captures

Date: 2026-12-27. Product-owner directed. Revision: the commit that adds this entry.

`recorded-learning` and `learner-class-pilot` changed between identical captures and could fail the visual comparison on any commit. `announcement-compose` had a different cause, [fixed separately](2026-12-27-capture-waits-for-deferred-content.md).

## Causes

- Both views were captured once the video had metadata. The first frame and the browser's own loading spinner came later.
- Opening the recording left the pointer on the player, which changes the controls the browser draws.
- A full-page screenshot resizes the page and makes the browser redraw those controls. Waiting on a picture of the player alone therefore did not settle the saved image.

## Meaningful changes

- For these two views the capture script moves the pointer away, waits for the first frame, then waits until the full-page screenshot has stopped changing for about a second. It fails if that takes 20 seconds.
- Other views, components and stories are unchanged. Nothing was approved or quarantined.

## Verification

- Before: 15 captures of `recorded-learning` at each of five widths gave four to six images per width.
- After: 20 captures of each view at each of five widths were byte-identical per width.

## Remaining work

- The current baseline may hold an in-between state of these views. Any resulting difference needs the owner's visual approval.

## References

- [Visual review checklist](../../../VISUAL-REVIEW-CHECKLIST.md)
- [Chart label measurement](2026-12-27-chart-label-measurement.md)
