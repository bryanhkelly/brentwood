# PHYSICAL-LAYOUT split pane — 2026-12-10

## Meaningful changes

- MasterDetailWorkspace's geometry moves from viewport Tailwind tracks, a separate 1280px media block and a viewport check in JavaScript to one container-query split pane in `src/styles.css`: stacked by route mode, two panes from 44rem, three from 60rem, queue widths from 64rem, bounded conversation height.
- One queue scale independent of navigation; split navigation tokens `--split-navigation-min/max`.
- Pane-width controls in the split pane and StudioLayout appear only where their widths apply.
- New guard in `test:foundations` against viewport-breakpoint fixed-width region tracks, proven to catch the previous MasterDetailWorkspace code.
- Layout Lab split-pane stories, one workspace per story.

## Verification

Local, Windows, Node 24.10.0: the split-pane lab in LTR and RTL (7 tests each), the 20 stories that render split panes, studios, communications, assistants and staff instruction pages (95 tests), `test:foundations` (184), and the full suites recorded with the commit.

## Remaining work

Rendered review across 320–2560px of the migrated pages; OperationalRecords' layout picker (FORMS); visual changes to messaging and queue captures need owner approval in the pixel gate; independent review.

## References

- [PHYSICAL-LAYOUT specification](../../work/PHYSICAL-LAYOUT.md)
