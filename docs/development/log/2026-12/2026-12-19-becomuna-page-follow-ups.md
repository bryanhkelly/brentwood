# Follow-ups after the Becomuna page conversions

Date: 2026-12-19. Coordinator directed. These fixes let Becomuna's converted routes render their Brentwood exports without redeclaring types or intercepting clicks. The catalog now matches Becomuna's routes. Committed to `main` and `claude/sharp-mendel-z3v1ke`.

## Catalog

- **`/family`:** `guardian.dependent-context` (`FamilyPage`) now owns `/family`. Before, it was at `/family/dependents`. Its surface is now a page, not a contextual surface.
- **Guardian dashboard:** `guardian.dashboard` (`GuardianDashboardPage`) no longer claims `/family`. In Becomuna, a guardian's home is `/`, which renders `WorkspaceHomePage` (`shared.dashboard`). The dashboard is now a role variant with no route, as `learner.dashboard` already is.
- **Study groups:** the contextual parent of `guardian.study-groups` is now `guardian.dependent-context`.
- **`/curriculum`:** the stale `administration.curriculum` (`CurriculumPage`) route at `/curriculum` is removed. `administration.curriculum-library` owns `/curriculum`. The `CurriculumPage` export is unchanged.
- **`/catalog` and `/completion`:** Becomuna serves `OfferingCatalogPage` at `/catalog` and `CompletionPolicyPage` at `/completion`, and has no route for `CatalogPage` or `CompletionPage`. So `administration.offering-catalog` now owns `/catalog` and `administration.completion-policies` owns `/completion`. `administration.catalog` and `administration.completion` keep their exports with no route, as `administration.curriculum` does.
- **Reference app:** routes are unchanged, and every catalog page is still routed with its `catalogId`. In the reference, `/family` is still the guardian persona's home.

## Page contracts

Every change is additive.

- **`LearnerWorkPage`:** new optional `title` and `subtitle`, for Becomuna's family Class grades route ("Released learning results"). Story: `FamilyClassGrades`.
- **`PeopleDirectoryPage`:** new optional `paging` (`onPreviousPage`, `onNextPage`, `loading`, `previousLabel`, `nextLabel`). It renders the internal cursor page controls in the list and card views. `table.pagination` still takes precedence.
- **Person links:** `rows[].profileHref` was already the caller-supplied link, rendered as a native anchor. It is now documented as able to carry the caller's search state. A second link prop was not added. Stories: `CursorPaging` and `CursorPagingLoading`.
- **`WindowState<T>`:** the record-window state used by record pages is now a public type, and it is in the freeze list.
- **`LaunchWorkspacePage`:** the entry and overview variants accept `frameId`.

## Verification

These pass:

- **Type, lint and format:** `typecheck`, `lint`, `format:check` and `naming:check`.
- **Docs and contracts:** `docs:check`, `docs:test` and `pages:contracts`.
- **Tests and build:** `test:foundations`, `test:unit`, `build`, `test:publish` and `test:package`.
- **Reference app:** `reference:design`, `reference:test` and `reference:build`.
- **Storybook:** the touched story files (learner work, administrative collection and launch studio), 23 tests.
- **Browser journeys:** `home-personas`, `administration-routes`, `page-patterns`, `demo-entry-paths` and `archetype-routes-smoke`.

These fail on `main` at `41ed6bc` with or without this change:

- **Boundaries check:** 7 violations, in `account-access-page`, `conversation-composer`, `document-page` and `launch-studio-page`.
- **`reference:pages`:** `administration.launch-studio` (`LaunchStudioPage`) is not rendered by the reference app.
