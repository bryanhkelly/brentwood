import type { routes } from "./routes.ts";

/**
 * Functional page patterns and physical geometry (docs/PAGE-ARCHETYPES.md). Every reference route declares
 * both; the page frame width follows from them, so a page never chooses its own width.
 */
export const pagePatterns = [
  "dashboard",
  "discovery",
  "collection",
  "record",
  "form",
  "questionnaire",
  "instructional",
  "analytical",
  "document",
  "editorial",
  "landing",
  "guided",
] as const;
export type PagePattern = (typeof pagePatterns)[number];

export const pageGeometries = ["single", "two-column", "three-column", "split-pane", "full-canvas", "focused"] as const;
export type PageGeometry = (typeof pageGeometries)[number];

export type PageWidth = "reading" | "standard" | "wide" | "dashboard";

/** The one width rule: overviews and canvases use the dashboard frame, multi-region work the wide frame,
 * routine forms the standard frame and focused reading or answering the reading frame. */
export function pageWidthFor(pattern: PagePattern, geometry: PageGeometry): PageWidth {
  if (pattern === "dashboard" || pattern === "analytical" || geometry === "full-canvas") return "dashboard";
  if (geometry === "focused") return "reading";
  if (geometry !== "single") return "wide";
  if (pattern === "form" || pattern === "guided") return "standard";
  if (pattern === "questionnaire" || pattern === "document" || pattern === "editorial") return "reading";
  return "wide";
}

type Mapping = readonly [PagePattern, PageGeometry];
const dashboard: Mapping = ["dashboard", "two-column"];
const collection: Mapping = ["collection", "single"];
const record: Mapping = ["record", "single"];
const profile: Mapping = ["record", "two-column"];
const form: Mapping = ["form", "single"];
const guided: Mapping = ["guided", "single"];
const instructional: Mapping = ["instructional", "single"];
const discovery: Mapping = ["discovery", "single"];
const analytical: Mapping = ["analytical", "single"];

