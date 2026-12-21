# Program and course profiles: attention, readiness, Classes, learners and Intelligence

Date: 2026-12-21. The product owner supplied detail-page designs for programs and curriculum (opened from the Programs and Curriculum library cards) and directed implementing them here and in Becomuna. They are implemented in Brentwood's existing visual language; the design's own styling was not adopted.

## Meaningful changes

- **`ProgramProfilePage`:** optional `attention` (title, detail, optional command) shown first on the overview only; `readiness` (`ReadinessRequirements` items with optional review) for a draft program; `classes` (schedule, location, enrollment) and `learners` (people, Class, enrollment) collections in their own tabs; `intelligence` content in an Intelligence tab, last among the record's tabs.
- **`CourseProfilePage`:** the same `attention`, `readiness` and `intelligence`; `versionNotice` shown above every tab while the viewer reads a version other than the current one, with an optional command back.
- The Intelligence tab is caller-composed content. These pages are in the pattern layer, which cannot import analytics, so stories compose the unchanged public `MetricCard` and `ReportChart`. No analytics-owned file changed.
- Overview no longer needs to repeat collections: each tab shows its own content; attention and readiness appear on the overview only.
- No new public export names; the props types already in the freeze list gain optional members.

## Verification

- `npx tsc --noEmit`, ESLint and Prettier on the changed files.
- Storybook interactions (Chromium, with axe) for both story files: 17 tests pass, including the new Program `Intelligence` and `Draft` and Course `ArchivedVersion`, `Intelligence` and `Draft` stories. A first run caught a heading-order violation in the Intelligence chart; compositions pass `headingLevel="h2"`.
- Rendered review in Storybook at 1440 px and 390 px: program overview with attention, Intelligence tab, Classes collapsing to stacked rows on mobile, draft readiness, and the archived-version notice.
- Full `npm run check` and `npm run test:storybook`: see the commit's CI run; the bundle-size budgets fail before and after this change (known exception).

## Remaining work

- Becomuna supplies real projections for these regions (program record read with Classes, learners and measures; curriculum measures) and adopts the new props on its program, curriculum and marketplace listing routes.
- Owner visual approval and independent review of the integrated revision.

## References

- `src/components/workspace/administrative-record-pages.tsx`
- `src/reference/program-profile-page.stories.tsx`, `src/reference/course-profile-page.stories.tsx`, `src/reference/fixtures/course-profile-page-example.tsx`
