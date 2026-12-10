# PHYSICAL-LAYOUT available height — 2026-12-10

## Meaningful changes

- `--workspace-available-height` declared once on the product shell; ProductShell's docked support panel, AssistantWorkspacePage's panel mode and ConversationStudio consume it instead of three separate header-offset expressions.

## Verification

Local, Windows, Node 24.10.0, Chromium: 10 affected story files (44 tests, including the new DockedGuidance measurement), `lint`, `format:check`, `naming:check`, `typecheck`, `test:unit`, `test:foundations`, `build`, `test:package`, `docs:check` and `reference:design` passed. Built-story measurement: docked panel max-height 828px at 1440×900 and 728px at 1280×800, equal to the viewport minus the 72px header. The Storybook test browser is narrow, so the wide-viewport branch was verified by that direct measurement, not the story test.

## Remaining work

Analytics report-workspace adoption (INTELLIGENCE); remaining geometries per the [PHYSICAL-LAYOUT specification](../../work/PHYSICAL-LAYOUT.md); independent review.

## References

- [PHYSICAL-LAYOUT specification](../../work/PHYSICAL-LAYOUT.md)
