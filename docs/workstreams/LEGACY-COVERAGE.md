# Legacy reconciliation

Initial CAN OS tree review: EvidenceUploader and EvidenceUploadSection; enrollment-document-upload; ExcuseAttachments; ClassVideoUploadForm and ProviderVideoUploadForm; submission-attachments, curriculum-resource-upload, recorded-video-upload and private-upload modules. These establish distinct consumers of a generic attachment lifecycle. The UI package does not carry forward storage or business logic. Detailed legacy interaction review remains open.

## Targeted V7-16 reconciliation

Reviewed legacy CAN OS main sources: WebsiteTemplateGallery (seven domain-owned layouts, structural thumbnails, page and viewport preview), WebsiteVisualIdentityStep (domain palette/typography/font choices, logo/artwork, preview), LaunchReadinessPanelV61 (independent evidence readers, scoped refresh, publication distinct from registration), CampaignListMembers (consent source, suppression, separate removal and withdrawal, confirmation and pagination). The new operational-records package extracts structural selection, readiness presentation and consent review without importing legacy domains, transports or public website rendering. Palette/font selection and real brand preview remain gaps, not claimed as ported. Reviewed existing Brentwood billing, marketplace, funding and Launch Studio stories plus COMMERCE-ENROLLMENT-HANDOFF.md; OperationalFactSummary extracts independently supplied facts without financial or lifecycle calculations. Full legacy screen-to-component inventory remains incomplete.

Visual identity selection gap refined: PaletteChoiceField renders caller-supplied named swatches and retains an out-of-catalog current choice; TypefaceChoiceField accepts caller-supplied choices and resolved preview. The domain catalog, font assets, brand resolution and public website renderer remain outside the package. No legacy domain imports.

## Targeted legacy completeness follow-up — navigation and sharing

CAN OS e8a513c: inspected shell/CommandPalette.tsx, shell/WorkspaceSearchDialog.tsx, links/CopyLinkButton.tsx, links/GoLinkQrButton.tsx and learning/ClassroomConnectQr.tsx. Brentwood adds a controlled grouped search dialog, explicitly authorized copy interaction and local QR presentation. No search transport/router/global shortcut, governed URL resolution, QR encoder or pairing secrets added. Classroom pairing, valid generated QR fixture, keyboard and responsive acceptance remain follow-up requirements.

### Facilitated learning

Inspected legacy ClassroomConnectionStatus, FacilitatedLearnerPairing, ClassroomConnectQr, ClassroomPlaybackControls, ClassroomProjectorPlayer and ClassroomPublicPromptControls. Added reusable observed connection, current pairing offer, pairing command, shared display command and public presentation access components. Expiry, room/device identity, approved media, allowed actions and independent observed display state are owner-supplied. Existing QRCodePanel, InstructionalMedia, QuestionResponseField and Questionnaire remain canonical. Public prompt authoring and learner response composition use ClassroomPromptComposer and ClassroomPromptResponse; no legacy Section, browser-classroom transport or server code copied.

Public prompt/companion follow-up: ClassroomPromptComposer and ClassroomPromptResponse cover public-safe authoring and private controlled responses through the canonical response field, preserve closure and command/observation distinctions. The application owns actual prompt release, response persistence and authorization.

### Assessment and review follow-up

Legacy SubmissionAnnotations, LearningQuestionnaire and gradebook-grid-navigation reviewed. TextAnnotationPanel captures text range and quote, rejects stale anchors and displays owner-authorized records. QuestionResponseField provides the canonical bounded response controls, including rating and Likert scales with zero distinct from missing; Questionnaire owns response review and delivery composition. RecordMatrix offers opt-in Alt+arrow navigation without overriding native unmodified keys. No scoring, annotation release, or credit logic. Application-owned branching can control question visibility; rich editor inline range formatting and resource references remain open.

Rich-content follow-up: escaped, quote-anchored, nonoverlapping strong/italic passage formatting and owner-resolved resource blocks; edits intentionally clear passage marks rather than guess shifted offsets. Not an arbitrary HTML/WYSIWYG engine. Cursor-mode Pagination preserves unknown totals and existing numbered mode; API cursor history remains caller-owned.

### Data management follow-up

Legacy FamilyInviteImporter, OneRosterStudentReconciliation, CalendarInviteesPicker and EmailRecipientField reviewed. ImportPreview presents owner-validated rows and explicit review intent; IdentityReconciliationPanel requires an explicit existing identity and confirmation; GroupRecipientPicker preserves separate group/person selections and an owner-resolved unique count; RecipientAddressField displays owner validation feedback. No parsing, matching, enrollment, sending or consent inference. Existing ImportColumnMapping, EntityPicker, DirectoryTable, Pagination and CollectionOperationResults remain canonical.

### Media and operational workflows

Legacy SchoolMediaFolderManager, ProfilePhotoEditor, MarketingMaterialPreviewV61, UserFlowMap and WorkQueue inspected. Existing FileUploader supports opt-in native multiple-file folder picker and relative paths; ImageCropper adds opt-in pointer move/zoom with existing numeric fields; Avatar accepts photo with initials fallback; DashboardTaskQueue accepts supplied category/priority/responsibility/multiple actions/limited window. ArtifactPreview and UserFlowMap provide controlled generated-preview and read-only process/branch composition. Media batch release uses existing AttachmentCollection, EvidenceRecordCollection and WorkflowDecisionFields; application retains crop encoding, folder rights/release, artifact renderer, workflow commands and public website behavior. Native folder picker is browser-dependent; directory drag traversal is not implemented.
