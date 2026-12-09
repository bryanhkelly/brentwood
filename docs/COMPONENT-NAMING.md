# Brentwood V1 naming contract

Public React components use PascalCase, describe their job rather than an originating screen, and have one implementation and one preferred name. Public prop types follow the component name when exported. Ordinary utilities and hooks use camelCase. Files use kebab-case; a cohesive family module may own multiple related components. Renaming a family file is not necessary to change the public API.

The authoritative rename map is [component-names.mjs](../scripts/component-names.mjs). The catalog identifies canonical names and deprecated aliases, and installed-package smoke tests require alias identity. `npm run naming:check` blocks legacy imports in Brentwood source and tests. Do not introduce new usage of deprecated names. Use the canonical name when touching an existing consumer; remove old exports in the same coherent migration as affected consumers; the owner authorizes the V1 consolidation compatibility break. Preserve the approved production pin until verified downstream release acceptance.

## Purpose and consolidation

| Family     | Preferred usage and boundary                                                                                                                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Overlays   | Drawer is the contextual side panel, Modal is the accessible dialog foundation, ActionDialog composes confirmation, Popover anchors supplementary content. Retain distinct contracts over shared focus management.                  |
| Panels     | Panel is the general titled section; DashboardPanel retains its dashboard spacing, description typography and action contract. Surface is an untitled layout primitive. Both use one internal PanelFrame; preserve variant styling. |
| Shells     | ProductShell owns product navigation; PageFrame owns page width and spacing; WorkspaceShell is a transitional experimental composition. Do not add another shell.                                                                   |
| Navigation | ContentTabs selects in-page views; DetailNavigation and RelatedNavigation link to destinations; PreviousNextNavigation moves sequentially. Keep link and tab semantics distinct.                                                    |
| Calendar   | WeeklyAgenda is date selection plus chronological agenda; WeekCalendar and MonthCalendar are calendar grids.                                                                                                                        |
| Files      | FileSelectionField selects a single native file; FileUploader handles controlled multi-file selection and transfer presentation; ImageUploader delegates to FileUploader. No transport or persistence in Brentwood.                 |
| Status     | SaveStatus and SaveButton present a save command state; AsyncOperationStatus and BackgroundOperationList cover asynchronous operations and collections. StatusBadge provides shared status presentation.                            |
| Identity   | Avatar is decorative alongside the visible person name; it does not replace an accessible name.                                                                                                                                     |
| Reporting  | MetricCard, GeographicReport and ReportDocumentViewer are preferred names. ReportDocument remains the existing data type to avoid a value/type collision. Analytics behavior and ownership are unchanged.                           |

## Name suffixes

Field = one data-entry control; Fields = a related group; Picker = a selection control; Card = a self-contained summary; Panel = bounded content; List = ordered collection; Table = tabular records; Matrix = structured row/column interaction; Editor = editing; Viewer = read-only content; Dialog = focused interaction; Shell = product structure; Layout = composition; Status = lifecycle state; Controls = related commands.

The existing source file names remain valid family identifiers during migration. Preserve Storybook story IDs and capture URLs; the catalog displays canonical names, not duplicate alias rows. No visual, token, authorization, or business semantics change solely because a name changes.

The internal source and stories have been migrated to canonical bindings. The consumer verification job tests both the existing and migrated imports in a disposable Becomuna checkout. The approved Becomuna dependency is not changed by this branch. Migrate the consuming source only with a verified candidate package in an isolated checkout. Alias retirement is part of the migration, not an indefinite future task. Production pin promotion requires separate exact-revision acceptance.
