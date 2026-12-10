# ACTIONS menu command boundary — 2026-12-09

## Meaningful changes

- Retain the current main foundation changes and the repaired disabled-link story.
- Keep popup commands outside Toolbar's roving focus ownership. Support keyboard opening at either enabled edge of DropdownMenu and correct fallback focus for menus with no available command. Reset typeahead when opening.
- Exercise the existing menu and toolbar contracts together in the enterprise interaction story, including a disabled destructive command and Escape restoration.

## Verification

Source baseline: `d033ed9ed0425c79e01f35bd620c602ee41464b6`. Prior ACTIONS [CI run 48339210879](https://github.com/bryanhkelly/brentwood/actions/runs/48339210879) failed lint (a story wrapper click handler since corrected on main), reference browser and performance; all five browser jobs passed. This checkpoint requires fresh CI, rendered evidence and independent verification; no local execution or visual approval claimed.

## Remaining work

Complete the action hierarchy, placement, consumer migration and deletion inventory against accepted FOUNDATIONS. Existing package budget, reference-browser and independent acceptance gates remain open. No new public exports, tokens, layout overrides or package pin changes.

## References

- [ACTIONS specification](../../work/ACTIONS.md)
- [Engineering governance](../../../ENGINEERING-GOVERNANCE.md)
