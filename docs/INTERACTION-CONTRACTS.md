# Brentwood V1 content and interaction contracts

These conventions apply to the fixed Becomuna product interface, not partner websites. They do not define business rules or permissions.

| Situation | Use | Contract |
| --- | --- | --- |
| Field | Field + native Input, Select or Textarea | Visible label, required state, relevant instructions, and actionable validation linked to the control. Placeholder is supplementary. |
| Read-only value | Input/Textarea readOnly or ordinary text | Preserve readable values and selection. Disabled means unavailable, not merely recorded. |
| Selection | Checkbox/Radio, SelectionCard or SelectionChip | Name the choice; expose description separately. Use a radio group for one choice, checkboxes for many, toggle buttons for independent toggles. |
| Loading, error, empty | QueryState | Owner supplies actual state and specific text. Loading precedes error, which precedes empty, then content. Avoid showing an empty state while loading. Retry remains optional. |
| Empty collection vs search results | EmptyState records/matches | Distinguish first-use from no matches. Suggest a real next action when available. |
| Feedback | WorkspaceNotice | Polite for ordinary updates; assertive for urgent failures; off for static notices. Use explicit outcome language, not color alone. |
| Status | StatusBadge | Describe a verified state, not a command or implied permission. Keep the label on one line; a narrow collection scrolls the table rather than splitting the word. |
| Action confirmation | ActionDialog | Name the consequence and action. Keep async pending state owner-controlled; enable retry after validation or failure. |
| Contextual editing | ContextTray | Owner provides draft, validation, save and unsaved-change handling. |
| Actions | Button + ActionFooter | Specific verb and object where needed; one clear primary action. Native button defaults to non-submit. |

## Language

Use sentence case, plain language and consistent terminology. Prefer “Save changes”, “Remove participant”, “No matching records” and “Retry loading records” over vague labels. Give users enough information to recover. Do not claim success until the operation is actually confirmed. Do not infer authorization from hidden or disabled controls.

## Public interface discovery

The package build generates `dist/catalog.json` directly from the TypeScript entry's exported symbols. It lists names, type/value distinction, source paths and available JSDoc. It is a discovery aid, not a declaration that every export is a stable component. All exports remain candidates until foundation acceptance. The installed-package smoke check compares the catalog's value exports with the actual module exports. Use the TypeScript declarations for signatures, this guide for interaction choices, and Storybook for composition and visual review. There is no separate hand-maintained list of export names.

## Public API maturity

Catalog entries now include a stability field. `foundation-candidate` identifies the intended core page, control, feedback, collection and record contract; it is not a locked release. `experimental` covers WorkspaceShell, WorkspaceLinkNavigation, guided setup and report mark/legend components. Dashboard widgets used in the flagship references are candidates for the intended product contract, not experimental-only helpers; this does not confer stable status. Remaining exports are `candidate` pending review. Styling helpers and chart math/formatting/palette/paint helpers are not package entry exports; the component modules retain them where needed internally. Prefer composition through PageFrame, PageHeader, layout primitives and the canonical controls. Use ReportChart with its public spec types rather than reconstructing plots from internal calculations.

`DirectoryPage` is also experimental: it is a convenience wrapper over WorkspaceShell, not the canonical collection architecture. For full pages use PageFrame and PageHeader with FilterBar and DirectoryTable. PageFrame supplies a non-tabbable focus target for skip navigation. Preserve selection while a bulk command is pending; the caller owns its business outcome. DirectoryTable uses the width of its content, with a minimum of the container, and scrolls inside its labeled region.

ContextTray is an editing surface: backdrop clicks do not dismiss it; the visible heading names the dialog. Set pending during a save to disable close and Escape. The caller retains responsibility for disabling or guarding editable content, validating, committing and deciding whether an explicit close discards the draft. DirectoryPage remains experimental; compose PageFrame, PageHeader, FilterBar and DirectoryTable directly for new collection pages.

## Master-detail and guided configuration

