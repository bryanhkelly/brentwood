# Shared interaction contracts

## V7-01

FileUploader receives owner-supplied AttachmentItem records with stable IDs and lifecycle states. Native selection and drop emit FileSelectionResult entries, including advisory type/size/count rejection. The caller chooses entries to retain, performs authoritative validation, uploads, persists, retries and cancels. Failed uploads occupy capacity; rejected and cancelled entries do not. Progress is optional percent 0–100; absent progress is indeterminate. Complete means caller-confirmed completion. Processing is distinct from upload. Required is an accessible instruction; collection-level required validation is caller-owned.

AttachmentCollection renders file metadata, lifecycle, optional history, and explicitly granted action controls with callbacks. Read-only permits preview/download/history but suppresses mutation. Disabled disables command buttons. Replace and preview callbacks are presentation entry points; the consuming app supplies the actual replacement selection/preview surface. Browser MIME and extensions are advisory, not security validation. Never derive authorization from UI flags.

FileSelectionField remains the lightweight single-file local selection contract. No provider or SDK dependency. Backend-agent agreement remains pending.

## V7-02 and document preview foundation

ImageUploader delegates file selection and lifecycle to FileUploader. ImageGallery and ImageMetadataFields receive controlled selection and metadata; reuse for logo/avatar assets. ImageCropper emits bounded source-pixel coordinates and controlled ratio; the app encodes and persists the selected crop. It does not upload or modify the original. Preview sources must be authorized and trusted by the consumer. ImagePreview shows load failures; AudioPlayer uses native controls and caller-reported lifecycle, with optional transcript. Existing InstructionalMedia remains the canonical video player. DocumentPreview renders caller-supplied page images (including PDF page rasters), with controlled page navigation and optional authorized download. No PDF parsing, external embed policy, HTML rendering, or storage dependency. Actual PDF conversion, accessible text equivalents and URL authorization belong to the application.

## V7-03 structured rich content

RichContentEditor is controlled, with owner-supplied stable block IDs. Supports paragraph, heading, quote, code, link, ordered/unordered list and disclosure blocks; formatting is whole-block plain/bold/italic. Renderer escapes all text and refuses non-HTTP(S)/mailto link schemes. No arbitrary HTML, WYSIWYG inline-range formatting, persistence or publication logic. DocumentRevisionComparison presents two supplied revisions and metadata, not an inferred change diff. PDF and media preview remain separate reusable components. Application owns content schema mapping, access, saved revisions and authoritative link policy.

## V7-04 structured forms

CurrencyField and PercentageField preserve decimal draft strings (no float conversion, automatic rounding or financial validation). Currency is an explicit caller-supplied label; percentage is in percentage units. PhoneField uses native telephone input. AddressFields supports international text entry, caller-supplied labels/required fields/errors and autocomplete sections. FormSection uses a semantic fieldset; conditional mounting and step navigation are caller-owned. RepeatingFields uses stable IDs and caller-owned row rendering, limits and removal; read-only row content must be supplied as read-only by the caller. Existing Field, FormErrorSummary, UnsavedChangesNotice/Dialog, ActionFooter, GuidedSetupProgress, and native Input date/time remain canonical. No form framework or domain validation dependency.

## V7-05 entity and relationship selection

EntityPicker remains the canonical searchable controlled selector for people, organizations and arbitrary entities. SelectedEntityCollection takes retained identity metadata independent of the current result window, with explicit removable flags. TagPicker composes EntityPicker for multiple tags; TagCollection is read-only. HierarchicalEntityPicker composes ordered levels; descendants are disabled until their immediate parent has a selection. Owner supplies each authorized result window and explicitly clears or validates descendant state on parent changes. RelationshipPicker controls relationship type and target separately; target selection is unavailable until a type is supplied. The owner handles search/pagination, entity identity, authorization, graph rules, valid relationship combinations and persistence. No SDK or backend dependency.

## V7-06 scheduling

AvailabilityPicker presents caller-supplied days, localized time labels, availability states and a single controlled slot selection. Held/unavailable/conflicting slots cannot be selected; selecting does not reserve or confirm. TimezoneField uses supplied options and performs no conversion. RecurrenceFields preserves a draft frequency/interval/weekdays/end policy; the caller validates and expands it. No implicit recurrence computation, DST handling or RRULE serialization. ScheduleExceptionCollection presents explicit exception records and optional owner-authorized commands. ScheduleConflictList presents supplied warnings/blocking conflicts without inferring overlap. Existing ScheduleWeek, CalendarMonthGrid, CalendarWeekGrid, LocalDateTimeField and DateRangeField remain canonical. The application owns booking, conflict detection, permission, recurrence and persistence.

## V7-07 communications

