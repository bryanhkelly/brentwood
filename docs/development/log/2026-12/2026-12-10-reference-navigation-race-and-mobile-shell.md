# Reference navigation race and mobile shell wrapping — 2026-12-10

## Meaningful changes

- Reference app: the hash-change handler read `location.hash` instead of the event's own `newURL`. When two navigations landed before React rendered, the intermediate route was skipped, so its persona never applied. A teacher persona then kept draft and unreleased-grade access on learner routes. Each hash change now applies its own route in order. This is the cause of the intermittent `browser-test.mjs:2437` timeout and of issue #52's "unreleased grade feedback visible to guardian" failure at the family-then-learner step: a test-timing race in the fictional reference, not a visibility rule defect.
- `browser-test.mjs` adds a deterministic regression check (two synchronous hash changes from the teacher draft to the learner route) and, on any failure, saves `artifacts/reference-application/failure.png` and logs the URL, persona and visible text.
- `ProductShell`: below 640 px the context area's flex basis was a fixed 6rem, so the workspace name truncated ("National worksp…") rather than the account wrapping. It now sizes from its content, so the bar wraps only when the full context does not fit; 640 px and wider are unchanged. The existing foundation visual check ("Cramped product top bar") caught this at `65d2ce05`, the first main run in this period to reach that step.

## Verification

Local, Windows, Node 24.10.0. The new regression check failed against the pre-fix build (persona `teaching` on `/learning/assignments/a4`, line 2447) and passed twice with the fix; the complete reference suite passed in both runs. Of four pre-fix full-suite runs, three passed and the fourth failed only at the new check. `review:foundation` captured 765 screenshots with no capture or runtime errors; `product-shell-390` shows the full workspace name with the account on a second row, `product-shell-768` keeps one row. ProductShell stories (9 files, 41 tests), `lint`, `format:check`, `typecheck`, `reference:design` and `reference:test` passed.

## Remaining work

- Exact-revision CI. Independent review of both changes.
- Issue #52 can be closed by the REFERENCE-ACCEPTANCE owner once CI confirms; the grade-release assertion is unchanged.
- Every `product-shell` capture shows a focus outline around the main region after page arrival; PHYSICAL-LAYOUT/HEADERS should confirm whether that is the intended arrival focus treatment.

## References

- [ACTIONS specification](../../work/ACTIONS.md)
- [PHYSICAL-LAYOUT specification](../../work/PHYSICAL-LAYOUT.md)
- [REFERENCE-ACCEPTANCE specification](../../work/REFERENCE-ACCEPTANCE.md)