MasterDetailListItem accepts either a route href (link, aria-current) or onSelect (native button, aria-pressed), never both. Use the link for navigation, the button for in-place selection. MasterDetailWorkspace shows both panes at 768px and wider; below that width the owning page supplies the selected pane, return action and focus restoration. The owner controls review outcomes and navigation. Do not use an anchor with a fake route for in-place commands.

For guided configuration, use PageFrame, PageHeader, GuidedSetupProgress (experimental), Field, ActionFooter and ordinary page-owned draft state. Progress is passive unless the owning workflow explicitly supplies navigation; advancing must not imply saved or published state. Validate before moving forward, preserve draft when returning, focus the newly shown step heading and report only the confirmed result. GuidedSetupShell remains experimental.

## Scheduling and instructional content

ScheduleWeek displays an owner-supplied sequence of dates, chronological entries and localized time labels. The owner supplies the selected date, period navigation, filters, timezone, availability and permitted actions. Date buttons use pressed state for selection; the supplied current date is separate. Open event details through a ContextTray or record route. This is an agenda presentation, not a recurrence, collision detection or booking engine.

ContentTabs is a controlled local content selector with named tabs/panels, one tab stop, Left/Right/Home/End keyboard navigation and retained hidden panels. Use it for local lesson, activity or resource content; use DetailNavigation with links for route changes. Keep content and activity state owner-controlled. Credit and noncredit experiences may both have lessons, assignments, scores and completion. Completion never follows merely from switching tabs.

## Assessment and record matrices

Use semantic fieldsets with SelectionCard and Field with Textarea for response entry. Validate before submission, preserve responses when confirmation is cancelled, and focus the submitted outcome. Submitted, reviewed, scored and credited are separate states supplied by the owning feature. An assessment need not carry academic credit. RecordMatrix uses native table semantics, named scrolling, row/column headings, and owner-supplied cell controls. Give each cell control a name incorporating the row and column labels. Retain native Tab and Shift+Tab navigation and number/select behavior; do not advertise spreadsheet arrow-key navigation. Preserve missing scores versus zero and unrecorded attendance versus absence. Validate and save in the owning feature; the design system never computes grades or persists records. Link cell validation to the specific input. Keep labels of visible buttons within accessible names, including schedule day summaries and detail actions.

## Reporting, resource and conversation composition

Analytical reporting uses owner-supplied evidence with explicit scope, period, definitions and exact values. Drilldown changes the scope; keep filters and values synchronized and offer a way back to the broader view. Plots remain supplementary to the table. Resource collections use FilterBar and DirectoryTable with distinctly named preview actions; ContextTray supports compact previews, while full documents may use a record route. The application owns file authorization and rendering. Conversation workspaces reuse MasterDetailWorkspace, native selection, a message list and Field/Textarea. Keep drafts scoped to their conversation; report send failure without clearing the draft, and append sent content only on confirmed success. Do not conflate send success with recipient delivery or read receipts. All example records and send outcomes are fictional.

## Editor, review and file selection

Use StudioLayout within PageFrame for distinct editor navigation, content canvas, optional preview/inspector and actions. Preserve ordinary document order on narrow screens and provide accessible reorder controls. A saved draft does not imply publication. RubricScoreFields accepts owner-supplied criteria, values, errors and total. Preserve zero and missing separately; draft scoring and feedback release are different actions. FileSelectionField uses a native file input and caller-owned selection. Accepted types are hints, not security validation. Confirming selection does not imply upload; application services validate, transport and record bytes. Clearing returns focus to the chooser.

## Native media and class delivery

InstructionalMedia is a caller-controlled presentation surface. Do not load a recording before an authorized activation; pass ready state only once the source is available. Captions and source rights are caller-owned; native play/pause/ended events are observations, never attendance or completion. Unavailable, loading and failed-source states use existing feedback components. Reset media state when the selected lesson or delivery scope changes. Live meeting links and external providers require separate application policy and integration. Teaching and facilitation references separate Class Session state, attendance draft/save, playback and submission review. Provide role-authorized actions from the application rather than embedding authorization in the design system.

