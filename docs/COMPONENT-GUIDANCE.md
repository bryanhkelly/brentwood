# Component guidance

When to use each core control, and what to use instead. The per-component source of truth is [component-usage.mjs](../scripts/component-usage.mjs): every core component has an entry (use for, not for, use instead), catalog generation fails without one, and the entries are published in `catalog.json` and the Storybook page **00 Start here/Usage guidance**. Pattern, domain and analytics components without an entry are listed in its shrink-only `FAMILY_GUIDANCE_ONLY` backlog; new public components need an entry. The [developer guide](DEVELOPER-GUIDE.md) covers composition-level choices; the [interaction contracts](INTERACTION-CONTRACTS.md) cover keyboard and focus behavior.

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
| MultiSelect    | Choosing several from a searchable list              | Two to five options (use Checkbox group)                 |
| DateRangeField | A start and end date in the provider's time zone     | Single dates (use a date Input)                          |

## Overlays

| Component            | Use for                                                                        | Not for                                                        |
| -------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| Tooltip              | A short name for an icon-only control                                          | Anything a user must read to finish a task                     |
| HelpPopover          | Explanatory text next to a field or heading                                    | Interactive forms                                              |
| Popover              | Small interactive content attached to a trigger (filters, quick settings)      | Multi-step work (use Drawer); confirmations (use ActionDialog) |
| Drawer               | A side drawer for editing a record or showing details without leaving the page | Full editors (use StudioLayout)                                |
| Modal / ActionDialog | Confirming a consequential command, or a short blocking task                   | Long forms; information that could be inline                   |
| SupplementalPanel    | Nonmodal Ask, guidance or messaging in ProductShell's supplemental dock        | Modal decisions, page-level panels or standalone layout        |

## Status and feedback

| Component   | Use for                                                                                      | Not for                                                 |
| ----------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| ProgressBar | Measurable progress of a task; omit `value` when it is indeterminate                         | Scores or quantities (use MetricCard or a measure)      |
| Spinner     | Short waits inside a control or region. Give it a label when nothing else announces the wait | Page loads (use QueryState or Skeleton)                 |
| Skeleton    | Content placeholders while a query loads                                                     | Indefinite or failed states                             |
| QueryState  | Loading, empty and error states of a query                                                   | Command outcomes (use SaveStatus)                       |
| ToastRegion | Confirming a completed action the user started                                               | Errors that need action (use Notice or the field error) |
| StatusBadge | Static status of a record                                                                    | Interactive filters                                     |

## Theming and density

Use `data-theme` and `data-density` on an ancestor, never component props or literal colors. Compact density is for dense operational tables and staff tools; learner and guardian experiences stay standard.

## Cards

EntityCard owns ordinary card presentation. Its orientation is vertical or horizontal; square is a vertical aspect-ratio treatment, not an independent engine. Sizes sm, md, lg and xl map to shared spacing and typography. Navigation is explicit: title links are the default and whole-card links are opt-in. Size and orientation are independent, as is media aspect. No legacy presentation, card density or consumer class override is supported. Primary actions occupy the lower inline-end of the footer; contextual actions belong in the header. Empty regions collapse. Never nest interactive content in whole-card links.

PersonCard is the role-neutral identity composition over EntityCard and Avatar. Faculty, learners, guardians, trustees, staff and community members use the same card. The application supplies authorized names, roles, metadata and actions. Do not introduce role-specific presentation components. Specialized metric, credential and selection experiences retain distinct semantics; migrate their shared chrome only after regression verification.

The matrix story covers twelve shape/size combinations. Acceptance requires rendered responsive and keyboard evidence, collection sizing, consumer migration and automated regression checks. Source migration is not complete card-family acceptance.

Curriculum, programs and learning opportunities use `CurriculumCard`, `ProgramCard` and `OpportunityCard`, adapters with one fixed anatomy over EntityCard: leading icon or logo tile, a two-line title, a one-line provider, status, a two-line description, one muted and three plain detail lines, then save, share and an outline action. They set EntityCard `uniform`, which reserves those lines in line units and makes every row of the collection equal, so every card is one size on every page while larger text still grows the card. No catalog card has a media band. `DiscoveryCollection` `view` adds a card/list toggle at the end of the filter row; the caller supplies the list, normally a DirectoryTable of the same records. `CurriculumLibraryPage` and `ProgramsOverviewPage` build both views in; they start with cards and accept `view` and `onViewChange` so the application can remember the choice.

