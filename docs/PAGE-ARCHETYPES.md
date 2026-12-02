# V7 canonical page archetypes

Status: composition specification, not an additional application framework. The verified foundation candidate at 93d842c passed Actions run 46936047958; merged as 12215e79. Subsequent Storybook changes require their own verification. Keep design system implementation independent of routes, services, permissions and persistence. The application owns data and business actions.

## Common anatomy

- ProductShell provides fixed product identity and navigation where appropriate.
- Exactly one PageFrame main landmark per full page. Name it from its primary heading when practical; use one h1 via PageHeader or RecordHeader. Embedded content is not another main or full page.
- PageHeader/RecordHeader supplies context, title, supporting copy and a single primary action where one exists. Use semantic landmarks and heading order.
- Use Stack, Inline, Grid and Surface for composition. Local navigation is separate from global navigation. Context rail is optional; collapse into normal reading order at narrow widths.
- QueryState and EmptyState represent loading, error and empty states. Button, Field, Input, Select, Textarea, ActionFooter, ContextTray, ActionDialog and WorkspaceNotice supply common interaction behavior.
- Keep wide matrices and tables inside named scroll regions. Do not horizontally scroll the document at 320px. Retain readable labels, visible focus, accessible names, keyboard access and usable mobile controls.
- Record and action state is supplied by the owning feature. Do not infer permission, completion or success from visual decoration.

## Archetype inventory

| Archetype | Use | Composition / next capability | Evidence |
| --- | --- | --- | --- |
| Collection | Search/filter/sort/select/paginate people, sites, classes or programs | PageFrame + PageHeader + FilterBar + DirectoryTable; ContextTray for small edits | Existing administrative reference; responsive capture passed |
| Record | Entity summary, related facts, history and allowed actions | PageFrame + RecordHeader + RecordLayout + RecordFacts + DetailNavigation | Existing applicant record; responsive capture passed |
| Dashboard | Role-specific operational or executive overview | ProductShell + PageFrame + PageHeader + Grid + StatCard + ReportChart | Existing executive reference; responsive capture passed |
| Master-detail | Queue, conversations, review work | Named list and detail regions; explicit selection and narrow-screen return navigation | Interactive queue with native in-place selection, review feedback, narrow return navigation and focus restoration; execution pending |
| Form | Create/edit a record or configure a setting | PageFrame + PageHeader + Field + Stack + ActionFooter; context tray for short edits | Direct record-form story implements local draft, required validation, save feedback and discard; execution pending |
| Guided workflow | Establish a site, onboard, configure an offering | PageFrame + progress + step content + actions; draft and navigation supplied by owner | Direct guided configuration story uses existing progress component, validation, step navigation, retained draft and confirmation; execution pending |
| Schedule | Appointments, class sessions, events and availability | Date range controls + calendar/list + contextual record surface | ScheduleWeek candidate and interactive week/date/type filters, empty agenda and event details; execution pending. Month/week overview, local date-time and appointment selection/confirmation stories added; execution pending. Time-axis scheduling and real booking remain gaps. |
| Instructional workspace | Credit or noncredit class experience; lesson and activity delivery | Class context, lesson navigation, media/content, activity tabs and progress | Interactive class and lesson selection, content/activity/resource tabs, saved reflections and completion; execution pending. Native recorded media and teacher/facilitator reference variants added; execution pending. Live meeting, external provider and projector-specific integration remain gaps. |
| Assessment | Author, take, submit, review assessment or assignment | Prompt/content, answer controls, progress, submission and review | Learner assessment attempt, response validation, confirmation and read-only submitted responses implemented; execution pending. Submission review now has a rubric and draft/release example; full assessment authoring and application scoring policies remain gaps. |
| Matrix | Attendance, grading, scores, scheduling | Named scroll region, semantic row/column headers, editable or read-only cells | RecordMatrix candidate with score and attendance examples, native Tab traversal, cell validation, save/discard and blank/zero distinction; execution pending. Spreadsheet-style traversal is not implemented. |
| Analytical report | Evidence and metric exploration | PageFrame + filters + ReportChart + exact-value tables, definitions | Interactive scope and period controls, regional drilldown, exact values and measure definitions implemented; execution pending. Geographic maps and exports remain gaps. |
| Resource/document workspace | Curriculum, evidence and files | Collection/record composition + document preview and resource actions | Searchable resource collection, no-match recovery and contextual text preview implemented; execution pending. Real file preview, download and upload remain gaps. |
| Conversation | Messages, announcements and notifications | Collection/master-detail + conversation content + composer | Conversation selection, message history, local drafts, simulated send failure and retry implemented; execution pending. Real transmission, recipient selection and attachments remain gaps. |
| Editor studio | Curriculum and assessment content, configuration and blueprints | PageFrame + PageHeader + StudioLayout + Field + preview + ActionFooter | Slot layout recovered from original source; local edit, ordering, preview and draft save story pending execution. |

These are 13 initial page composition families, not a fixed ceiling. The source comparison identified editor studio as an additional family and split review as a specialized master-detail variant. Use credit-neutral terminology. Noncredit learning can have assessment, scores, attendance and progress. Avoid embedding academic policy in primitives.

## Delivery sequence

1. Reuse the existing collection, record and dashboard examples as the comparison baseline. Align the master-detail and form patterns with direct canonical composition. Exercise actual selection, edit, pending, validation, save and cancellation interactions using fictional data.
2. Prove guided configuration without requiring experimental wrappers. Introduce scheduling and instructional composition only where a capability cannot be expressed with the current public API.
3. Add assessment and matrix interaction patterns, then reporting/drilldown, resource and conversation patterns. Reuse canonical primitives instead of duplicating page-specific controls.
4. Expand flagship references only after their archetype is supported. Maintain one canonical component implementation and documented public maturity. No SDK, routes, database, partner branding or business-service integration.

## Acceptance per archetype

Record source revision, intended components, actual rendered evidence at 320/390/768/1280/1440px, keyboard and focus behavior, normal/loading/error/empty states where applicable, and the interactions executed. Review any new component against existing capabilities before adding exports. Maintain green clean-install/package/Storybook checks. Keep gaps explicit; a planned archetype is not a delivered implementation.
