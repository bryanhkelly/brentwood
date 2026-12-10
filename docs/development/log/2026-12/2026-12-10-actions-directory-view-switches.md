# ACTIONS directory view switches — 2026-12-10

## Meaningful changes

- `SegmentedControl` gains `display="icon"` for exclusive choices shown as icons; labels remain the accessible names and every option must supply an icon.
- `FilterBar` directory views and `PeopleDirectoryPage` list/card views migrate from paired `aria-pressed` Buttons to `SegmentedControl`, removing two local implementations of the same exclusive view pattern.
- Stories and SSR tests updated as listed in the [ACTIONS specification](../../work/ACTIONS.md#exclusive-directory-view-switches). The integration repair log no longer presents the deprecated save alias as guidance, which had failed `naming:check` at `13fbdb7d`.

## Verification

Local, Windows, Node 24.10.0: `lint`, `format:check`, `naming:check`, `typecheck`, `test:unit` (599 tests), `test:foundations`, `docs:check`, `build`, `test:publish`, `test:package`, `reference:design`, `reference:build`, `reference:browser` (Chromium) and the full `test:storybook` suite (155 files, 623 tests, Chromium) passed. `test:size`: whole library 186.5/150 kB (186.3 before this slice), Button 14.6/16 and core controls 25.1/28 kB.

CI at `13fbdb7d` passed all five browser configurations. `reference:browser` timed out at `browser-test.mjs:2437` waiting for the learner's unavailable-assignment message for a just-saved draft. The same journey passed at `d515fb91` in CI and twice locally, so the failure is intermittent; the assertion is kept and needs root-cause investigation under REFERENCE-ACCEPTANCE alongside issue #52.

## Remaining work

Exact-revision CI, rendered review of the icon cells at narrow widths and in RTL, and independent review. Remaining `outline-selected` consumers stay with their registered owners (issue #51).

## References

- [ACTIONS specification](../../work/ACTIONS.md)