CalendarMonthGrid and CalendarWeekGrid present caller-supplied dates, labels, and entries. Month scroll stays inside the named calendar region; use native date and event buttons and an agenda alternative. Week overview stacks on narrow screens. LocalDateTimeField displays local wall-clock time with the supplied timezone; it does not convert or validate DST. Appointment selection uses native radio choices and distinguishes unavailable slots, pending selection, confirmed reservation and cancellation. Changing dates clears the stale selection. Confirm and cancel only after caller-owned commands succeed. No drag-only interaction or booking policy belongs to these components.

## Geographic reporting and recipient distribution

ReportGeographyFilter receives authorized option groups and an explicit observation basis. Retain unavailable selections visibly rather than silently expanding to all geography. GeographicEvidence renders supplied projected shapes only as supplementary scope context; the exact-value table and native buttons provide equivalent scope selection. Zero, unavailable values, unresolved market and missing geometry are distinct. Do not infer participants' residence or authority from delivery geography. EntityPicker uses existing SelectionCard and caller-owned selected IDs; filtering or changing result pages does not erase selection. The feature must revalidate eligibility, consent and destination before distribution. Use ActionDialog for confirmation, preserve draft on failure, and distinguish successful command acceptance from delivery or read receipts. No transport or access rules in the design system.

## Save, operation and launch readiness states

ActionStateIndicator and SaveAction render caller-owned command outcomes. Only ready and definitively failed commands are eligible for save/retry; saving disables repeat submission. Blocked, conflict and partial outcomes require caller-provided recovery. A successful commit followed by a failed refresh is partial, not a failed write. Refresh and reconcile instead of resubmitting. AsyncOperationStatus represents independently observed idle, queued, running, succeeded, failed, partial and unavailable outcomes; no inferred percentage, timers, queue or polling implementation. Preserve the original command's identity in application code. Launch navigation uses the agreed stages and ordinary components; saved setup, generated content, published site, recorded readiness and enabled enrollment are distinct facts. The example is not a readiness policy. Site-level publication cannot imply authorization for a particular offering's enrollment.

## Notifications and assistant messages

NotificationFeed is controlled; filtering affects visibility only, read/unread/dismissed are explicit caller-owned states, and timestamps are recorded evidence rather than receipt confirmation. Related-record links must come from authorized destinations. AssistantMessage displays plain text and supplied evidence references; never imply that a supplied reference has been verified by the renderer. Proposed actions are separate from answers and require explicit review/decision. Approval is not execution or delivery. Use ActionDialog and AsyncOperationStatus for confirmation and independently observed outcomes; refresh/reconcile ambiguous or partial results instead of blindly resubmitting. Preserve failed input drafts. The application owns history, provider access, streaming, security, action eligibility and actual execution.


## Action hierarchy

Use Button default for one primary action; outline for an important alternative (navy boundary and inverse hover); secondary for supporting actions with a subtle neutral fill; ghost for low-emphasis actions; destructive for confirmed destructive commands. Keep existing variant names. A strong action outline is not a field border or selected-state treatment. Keep outline buttons disabled or pending with a subdued boundary and no active inverse treatment. Prefer specific labels over visual emphasis alone.


## Product context

ProductShell is the application shell; its context and account slots can use ProductContextSwitcher for caller-provided authorized alternatives. The control displays the current choice and detail, opens a named native modal, and requests a change through onChange. The owner determines when the current value actually changes and is responsible for access enforcement, pending/failure feedback and the effect on routes. Never infer a successful account change from a click alone.


Context switching accepts owner-observed pending, failed or unavailable state. Keep the current selection visible until a confirmed change. A failed change may be retried through selection; an unavailable outcome requires owner-provided recovery rather than a blind repeat. Pending/unavailable triggers remain focusable but cannot start another request. State feedback is announced and associated with the trigger. No auth or command service is provided.


## Enterprise interaction patterns