MessageComposer owns presentation only. Subject/body draft, send eligibility, recipient and attachment controls, state, validation and send callback come from the caller. Failure does not clear the draft; accepted is explicitly distinct from delivered. ConversationThread displays supplied messages in supplied order, with existing AttachmentCollection, explicit delivery status and owner-authorized retry. NotificationPreferenceFields presents per-category channel choices, required/unavailable channels and controlled changes. AnnouncementFields supplies controlled title/body/local publication time and audience slot; existing AnnouncementBanner displays content. App owns delivery, consent, recipient eligibility, draft persistence, announcement scheduling, preferences and retries. No new transport or service dependency.

## V7-08 collection operations

SavedViewPicker supplies controlled view identity and save/edit intents. ColumnConfiguration supplies controlled visibility and order; the owner ensures required columns are present, derives table columns and persists preferences. CollectionOperationResults reports counts for the displayed result window only and retries explicitly eligible failed rows. ImportColumnMapping consumes supplied source metadata and emits mapping choices; validation, duplicate policy, file parsing, preview and actual import belong to the caller. CollectionExportFields supplies format, scope and column draft; owner determines eligible scope, fields and command authority. No local file generation, persisted filters or import/export execution. Existing DirectoryTable, FilterBar, Pagination and DirectoryBulkActions remain canonical.

## V7-09 application shell

Preserve ProductShell, ProductNavigation, ProductContextSwitcher, Breadcrumbs, PageNavigation and WorkspaceLinkNavigation. ProductContextSwitcher supports optional search, caller-supplied grouping, a retained currentLabel when the current option is outside the supplied set, and explicit empty/no-match feedback. Empty authorized options can expose caller-provided recovery. Context IDs, identity labels, authorized choices, routing, account establishment, pending/failed outcomes and recovery actions remain caller-owned. Filtering does not change access or the active context. Existing mobile dialog, desktop collapse, skip link and modified anchor activation remain intact.

## V7-10 feedback and operation states

QueryState gains an explicit retained information branch for refreshing, stale, offline and partial results. The owner decides whether previously loaded content remains authorized and safe to show, supplies detail and freshness label, and removes retained content when access changes. Existing loading/error/empty precedence is unchanged without retained. AsyncOperationStatus accepts paused and cancelled states. BackgroundOperationList presents reported jobs and determinate/indeterminate progress; only active jobs may cancel and only explicitly retry-eligible failed jobs may retry. Partial or unknown outcomes are review/reconciliation states, not automatic retries. Existing WorkspaceNotice, ToastRegion, ActionStateIndicator and SaveAction remain canonical. No polling, connectivity detection, automatic background execution or inference of success.

## V7-11 records and workflows

RecordVersionHistory displays supplied versions and explicit supersession relationships with authorized viewing. RecordChangeComparison displays owner-supplied field changes; zero is preserved and no semantic diff is inferred. WorkflowDecisionFields emits selected transition, reason and review intent, not a committed approval; use ActionDialog for confirmation. EvidenceRecordCollection displays reported evidence status and authorized review/download actions with AttachmentCollection. Existing RecordLayout, RecordFacts, StatusTimeline, ActionDialog and document comparison remain canonical. Owner supplies version lineage, permissions, reason policy, workflow transitions, audit history and evidence verification; no record mutation or authorization inference.

## V7-12 dashboard experiences

RotatingDashboardBanner remains canonical. Optional supplied imageSrc is passed to DashboardMediaTile; active ID survives reordering, a single highlight omits rotation controls, zero highlights render nothing, interval below five seconds falls back to eight seconds. Existing hover, focus, user pause and reduced-motion behavior is retained. DashboardTaskQueue displays supplied ordering, state and authorized open/review actions. DashboardResume displays the supplied next activity and confirmed progress using DashboardProgress; zero is valid, missing progress is not fabricated. DashboardLayout, DashboardPanel, DashboardShortcut, DashboardTimeline, DashboardPreviewList, DashboardMediaTile and AnnouncementBanner remain reusable. No reporting/analytics changes, role-specific hardcoding or backend priority/progress inference.

## V7-13 reporting handoff

Existing ANALYTICS-CONTRACT.md governs typed measure context, exact values, missingness, institutional reporting and drilldown. No reporting source changes or claims of WS-09 completion are made by this workstream. Joint inventory and acceptance remain outstanding with the analytics owner.

## V7-14 external integrations

ExternalLinkField emits a controlled URL draft and explicit inspection intent; owner returns provider identity, metadata and failure. It does not scrape, fetch, recognize provider hostnames, create sessions or validate authorization. IntegrationConnectionCard displays supplied connection outcomes and explicit connect/disconnect/recovery intents. ExternalSessionCard presents owner-authorized embedded and external launch options, with explicit provider, scheduling and availability state. EmbeddedExperience hosts only caller-provided authorized content; it does not create iframes from pasted URLs or bypass provider restrictions. External destinations must be absolute HTTPS without URL credentials and use noopener noreferrer for new tabs; this is a presentation safeguard, not an allowlist or access control. Caller owns URL validation and normalization, server-side fetching/SSRF prevention, provider API and OAuth, secret storage, meeting metadata, sandbox/CSP policy, embed eligibility, link privacy and participation evidence. InstructionalMedia remains canonical for authorized recordings. No attendance or completion inferred from launching or rendering.

