# December 27 — capture waits for deferred content

Repair of an unstable foundation screenshot on red main `6b5a95b1`, at the product owner's request. Capture script only: no component, story, budget or package change.

## Meaningful changes

- **Symptom.** Main run on `6b5a95b1` reported `announcement-compose-320.png` as changed by 4.23% although nothing in that view had changed.
- **Cause.** The formatted text editor is a deferred module. The dialog is ready before the editor arrives, so the capture sometimes photographed the "Loading" placeholder in its place.
- **Fix.** `scripts/capture-foundation-review.mjs` waits, just before every screenshot, until no visible status says "Loading". It applies to all views, so a view that gains a deferred feature needs no wait of its own. A view stuck loading now fails the capture instead of being photographed.

## Verification

- Before: 45 identical captures at 320px gave three different images. The placeholder image differed from the loaded one by 4.19% of pixels, in line with CI's figure.
- After: 36 captures at each of 320, 390 and 1440px were byte-identical per width.
- A survey of all 158 views at 320px found a loading status at capture time in three (`announcement-compose`, `discussion-moderation`, `image-assets`) and in none once settled, so the general wait hides no intended loading state. The other two already had their own waits.
- The main run of `da114a6` reported `announcement-compose` at 390 and 768px as changed by 7.64% and 6.96% against baseline 52057220179. Comparing the placeholder with the loaded editor locally gives the same two figures, so the baseline held the placeholder. The owner approved both views in chat on 2026-12-27, recorded in the visual ledger.

## Remaining work

- `recorded-learning` also varies between identical captures. It is a separate cause, [fixed separately](2026-12-27-stable-recording-captures.md).

## References

- `scripts/capture-foundation-review.mjs`
- [Chart label measurement](2026-12-27-chart-label-measurement.md), which first recorded this instability