export const routePatterns: Record<keyof typeof routes, Mapping> = {
  practice: dashboard,
  educatorProfile: profile,
  publicEducator: profile,
  affiliations: collection,
  educatorCurriculum: collection,
  offerings: collection,
  faculty: collection,
  facultyReview: collection,
  entrepreneurClass: record,
  educatorDelivery: instructional,
  educatorRegistration: guided,
  educatorAgreements: collection,
  siteAgreements: collection,
  curriculumMarketplace: discovery,
  publisherLicensing: collection,
  siteLicensing: collection,
  networkOpportunities: collection,
  siteOpportunities: collection,
  educatorOpportunities: collection,
  educatorServices: collection,
  serviceDiscovery: discovery,
  educatorEarnings: collection,
  fieldTrips: collection,
  schoolYears: record,
  goLinks: collection,
  enrichment: collection,
  workflows: collection,
  catalog: collection,
  completion: record,
  completionPolicies: form,
  offeringCatalog: collection,
  activity: collection,
  documents: ["collection", "two-column"],
  meetingRoom: record,
  workQueue: collection,
  discovery: discovery,
  discoveryDetail: record,
  studentServices: collection,
  safeguarding: collection,
  studentCare: form,
  roomHelp: form,
  guardianGroups: form,
  guardianFieldTrips: form,
  surveys: collection,
  surveyResponse: ["questionnaire", "single"],
  settings: form,
  relationships: collection,
  classification: collection,
  // SiteSettingsPage renders the wide frame: details, routes, lifecycle and spaces as separate form regions.
  siteSettings: ["form", "two-column"],
  websiteTemplates: collection,
  // SiteCreationPage is a short focused form: the new site's name, owner and delivery.
  siteCreation: ["form", "focused"],
  // LaunchStudioPage: section progress, one conversation and the section's brief beside it.
  launchStudio: ["guided", "two-column"],
  // ProgramStudioPage: step progress and one step's form.
  programStudio: guided,
  classCredentials: collection,
  deploymentCredentials: collection,
  // ProgramsOverviewPage is a destination hub that renders the wide frame.
  programsOverview: collection,
  launchWorkspace: ["guided", "two-column"],
  virtualMeeting: instructional,
  session: instructional,
  liveRoom: instructional,
  display: instructional,
  purchase: guided,
  procurement: guided,
  staffAttendance: collection,
  accountAccess: ["form", "focused"],
  // DocumentPage is public reading text in headed sections.
  accountHelp: ["document", "single"],
  billing: record,
  organizationInvoice: record,
  onlineSales: collection,
  offeringPrices: collection,
  urgentAlerts: collection,
  urgentAlert: record,
  myPurchases: collection,
  // MyPurchaseReceiptPage and PurchaseReturnPage render the standard frame and take no width.
  purchaseReceipt: form,
  purchaseReturn: guided,
  organizationFunding: analytical,
  organizationFundingLedger: record,
  organizationBilling: collection,
  institutionalPurchasing: record,
  serviceRequest: record,
  campaignRecords: collection,
  campaignRecord: record,
  surveyCommands: record,
  surveyInvitation: ["questionnaire", "single"],
  account: form,
  websiteBrand: ["document", "three-column"],
  websitePreview: ["landing", "single"],
  shcuExecutive: dashboard,
  intelligence: analytical,
  geography: analytical,
  funding: analytical,
  impact: analytical,
  scopedReporting: analytical,
  analysis: analytical,
  reports: analytical,
  // The report center is a catalog of report scopes and evidence windows; its export renders the wide frame.
  reportCenter: collection,
  instructorReview: analytical,
  facilitatorPeriod: analytical,
  personalPeriod: analytical,
  executiveScorecard: analytical,
  executiveDashboard: analytical,
  workspaceHome: dashboard,
  platform: dashboard,
  // LaunchApprovalsPage: a request queue beside the selected request and its decision.
  launchApprovals: ["collection", "split-pane"],
  // AskSettingsPage: one settings form above the list of providers.
  askSettings: ["form", "single"],
  campaigns: collection,
  services: collection,
  curriculum: collection,
  connect: instructional,
  assistant: ["instructional", "single"],
  assessmentAttempt: ["questionnaire", "single"],
  scoring: collection,
  conferences: collection,
  course: record,
  groups: collection,
  studyGroup: record,
  professional: profile,
  conferenceBookings: collection,
  personalAppointment: ["record", "focused"],
  newPersonalAppointment: ["form", "focused"],
  classAnnouncements: collection,
  registrar: dashboard,
  siteHome: dashboard,
  organizations: collection,
  organization: record,
  people: collection,
  site: record,
  programs: collection,
  program: record,
  deployments: collection,
  deployment: record,
  classes: collection,
  classRecord: record,
  enrollment: collection,
  registration: ["guided", "two-column"],
  assignments: collection,
  grades: collection,
  attendance: collection,
  records: collection,
  reportCards: collection,
  credentials: collection,
  familyCredentials: collection,
  familyRecords: collection,
  // MessagesPage owns a full-width frame around its panes.
  messages: dashboard,
  notifications: collection,
  calendar: ["collection", "full-canvas"],
  event: record,
  dashboard,
  adult: dashboard,
  olderAdult: dashboard,
  learning: collection,
  family: dashboard,
  familyContext: record,
  familyMembers: dashboard,
  teaching: dashboard,
  myTeaching: collection,
  teachingQueue: collection,
  facilitation: dashboard,
  launch: ["guided", "two-column"],
  practiceTeaching: collection,
  practiceQueue: collection,
  teacherAssignments: collection,
  staffClass: ["instructional", "two-column"],
  programClassTeaching: ["instructional", "two-column"],
  staffTeaching: dashboard,
  teacher: profile,
  class: ["instructional", "two-column"],
};
