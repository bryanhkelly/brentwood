# Activity types

The owner asked for semantic activity icons, then approved the placement and the public API addition: one core contract, with the calendar as its first consumer. See the DECISIONS entry of the same date.

- `src/components/ui/activity.tsx` maps thirteen activity types to one icon, one localized name and a fallback color. Public: `ActivityIcon`, `ActivityLabel`, `ActivityType`.
- Adopted in month, compact month, week, time grid, agenda, calendar filters, upcoming events and event details. Entries without `activity` keep their previous presentation, except for the accessible name below.
- Differences from the proposal: study group, conference and observance were added because the calendar already shows them. Class session uses the existing class icon because the graduation cap means program. Quiz uses a question document because the checked document means evidence. Sizes are the existing icon sizes.
- Accessibility: timed month entries showed their start time but omitted it from their accessible name (WCAG 2.5.3). The visible text now names them; the activity type is their description.

Not included: dashboards, My Learning and notifications. The reference data has no online sessions, quizzes, office hours or milestones, so those types appear only in stories.

Intended visual changes: calendar views, and the product iconography gallery, which lists nine more icons. These need owner approval. API review by someone other than the author is outstanding.
