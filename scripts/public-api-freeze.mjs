/** Named public-API freeze for shared foundations and non-reporting experiences.
 * Intelligence/analytics exports are intentionally excluded so that workstream can grow.
 * Bump frozen lists only when changing non-reporting public surface with an owning story.
 */
export const ANALYTICS_SOURCE = /\/(report-|stat-card|geographic-evidence)/;
export const ANALYTICS_NAME = /^(Report|StatCard|ChartFormat|Geographic|Geography)/;

export function isAnalyticsExport(entry){
  return ANALYTICS_SOURCE.test(entry.source) || ANALYTICS_NAME.test(entry.name);
}

/** Exact frozen non-analytics value exports (sorted). */
export const FROZEN_FOUNDATION_VALUES = [
  "ActionDialog","ActionFooter","ActionStateIndicator","AddressFields","AnnouncementBanner","AnnouncementFields",
  "ArtifactPreview","AssessmentResponseField","AssistantMessage","AsyncOperationStatus","AttachmentCollection","AudioPlayer",
  "AvailabilityPicker","BackgroundOperationList","Breadcrumbs","BrentwoodProvider","Button","CalendarMonthGrid",
  "CalendarWeekGrid","Checkbox","ClassAttendanceMatrix","ClassScoreMatrix","ClassroomConnectionStatus","ClassroomPromptComposer",
  "ClassroomPromptResponse","CollectionExportFields","CollectionOperationResults","ColumnConfiguration","Combobox","ContentTabs",
  "ContextTray","ConversationThread","CopyLinkButton","CreateAction","CurrencyField","DashboardLayout",
  "DashboardMediaTile","DashboardPanel","DashboardPreviewList","DashboardProgress","DashboardResume","DashboardShortcut",
  "DashboardTaskQueue","DashboardTimeline","DateRangeField","DeliveryStatus","DetailNavigation","DevicePairingPanel",
  "DirectoryBulkActions","DirectoryPage","DirectoryTable","DisclosureSection","DocumentPreview","DocumentRevisionComparison",
  "DropdownMenu","EmbeddedExperience","EmptyState","EntityCard","EntityPicker","EvidenceRecordCollection",
  "ExternalLinkField","ExternalSessionCard","Field","FieldError","FileSelectionField","FileUploader",
  "FilterBar","FormErrorSummary","FormSection","Grid","GroupRecipientPicker","GuidedSetupProgress",
  "GuidedSetupShell","HelpPopover","HierarchicalEntityPicker","IdentityReconciliationPanel","ImageCropper","ImageGallery",
  "ImageMetadataFields","ImagePreview","ImageUploader","ImportColumnMapping","ImportPreview","Inline",
  "Input","InstructionalMedia","IntegrationConnectionCard","Label","LearningActivityList","LearningCredentialCard",
  "Link","LocalDateTimeField","MasterDetailListItem","MasterDetailWorkspace","MediaTranscript","MessageComposer",
  "Modal","Multiselect","NotificationFeed","NotificationPreferenceFields","NumberField","OperationalFactSummary",
  "OverflowMenu","PageEyebrow","PageFrame","PageHeader","PageNavigation","PageTitle",
  "Pagination","PairingCodePanel","PaletteChoiceField","PercentageField","PersonMark","PhoneField",
  "Popover","PresentationDisplay","ProductContextSwitcher","ProductIcon","ProductNavigation","ProductShell",
  "ProgressBar","QRCodePanel","QueryState","Radio","ReadinessRequirements","RecipientAddressField",
  "RecipientConsentCollection","RecordChangeComparison","RecordFacts","RecordHeader","RecordLayout","RecordMatrix",
  "RecordVersionHistory","RecordedTime","RecurrenceFields","RelationshipPicker","RepeatingFields","RichContent",
  "RichContentEditor","RotatingDashboardBanner","RubricScoreFields","SaveAction","SavedViewPicker","ScheduleConflictList",
  "ScheduleExceptionCollection","ScheduleWeek","ScoreRecordField","SegmentedControl","Select","SelectedEntityCollection",
  "SelectionCard","SelectionChip","SelectionChipGroup","SharedPlaybackControls","Skeleton","Spinner",
  "Stack","StatusBadge","StatusTimeline","StructuralTemplatePicker","StudioLayout","Surface",
  "Switch","Table","TableBody","TableCaption","TableCell","TableFooter",
  "TableHead","TableHeader","TableRow","TableRowHead","TagCollection","TagPicker",
  "TextAnnotationPanel","Textarea","TimezoneField","ToastRegion","Toolbar","Tooltip",
  "TypefaceChoiceField","Typography","UnsavedChangesDialog","UnsavedChangesNotice","UserFlowMap","WorkflowDecisionFields",
  "WorkspaceLinkNavigation","WorkspaceNotice","WorkspacePanel","WorkspaceSearchDialog","WorkspaceShell","defaultStrings",
  "formatRecordedTime","useBrentwood",
];

