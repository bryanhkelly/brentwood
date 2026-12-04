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
  "ActionDialog","ActionFooter","ActionStateIndicator","AddressFields","AnnouncementBanner","AssistantMessage",
  "AsyncOperationStatus","AttachmentCollection","AudioPlayer","Breadcrumbs","Button","CalendarMonthGrid",
  "CalendarWeekGrid","Checkbox","Combobox","ContentTabs","ContextTray","CreateAction",
  "CurrencyField","DashboardLayout","DashboardMediaTile","DashboardPanel","DashboardPreviewList","DashboardProgress",
  "DashboardShortcut","DashboardTimeline","DateRangeField","DetailNavigation","DirectoryBulkActions","DirectoryPage",
  "DirectoryTable","DisclosureSection","DocumentPreview","DocumentRevisionComparison","DropdownMenu","EmptyState",
  "EntityCard","EntityPicker","Field","FieldError","FileSelectionField","FileUploader",
  "FilterBar","FormErrorSummary","FormSection","Grid","GuidedSetupProgress","GuidedSetupShell",
  "HelpPopover","HierarchicalEntityPicker","ImageCropper","ImageGallery","ImageMetadataFields","ImagePreview",
  "ImageUploader","Inline","Input","InstructionalMedia","Label","LocalDateTimeField",
  "MasterDetailListItem","MasterDetailWorkspace","MediaTranscript","Modal","Multiselect","NotificationFeed",
  "OverflowMenu","PageEyebrow","PageFrame","PageHeader","PageNavigation","PageTitle",
  "Pagination","PercentageField","PersonMark","PhoneField","ProductContextSwitcher","ProductIcon",
  "ProductNavigation","ProductShell","QueryState","Radio","RecordFacts","RecordHeader",
  "RecordLayout","RecordMatrix","RecordedTime","RelationshipPicker","RepeatingFields","RichContent",
  "RichContentEditor","RotatingDashboardBanner","RubricScoreFields","SaveAction","ScheduleWeek","Select",
  "SelectedEntityCollection","SelectionCard","SelectionChip","SelectionChipGroup","Skeleton","Stack",
  "StatusBadge","StatusTimeline","StudioLayout","Surface","Switch","Table",
  "TableBody","TableCaption","TableCell","TableFooter","TableHead","TableHeader",
  "TableRow","TableRowHead","TagCollection","TagPicker","Textarea","ToastRegion",
  "Tooltip","Typography","UnsavedChangesDialog","UnsavedChangesNotice","WorkspaceLinkNavigation","WorkspaceNotice",
  "WorkspacePanel","WorkspaceShell","formatRecordedTime",
];

/** Exact frozen non-analytics type exports (sorted). */
export const FROZEN_FOUNDATION_TYPES = [
  "ActionState","AddressFieldKey","AddressValue","AssistantEvidence","AssistantProposal","AttachmentActions",
  "AttachmentItem","AttachmentVersion","BreadcrumbItem","ButtonProps","ComboboxOption","ContentBlock",
  "ContentBlockKind","ContentTab","CropAspectRatio","DashboardBannerItem","DashboardPreviewItem","DateRangePreset",
  "DirectoryBulkAction","DirectoryColumn","DirectoryRowAction","DirectorySort","DocumentRevision","EmptyStateProps",
  "EntityPickerOption","FileSelectionResult","FileUploadConstraints","FileUploadState","FormErrorItem","GuidedSetupStep",
  "HierarchyLevel","ImageAsset","ImageCrop","ImageMetadata","InputProps","InstructionalMediaState",
  "LayoutAlign","LayoutGap","MatrixAxisItem","MediaCaption","MediaSourceState","MediaTranscriptLine",
  "MenuItem","NotificationItem","OperationState","PageWidth","ProductContextOption","ProductContextState",
  "ProductIconName","ProductIconSize","ProductNavigationGroup","ProductNavigationItem","QueryStateProps","RecordFact",
  "RelationshipOption","ScheduleDay","ScheduleEntry","ScoreCriterion","SelectedEntity","SelectionCardProps",
  "SelectionChipProps","StatusTimelineEntry","StatusTone","TableDensity","TagOption","TimelineEntry",
  "ToastMessage","TypographyRole","WorkspaceShellProps",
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
export const OPERATIONAL_CANDIDATE_VALUES = [
  "StudioLayout","RecordMatrix","MasterDetailWorkspace","InstructionalMedia","ActionStateIndicator","SaveAction",
];

/** Internals that must never appear on the package entry. */
export const FORBIDDEN_EXPORTS = [
  "buttonVariants","secondaryActionClassName","reportChartDomain","reportSeriesSlot",
  "reportValueComparison","formatReportValue","reportSeriesColors","useReportPaintPrefix",
];
