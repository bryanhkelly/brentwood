# FOUNDATIONS primitive guards and named SVG colors — 2026-12-10

Developed on `main` at `b87c41eb` (FOUNDATIONS closure candidate) and rebased onto `828475ad`. On `828475ad`, `test:foundations`, `test:unit`, `typecheck`, `format:check`, `docs:check` and `docs:test` were re-run and passed. The heavier checks below ran on `b87c41eb`. The owner directed the session that wrote the [independent review](2026-12-10-foundations-independent-review.md) to fix FOUNDATIONS gaps. Two of its earlier drafts overlapped the integration owner's `b58edb39` and `b87c41eb` and were dropped; they remain only on local branches `backup/foundations-review-e5f19385` and `backup/foundations-review-routing`, and are not proposed. This slice contains only what `b87c41eb` does not cover. The reviewing session implemented it, so a **different reviewer must re-check it**. Branch `claude/foundations-independent-review`; not pushed or merged.

## Meaningful changes

- **ProductIcon size is owned by the icon-size tokens.**
  - Caller `className` now goes through `foundationClassName("ProductIcon", …)`. Size, width and height utilities, and arbitrary width or height, throw as `canonical-icon-size-override`, which the hard gate blocks.
  - Redefining `--icon-size-*` is rejected for every guarded primitive, in both classes and inline styles.
  - Color, visibility and rotation composition remain allowed. No in-repo consumer passes a size.
- **Named SVG colors are literal colors.** The audit's `literal-color` now includes `white` or `black` in SVG color attributes (`fill`, `stroke`, `color`, `stopColor`, `floodColor`, `lightingColor`). This caught `stroke="white"` on the image cropper's crop frame, which now uses `--on-media`.
- **Label** drops a `cva` call that had no variants. Its `VariantProps` type was empty, so its props are unchanged.
- **SettingsList** row rhythm moves from arbitrary child utilities (`[&>*]:py-…`, `pt-0`, `pb-0`) to `.v7-settings-list` rules in the canonical stylesheet, with the same values. The two zero-reset findings it had leave the audit, so [the routing record](../../FOUNDATION-ROUTING.md) now shows FOUNDATIONS with 4 legitimate findings instead of 6.

Audit after this slice: 869 TSX findings: 78 resolved, 65 legitimate, 726 routed, 0 unclassified. The [specification](../../work/FOUNDATIONS.md#closure-record--2026-12-10) closure record still states the `b87c41eb` counts (871; 67 legitimate). The 7 `literal-color` findings are the fixture palette, which the existing `fixture-brand-palette` rule records as legitimate under REFERENCE-ACCEPTANCE.

Not changed, by decision:

- `fixture-brand-palette` is left as recorded. Its values are neutral grays labelled "structural wireframe" rather than a customer palette, so the reasoning may deserve a second look, but the fixture belongs to REFERENCE-ACCEPTANCE.
- The hard gate's scopes are unchanged.

## Verification

Local checks (Windows, Node 24.10.0):

- `npm run test:foundations`: 187 passed. New tests: named SVG color detection; a gate test that includes the icon-size kind.
- `npm run test:unit`: 605 passed. New SSR test: ProductIcon rejects `size-8` and an `--icon-size` redefinition, and keeps composition classes.
- `npm run typecheck`: passed.
- `npm run lint`: 0 errors. The 2 warnings are the existing ones in the analytics-owned `report-workspace.tsx`.
- `prettier --check` on the changed files: passed.
- `npm run audit:foundations`: counts as above.

- `npm run test:storybook`: 157 files, 627 tests passed. `npm run build` and `npm run reference:build`: passed.
- Pixel comparison at 320 and 1280 against a `b87c41eb` baseline built outside the repository: 308 views compared, 4 differ, and all 4 are loading-state timing:
  - `notifications-page-320` and `-1280`: the baseline capture shows the spinner.
  - `learner-class-pilot-320` and `recorded-learning-320`: a 0.11–0.15% spinner frame.

  Views that use SettingsList and ProductIcon are byte-identical.

## Remaining work

These are unchanged from the closure candidate: owner decisions in the pixel gate, including `impact-document-768`; a fresh independent re-review by someone who implemented none of these changes; and integration-owner acceptance. The 150 kB whole-library budget is unchanged and still failing under the existing deferral.

## References

- [FOUNDATIONS specification](../../work/FOUNDATIONS.md)
- [Foundation routing record](../../FOUNDATION-ROUTING.md)
- [Independent review](2026-12-10-foundations-independent-review.md)
- [Colors and guards response](2026-12-10-foundations-review-colors-and-guards.md)