DropdownMenu and OverflowMenu expose named actions. Arrow keys, Home and End move between items; typing a letter moves to the next matching item. Pointer or focus outside the menu, Tab and Escape close it without activating an item. Combobox and Multiselect keep selection in caller state and show the chosen values. Arrow keys move the active option (disabled options are skipped and the list does not wrap), Enter selects, and Escape closes the list without closing an enclosing dialog. Home and End stay with the text field. Focus or pointer outside the control closes the list without changing the current value. Options accept pointer and touch without the list closing before the choice. Pagination changes the visible record window. ToastRegion reports outcomes the caller has already confirmed; danger toasts are announced assertively, others politely. Skeleton is a named loading placeholder. DateRangeField uses native dates, optional presets and one error when the end precedes the start. Breadcrumbs mark the current page as text. Switch is a binary setting in the selection color, with a 44px hit target and keyboard activation. AnnouncementBanner is page-level communication. FormErrorSummary links to invalid fields and focuses them. UnsavedChangesNotice and UnsavedChangesDialog separate a dirty draft from discard. RotatingDashboardBanner shows one slide (`group` / `slide`, “n of count”), with previous, next, and an explicit pause control. Auto-advance pauses for reduced motion, hover, focus, and that control. Manual changes are announced politely; automatic rotation is not. Popover is a named non-modal layer: Escape and outside pointer close it and return focus to its trigger. NumberField is a spinbutton (arrows step, Page Up/Down step by ten, Home/End go to min/max) that parses the provider locale's separators. Toolbar is one Tab stop with arrow, Home and End movement; text fields inside keep their own arrow keys. SegmentedControl uses native radios. Link with `external` opens a new tab and says so to assistive technology. Owning stories: `src/components/ui/enterprise-interactions.stories.tsx`, `popover.stories.tsx`, `core-controls.stories.tsx` and the student dashboard widgets story.

## Non-reporting maturity review

ProductIcon and ContentTabs join the foundation candidates because the shared navigation/action vocabulary and controlled content selection are canonical contracts. ProductContextSwitcher remains in the foundation candidate module with ProductShell. StudioLayout, RecordMatrix, MasterDetailWorkspace, InstructionalMedia and action-state components remain candidates, not experimental, until final integration/visual review. Retain compatibility exports for DirectoryPage, WorkspaceShell, WorkspaceLinkNavigation and GuidedSetupShell, but avoid them for new compositions; no removal or stable designation in this pass. The package smoke check asserts these intended classifications. Reporting classifications are unchanged pending the separate intelligence pass.

## Contextual information (Brentwood V1)

- `Tooltip` supplies brief, noninteractive supplementary text for a named, focusable child. Hover or keyboard focus reveals it; Escape dismisses it without activating the child. It remains hoverable while moving into the surface. `describe={false}` is for a duplicate visual label (such as collapsed navigation); retain the underlying accessible name. Do not attach to disabled controls or hide required instructions inside it.
- `HelpPopover` is an explicit, named information button for optional field and metric explanations. It opens a nonmodal native popover on click/tap or keyboard activation, supports interactive content, Escape, outside pointer and focus dismissal, and explicit close. Escape and Close return focus to the help button. Dismissal from the associated field leaves focus on that field. `Field.help` places the control outside the label and keeps the popover off the field control. Preserve visible field descriptions and errors.
- Native Popover API is required by these components; use supported modern browser versions. Popovers sit in the top layer and follow their anchor while scrolling. Tooltip placement defaults below/above; collapsed navigation prefers the right with a vertical fallback. Help avoids covering its field. Information, selection, action and status colors stay distinct.
- Keep chart hover details separate (exact values remain accessible); static guidance uses inline text, material restrictions use notices, and page-wide communication uses banners. Do not nest help buttons in linked metric cards or other interactive controls.
- Owning story: `src/components/ui/tooltip.stories.tsx`. Responsive capture cases: `contextual-tooltip`, `contextual-help`. Installed-package consumer exercises HelpPopover with touch activation at 320 px and pointer activation at 1280 px. The program administration reference verifies dismissal from inside its existing edit dialog. Evidence remains candidate-level until fresh CI and visual review pass.
