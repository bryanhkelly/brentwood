# Curriculum library and Programs pages: cards and list

Date: 2026-12-21. Product owner directed the remaining catalog work: the reference Curriculum and Programs pages use the catalog cards with a list view, and the card or list choice is remembered.

## Contracts

- **`CurriculumLibraryPage`:** courses are `CurriculumCard`s by default, with the existing table (label "Curriculum library") as the list view, inside a `DiscoveryCollection` titled "Courses". Search moves into the collection's search field (still "Search curriculum", now a searchbox). New optional `view` and `onViewChange`; without them the page keeps the choice for the visit. A course without `href` opens through `onOpen` ("Edit course").
- **`ProgramsOverviewPage`:** new optional `programs` (`ProgramsOverviewItem`, ProgramCard fields plus `id`), `programsState`, `onRetry`, `createProgramHref`, `view`, `onViewChange` and a `marketplace` slot. Programs show as cards or a "Your programs" table; the destinations follow under "Program administration". Without `programs` the page is the destination hub as before.
- **`CurriculumCard` `unitNoun`:** what the unit count counts (the library says content items).
- **Layer:** `workspace/learning-catalog-cards` moves from the domain to the pattern layer (`/patterns` entry), since pattern pages now compose the cards.
- **`CollectionView`:** the shared `"cards" | "list"` type. Freeze list adds `CollectionView` and `ProgramsOverviewItem`.

## Reference app

- `/curriculum` and `/organizations/:organizationId/curriculum` show course cards; `/programs/overview` shows the pilot program and the programs planned in the browser; Discover, Curriculum and Programs remember the view in browser storage (`collection-view.ts`).
- The site leader's primary Programs item opens `/programs/overview` (the cards), as Becomuna's Programs does; Program administration stays reachable from each program card.
- Journeys look for course cards, and the cross-workspace journey checks that the library reopens in the list view after a reload.

## Verification

Story interactions for the library, the Programs overview (cards, list, empty, loading) and the catalog cards; reference build; an ad-hoc signed-in browser check of `/curriculum` and `/programs/overview` in both views across a reload. The full reference journey run fails only `blank-slate-institution` (calendar Create event) and `cross-workspace-learner-journey` (Fact checking assignment), both before and after this change; the latter stops before its curriculum steps.

## Remaining work

- Becomuna adopts `ProgramsOverviewPage` for `/programs` and remembers views.
- Independent review of the integrated revision.
