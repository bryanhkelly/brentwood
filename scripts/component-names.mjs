/** Temporary public compatibility names. A rename must not create another implementation. */
export const LEGACY_NAMES = Object.freeze({
  ActionState: "SaveState",
  ActionStateIndicator: "SaveStatus",
  CalendarMonthGrid: "MonthCalendar",
  CalendarWeekGrid: "WeekCalendar",
  DashboardResume: "DashboardResumeActivity",
  DashboardResumeItem: "DashboardResumeActivityItem",
  formatRecordedTime: "formatTimestamp",
  GeographicEvidence: "GeographicReport",
  Multiselect: "MultiSelect",
  PageNavigation: "PreviousNextNavigation",
  PersonMark: "Avatar",
  RecordedTime: "Timestamp",
  ReportDocumentView: "ReportDocumentViewer",
  RichContent: "RichContentViewer",
  SaveAction: "SaveButton",
  ScheduleWeek: "WeeklyAgenda",
  StatCard: "MetricCard",
  StatCardProps: "MetricCardProps",
  TimezoneField: "TimeZoneField",
  TimezoneOption: "TimeZoneOption",
  WorkspaceLinkNavigation: "RelatedNavigation",
  WorkspaceNotice: "Notice",
  WorkspacePanel: "Panel",
});

export function canonicalName(name) {
  return Object.hasOwn(LEGACY_NAMES, name) ? LEGACY_NAMES[name] : name;
}

/** Categories are discoverability metadata; layers remain the dependency authority. */
export function categoryOf(modulePath, name) {
  const canonical = canonicalName(name);
  if (canonical === "LearnerClassPage") return "Product pages";
  if (/^(ActivityIcon|ActivityLabel|Avatar|ProductIcon|Typography|BrentwoodProvider)$/.test(canonical))
    return "Primitives";
  if (/^(Panel|DashboardPanel|Stack|Inline|Grid|Surface)$/.test(canonical)) return "Layout";
  if (
    /^(DetailNavigation|RelatedNavigation|PreviousNextNavigation|ContentTabs|ProductNavigation|Breadcrumbs|Pagination)$/.test(
      canonical,
    )
  )
    return "Navigation";
  if (
    /^(Modal|Drawer|Popover|HelpPopover|ActionDialog|GuidedExperience|UnsavedChangesDialog|SupplementalPanel)$/.test(
      canonical,
    )
  )
    return "Overlays";
  if (
    /^(Notice|StatusBadge|EmptyState|QueryState|ProgressBar|Spinner|ToastRegion|SaveStatus|SaveButton)$/.test(canonical)
  )
    return "Feedback";
  if (/^workspace\/(report-|stat-card|geographic-evidence)/.test(modulePath)) return "Analytics";
  if (
    /^workspace\/(education-records|credential-card|facilitated-learning|room-supervision|rubric-score-fields|instructional-media|visual-choice-fields)/.test(
      modulePath,
    )
  )
    return "Education and domain";
  if (
    /^workspace\/(media-image|media-assets|rich-content|file-uploader|artifact-preview|text-annotations)/.test(
      modulePath,
    )
  )
    return "Media and content";
  if (
    /^(ui\/(field|structured-fields|number-field|date-range|combobox|multiselect|choice|select|input|textarea|label)|workspace\/(scheduling-fields|communication-fields|file-selection-field|document-upload-field|recipient-selection))/.test(
      modulePath,
    )
  )
    return "Forms";
  if (/^ui\//.test(modulePath)) return "Primitives";
  if (/^workspace\/(directory-|record-|entity-|collection-|import-review)/.test(modulePath)) return "Data and records";
  if (/^workspace\/(notice|empty-state|query-state|action-state|operation-feedback|notification-feed)/.test(modulePath))
    return "Feedback";
  return "Application patterns";
}
