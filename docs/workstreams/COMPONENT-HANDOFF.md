# Component handoff

Candidate exports: FileUploader, AttachmentCollection, FileUploadState, AttachmentVersion, AttachmentItem, FileSelectionResult, FileUploadConstraints, AttachmentActions. See owning Storybook stories and INTERACTION-CONTRACTS.md. Preserve FileSelectionField for existing consumers. Actual file transfer, preview renderer, replacement selection, backend validation and permission enforcement remain app-owned. Media/document preview composition and remaining family acceptance are open.

Media candidates: ImageUploader, ImagePreview, ImageGallery, ImageMetadataFields, ImageCropper, MediaTranscript, AudioPlayer and DocumentPreview with their public types. Retain InstructionalMedia for video. Crop output is a pixel rectangle, not encoded bytes. DocumentPreview expects rendered pages rather than raw PDFs. Dedicated external meeting/embedding, rich content authoring and full visual acceptance remain open.

Rich content candidates: RichContentViewer, RichContentEditor, DocumentRevisionComparison, ContentBlock, ContentBlockKind and DocumentRevision. Block-level and quote-anchored passage formatting and owner-resolved resource references are supported; text edits clear passage marks. No arbitrary HTML engine. The app supplies saved/versioned content and publication state.

Structured form candidates: AddressFields, CurrencyField, PercentageField, PhoneField, FormSection, RepeatingFields, AddressValue and AddressFieldKey. Native fields and existing wizard controls are retained. App owns locale parsing, integer minor units, address requirements, conditional drafts, step validation and focus restoration on removal.

Entity candidates: SelectedEntityCollection, TagCollection, TagPicker, HierarchicalEntityPicker, RelationshipPicker and their public types. Use existing EntityPicker for searchable person/organization selection. The consuming app retains selected metadata, clears or validates descendants when parents change, and enforces relationship permissions and business rules.

Scheduling candidates: AvailabilityPicker, TimeZoneField, RecurrenceFields, ScheduleExceptionCollection, ScheduleConflictList and their types. Existing calendar views remain unchanged. Application supplies actual availability, labels, validation, recurrence expansion and exception authority. A selected time is not a reservation.

Communications candidates: DeliveryStatus, MessageComposer, ConversationThread, NotificationPreferenceFields, AnnouncementFields and public types. Compose with EntityPicker/SelectedEntityCollection, FileUploader/AttachmentCollection, AnnouncementBanner and NotificationFeed. Provider confirmation and actual delivery are distinct; the consuming application decides when drafts clear and enforces recipient and attachment eligibility. No automatic scheduling, publication or read receipt.

Collection candidates: SavedViewPicker, ColumnConfiguration, CollectionOperationResults, ImportColumnMapping, CollectionExportFields and public types. Compose with DirectoryTable, FilterBar, DirectoryBulkActions, Pagination and FileUploader. Import parsing and preview, authorization, column visibility requirements, export job lifecycle and persistence remain owner-owned.

V7-09 extends existing ProductContextSwitcher rather than creating a second shell. Optional searchable and currentLabel props and group metadata on ProductContextOption are backward-compatible additions. Application owns the complete authorized option list, scope establishment and recovery callbacks. Existing shell, navigation and breadcrumbs are preserved.

Feedback candidate: BackgroundOperationList and BackgroundOperation. Existing QueryState has optional retained prop; OperationState adds paused/cancelled. Consumers own connection and freshness observations, access revalidation, authoritative outcomes, progress, cancellation and reconciliation. Retained data is opt-in, never a blanket fallback for authorization failures.

Records candidates: RecordVersionHistory, RecordChangeComparison, WorkflowDecisionFields, EvidenceRecordCollection and their public types. Compose with RecordLayout, StatusTimeline, RecordFacts, ActionDialog and AttachmentCollection. The owner establishes immutable history, corrections, supersession, transition authority and actual outcomes.

Dashboard candidates: DashboardTaskQueue, DashboardResumeActivity and their public types. Existing EditorialFeature enhanced without replacement. The owner supplies authorized role-specific content, destinations, progress, task order and actions. Reporting components remain under the separate analytics workstream.

V7-13 remains separately owned; preserve ANALYTICS-CONTRACT.md and existing reporting components. V7-14 candidates: ExternalLinkField, IntegrationConnectionCard, ExternalSessionCard, EmbeddedExperience and public types. Application supplies authorized provider metadata, links, connection state, launch capability, and secure embedded renderer. Examples use illustrative Zoom/Teams labels and local callbacks, not live provider connections.

Education candidates: LearningActivityList, QuestionResponseField, Questionnaire, QuestionnaireAuthoring, InstructionalKnowledgeCheck, ScoreRecordField, ClassScoreMatrix, ClassAttendanceMatrix, LearningCredentialCard and associated public types. Preserve native Class and credit-independent scoring. Existing institutional stories remain compositions rather than separate public components. Application supplies authoritative records, released scores, access, assessment/attendance rules and credential artifacts.

V7-16 candidates: StructuralTemplatePicker, ReadinessRequirements, RecipientConsentCollection, OperationalFactSummary and public types. Domain template catalog, site branding, consent semantics, financial records and all actual commands remain application-owned. No public website renderer added. Further legacy reconciliation and joint reporting acceptance are required.

FileUploader now offers an optional onSelectReplacement callback for native replacement selection at capacity. Existing attachment actions remain compatible. The caller commits the replacement and supplies revised versions/state.

Visual choice candidates: PaletteChoiceField, TypefaceChoiceField and their public types. Use for administrative configuration; the application owns theme definitions, actual preview, font availability, rights and persistence. Public website rendering remains separate.

Legacy follow-up slice 1: WorkspaceSearchDialog, CopyLinkButton, QRCodePanel. Search, clipboard permission and locally encoded QR artifacts have explicit presentation contracts; no backend or router implementation. Use owner-approved destinations and scope-aware results. Device pairing is covered by the facilitated-learning composition.

Legacy slice 2 candidates: ClassroomConnectionStatus, PairingCodePanel, DevicePairingPanel, SharedPlaybackControls, PresentationDisplay. Compose with existing QRCodePanel, InstructionalMedia and assessment controls. ClassroomPromptComposer and ClassroomPromptResponse cover public-safe prompt and private learner response presentation. Provider authorization and connection observation must be supplied by application.

Classroom Connect supervision slice: RoomSupervisionRoster, LearnerReleasePanel, RoomHandoffPanel, InstructionDeviceTable and SessionCountdown. Presence, release eligibility (including the owner's adult rule), authorized adults, handoff acceptance, device registration and the session clock are all caller-supplied; the components render readback and route intents only. ClassroomPromptComposer now carries an activity title, and ClassroomDisplayPage takes a join QR, released activity title, aggregate results, timer and projector scale, with localized strings.

Merged legacy pass: TextAnnotationPanel; bounded rating/Likert/NPS, opt-in matrix navigation, cursor Pagination; ImportPreview, IdentityReconciliationPanel, GroupRecipientPicker, RecipientAddressField; native folder input, bounded interactive crop, Avatar photo fallback, ArtifactPreview, UserFlowMap and expanded DashboardTaskQueue. See LEGACY-COVERAGE.md and INTERACTION-CONTRACTS.md. These are design-system contracts, not evidence of backend execution or app parity. Freeze further non-reporting expansion; correct genuine defects only. Verified baseline ff793e5; non-reporting owner visual approval and manual accessibility review accepted December 4, 2026. Separate analytics signoff and stable release approval remain pending.
