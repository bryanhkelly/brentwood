/** Temporary public compatibility names. A rename must not create another implementation. */
export const LEGACY_NAMES = Object.freeze({
  ActionState: "SaveState",
  ActionStateIndicator: "SaveStatus",
  CalendarMonthGrid: "MonthCalendar",
  CalendarWeekGrid: "WeekCalendar",
  ContextTray: "Drawer",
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
