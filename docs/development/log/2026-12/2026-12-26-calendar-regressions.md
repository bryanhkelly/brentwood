# December 26 — calendar regressions on main

Main `7d6a26559fbcaa16c6f50da836de7746c581b586` failed package acceptance and three reference journeys after the calendar day-plus and recommendation changes. This revision repairs both.

## Changes

- `calendarDayStartMinute` moves from `calendar-views` to the internal `calendar-span` module. It had become a public export by accident, which the frozen export check refused. The calendar page now uses it instead of its own copy of the same rule. Behavior is unchanged.
- The reference journeys follow the approved calendar forms: Date, Start, Duration and End time in the event drawer, the drawer's own Add appointment button, and month chips that also name their calendar.
- The reference browser check uses the shared Chromium launch options, so `BRENTWOOD_CHROMIUM_EXECUTABLE` applies to it as it does to every other browser check.

## Verification

- Lint, typecheck, unit, foundation, naming, page-contract, documentation and package acceptance checks passed locally.
- The three failing reference journeys (blank-slate-institution, public-community-and-sign-in, cross-workspace-learner-journey) passed locally against a rebuilt reference application.
- The remaining reference journeys and the Storybook suite were still running when this entry was first committed; their results are not claimed here.

## Remaining work

- `test:size` still fails: whole library 192.4/150 kB, Domain 95.5/68 kB and Analytics 77.8/63 kB gzip. The budgets are unchanged. See `docs/OPEN-GAPS.md`.
- The visual comparison still needs the owner's approval of changed discussion-moderation, program-profile and profile-layout views, as reported by run 51939274324.
