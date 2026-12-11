# Lists, rows and tables

LISTS-TABLES implementation. Status: candidate, not closed. Visual changes await owner approval and closure needs an independent reviewer's record against the exact revision.

## Contracts

- `RecordList` / `RecordRow`: title, lead image or icon, context, detail, status, actions and extra content in one order. A row without actions opens as a whole; a row with actions opens by its title.
- `EntityIdentity`: photo or initials, name and detail. One link covers the photo, so assistive technology meets the record once.
- `DirectoryTable`: row headers, native checkboxes, sticky header, number alignment, pinning with selection, and `narrow="stack" | "scroll"`.
- Internal: `RecordCommand` (a row command named with its record) and `window-state.ts` (one mapping from reported state to loading, error and restricted presentation).

## Migrated

- Lists: status timeline, dashboard queue, dashboard timeline and preview list, learning activity, selected entities, version history, change comparison, evidence, schedule exceptions, weekly agenda, upcoming events, onboarding checklist, profile connections, profile lists, readiness, recipient consent, attachments, background operations, account settings directory.
- Identity cells: people, product directories, administrative records, enrollment, staff instruction, collaboration, registrar, program administration, learner records.

## Deleted

- Every hand-written row in the modules above, the Radix checkbox styling in the table, `rowActionLabel`, `deselectRow`, `deselectPage`, and five copies of the window-state type.

## Left to their owners

- Notification feed and message reading view: COMMUNICATIONS. Column order settings: FORMS. Month and availability grids: CALENDAR. Report, heatmap and geographic tables: INTELLIGENCE.

## Evidence

- Stories: `record-list.stories.tsx` (row anatomy, narrow rows, 48-row roster, stacked roster, comparison scroll) and the updated directory table stories.
- Enforcement: `tests/foundations.test.mjs`, with positive and negative cases and exemptions that fail when stale.
- Size: patterns entry 157.5 of 160 kB. The whole library is 191.7 kB against its unchanged 150 kB budget and still fails.

## Open

- Owner visual approval; API review of `RecordList`, `RecordRow` and `EntityIdentity` by someone other than the author; independent closure review.