Online meetings of events and appointments use `OnlineMeetingPanel` where people take part and `OnlineMeetingSettings` where organizers choose how people join. The panel's `meeting` view is the caller's decision: `none`, a `link` to another service (Join meeting opens a new tab), the Becomuna `room`, whose live media the application supplies through `room`, or `waiting` with a reason Brentwood words (opens later, ended, admission required, in the waiting room, not let in, removed). While `recording` is set (`mode` `room` for the whole meeting, `host` for only the host with their shared screen), everyone who may join sees the matching notice before the room. Organizers get Record only the host ("Record only me" when they are the host), Record whole meeting where allowed, and Stop recording through `recordingControl`; `OnlineMeetingRecordingStatus` is the same region for a meeting shown by another page region, such as a class session. Recordings in `OnlineMeetingRecordingList` say whether they captured the whole meeting or only the host; where setup lives in the panel itself, as for appointments, `onAdd`, `onRemove`, `waitingRoom` and `participants` sit there too. The settings validate an https address before saving a link, keep their draft until a saved change arrives, and for Becomuna video show the meeting host (a `meetingHost` slot, like the event create form's), the waiting room, recording, an `OnlineMeetingRecordingList` and an `OnlineMeetingParticipantList` through slots. Joining is never attendance; attendance commands act on registrations.

CardCollection owns responsive collection tracks. Its default bounded arrangement keeps singleton and filtered results at the intended card scale. Explicit fill distributes available space; shelf provides a named, keyboard-focusable horizontal region; featured gives the first item prominence; list stacks full-width cards; ranked preserves caller-supplied rank order and list semantics. Rank labels remain content supplied by the caller. Use the existing collection owner rather than count-dependent Grid columns or presentation overrides. Existing mobile paging applies only to bounded collections. Dashboard preview cards delegate to CardCollection while retaining list semantics; raw collection geometry attributes are private to the owner. SelectionCard and DashboardMediaTile do not accept consumer className or style overrides.

Credential and selection cards share the internal card surface contract while retaining their native link and label semantics. Credential collections consume CardCollection; command footers share the inline-end geometry. No analytics surface changes are included in this pass.

My Learning, learner dashboards and professional profile collections consume the same bounded CardCollection contract. Enrolled class cards use horizontal large presentation; the featured resume hero remains an independent experience. Optional mobile paging preserves the existing accessible region and touch browsing behavior.

Administrative related-record previews use CardCollection, and person records use PersonCard rather than a person-specific EntityCard layout. Learning-path collections also use CardCollection. Person links retain the exact accessible record name when rendered as independent title links.

Horizontal media wraps using intrinsic card width, including in narrow desktop rails. Dashboard card previews share bounded collection tracks. The component boundary check rejects explicit card styling overrides in reference consumers. This guard complements, rather than replaces, visual and interaction regression tests.

All card families, including metric and operational metric cards, share the internal surface and spacing scale. Credential artwork, selection controls and analytical content retain their own semantic structure; their outer spacing maps to the same size contract. Plain metric rows are not card surfaces.

Account identity, integration connection, external session and detailed learning credential cards are semantic adapters over the ordinary card engine. Compact credential collections use the small track. The public export freeze remains sorted.

Dashboard media tiles share card surface, spacing and footer geometry while retaining their image overlay. The boundary checker inventories named card functions across production components and reference routes, emits card-conformance.json and rejects missing canonical delegation. This is a structural guard, not proof of visual conformance or detection of every anonymous card.

The card audit also inventories anonymous bordered card-colored surfaces and panel-tone Surface usages in card-surface-candidates.json for explicit semantic review. Candidates are not automatically violations: form sections, reporting panels and other non-card regions must be distinguished from record cards.

The CARD-CLOSURE review matrix deliberately extends the existing capture set for canonical card shapes, arrangements and narrow-container behavior. CI preserves the rendered card review artifact at 320, 390, 430, 768, 1024, 1280, 1440, 1920 and 2560 CSS pixels; these captures are evidence, not visual approval.
