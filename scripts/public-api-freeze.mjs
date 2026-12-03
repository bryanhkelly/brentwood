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
  "ActionDialog","ActionFooter","ActionStateIndicator","AssistantMessage","AsyncOperationStatus",
  "Button","CalendarMonthGrid","CalendarWeekGrid","Checkbox","ContentTabs","ContextTray","CreateAction",
  "DashboardLayout","DashboardMediaTile","DashboardPanel","DashboardPreviewList","DashboardProgress",
  "DashboardShortcut","DashboardTimeline","DetailNavigation","DirectoryBulkActions","DirectoryPage",
  "DirectoryTable","DisclosureSection","EmptyState","EntityCard","EntityPicker","Field","FieldError",
  "FileSelectionField","FilterBar","Grid","GuidedSetupProgress","GuidedSetupShell","HelpPopover","Inline","Input",
  "InstructionalMedia","Label","LocalDateTimeField","MasterDetailListItem","MasterDetailWorkspace",
  "Modal","NotificationFeed","PageEyebrow","PageFrame","PageHeader","PageNavigation","PageTitle",
  "PersonMark","ProductContextSwitcher","ProductIcon","ProductNavigation","ProductShell","QueryState",
  "Radio","RecordFacts","RecordHeader","RecordLayout","RecordMatrix","RecordedTime","RubricScoreFields",
  "SaveAction","ScheduleWeek","Select","SelectionCard","SelectionChip","SelectionChipGroup","Stack",
  "StatusBadge","StatusTimeline","StudioLayout","Surface","Table","TableBody","TableCaption","TableCell",
  "TableFooter","TableHead","TableHeader","TableRow","TableRowHead","Textarea","Tooltip","Typography",
  "WorkspaceLinkNavigation","WorkspaceNotice","WorkspacePanel","WorkspaceShell","formatRecordedTime",
];

/** Exact frozen non-analytics type exports (sorted). */
export const FROZEN_FOUNDATION_TYPES = [
  "ActionState","AssistantEvidence","AssistantProposal","ButtonProps","ContentTab","DashboardPreviewItem",
  "DirectoryBulkAction","DirectoryColumn","DirectoryRowAction","DirectorySort","EmptyStateProps",
  "EntityPickerOption","GuidedSetupStep","InputProps","InstructionalMediaState","LayoutAlign","LayoutGap",
  "MatrixAxisItem","MediaCaption","NotificationItem","OperationState","PageWidth","ProductContextOption",
  "ProductContextState","ProductIconName","ProductIconSize","ProductNavigationGroup","ProductNavigationItem",
  "QueryStateProps","RecordFact","ScheduleDay","ScheduleEntry","ScoreCriterion","SelectionCardProps",
  "SelectionChipProps","StatusTimelineEntry","StatusTone","TableDensity","TimelineEntry","TypographyRole",
  "WorkspaceShellProps",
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
