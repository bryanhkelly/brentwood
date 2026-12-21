# Class administration directory and ClassInspector

Date: 2026-12-21. Owner directed in chat: take the People pattern (start rail, tags, a summary drawer, one primary New command in the header) to classes, as class administration for site leaders and registrars who manage many classes. Learners keep the class cards. Becomuna adopts it on `/classes` after the archive is promoted.

## `ClassDirectoryPage` additions (all optional)

- **Rows** gain `schedule`, `location`, `instructor`, `instructorHref`, `enrollment` (`ClassEnrollmentSummary`: occupied, capacity, waitlisted, as the registration projection reports them) and `tags`.
- **`detailColumns`** (`ClassDirectoryColumn[]`) chooses and orders the columns after the class name: `schedule`, `instructor`, `enrollment`, `tags`, plus the existing `messages`, `delivery`, `sessions`, `capacity`, `policy` and `deployment`. Without it the page shows exactly today's columns, so existing callers and the `class-directory` capture are unchanged.
- **Enrollment** shows "14 of 16 seats" with a native progress bar when there is a capacity limit, "30 enrolled" without one, and "3 on the waitlist" when supplied. Fullness is never inferred: the status badge comes from the caller.
- **`create.presentation: "drawer"`** with caller-owned `open` and `onOpenChange` adds a primary "New class" command to the header and opens the existing creation form in a `Drawer`. The default remains the panel after the directory.
- The start rail (`navigation`, `navigationSummary`) and the marked current row (`table.currentKey`) already came through `DirectoryPage` and `DirectoryTable`.

## New component (patterns, frozen)

- **`ClassInspector`:** one class at a glance for a drawer beside the directory: identity with square class artwork or the class icon, status, the commands the viewer may use, facts (schedule, dates, location, instructor), enrollment, a short roster preview with "View full roster (n)", tags with an in-place editor, lists and "Open class". The class record (`ClassAdministrationPage`) stays the place for curriculum, sessions and the full roster.
- `PersonInspector` and `ClassInspector` now share their action row, section and tag-edit command (`inspector-parts.tsx`, not exported). `PersonInspectorAction` keeps its shape.
- New strings: `collection.classActions`, `enrollment`, `seatsOccupied`, `waitlisted`, `roster`, `viewFullRoster`, `openClass`.

## Stories

- `07 Product pages/Administration/Classes` gains `Administration`: views, programs, tags and lists in the rail; instructor, enrollment and tags columns; bulk Message learners, Add to list and End class; the summary drawer with Favorite; New class in a drawer. Its play test covers the rail, the waitlist view, the drawer, favorites and New class.
- `03 Components/Class inspector`: administrator, waitlist, no capacity limit and no roster permission, and tag editing.

## Naming

The page heading in the story and in Becomuna is "Class administration". The catalog entry keeps its existing id and Storybook section ("Classes") so story ids and captures are stable; the per-class record page keeps its catalog title.

## Verification

Run on the exact working tree before the commit, Node 24.24.0, Chrome for Testing 158 through `BRENTWOOD_CHROMIUM_EXECUTABLE`:

- Storybook interaction tests for the changed and neighbouring stories (classes directory, class inspector, person inspector, people circles): 23 passed. The full suite result is in the commit verification below.
- Rendered review at 1440 and 390 px: at 1440 the five columns and status fit beside the rail; at 390 each class stacks with labelled facts and the rail folds behind "Views".

Known, not introduced here: `test:size` still fails on the entry budgets (OPEN-GAPS), and main's reference journeys and visual comparison were already red before this change.
