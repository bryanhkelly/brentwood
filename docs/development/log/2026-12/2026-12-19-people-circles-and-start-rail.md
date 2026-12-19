# People circles and the upgraded start rail

Date: 2026-12-19. Owner directed (People redesign, slice 1). This is Brentwood only. Becomuna adopts it in slice 2 after visual approval and a pin promotion.

## Direction

One People page for every viewer. Everyone works with a set of people:

- administrators work with the organization;
- site staff work with a site;
- instructors work with their classes;
- learners work with their teachers, the responsible adults and the classmates who chose to share;
- guardians work with the same people for each child.

The page is the same directory for all of them. Only the circles in the rail and the details the viewer may see change.

Owner feedback applied:

- The rail reuses and upgrades the shared start rail that the calendar already uses, rather than adding a parallel workspace.
- Tags are plain labels with no colours.

## Shared start rail (`RailLayout placement="start"`)

- **New `collapsible` option:** below the 48rem side-by-side container width, the column now folds behind a disclosure button instead of stacking in full above the content. The button shows a label and an optional summary. It uses `aria-expanded` and `aria-controls`. Beside the content the column is always shown, and the button is hidden.
- **`ContentTabs` gains `sidebarDisclosure`:** `CalendarPage` uses it as "Calendars", with the selected day as the summary. The calendar sources, mini month and selected-day list are unchanged when they sit beside the calendar. On narrow screens they now start folded. This changes the narrow calendar screenshots, which need owner visual approval.
- **`DirectoryPage` gains `navigation` and `navigationSummary`:** they place views in a collapsible start rail beside the filter bar and records. The disclosure is labelled "Views" (`collection.views`).

## New components (patterns, frozen)

- **`RailNavigation`:** grouped views for a start rail.
  - Everyday views come first, then titled groups such as circles, lists or tags. Each group can have an action (for example "New list") and an empty message.
  - Each view can show a count. Links mark the current view with `aria-current="page"` and buttons with `aria-current="true"`.
  - The current view uses the selection surface, with a forced-colors border.
- **`PersonInspector`:** one person at a glance, for a drawer.
  - It shows the person's identity and the commands the viewer may use: Message, Email, Call and Favorite (a pressed toggle).
  - Tags use `TagCollection`, and an editor (such as `TagPicker`) can be shown in place.
  - It also shows contact facts, roles and where they apply, the viewer's lists, Open full profile, and Deactivate (administrators only).
  - Protected profile sections are only counted ("3 protected sections on the full profile"). Their content never appears here.

## `PeopleDirectoryPage` additions (all optional)

- **`detailColumns`:** adds `"contact"` (email and phone links, or a note such as "Contact through their guardian") and/or `"tags"` (plain labels). Rows gain `contact` and `tags`.
- **`onOpenPerson` and `currentPersonId`:** the name becomes a button that opens the person beside the directory, and their row is marked current. `DirectoryTable` gains `currentKey` for this. Without `onOpenPerson` the name still follows `profileHref`.
- Today's callers (Becomuna's institutional People page and the reference admin and educator apps) are unaffected.

## Stories

`07 Product pages/Administration/People circles` (`src/reference/people-circles.stories.tsx`) contains:

- one story per viewer: administrator, site staff, instructor, learner, and a guardian of two;
- a narrow-container story for the folded "Views" disclosure;
- right to left;
- dark.

## Verification

These pass:

- **Type, lint and format:** `typecheck`, `lint`, `format:check` and `naming:check`.
- **Docs and contracts:** `docs:check`, `docs:test` and `pages:contracts`.
- **Tests and build:** `test:foundations`, `test:unit`, `build` and `test:package`.
- **Storybook:** the full suite, including the new stories in light and dark themes.

`test:size` still fails on the four known entry budgets (OPEN-GAPS item 5). The patterns entry grows by about 2 kB gzip.
