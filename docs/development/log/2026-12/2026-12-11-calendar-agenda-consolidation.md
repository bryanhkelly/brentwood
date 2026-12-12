# Calendar agenda consolidation — 2026-12-11

CALENDAR implementation slice. Status: candidate, not closed. Source revision: `10abca6771162eb86bd44f70689ff8cef9f4691e`. Recovered the existing calendar architecture integrated by PR 44 at `f7812a2ba62a39a3876a76f5d87b6d55126e8223`; did not create another calendar engine or change the production package pin.

## Canonical contracts and ownership

- `AgendaList` owns chronological activity rows for full and compact agendas: explicit date, localized `timeLabel`, activity identity, optional source/date context, status, `recordHref` and detail actions. It reuses `RecordList` / `RecordRow` and `CalendarEventPreview`.
- `WeeklyAgenda` retains date selection and groups range entries beneath localized date headings. `UpcomingEvents` is the canonical panel wrapper, not another row renderer.
- Dashboard page props consume `ScheduleEntry` directly. Assignment deadlines retain explicit due labels and are not given fabricated start times. Application-owned recurrence, conflict, authorization and persistence rules remain outside the components.

## Migrated consumers

Seven direct agenda consumers now render `AgendaList`: calendar/agenda collaboration pages, learner, guardian, teaching and site-leader dashboard pages, the adult-learning rail and the independent-educator experience. Their reference projections and stories were migrated with them.

The reference schedule projections for administration, facilitation and staff also supply `ScheduleEntry.date`, `timeLabel` and `recordHref`. Learner, guardian, teaching, facilitator, site-leader, independent-educator, adult/older-adult and contextual agenda fixtures use the same contract. `practiceMeetings()` retains an ISO date for this projection.

## Deleted contracts

Removed seven deprecated public contracts: `CalendarMonthGrid` → `MonthCalendar`; `CalendarWeekGrid` → `WeekCalendar`; `ScheduleWeek` → `WeeklyAgenda`; `TimezoneField` → `TimeZoneField`; `TimezoneOption` → `TimeZoneOption`; `DashboardTimeline` → `AgendaList`; and `TimelineEntry` → `ScheduleEntry` (`time` → `timeLabel`, `href` → `recordHref`, plus required `date`).

No compatibility aliases remain. `scripts/component-names.mjs` intentionally retains old-name migration mappings; those are not public exports. `scripts/baselines/approved-breaks.json` records every removal with source `10abca67`. GitHub code search found no uses in Becomuna main `42c74ca162d8c0083ec8b2b2414a3e9bd59a4c9a`.

## Enforcement and functional evidence

- `tests/calendar-practice-boundaries.test.mjs` scans every production TypeScript source under `src` and `apps/reference` for all seven retired names, checks all seven direct consumers for `AgendaList`, and exercises positive and negative fixtures. It runs in `test:foundations`.
- Catalog generation permits a migration-only legacy name with no export only when the approved-breaks ledger records that exact removal and replacement. Installed-package smoke validates every canonical target and any aliases that remain.
- `CompactActivityAgenda` proves the record link, an explicit due-date label and detail interaction. Existing schedule stories retain date and tab keyboard coverage. Calendar journeys retain view switching, previous/next/Today, details, record round trips, creation/editing, filtering and lifecycle coverage.
- `home-personas` retains explicit agenda assertions for student/adult/older-adult homes, miniature-month date selection where present, and an agenda-or-schedule fallback for other action-first homes. The wide-rail test selects `[data-dashboard-primary]` rather than the focus row.
- The visual capture's progress-value geometry assertion allows the intentionally progress-free learner home while still rejecting clipping whenever progress values exist. Integrated learner stories retain the upstream enrolled-card percentage/progress-bar coverage; this calendar slice does not weaken concurrent media assertions.

## Final verification on the integrated source

These results supersede the earlier pre-integration runs. The source base is `10abca6771162eb86bd44f70689ff8cef9f4691e`, including the concurrent media, communications, discovery, questionnaire and editorial changes.