## V7-15 education and institutional composition

LearningActivityList displays supplied Class activities and explicit access/completion states; no prerequisite or progress inference. AssessmentResponseField supports single/multiple choice and text drafts with caller-owned validation, permissions and scoring. ScoreRecordField preserves zero, missing, draft, recorded, released and excused states without equating scores with credits or completion. ClassScoreMatrix and ClassAttendanceMatrix compose RecordMatrix, use stable learner and activity/meeting IDs and emit controlled edits only. They support credit and noncredit Class records without sections. LearningCredentialCard displays supplied issuance state, recipient, issuer and authorized documents, without creating or authenticating a credential. Existing RubricScoreFields, InstructionalMedia, RecordMatrix, DashboardProgress, ContentTabs, record workflows and institutional reference compositions remain canonical. Application owns Class roster, curriculum/assignment lifecycle, enrollment, attempt, attendance, score/release, credit, completion, credential issuance and permissions. No SIS/LMS business logic or new route code.

## V7-16 targeted additional gaps

StructuralTemplatePicker owns only selection and preview controls. Owner provides layout IDs, thumbnails, page choices, preview renderer and authorization; no public site renderer, template catalog or brand tokens in package. ReadinessRequirements displays independent observed states and optional review/refresh intents without aggregate approval. RecipientConsentCollection displays supplied evidence and separate removal/withdrawal review intents; owner confirms and applies scope-specific consent policy and command. OperationalFactSummary presents independently supplied facts, including measured zero, settlement, license, enrollment, funding and publication. No financial calculation, authorization inference or implicit status transition. Existing RecordFacts, ActionDialog, SelectionCard, QueryState and WorkspacePanel remain canonical.

### File replacement refinement

FileUploader optionally accepts onSelectReplacement(id, result). When supplied, the existing Replace command opens a dedicated single-file selection control for the authorized completed attachment. Type and size limits apply; existing collection capacity does not block replacement. Rejected selections retain the replacement control; successful selection closes it without modifying the existing record or implying a committed replacement. Existing onReplace intent remains supported when no selection callback is supplied. The owner manages replacement authorization, transfer and version lineage.

### Visual choice controls

PaletteChoiceField uses controlled IDs, named swatches and explicit disabled choices; existing choices outside the current catalog remain intact until replaced. Samples accept six-digit hexadecimal values; invalid samples display unavailable. TypefaceChoiceField retains an existing out-of-catalog choice, supports a default choice, and renders the caller's resolved preview. Neither control changes Brentwood tokens, loads fonts, resolves a public-site theme or persists configuration.

### Consolidation corrections

Field's optional visuallyHiddenLabel preserves semantic labels in compact matrices. Caller-supplied retired attendance codes remain visible. Retained QueryState notices preserve the content subtree and are not inside a busy region. ScheduleException editable is independent of removable (legacy removable default remains compatible). Native progress uses semantic product colors while preserving native accessibility. File selection batches identify their sequence; attachment lifecycle notices identify the file. Composer captures and blocks drops while locked. Crop preview clips to selected coordinates. Provider status announces state changes. Banner timer is keyed to ordered IDs, not array allocation.

AudioPlayer scopes native playback failure to the mounted ready-source session. Returning from loading or another source does not retain a prior source error. RichContentEditor restores focus following a confirmed controlled removal to the next surviving removal control, the previous control, or Add content block; asynchronous updates do not steal focus from an unrelated control.

### Legacy follow-up: workspace search and sharing

WorkspaceSearchDialog accepts current authorized query/context results; groups and items require stable IDs. Keyboard selection skips disabled entries; owner handles navigation, request cancellation, partial results, search shortcut and scope invalidation. CopyLinkButton accepts only explicitly shareable HTTPS destinations; clipboard is invoked from the user gesture and manual selection is available when it fails. QRCodePanel displays owner-generated PNG data/blob images only and provides an explicit generation/recovery intent and alternative access. Owner must bind QR image to approved destination, revoke stale images, own object URL lifecycle and supply local encoding. No external QR service or domain-specific routing.

### Facilitated classroom presentation

ClassroomConnectionStatus displays supplied observation only; PairingCodePanel hides expired/unavailable codes and images. DevicePairingPanel displays pair and leave intents only for explicitly eligible current states, blocks actions when access is unknown, and distinguishes accepted requests from connection readback. SharedPlaybackControls accepts selected authorized media, per-media allowed commands, controlled position and independent display observation. It never changes playback status on command receipt. PresentationDisplay mounts the caller's public-safe content only in ready state; private responses, identities and notes must never be passed to the public renderer. Application owns expiry/time, scoped access, device identity, revalidation, idempotency, transport, synchronization, prompt release and attendance. No browser-global playback protocol or local secret generation.