/** Exact frozen non-analytics type exports (sorted). */
export const FROZEN_FOUNDATION_TYPES = [
  "ActionState","AddressFieldKey","AddressValue","AnnouncementDraft","ArtifactPreviewState","AssessmentOption",
  "AssessmentQuestion","AssessmentResponse","AssistantEvidence","AssistantProposal","AttachmentActions","AttachmentItem",
  "AttachmentVersion","AttendanceOption","AttendanceRecord","AvailabilityDay","AvailabilitySlot","BackgroundOperation",
  "BreadcrumbItem","BrentwoodSettings","BrentwoodStrings","ButtonProps","ClassScoreColumn","ClassroomConnectionState",
  "ClassroomPromptDraft","ClassroomPromptState","CollectionColumnOption","CollectionExportDraft","CollectionOperationItem","ComboboxOption",
  "ContentBlock","ContentBlockKind","ContentInlineMark","ContentResourceOption","ContentTab","ConversationMessage",
  "CropAspectRatio","DashboardBannerItem","DashboardPreviewItem","DashboardResumeItem","DashboardTask","DateRangePreset",
  "DirectoryBulkAction","DirectoryColumn","DirectoryRowAction","DirectorySort","DocumentRevision","EmbeddedExperienceState",
  "EmptyStateProps","EntityPickerOption","EvidenceRecordItem","ExportFormat","ExternalLinkState","ExternalProvider",
  "ExternalSessionState","FileSelectionResult","FileUploadConstraints","FileUploadState","FormErrorItem","GuidedSetupStep",
  "HierarchyLevel","IdentityReconciliationRecord","ImageAsset","ImageCrop","ImageMetadata","ImportMappingField",
  "ImportPreviewRow","ImportSourceColumn","InputProps","InstructionalMediaState","IntegrationConnectionState","LayoutAlign",
  "LayoutGap","LearningActivityItem","LearningCredential","LinkProps","MatrixAxisItem","MediaCaption",
  "MediaSourceState","MediaTranscriptLine","MenuItem","MessageComposerState","MessageDeliveryState","MessageDraft",
  "NotificationChannelOption","NotificationItem","NotificationPreference","NumberFieldProps","OperationState","OperationalFactState",
  "PageWidth","PaginationProps","PairingCommandState","PairingOffer","PaletteChoice","PlaybackCommandKind",
  "PlaybackCommandState","PlaybackMediaOption","PlaybackObservation","PopoverTriggerProps","PresentationDisplayState","ProductContextOption",
  "ProductContextState","ProductIconName","ProductIconSize","ProductNavigationGroup","ProductNavigationItem","QRCodeState",
  "QueryStateProps","ReadinessRequirement","RecipientAddressValidation","RecipientConsentItem","RecipientSelection","ReconciliationCandidate",
  "RecordComparisonField","RecordFact","RecordVersionItem","RecurrenceDraft","RecurrenceFrequency","RecurrenceWeekday",
  "RelationshipOption","SavedCollectionView","ScheduleConflict","ScheduleDay","ScheduleEntry","ScheduleException",
  "ScoreCriterion","ScoreRecord","ScoreRecordState","SegmentedOption","SelectedEntity","SelectionCardProps",
  "SelectionChipProps","StatusTimelineEntry","StatusTone","StructuralTemplateOption","TableDensity","TagOption",
  "TemplatePreviewMode","TextAnnotation","TextAnnotationDraft","TextAnnotationRange","TimelineEntry","TimezoneOption",
  "ToastMessage","TypefaceChoice","TypographyRole","UserFlowNode","UserFlowStage","UserFlowTransition",
  "WorkflowDecision","WorkspaceSearchGroup","WorkspaceSearchResult","WorkspaceShellProps",
];

/** Analytics baseline that must remain present; additional analytics exports are allowed. */
export const ANALYTICS_VALUE_BASELINE = [
  "GeographicEvidence","ReportChart","ReportGeographyFilter","ReportHeatmap","ReportSeriesLegend",
  "ReportSeriesMark","StatCard",
];
export const ANALYTICS_TYPE_BASELINE = [
  "ChartFormat","GeographicRegion","GeographyOption","ReportChartInteraction","ReportChartPoint",
  "ReportChartSpec","ReportColorScale","ReportHeatmapSpec","ReportMeasureContext","ReportPresentation",
  "ReportSingleChartSpec","ReportStackedChartSpec","ReportValueFormat","StatCardProps",
];

/** Required maturity for selected non-reporting contracts. */
export const FOUNDATION_CANDIDATE_VALUES = [
  "Button","Field","Input","PageFrame","PageHeader","Stack","Grid","QueryState","DirectoryTable",
  "RecordHeader","RecordLayout","ProductShell","ProductIcon","ContentTabs","ProductContextSwitcher","Tooltip","HelpPopover",
  "DropdownMenu","OverflowMenu","Combobox","Multiselect","Pagination","ToastRegion","Skeleton","DateRangeField","Breadcrumbs","Switch",
  "AnnouncementBanner","FormErrorSummary","UnsavedChangesNotice","UnsavedChangesDialog",
];
export const EXPERIMENTAL_VALUES = [
  "DirectoryPage","WorkspaceShell","WorkspaceLinkNavigation","GuidedSetupShell",
];
/** Core components added after the December 2026 review; candidates until their release review. */
export const CORE_CANDIDATE_VALUES = [
  "BrentwoodProvider","Link","NumberField","Popover","ProgressBar","SegmentedControl","Spinner","Toolbar",
];
export const OPERATIONAL_CANDIDATE_VALUES = [
  "StudioLayout","RecordMatrix","MasterDetailWorkspace","InstructionalMedia","ActionStateIndicator","SaveAction",
];

/** Internals that must never appear on the package entry. */
export const FORBIDDEN_EXPORTS = [
  "buttonVariants","secondaryActionClassName","reportChartDomain","reportSeriesSlot",
  "reportValueComparison","formatReportValue","reportSeriesColors","useReportPaintPrefix",
  "usePopoverLayer","useListboxNavigation","placeBelow","trackFloating","filterOptions","typeaheadMatch",
  "parseDecimal","stepNumber","progressPercent",
];