- `npm run check` passed documentation structure, 6/6 documentation tests, lint (zero errors and the two existing analytics hook warnings), formatting, naming, 219/219 foundation tests, 674/674 unit tests across six files, typecheck, library/catalog build with 694 named exports, and package publication checks. It then stopped at `test:size`; the exact failures are recorded below.
- `npm run test:package` passed separately with 694 exports, 345 values, 331 frozen values, 324 frozen types, 14 analytics values and 25 analytics types: public API partitioning, SSR, declarations, compiled styles/fonts, production consumer bundling, and installed-browser keyboard/layout behavior at 320 and 1280 pixels.
- `npm run build-storybook` passed. `npm run test:storybook` passed all 170 files and 716 tests.
- `npm run reference:build` passed with 2,437 transformed modules. `npm run reference:design` reported zero direct violations and zero inherited fixture findings. `npm run reference:test` passed all 164 tests.
- `home-personas`, `learner-dashboard-and-workspace-primitives`, and `cross-workspace-learner-journey` passed in 14, 28 and 79 seconds respectively. They ran against the fresh reference build on a temporary isolated preview port because another local preview interrupted port 4174; only the port changed, all product assertions remained unchanged, and the temporary harness was deleted. The cross-workspace journey included calendar views, records, creation/editing, filtering, lifecycle and Launch Studio readiness. Unselected reference journeys are not claimed by this targeted run.

`npm run test:size` retains the approved limits and fails as follows. No budget was raised or weakened.

| Measurement     | Initial gzip  | Budget        | Result                     |
| --------------- | ------------- | ------------- | -------------------------- |
| Whole library   | 207,252 bytes | 150,000 bytes | Fail, 57,252 bytes over    |
| Core entry      | 50,648 bytes  | 49,500 bytes  | Fail, 1,148 bytes over     |
| Patterns entry  | 173,612 bytes | 160,000 bytes | Fail, 13,612 bytes over    |
| Domain entry    | 82,515 bytes  | 68,000 bytes  | Fail, 14,515 bytes over    |
| Analytics entry | 61,542 bytes  | 63,000 bytes  | Pass, 1,458 bytes headroom |
| Button only     | 14,624 bytes  | 16,000 bytes  | Pass, 1,376 bytes headroom |
| Core controls   | 25,400 bytes  | 28,000 bytes  | Pass, 2,600 bytes headroom |

Analytics also retains its less-than-5% headroom warning.

## Rendered evidence

- `artifacts/foundation-visual-review/`: 53 passing captures for the schedule archetype and learner home at all nine governance widths, plus guardian, teaching-command-center, site-leader, calendar month/week/agenda product pages and the month component at 320, 390, 768, 1280 and 1440 pixels. Every result has zero document-level overflow and no runtime error. Narrow rows also remain covered by the existing `RecordList` narrow-container story.
- `artifacts/reference-application/`: the three affected journeys produced home, calendar, record and cross-workspace review evidence. These are generated artifacts, not committed baselines or visual approval.
- `artifacts/adaptation-review/`: all 141 adaptation views passed. This includes learner home and schedule in dark, compact, enlarged-text, text-spacing, forced-colors and RTL conditions at the harness's desktop/mobile widths. There was no document overflow, no clipped fixed-height text in text-spacing views, and no missing forced-colors keyboard outline in the sampled controls.
- The current mobile schedule, desktop product agenda, desktop learner home, dark mobile learner home and RTL schedule images were manually spot-checked. Date controls, activity rows, record context, actions and reading order remained coherent and contained. Formal visual approval and real-assistive-technology review remain independent.

## Remaining gates

- Independent exact-revision architectural, functional, accessibility and rendered-quality review is required. Automated axe checks are not a real screen-reader pass; actual Safari/iOS and assistive-technology review remain manual gates.
- Integration-owner acceptance, exact-revision CI, visual-change approval and downstream compatibility remain open. Do not retire the CALENDAR intake on this implementation slice alone.
- The foundation routing record still assigns 26 pre-existing findings to CALENDAR. This slice does not claim to clear those or every scenario in the assignment-wide acceptance inventory.
