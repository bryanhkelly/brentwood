# Learning catalog cards and card/list view

Date: 2026-12-20. Product owner directed: curriculum and programs are presented as cards like Discover; Discover, Marketplace, Curriculum and Programs cards are all one size; each collection can switch to a list or table.

## Contracts

- **`CurriculumCard`, `ProgramCard`, `OpportunityCard` (domain):** adapters over `EntityCard` with one anatomy: leading tile (`imageSrc` or an icon), two-line title, one-line provider, `status` (`{ label, tone }`), two-line `description`, four reserved detail lines, optional save and share (`saved`, `onToggleSaved`, `onShare`, or caller `commands`), an optional footer `note`, and an outline action linking to `href` (`actionLabel`, or caller `actions`); without `href` the title is plain text and there is no default action. Shared types: `LearningCatalogStatus`, `LearningCatalogProvider`, `LearningCatalogCommands`.
- **`EntityCard` `uniform`:** clamps the title to two lines and the subtitle to one, reserving that space in line units; a `CardCollection` that holds uniform cards gives every row the same height.
- **`DiscoveryCollection` `view`:** `{ value: "cards" | "list", onValueChange, list }`. A `SegmentedControl` (Card view / List view) ends the filter row, or sits above the results when the collection has no search. The caller owns the choice and supplies the list.
- **Freeze list:** adds the three cards, their props and the shared types. Usage guidance and the domain layer register `workspace/learning-catalog-cards`.

## Stories and reference

- **`07 Product pages/Shared/Learning catalog cards`:** Discover, Marketplace, Curriculum and Programs, each with card and list views; interactions check one card size, save state, the view toggle, search and empty results.
- **Reference app:** `LearningOfferingCard` now delegates to `OpportunityCard` (its callers pass status objects); Discover offers the list view and uses bounded tracks instead of fill.

## Remaining work

- Becomuna adopts the cards and list views on Discover, Marketplace, Curriculum and Programs after the archive is promoted.
- The reference app's Curriculum library and Programs overview routes still render the table and destination hub.
- Independent review of the integrated revision.
