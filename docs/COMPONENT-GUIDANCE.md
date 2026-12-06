# Component guidance

When to use each core control, and what to use instead. The [developer guide](DEVELOPER-GUIDE.md) covers composition-level choices; the [interaction contracts](INTERACTION-CONTRACTS.md) cover keyboard and focus behavior.

## Actions and navigation

| Component                   | Use for                                                                                                                  | Not for                                                                             |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| Button                      | A command on this page                                                                                                   | Going to another page: use Link                                                     |
| Link                        | Navigation. `variant="standalone"` for a link on its own line, `external` for another site (opens a new tab and says so) | Commands; buttons styled as links                                                   |
| DropdownMenu / OverflowMenu | Three or more secondary commands on one object                                                                           | Navigation lists; a single action                                                   |
| Toolbar                     | A group of related controls that should be one Tab stop (editor formatting, table actions)                               | Page-level navigation; a single row of two buttons                                  |
| SegmentedControl            | Choosing one of two to five views or modes that apply immediately                                                        | Form fields submitted later (use Radio in a fieldset); navigation (use ContentTabs) |

## Entry

| Component      | Use for                                              | Not for                                                  |
| -------------- | ---------------------------------------------------- | -------------------------------------------------------- |
| Input          | Free text                                            | Numbers with bounds or steps                             |
| NumberField    | Numbers with min, max or step; locale-aware decimals | Identifiers such as phone or student numbers (use Input) |
| Select         | Choosing one of a short, known list                  | Long or searchable lists                                 |
| Combobox       | Choosing one from a long or searchable list          | Free text without a list                                 |
| Multiselect    | Choosing several from a searchable list              | Two to five options (use Checkbox group)                 |
| DateRangeField | A start and end date in the provider's time zone     | Single dates (use a date Input)                          |

## Overlays

| Component            | Use for                                                                        | Not for                                                             |
| -------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| Tooltip              | A short name for an icon-only control                                          | Anything a user must read to finish a task                          |
| HelpPopover          | Explanatory text next to a field or heading                                    | Interactive forms                                                   |
| Popover              | Small interactive content attached to a trigger (filters, quick settings)      | Multi-step work (use ContextTray); confirmations (use ActionDialog) |
| ContextTray          | A side drawer for editing a record or showing details without leaving the page | Full editors (use StudioLayout)                                     |
| Modal / ActionDialog | Confirming a consequential command, or a short blocking task                   | Long forms; information that could be inline                        |

## Status and feedback

| Component   | Use for                                                                                      | Not for                                                          |
| ----------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| ProgressBar | Measurable progress of a task; omit `value` when it is indeterminate                         | Scores or quantities (use StatCard or a measure)                 |
| Spinner     | Short waits inside a control or region. Give it a label when nothing else announces the wait | Page loads (use QueryState or Skeleton)                          |
| Skeleton    | Content placeholders while a query loads                                                     | Indefinite or failed states                                      |
| QueryState  | Loading, empty and error states of a query                                                   | Command outcomes (use ActionStateIndicator)                      |
| ToastRegion | Confirming a completed action the user started                                               | Errors that need action (use WorkspaceNotice or the field error) |
| StatusBadge | Static status of a record                                                                    | Interactive filters                                              |

## Theming and density

Use `data-theme` and `data-density` on an ancestor, never component props or literal colors. Compact density is for dense operational tables and staff tools; learner and guardian experiences stay standard.
