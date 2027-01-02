/** Authored module-level usage contracts. An unclassified public component fails catalog generation. */
import { COMPONENT_USAGE, FAMILY_GUIDANCE_ONLY } from "./component-usage.mjs";
const groups = [
  [
    "ui/button",
    "Commands",
    "Activate an explicit command.",
    "Navigation to a destination; use Link.",
    "Supply an accessible command name and represent disabled or pending state; preserve native keyboard activation.",
  ],
  [
    "ui/input ui/textarea ui/label ui/field ui/number-field ui/date-range ui/structured-fields ui/choice ui/select ui/combobox ui/multiselect ui/segmented-control workspace/form workspace/checkbox-field",
    "Forms",
    "Collect or present caller-owned form values.",
    "Persisting records, granting access, or substituting an unlabeled control.",
    "Associate labels, errors and hints; expose required, disabled and read-only states; preserve keyboard and touch access.",
  ],
  [
    "ui/tooltip ui/popover ui/menu ui/modal workspace/drawer workspace/supplemental-panel workspace/action-dialog workspace/guided-experience workspace/guidance-patterns ui/unsaved-changes",
    "Overlays",
    "Expose supplemental information or focused actions.",
    "Replacing the owning page, a business workflow, or an unrelated overlay pattern.",
    "Use a named trigger or dialog, support keyboard dismissal where applicable, and verify focus entry and restoration.",
  ],
  [
    "ui/breadcrumbs ui/pagination workspace/content-tabs workspace/page-navigation workspace/workspace-link-navigation",
    "Navigation",
    "Move through related destinations or views.",
    "Using an inert element or mixing tab semantics with destination links.",
    "Use named destinations and expose current state; preserve native link behavior and keyboard navigation.",
  ],
  [
    "ui/layout ui/typography workspace/account-access-page workspace/account-settings workspace/account-sessions workspace/shared-reference-pages workspace/document-page workspace/documents-page workspace/work-queue-page workspace/discovery-page workspace/learning-catalog-cards workspace/editorial-feature workspace/page-frame workspace/contextual-report-page workspace/workspace-panel workspace/dashboard-layout workspace/record-layout workspace/administrative-record-pages workspace/page-section workspace/profile-layout workspace/profile-pages workspace/studio-layout workspace/curriculum-page workspace/catalog-page workspace/offering-catalog-page workspace/launch-workspace-page workspace/launch-studio-page workspace/launch-approval workspace/program-studio-page workspace/outreach-workspace workspace/website-brand-page workspace/master-detail-workspace workspace/programs-overview-page workspace/website-templates-page workspace/discovery-detail-page",
    "Composition",
    "Compose semantic content regions with Brentwood geometry and typography.",
    "Applying local visual overrides or embedding routing and business logic.",
    "Preserve semantic landmarks and heading order; allow content reflow and named regions.",
  ],
  [
    "ui/progress ui/toast ui/skeleton ui/announcement-banner ui/form-error-summary workspace/notice workspace/empty-state workspace/query-state workspace/action-state workspace/page-command workspace/operation-feedback workflow/status-timeline",
    "Feedback",
    "Present caller-observed progress, status and recovery.",
    "Inferring success, completion, or permissions from presentation alone.",
    "Communicate status in text, announce meaningful changes without repeated alerts, and provide labeled recovery when applicable.",
  ],
  [
    "ui/table workspace/directory-table workspace/record-list workspace/online-meeting workspace/meeting-room-page workspace/class-room-panels workspace/people-directory-page workspace/person-inspector workspace/class-inspector workspace/rail-navigation workspace/product-directories workspace/directory-bulk-actions workspace/filter-bar workspace/record-matrix workspace/record-workflow workspace/collection-operations workspace/import-review workspace/operational-records workspace/entity-picker workspace/entity-relationships workspace/institutional-relationships-pages workspace/selection-chip workspace/selection-card",
    "Records",
    "Display, filter, select or edit caller-owned structured records.",
    "Fetching unauthorized data, implementing an alternate record lifecycle, or hiding significant state.",
    "Use semantic rows, columns and labels; support keyboard actions, contained overflow and explicit selection state.",
  ],
  [
    "workspace/product-shell workspace/product-navigation workspace/product-context-switcher workspace/product-shell-actions workspace/system-announcement-channel workspace/workspace-shell workspace/workspace-search workflow/guided-setup-shell workflow/user-flow-map workspace/create-action workspace/action-footer",
    "Application composition",
    "Compose authorized navigation, workspaces and guided commands.",
    "Implementing routing, authorization, workflow persistence, or a parallel shell inside Brentwood.",
    "Maintain landmark order, accessible destinations and action names; preserve focus on navigation or recovery.",
  ],
  [
    "workspace/dashboard-widgets workspace/dashboard-actions workspace/workspace-home-page",
    "Dashboard",
    "Present caller-provided summaries, tasks and activity.",
    "Treating illustrative values or progress as authoritative metrics.",
    "Name actions and regions; represent empty and unavailable states; respect reduced motion.",
  ],
  [
    "workspace/schedule-week workspace/calendar-views workspace/collaboration-pages workspace/scheduling-fields workflow/recorded-time workspace/calendar-page workspace/calendar-create-forms workspace/personal-calendar-event-page workspace/personal-calendar-new-page workspace/personal-event-history workspace/conferences-page",
    "Scheduling",
    "Present dates, time zones, calendar entries and controlled scheduling selections.",
    "Inferring timezone conversion or writing schedules without caller authority.",
    "Expose explicit dates, selected state and labels; provide keyboard access to date controls and nonvisual time context.",
  ],
  [
    "workspace/file-selection-field workspace/document-upload-field workspace/document-register workspace/file-uploader workspace/media-image workspace/media-assets workspace/rich-content workspace/formatted-text-field workspace/artifact-preview workspace/text-annotations",
    "Media and content",
    "Display or edit authorized content and owner-reported file state.",
    "Interpreting arbitrary HTML, fetching protected content, or performing transport and persistence.",
    "Supply meaningful alternative text, readable failure states, keyboard editing and text equivalents for media.",
  ],
  [
    "workspace/education-records workspace/credential-card workspace/enrollment-pages workspace/facilitated-learning workspace/room-supervision workspace/rubric-score-fields workspace/instructional-media workspace/instructional-knowledge-check workspace/question-response-field workspace/questionnaire workspace/questionnaire-authoring workspace/learner-class-page workspace/my-learning-page workspace/learner-records-pages workspace/completion-page workspace/participation-pages workspace/student-care-pages workspace/institutional-settings-page workspace/site-operations-pages workspace/staff-instruction-pages workspace/learner-dashboard-page workspace/guardian-dashboard-page workspace/site-leader-dashboard-page workspace/teaching-dashboard-page workspace/registrar-dashboard-page workspace/program-administration-page workspace/visual-choice-fields workspace/site-settings-page workspace/site-creation-page workspace/credential-administration-page workspace/family-page workspace/award-records-pages workspace/completion-policy-page",
    "Education",
    "Compose controlled learning, instruction or assessment presentation.",
    "Computing grades, attendance, credentials or enrollment authority in the component.",
    "Expose readable learning state, row/control labels, keyboard access and alternatives to visual-only evidence.",
  ],
  [
    "workspace/communication-fields workspace/communications-pages workspace/campaign-detail-page workspace/commerce-pages workspace/operational-administration-pages workspace/recipient-selection workspace/notification-feed workspace/notifications-page workspace/class-announcements-page workspace/assistant-message workspace/assistant-workspace-page workspace/ask-settings-page workspace/conversation-studio workspace/link-sharing workspace/external-integration workspace/internal-messages-page workspace/messages-page workspace/organization-online-sales-page workspace/offering-prices-page workspace/organization-alerts-page workspace/my-purchases-page workspace/purchase-return-page",
    "Communication",
    "Compose caller-authorized messaging, recipient and integration experiences.",
    "Sending messages, inferring consent, or granting integration access within the view.",
    "Label recipients and commands, expose delivery state and distinguish pending or unavailable actions.",
  ],
  [
    "workspace/disclosure-section",
    "Disclosure",
    "Expose optional content with a named disclosure.",
    "Hiding required instructions or replacing application routing.",
    "Expose expanded state and preserve keyboard activation.",
  ],
  [
    "ui/link",
    "Navigation",
    "Navigate to a caller-provided destination.",
    "Executing commands; use Button.",
    "Expose a meaningful link name and preserve native link behavior.",
  ],
  [
    "ui/product-icon",
    "Identity",
    "Display the canonical decorative product icon vocabulary.",
    "Conveying meaning or command names solely through an icon.",
    "Supply the accessible name through the visible label or parent control.",
  ],
  [
    "ui/activity",
    "Identity",
    "Identify what a scheduled item is with one canonical icon and name.",
    "Showing status, a source calendar or a record destination.",
    "Icons are decorative; keep the title or localized activity name beside them.",
  ],
  [
    "ui/provider",
    "Configuration",
    "Provide locale, timezone and translated interface text to Brentwood.",
    "Storing application data, granting access or overriding design tokens.",
    "Supply explicit locale and timezone; translations must preserve meaningful labels.",
  ],
  [
    "ui/toolbar",
    "Commands",
    "Group related commands.",
    "Replacing form labels or unrelated navigation.",
    "Use a named group and maintain meaningful focus order.",
  ],
  [
    "workspace/intelligence-pages workspace/report-center-page workspace/report-chart workspace/report-heatmap workspace/report-chart-marks workspace/report-geography-filter workspace/geographic-evidence workspace/stat-card workspace/report-document workspace/report-workspace workspace/instruction-evidence-pages workspace/personal-period-summary-page workspace/executive-scorecard-page",
    "Analytics",
    "Present caller-supplied measures, definitions, comparisons and exact values.",
    "Computing authoritative metrics, inferring currency, or granting data access.",
    "Provide exact values in text or tables, meaningful labels and non-color distinctions; preserve print and keyboard access where applicable.",
  ],
];
const specific = {
  MediaImage: [
    "Present an authorized raster image with shared proportion, fit, focal-point and failure behavior.",
    "Avatar, ImagePreview, EntityCard",
  ],
  MediaChapterList: [
    "Navigate timed sections of the same native audio or video element.",
    "MediaTranscript, InstructionalMedia, AudioPlayer",
  ],
  ConversationStudio: [
    "Compose a conversational planning workspace with caller-owned drafts and artifacts.",
    "ConversationQuestion, AssistantMessage, DashboardLayout",
  ],
  ConversationQuestion: [
    "Collect structured choices alongside free-form detail without a required wizard sequence.",
    "SelectionCard, Field, Textarea",
  ],
  Drawer: ["Open a contextual side panel for record inspection or editing.", "Modal, ActionDialog"],
  SupplementalPanel: [
    "Dock nonmodal guidance or supporting context beside the primary workspace.",
    "Modal, Drawer, GuidancePanel",
  ],
  Avatar: ["Display a decorative identity mark beside a person's visible name.", "ProductIcon"],
  Panel: ["Compose a general titled content section.", "DashboardPanel, Surface"],
  DashboardPanel: ["Compose a dashboard-specific titled section with compact spacing.", "Panel, Surface"],
  Notice: ["Present an informational, success, warning or error notice.", "QueryState, StatusBadge"],
  QueryState: [
    "Represent the complete caller-observed content lifecycle, including restricted, unavailable and retained states.",
    "Notice, EmptyState, Skeleton, BackgroundOperationList",
  ],
  EmptyState: ["Distinguish successful empty records, no matches, first use and missing configuration.", "QueryState"],
  Skeleton: [
    "Match the known loading structure with one accessible, reduced-motion-aware placeholder.",
    "QueryState, Spinner",
  ],
  SaveStatus: ["Present the caller-observed save lifecycle.", "SaveButton, AsyncOperationStatus"],
  SaveButton: ["Activate and present a controlled save command.", "Button, SaveStatus"],
  RichContentViewer: [
    "Render structured escaped content without interpreting arbitrary HTML.",
    "RichContentEditor, DocumentPreview",
  ],
  RecordList: [
    "Present a list of records with one row anatomy for identity, facts, status and commands.",
    "DirectoryTable, CardCollection",
  ],
  RecordRow: ["Present one record inside a RecordList.", "RecordList, EntityIdentity"],
  EntityIdentity: ["Identify and open a person or record in a table cell.", "DirectoryTable, RecordAttribution"],
  ProfileLayout: [
    "Compose the public profile of an institution, site, course, teacher or event in one fixed section order.",
    "RecordLayout, PersonProfilePage",
  ],
  PageSection: [
    "Give a page or profile tab an open section with heading, description, View all and section commands.",
    "Panel, CardCollection, ProfileLayout",
  ],
  FormattedTextField: [
    "Write one continuous formatted response, discussion, message or announcement with text styles, optional quotes and caller-supplied mentions.",
    "Textarea, RichContentEditor, RichContentViewer, MessageComposer",
  ],
  RichContentEditor: [
    "Edit structured blocks using caller-owned state.",
    "RichContentViewer, DocumentRevisionComparison",
  ],
  MetricCard: ["Present a labeled measure and optional trend, comparison or target.", "ReportChart, ReportHeatmap"],
  ReportWorkspace: [
    "Compose a scoped analytical report with coordinated selection and evidence.",
    "ReportChart, ReportMatrix, MetricCard",
  ],
  ReportMatrix: ["Present caller-supplied hierarchical analytical values and totals.", "RecordMatrix, ReportChart"],
  ReportDocumentViewer: ["Render a versioned caller-supplied analytical document.", "ReportChart, MetricCard"],
  GeographicReport: [
    "Present geographic measures with an exact-value collection.",
    "ReportHeatmap, ReportGeographyFilter",
  ],
  ProductShell: [
    "Compose product navigation and authorized workspace chrome.",
    "ProductNavigation, ProductContextSwitcher, PageFrame",
  ],
  RecordMatrix: [
    "Present structured row-and-column editing with keyboard navigation.",
    "DirectoryTable, ClassScoreMatrix, ClassAttendanceMatrix",
  ],
  AgendaList: ["Present chronological scheduled activities in full or compact agendas.", "WeeklyAgenda, RecordList"],
  WeeklyAgenda: ["Present a selected day and its chronological schedule.", "AgendaList, WeekCalendar, MonthCalendar"],
  WeekCalendar: ["Present a week calendar grid.", "WeeklyAgenda, MonthCalendar"],
  MonthCalendar: ["Present a month calendar grid.", "WeekCalendar, WeeklyAgenda"],
  Timestamp: ["Display an explicit source instant in the selected timezone.", "StatusTimeline"],
  MultiSelect: ["Select multiple supplied options.", "Combobox, Select"],
  Button: ["Activate an explicit command using canonical variants.", "Link, SaveButton"],
  Field: ["Associate a label, description and validation with a control.", "Input, NumberField, FormErrorSummary"],
  Popover: ["Expose anchored supplementary interactive content.", "Tooltip, Modal, Drawer"],
};
const modules = new Map(
  groups.flatMap(([paths, category, use, avoid, accessibility]) =>
    paths.split(" ").map((path) => [path, { category, use, avoid, accessibility }]),
  ),
);
export function guidanceFor(modulePath, name, description) {
  const family = modules.get(modulePath);
  if (!family) throw new Error("Missing authored registry family for " + name + " (" + modulePath + ")");
  const detail = specific[name];
  const usage = COMPONENT_USAGE[name];
  if (usage)
    return {
      purpose: detail?.[0] ?? (description.trim() || usage.use),
      whenToUse: usage.use,
      whenNotToUse: usage.avoid,
      alternatives: usage.instead.map(([component, when]) => ({ component, when })),
      accessibilityContract: family.accessibility,
      relatedComponents: [...new Set([...(detail ? detail[1].split(", ") : []), ...usage.instead.map(([n]) => n)])],
      guidanceLevel: "component",
    };
  return {
    purpose: detail?.[0] ?? (description.trim() || family.use),
    whenToUse: detail?.[0] ?? family.use,
    whenNotToUse: family.avoid,
    accessibilityContract: family.accessibility,
    relatedComponents: detail ? detail[1].split(", ") : [],
    guidanceLevel: detail ? "component" : "family",
  };
}

