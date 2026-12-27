# December 27 — popovers and menus stay hidden until placed

Revision: the commit that adds this entry, on top of `08d334e7ad29ce8c02dcedeaa54dd9b54dca8ad3`.

## Meaningful changes

- **Symptom.** The `verify` visual comparison intermittently reported `contextual-help-1440.png` as changed by 0.58–0.59% on unrelated commits: main runs 51387354956, 51991294513 and 52045546087.
- **Cause.** The browser shows a popover as soon as its trigger is clicked, but reports it in a `toggle` event queued as a later task. `usePopoverLayer` placed the layer only in that event, so for a moment the popover was open and unplaced at the viewport's top-left corner (0, 0). The capture waits for the dialog to be visible and inside the viewport; (0, 0) satisfies both. A screenshot taken in that gap showed the help panel in the corner. Users could see the same flash.
- **Fix.** `hideUntilPlaced` in `src/components/ui/floating.ts` hides the layer on `beforetoggle`, and `trackFloating` reveals and places it in one step. `Popover`, `HelpPopover`, `DropdownMenu` and `OverflowMenu` use it. Tooltip already places itself synchronously. The capture script is unchanged: its existing visibility wait now cannot pass before placement.
- It uses `display`, not `visibility`. Under reduced motion every element has a 0.01 ms transition, so a just-revealed `visibility` still computed as hidden and focus did not enter the popover.
- The `Interactive` tooltip story now asserts that the popover is not shown when it opens, then is placed and takes focus.

## Verification

- Before the fix, 1 of 25 local captures at 1440 passed the capture's waits while the popover was still at (0, 0) with focus on the trigger. Its screenshot happened to catch up.
- Delaying the `toggle` event before the fix forced the bad frame every time. `review:compare` measured it at 0.59% of pixels at 1440, the figure CI reported. With the fix the same delay gives the correct image.
- After the fix, 60 captures at 1440, 15 at 1440 with the CPU throttled six times, and 25 at 1280 were byte-identical per width, and identical to a correct capture from before the fix.
- The new story assertion fails without the fix.
- Passed locally: `docs:check`, `docs:test`, `pages:contracts`, `lint`, `format:check`, `naming:check`, `test:foundations`, `test:unit`, `typecheck`, `build`, `test:publish`, `test:package`, `build-storybook`, and 1,115 of 1,115 Storybook interactions.
- `test:size` still fails for the whole library, domain and analytics, the known exception under WS-ECOSYSTEM-STABILIZATION.

## Remaining work

- The failing runs' own screenshots were not inspected: the session's network policy blocked GitHub's artifact storage. The match to CI rests on the reproduced state and its pixel ratio.
- `contextual-help-1440` was neither approved nor marked unstable. Other views reported by the same runs are separate.

## References

- `src/components/ui/floating.ts`, `src/components/ui/popover.tsx`, `src/components/ui/menu.tsx`, `src/components/ui/tooltip.stories.tsx`
- [Interaction contracts](../../../INTERACTION-CONTRACTS.md)
