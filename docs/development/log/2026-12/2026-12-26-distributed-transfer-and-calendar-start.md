# December 26 — distributed Class transfer, calendar start and line endings

Revisions `349905a706d24a180374776a0ac46bc63292becb` (line endings), `a35a785b5de00a6306b346fc11717bf095d83b74` (calendar) and the commit that adds this entry (transfer walk).

## Changes

- **Transfer walk.** Closes the gap left by [the correction and withdrawal slice](2026-12-14-reference-distributed-reopen-withdraw.md). In `cross-workspace-learner-journey`, local registration reopens, Danielle Mitchell registers again and transfers to Understanding IRA Rollovers. The destination opens as a new enrollment, the distributed Class no longer lists her, her history shows both the withdrawal and the transfer, and national reporting shows 2 registrations. No application code changed.
- **Calendar start.** Month cells and the selected date each calculated where a new event starts. Both now use `dayStartMinute` in `calendar-span.ts`, which is internal. One visible difference: when today has no hour left, **Add appointment** is hidden; before, it was shown and did nothing.
- **Stories.** `PastHoursToday` and `NoHoursLeftToday` are the first to pass `nowMinute`.
- **Line endings.** `.gitattributes` checks files out with LF. Windows checkouts with `core.autocrlf` previously failed `format:check` on 1,297 files. Prettier also skips the machine-local `.claude` directory. No tracked content changed.

## Verification

- Full `reference:browser`: all 14 journeys passed.
- Storybook interactions: 1,108 of 1,108 passed.
- Lint, format, typecheck, page contracts, reference pages, design and state tests, naming, foundations, unit, build, `test:publish` and `test:package` passed.
- `test:size` still fails the whole-library, domain and analytics budgets, the known exception under WS-ECOSYSTEM-STABILIZATION.

## Remaining work

- The reference application uses a fixed demonstration date and does not pass `nowMinute`.
- Exact-revision CI, independent review and owner visual review remain.