/** Fails catalog generation when usage coverage regresses; see component-usage.mjs. */
export function checkUsageCoverage(components) {
  const names = new Set(components.map((item) => item.name));
  const problems = [];
  for (const { name, layer } of components) {
    const has = Boolean(COMPONENT_USAGE[name]);
    if (layer === "core" && !has) problems.push(name + ": core components need a COMPONENT_USAGE entry");
    else if (!has && !FAMILY_GUIDANCE_ONLY.has(name))
      problems.push(name + ": new public components need a COMPONENT_USAGE entry");
    else if (has && FAMILY_GUIDANCE_ONLY.has(name)) problems.push(name + ": remove from FAMILY_GUIDANCE_ONLY");
  }
  for (const name of FAMILY_GUIDANCE_ONLY)
    if (!names.has(name)) problems.push(name + ": not a public component; remove from FAMILY_GUIDANCE_ONLY");
  for (const [name, usage] of Object.entries(COMPONENT_USAGE)) {
    if (!names.has(name)) problems.push(name + ": usage entry for a component that is not public");
    for (const [alternative] of usage.instead)
      if (!names.has(alternative)) problems.push(name + ": alternative " + alternative + " is not a public component");
  }
  if (problems.length) throw new Error("Component usage guidance:\n" + problems.join("\n"));
}
