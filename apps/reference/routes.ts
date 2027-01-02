import { launchSection } from "./launch-conversation-config.ts";
import { seededOrganizationId } from "./institution-state.ts";

export const routes = {
  practice: {
    path: "/teaching/practice",
    catalogId: "instruction.dashboard",
    label: "My practice",
    icon: "home",
  },
  educatorProfile: {
    path: "/account/profile/practice",
    catalogId: "shared.profile",
    label: "Professional profile",
    icon: "user",
  },
  publicEducator: {
    path: "/people/independent-educator",
    catalogId: "shared.person-profile",
    label: "Educator profile",
    icon: "user",
  },
  affiliations: {
    path: "/account/organizations/affiliations",
    catalogId: "shared.profile",
    label: "My affiliations",
    icon: "organization",
  },
  educatorCurriculum: {
    path: "/teaching/curriculum",
    catalogId: "administration.curriculum",
    label: "My curriculum",
    icon: "curriculum",
  },
  offerings: {
    path: "/teaching/offerings",
    catalogId: "administration.classes",
    label: "My offerings",
    icon: "portfolio",
  },
  faculty: {
    path: "/organizations/community/sites/center/faculty",
    catalogId: "administration.people",
    label: "Faculty",
    icon: "workshop",
  },
  facultyReview: {
    path: "/organizations/community/sites/center/class-review",
    catalogId: "administration.class-record",
    label: "Class proposals",
    icon: "approval",
  },
  entrepreneurClass: {
    path: "/classes/ai-business",
    catalogId: "administration.class-record",
    label: "AI business class",
    icon: "class",
  },
  educatorDelivery: {
    path: "/teaching/practice/classes/ai-business",
    catalogId: "instruction.class",
    label: "Class workspace",
    icon: "class",
  },
  educatorRegistration: {
    path: "/register/ai-business",
    catalogId: "shared.registration",
    label: "AI workshop registration",
    icon: "enrollment",
  },
  educatorAgreements: {
    path: "/teaching/practice/agreements",
    catalogId: "commerce.billing",
    label: "My agreements",
    icon: "agreement",
  },
  siteAgreements: {
    path: "/organizations/community/sites/center/faculty-agreements",
    catalogId: "commerce.billing",
    label: "Faculty agreements",
    icon: "agreement",
  },
  curriculumMarketplace: {
    path: "/marketplace/curriculum",
    catalogId: "administration.catalog",
    label: "Curriculum marketplace",
    icon: "sales",
  },
  publisherLicensing: {
    path: "/teaching/practice/licensing",
    catalogId: "administration.curriculum",
    label: "My licenses",
    icon: "license",
  },
  siteLicensing: {
    path: "/operations/curriculum/licenses",
    catalogId: "administration.catalog",
    label: "Licensed curriculum",
    icon: "license",
  },
  networkOpportunities: {
    path: "/intelligence/opportunities",
    catalogId: "commerce.funding",
    label: "Sponsored opportunities",
    icon: "opportunity",
  },
  siteOpportunities: {
    path: "/operations/opportunities",
    catalogId: "administration.workflow",
    label: "Opportunity recruitment",
    icon: "opportunity",
  },
  educatorOpportunities: {
    path: "/teaching/practice/opportunities",
    catalogId: "shared.discovery",
    label: "My opportunities",
    icon: "opportunity",
  },
  educatorServices: {
    path: "/teaching/practice/services",
    catalogId: "commerce.services",
    label: "My services",
    icon: "services",
  },
  serviceDiscovery: {
    path: "/marketplace/educators/services",
    catalogId: "commerce.services",
    label: "Educator services",
    icon: "services",
  },
  educatorEarnings: {
    path: "/teaching/earnings",
    catalogId: "commerce.billing",
    label: "Earnings",
    icon: "earnings",
  },
  fieldTrips: {
    path: "/operations/field-trips",
    catalogId: "administration.field-trips",
    label: "Field trips",
    icon: "fieldTrip",
  },
  schoolYears: {
    path: "/operations/school-years",
    catalogId: "administration.school-years",
    label: "School years",
    icon: "schoolYear",
  },
  goLinks: {
    path: "/organizations/community/sites/center/go-links",
    catalogId: "administration.go-links",
    label: "Managed Go Links",
    icon: "link",
  },
  enrichment: {
    path: "/operations/enrichment",
    catalogId: "administration.enrichment",
    label: "Enrichment review",
    icon: "enrichment",
  },
  workflows: {
    path: "/operations/workflows",
    catalogId: "administration.workflow",
    label: "Connected workflows",
    icon: "integrations",
  },

  catalog: {
    path: "/catalog",
    catalogId: "administration.catalog",
    label: "Catalog",
    icon: "marketplace",
  },
  completion: {
    path: "/completion",
    catalogId: "administration.completion",
    label: "Completion review",
    icon: "completion",
  },
  completionPolicies: {
    path: "/completion/policies",
    catalogId: "administration.completion-policies",
    label: "Completion policies",
    icon: "policy",
  },
  offeringCatalog: {
    path: "/catalog/offerings",
    catalogId: "administration.offering-catalog",
    label: "Programs and offerings",
    icon: "portfolio",
  },
  activity: {
    path: "/account/activity",
    catalogId: "shared.activity",
    label: "My activity",
    icon: "history",
  },
  documents: { path: "/documents", catalogId: "shared.documents", label: "Documents", icon: "document" },
  meetingRoom: {
    path: "/meetings/planning",
    catalogId: "shared.meeting-room",
    label: "Planning meeting",
    icon: "calendar",
  },
  workQueue: { path: "/work", catalogId: "shared.work-queue", label: "Work queue", icon: "workQueue" },
  discovery: {
    path: "/discover",
    catalogId: "shared.discovery",
    label: "Discover",
    icon: "discover",
  },
  discoveryDetail: {
    path: "/discover/:deploymentId",
    catalogId: "shared.discovery-detail",
    label: "Learning opportunity",
    icon: "discover",
  },

  studentServices: {
    path: "/student-services",
    catalogId: "administration.student-services",
    label: "Student services",
    icon: "care",
  },
  safeguarding: {
    path: "/safeguarding",
    catalogId: "administration.safeguarding",
    label: "Safeguarding",
    icon: "safeguarding",
  },
  studentCare: {
    path: "/learning/student-care",
    catalogId: "shared.student-care",
    label: "Student care",
    icon: "care",
  },

  guardianGroups: {
    path: "/family/study-groups",
    catalogId: "guardian.study-groups",
    label: "Study group permissions",
    icon: "studyGroup",
  },
  guardianFieldTrips: {
    path: "/family/field-trips",
    catalogId: "administration.field-trips",
    label: "Field trip permissions",
    icon: "fieldTrip",
  },
  surveys: {
    path: "/surveys",
    catalogId: "administration.surveys",
    label: "Surveys",
    icon: "survey",
  },
  surveyResponse: {
    path: "/surveys/pilot/respond",
    catalogId: "shared.survey-response",
    label: "Workshop feedback",
    icon: "survey",
  },

  settings: {
    path: "/organizations/community/settings",
    catalogId: "administration.settings",
    label: "Organization settings",
    icon: "settings",
  },
  relationships: {
    path: "/organizations/community/relationships",
    catalogId: "administration.relationships",
    label: "Relationships",
    icon: "relationships",
  },
  classification: {
    path: "/organizations/community/classification",
    catalogId: "administration.classification",
    label: "Classification",
    icon: "classification",
  },
  siteSettings: {
    path: "/organizations/community/sites/center/settings",
    catalogId: "administration.site-settings",
    label: "Site settings",
    icon: "settings",
  },
  siteCreation: {
    path: "/sites/new",
    catalogId: "administration.site-creation",
    label: "Create a site",
    icon: "site",
  },
  websiteTemplates: {
    path: "/website-templates",
    catalogId: "administration.website-templates",
    label: "Website templates",
    icon: "website",
  },
  classCredentials: {
    path: "/classes/digital/credentials",
    catalogId: "administration.credential-administration",
    label: "Class certificates",
    icon: "credential",
  },
  deploymentCredentials: {
    path: "/deployments/pilot/credentials",
    catalogId: "administration.credential-administration",
    label: "Program credentials",
    icon: "credential",
  },
  programsOverview: {
    path: "/programs/overview",
    catalogId: "administration.programs",
    label: "Program setup",
    icon: "workshop",
  },
  launchStudio: {
    path: "/organizations/community/operations/community-launch/sites/center/launches/opening/studio",
    catalogId: "administration.launch-studio",
    label: "Launch Studio guided setup",
    icon: "launch",
  },
  programStudio: {
    path: "/programs/new",
    catalogId: "administration.program-studio",
    label: "Program Studio",
    icon: "program",
  },
  launchWorkspace: {
    path: "/organizations/community/operations/community-launch/sites/center/launches/opening",
    catalogId: "administration.launch",
    label: "Launch workspace",
    icon: "launch",
  },
  virtualMeeting: {
    path: "/meetings/digital-skills",
    catalogId: "instruction.session",
    label: "Virtual meeting",
    icon: "video",
  },
  roomHelp: { path: "/learning/room-help", catalogId: "shared.student-care", label: "Room assistance", icon: "help" },
  liveRoom: { path: "/facilitation/room", catalogId: "instruction.session", label: "Live Room", icon: "workshop" },
  session: {
    path: "/facilitation/session",
    catalogId: "instruction.session",
    label: "Classroom Connect",
    icon: "video",
  },
  display: {
    path: "/facilitation/display",
    catalogId: "instruction.display",
    label: "Classroom display",
    icon: "display",
  },
  purchase: {
    path: "/marketplace/purchase",
    catalogId: "commerce.purchasing",
    label: "Purchase learning",
    icon: "purchases",
  },
  procurement: {
    path: "/marketplace/procurement",
    catalogId: "commerce.purchasing",
    label: "Curriculum licensing",
    icon: "purchases",
  },
  billing: { path: "/billing", catalogId: "commerce.billing", label: "Billing", icon: "billing" },
  organizationInvoice: {
    path: "/organizations/community/billing/inv-1042",
    catalogId: "commerce.billing",
    label: "Organization invoice",
    icon: "invoice",
  },
  onlineSales: {
    path: "/organizations/community/online-sales",
    catalogId: "commerce.online-sales",
    label: "Online sales",
    icon: "earnings",
  },
  offeringPrices: {
    path: "/catalog/organizations/community/offering-versions/demo-technology/prices",
    catalogId: "commerce.offering-prices",
    label: "Offering prices",
    icon: "price",
  },
  urgentAlerts: {
    path: "/organizations/community/alerts",
    catalogId: "communications.urgent-alerts",
    label: "Urgent alerts",
    icon: "alert",
  },
  urgentAlert: {
    path: "/alerts/alert-1",
    catalogId: "communications.urgent-alerts",
    label: "Urgent alert",
    icon: "alert",
  },
  myPurchases: { path: "/me/purchases", catalogId: "personal.purchases", label: "My purchases", icon: "purchases" },
  purchaseReceipt: {
    path: "/me/purchases/inv-1042",
    catalogId: "personal.purchases",
    label: "Receipt",
    icon: "invoice",
  },
  purchaseReturn: {
    path: "/purchases/complete",
    catalogId: "commerce.purchase-return",
    label: "Purchase status",
    icon: "invoice",
  },
  organizationFunding: {
    path: "/organizations/community/funding",
    catalogId: "commerce.funding",
    label: "Funding records",
    icon: "funding",
  },
  organizationFundingLedger: {
    path: "/organizations/community/funding/ledger",
    catalogId: "commerce.funding",
    label: "Funding ledger",
    icon: "funding",
  },
  organizationBilling: {
    path: "/organizations/community/billing",
    catalogId: "commerce.billing",
    label: "Organization billing",
    icon: "billing",
  },
  institutionalPurchasing: {
    path: "/organizations/community/purchasing",
    catalogId: "commerce.purchasing",
    label: "Purchasing and licensing",
    icon: "purchases",
  },
  serviceRequest: {
    path: "/organizations/community/professional-services/request",
    catalogId: "commerce.services",
    label: "Request professional service",
    icon: "services",
  },
  campaignRecords: {
    path: "/organizations/community/campaigns/records",
    catalogId: "administration.campaigns",
    label: "Campaign records",
    icon: "announcement",
  },
  campaignRecord: {
    path: "/organizations/community/campaigns/records/cmp-101",
    catalogId: "administration.campaigns",
    label: "Campaign",
    icon: "announcement",
  },
  surveyCommands: {
    path: "/organizations/community/surveys",
    catalogId: "administration.surveys",
    label: "Surveys",
    icon: "survey",
  },
  surveyInvitation: {
    path: "/surveys/invitations/svi-101",
    catalogId: "shared.survey-response",
    label: "Survey invitation",
    icon: "survey",
  },
  staffAttendance: {
    path: "/teaching/attendance",
    catalogId: "instruction.attendance",
    label: "Attendance",
    icon: "attendance",
  },
  account: { path: "/account", catalogId: "shared.account", label: "Settings", icon: "settings" },
  accountAccess: {
    path: "/account/security/access",
    catalogId: "shared.account",
    label: "Account access",
    icon: "security",
  },
  accountHelp: {
    path: "/account/help",
    catalogId: "shared.document",
    label: "Account help",
    icon: "help",
  },
  websiteBrand: {
    path: "/organizations/community/sites/center/website",
    catalogId: "administration.website-editor",
    label: "Website & Brand",
    icon: "website",
  },
  websitePreview: {
    path: "/website-preview/center",
    catalogId: "administration.website-editor",
    label: "Published website preview",
    icon: "website",
  },
  shcuExecutive: {
    path: "/executive/shcu",
    catalogId: "intelligence.intelligence",
    label: "Home",
    icon: "home",
  },
  intelligence: {
    path: "/intelligence",
    catalogId: "intelligence.intelligence",
    label: "Executive overview",
    icon: "home",
  },
  geography: {
    path: "/intelligence/geography",
    catalogId: "intelligence.intelligence",
    label: "Results by location",
    icon: "map",
  },
  funding: {
    path: "/intelligence/funding",
    catalogId: "commerce.funding",
    label: "Partnerships & funding",
    icon: "conference",
  },
  impact: {
    path: "/intelligence/impact",
    catalogId: "intelligence.intelligence",
    label: "Community impact",
    icon: "impact",
  },
  scopedReporting: {
    path: "/workspace/reporting",
    catalogId: "intelligence.reports",
    label: "Reports",
    icon: "reporting",
  },
  /** The report center; the operational ReportWorkspace keeps its journey as one report under it. */
  reportCenter: { path: "/reports", catalogId: "intelligence.reports", label: "Report center", icon: "document" },
  reports: {
    path: "/reports/operations",
    catalogId: "intelligence.reports",
    label: "Operational reports",
    icon: "periodReport",
  },
  instructorReview: {
    path: "/reports/instructor-review",
    catalogId: "intelligence.instructor-review",
    label: "Instructor review",
    icon: "evidence",
  },
  facilitatorPeriod: {
    path: "/reports/facilitator-period",
    catalogId: "intelligence.facilitator-period",
    label: "Facilitator period summary",
    icon: "periodReport",
  },
  personalPeriod: {
    path: "/reports/personal-period",
    catalogId: "intelligence.personal-period",
    label: "My month",
    icon: "history",
  },
  executiveScorecard: {
    path: "/reports/executive-scorecard",
    catalogId: "intelligence.executive-scorecard",
    label: "Executive scorecard",
    icon: "scorecard",
  },
  executiveDashboard: {
    path: "/intelligence/executive",
    catalogId: "intelligence.intelligence",
    label: "Executive dashboard",
    icon: "workshop",
  },
  workspaceHome: { path: "/home", catalogId: "shared.dashboard", label: "Workspace home", icon: "overview" },
  analysis: {
    path: "/reports/participation",
    catalogId: "intelligence.reports",
    label: "Participation analysis",
    icon: "analysis",
  },
  platform: {
    path: "/platform/accounts",
    catalogId: "administration.accounts",
    label: "Platform administration",
    icon: "home",
  },
  launchApprovals: {
    path: "/platform/launch-approvals",
    catalogId: "administration.launch-approvals",
    label: "Launch approvals",
    icon: "approval",
  },
  askSettings: {
    path: "/platform/ask",
    catalogId: "administration.ask-settings",
    label: "Ask settings",
    icon: "ai",
  },
  campaigns: {
    path: "/organizations/community/campaigns",
    catalogId: "administration.campaigns",
    label: "Campaigns",
    icon: "announcement",
  },
  services: {
    path: "/organizations/community/professional-services",
    catalogId: "commerce.services",
    label: "Professional services",
    icon: "services",
  },
  assistant: { path: "/assistant", catalogId: "shared.assistant", label: "Ask", icon: "ai" },
  curriculum: {
    path: "/curriculum",
    catalogId: "administration.curriculum-library",
    label: "Curriculum studio",
    icon: "curriculum",
  },
  connect: {
    path: "/learning/classroom-connect",
    catalogId: "learner.classroom-connect",
    label: "Classroom Connect",
    icon: "workshop",
  },
  assessmentAttempt: {
    path: "/learning/assessments/pilot",
    catalogId: "learner.work",
    label: "Assessment",
    icon: "assessment",
  },
  scoring: {
    path: "/assessment-scoring/pilot",
    catalogId: "instruction.scoring",
    label: "Assessment scoring",
    icon: "grades",
  },
  course: {
    path: "/courses/digital",
    catalogId: "administration.course-profile",
    label: "Course profile",
    icon: "class",
  },
  studyGroup: {
    path: "/learning/study-groups/digital",
    catalogId: "shared.study-groups",
    label: "Study group",
    icon: "studyGroup",
  },
  professional: {
    path: "/account/profile/professional",
    catalogId: "shared.profile",
    label: "Professional profile",
    icon: "user",
  },
  conferences: { path: "/conferences", catalogId: "shared.conferences", label: "Conferences", icon: "conference" },
  conferenceBookings: {
    path: "/conferences/bookings",
    catalogId: "shared.conferences",
    label: "Conference bookings",
    icon: "conference",
  },
  groups: { path: "/study-groups", catalogId: "shared.study-groups", label: "Study groups", icon: "studyGroup" },
  personalAppointment: {
    path: "/calendar/appointments/:eventId",
    catalogId: "personal.calendar-appointment",
    label: "Appointment",
    icon: "calendar",
  },
  newPersonalAppointment: {
    path: "/calendar/new",
    catalogId: "personal.calendar-new-appointment",
    label: "New appointment",
    icon: "calendar",
  },
  classAnnouncements: {
    path: "/classes/:classId/announcements",
    catalogId: "communications.class-announcements",
    label: "Class announcements",
    icon: "announcement",
  },
  registrar: { path: "/registrar", catalogId: "administration.registrar", label: "Registrar", icon: "home" },
  siteHome: {
    path: "/site-overview",
    catalogId: "administration.site-dashboard",
    label: "Site overview",
    icon: "home",
  },
  organizations: {
    path: "/organizations",
    catalogId: "administration.organizations",
    label: "Organizations",
    icon: "organization",
  },
  organization: {
    path: "/organizations/community",
    catalogId: "administration.organization",
    label: "Organization",
    icon: "organization",
  },
  people: {
    path: "/organizations/community/people",
    catalogId: "administration.people",
    label: "People",
    icon: "people",
  },
  site: {
    path: "/organizations/community/sites/center",
    catalogId: "administration.site-profile",
    label: "Site profile",
    icon: "site",
  },
  programs: { path: "/programs", catalogId: "administration.program-portfolio", label: "Programs", icon: "program" },
  program: {
    path: "/programs/digital",
    catalogId: "administration.program-profile",
    label: "Program profile",
    icon: "program",
  },
  deployments: {
    path: "/deployments",
    catalogId: "administration.deployments",
    label: "Site programs",
    icon: "deployment",
  },
  deployment: {
    path: "/deployments/pilot",
    catalogId: "administration.deployment-detail",
    label: "Site program",
    icon: "deployment",
  },
  classes: { path: "/classes", catalogId: "administration.classes", label: "Classes", icon: "class" },
  classRecord: {
    path: "/classes/digital",
    catalogId: "administration.class-record",
    label: "Class record",
    icon: "class",
  },
  enrollment: {
    path: "/enrollments",
    catalogId: "administration.enrollments",
    label: "Enrollment",
    icon: "enrollment",
  },
  registration: {
    path: "/register/digital",
    catalogId: "shared.registration",
    label: "Registration",
    icon: "enrollment",
  },
  assignments: { path: "/learning/assignments", catalogId: "learner.work", label: "Assignments", icon: "assignment" },
  grades: { path: "/learning/grades", catalogId: "learner.work", label: "Grades", icon: "grades" },
  attendance: { path: "/learning/attendance", catalogId: "learner.records", label: "Attendance", icon: "attendance" },
  records: { path: "/learning/records", catalogId: "learner.records", label: "Transcripts", icon: "transcript" },
  reportCards: {
    path: "/learning/report-cards",
    catalogId: "learner.awards",
    label: "Report cards",
    icon: "reportCard",
  },
  credentials: { path: "/learning/credentials", catalogId: "learner.awards", label: "Credentials", icon: "credential" },
  familyCredentials: {
    path: "/family/credentials",
    catalogId: "learner.awards",
    label: "Certificates and badges",
    icon: "credential",
  },
  familyRecords: { path: "/family/attendance", catalogId: "learner.records", label: "Attendance", icon: "attendance" },
  messages: { path: "/messages", catalogId: "shared.messages", label: "Messages", icon: "communication" },
  notifications: {
    path: "/notifications",
    catalogId: "shared.notifications",
    label: "Notifications",
    icon: "notifications",
  },
  calendar: { path: "/calendar", catalogId: "shared.calendar", label: "Calendar", icon: "calendar" },
  event: {
    path: "/calendar/events/m3",
    catalogId: "administration.interest-events",
    label: "Session event",
    icon: "calendar",
  },
  launch: {
    path: "/organizations/community/sites/center/launch",
    catalogId: "administration.launch",
    label: "Launch Studio",
    icon: "launch",
  },
  dashboard: { path: "/", catalogId: "learner.dashboard", label: "Home", icon: "home" },
  adult: { path: "/adult", catalogId: "learner.dashboard", label: "Home", icon: "home" },
  olderAdult: { path: "/older-adult", catalogId: "learner.dashboard", label: "Home", icon: "home" },
  learning: { path: "/learning", catalogId: "learner.my-learning", label: "My Learning", icon: "learning" },
  family: { path: "/family", catalogId: "guardian.dashboard", label: "Family overview", icon: "home" },
  familyMembers: { path: "/family/learners", catalogId: "guardian.dashboard", label: "My Family", icon: "family" },
  familyContext: {
    path: "/family/dependents",
    catalogId: "guardian.dependent-context",
    label: "Your family",
    icon: "security",
  },
  teaching: { path: "/teaching", catalogId: "instruction.dashboard", label: "Teaching", icon: "home" },
  myTeaching: {
    path: "/teaching/portfolio",
    catalogId: "instruction.dashboard",
    label: "My Teaching",
    icon: "workshop",
  },
  teachingQueue: { path: "/teaching/work", catalogId: "instruction.dashboard", label: "Work queue", icon: "workQueue" },
  practiceTeaching: {
    path: "/teaching/practice/portfolio",
    catalogId: "instruction.dashboard",
    label: "My Teaching",
    icon: "workshop",
  },
  practiceQueue: {
    path: "/teaching/practice/work",
    catalogId: "instruction.dashboard",
    label: "Work queue",
    icon: "workQueue",
  },
  teacherAssignments: {
    path: "/teaching/assignments",
    catalogId: "learner.work",
    label: "Assignments",
    icon: "assignment",
  },
  facilitation: { path: "/facilitation", catalogId: "instruction.dashboard", label: "Facilitation", icon: "home" },
  staffClass: { path: "/teaching/classes/:classId", catalogId: "instruction.class", label: "Class", icon: "class" },
  programClassTeaching: {
    path: "/teaching/program-classes/:programId",
    catalogId: "instruction.class",
    label: "Class",
    icon: "class",
  },
  staffTeaching: {
    path: "/teaching/staff/:staffId",
    catalogId: "instruction.dashboard",
    label: "Teaching",
    icon: "home",
  },
  teacher: { path: "/people/:personId", catalogId: "shared.person-profile", label: "Instructor", icon: "user" },
  class: { path: "/learning/classes/:classId", catalogId: "learner.class", label: "Class", icon: "class" },
} as const;

/** Site profile and operations share the same retained record page. */
export const siteTabs = ["overview", "programs", "spaces", "staff", "calendar", "operations"] as const;
export const onboardingPaths = {
  family: "/family/onboarding",
  student: "/learning/onboarding",
  staff: "/teaching/onboarding",
  enrollmentReview: "/operations/onboarding/enrollment",
  staffReview: "/operations/onboarding/staff",
} as const;

/** Organization records. The seeded community organization keeps its established path. */
export function organizationPath(id: string) {
  return id === "community" ? routes.organization.path : "/organizations/" + encodeURIComponent(id);
}

/** Organization site records. The Community Learning Center keeps its established path. */
export function sitePath(id: string, organizationId = "community") {
  return id === "center" ? routes.site.path : organizationPath(organizationId) + "/sites/" + encodeURIComponent(id);
}

/** Launch Studio for a registry site; the community center keeps its original route. */
export function siteLaunchPath(id: string, organizationId = "community", section?: string) {
  const base = id === "center" ? routes.launch.path : sitePath(id, organizationId) + "/launch";
  return section ? base + "?section=" + section : base;
}

export function siteTabPath(tab: (typeof siteTabs)[number] = "operations") {
  return tab === "overview" ? routes.site.path : routes.site.path + "?tab=" + tab;
}

/** Record tab selection is shareable and survives browser history. */
export function recordTabPath(path: string, tab: string) {
  const base = path.split("?")[0]!;
  return tab === "overview" ? base : base + "?" + new URLSearchParams({ tab });
}

function recordTab(query: string | undefined, allowed: readonly string[]) {
  const tab = new URLSearchParams(query).get("tab");
  return tab && allowed.includes(tab) ? { tab } : {};
}

export function classPath(id: string, context: { lesson?: string; tab?: string } = {}) {
  const params = new URLSearchParams();
  if (context.lesson) params.set("lesson", context.lesson);
  if (context.tab) params.set("tab", context.tab);
  const path = routes.class.path.replace(":classId", encodeURIComponent(id));
  return path + (params.size ? "?" + params.toString() : "");
}

/** Carry only a known pilot lesson, never an arbitrary redirect destination. */
export function classWorkPath(path: string, lesson: string) {
  return path + (path.includes("?") ? "&" : "?") + new URLSearchParams({ fromLesson: lesson });
}

export function personRecordPath(id: string) {
  if (id === "teacher") return "/people/teacher";
  if (id === "independent-educator") return routes.publicEducator.path;
  return "/people/record/" + encodeURIComponent(id);
}

const myLearningSections = [
  "overview",
  "classes",
  "achievements",
  "goals",
  "programs",
  "skills",
  "portfolio",
  "history",
  "discover",
  "shared-with-me",
  "saved",
] as const;

export function myLearningSectionPath(section: string) {
  return section !== "overview" && myLearningSections.some((item) => item === section)
    ? routes.learning.path + "?section=" + encodeURIComponent(section)
    : routes.learning.path;
}

export type LearnerRecordKind = "grades" | "records" | "reportCards" | "credentials";

export function learnerRecordPath(kind: LearnerRecordKind, id?: string, family = false) {
  const path =
    family && kind === "records"
      ? "/family/transcripts"
      : family && kind === "reportCards"
        ? "/family/report-cards"
        : routes[kind].path;
  return path + (id ? "?" + new URLSearchParams({ record: id }).toString() : "");
}

/** A learning opportunity's detail page under Discover. */
export function discoveryDetailPath(id: string) {
  return routes.discoveryDetail.path.replace(":deploymentId", encodeURIComponent(id));
}

export function messageThreadPath(id = "welcome") {
  return routes.messages.path + "?thread=" + encodeURIComponent(id);
}

export const accountSections = [
  { id: "overview", label: "Settings", icon: "home" },
  { id: "profile", label: "My profile", icon: "user" },
  { id: "personal", label: "Personal information", icon: "user" },
  { id: "security", label: "Sign-in & security", icon: "security" },
  { id: "privacy", label: "Privacy & visibility", icon: "security" },
  { id: "notifications", label: "Notifications", icon: "notifications" },
  { id: "appearance", label: "Appearance", icon: "appearance" },
  { id: "language", label: "Language & region", icon: "language" },
  { id: "accessibility", label: "Accessibility", icon: "accessibility" },
  { id: "organizations", label: "My organizations", icon: "organization" },
  { id: "family", label: "Family", icon: "people" },
  { id: "integrations", label: "Connected apps", icon: "integrations" },
  { id: "calendar", label: "Calendar & scheduling", icon: "calendar" },
  { id: "communication", label: "Communication", icon: "communication" },
  { id: "learning", label: "Learning preferences", icon: "class" },
  { id: "ai", label: "AI preferences", icon: "ai" },
  { id: "billing", label: "Billing & payments", icon: "billing" },
  { id: "data", label: "Data & privacy", icon: "security" },
] as const;

export type AccountSection = (typeof accountSections)[number]["id"];

export function accountSectionPath(section: AccountSection) {
  return section === "overview" ? routes.account.path : routes.account.path + "/" + section;
}

export const calendarScopes = ["class", "program", "site", "organization", "faculty", "family"] as const;
export type CalendarScope = (typeof calendarScopes)[number];

export function calendarPath(date?: string, eventId?: string, scope?: CalendarScope) {
  const params = new URLSearchParams();
  if (date) params.set("date", date);
  if (eventId) params.set("event", eventId);
  if (scope) params.set("scope", scope);
  return routes.calendar.path + (params.size ? "?" + params.toString() : "");
}

export function publicEventPath(id: string) {
  return "/community/events/" + encodeURIComponent(id);
}

export function calendarRecordPath(id: string, scope?: CalendarScope) {
  return "/calendar/events/" + encodeURIComponent(id) + (scope ? "?scope=" + scope : "");
}

/** A personal appointment's record under the calendar. */
/** A new personal appointment, optionally starting at a chosen `YYYY-MM-DDTHH:MM`. */
export function newAppointmentPath(start?: string) {
  return routes.newPersonalAppointment.path + (start ? "?start=" + start : "");
}

export function personalAppointmentPath(id: string) {
  return routes.personalAppointment.path.replace(":eventId", encodeURIComponent(id));
}

export function classAnnouncementsPath(classId: string) {
  return routes.classAnnouncements.path.replace(":classId", encodeURIComponent(classId));
}

export function assignmentPath(id: string, scope?: CalendarScope) {
  return routes.assignments.path + "/" + encodeURIComponent(id) + (scope ? "?scope=" + scope : "");
}

export function liveRoomPath(id?: string, mode: "facilitator" | "instructor" = "facilitator") {
  const params = new URLSearchParams();
  if (id) params.set("assignment", id);
  if (mode === "instructor") params.set("mode", mode);
  return routes.liveRoom.path + (params.size ? "?" + params.toString() : "");
}
export function teacherAssignmentPath(id: string, learnerId?: string) {
  const path = routes.teacherAssignments.path + "/" + encodeURIComponent(id);
  return learnerId ? path + "?learner=" + encodeURIComponent(learnerId) : path;
}

/** Community enrollment retains its initiating workspace in the URL. */
export function enrollmentPath(
  workspace: "registrar" | "siteHome" = "registrar",
  review?: "applicant" | "demo-after-school",
) {
  const params = new URLSearchParams();
  if (workspace === "siteHome") params.set("workspace", workspace);
  if (review) params.set("review", review);
  return routes.enrollment.path + (params.size ? "?" + params.toString() : "");
}

export function resolveRoute(path: string) {
  if (path === routes.myTeaching.path || path === routes.teachingQueue.path)
    return { kind: "teachingWorkspace", role: "teaching", queue: path === routes.teachingQueue.path } as const;
  if (path === routes.practiceTeaching.path || path === routes.practiceQueue.path)
    return { kind: "teachingWorkspace", role: "practice", queue: path === routes.practiceQueue.path } as const;
  if (path === routes.teacherAssignments.path) return { kind: "assignments", teacher: true } as const;
  const teacherAssignment = /^\/teaching\/assignments\/(a[1-9]\d*)$/.exec(path.split("?")[0]!);
  if (teacherAssignment) {
    const learnerId = new URLSearchParams(path.split("?")[1]).get("learner");
    return {
      kind: "assignments",
      teacher: true,
      assignmentId: teacherAssignment[1]!,
      ...(learnerId && /^[a-z0-9-]{1,80}$/.test(learnerId) ? { learnerId } : {}),
    } as const;
  }
  if (path === routes.virtualMeeting.path) return { kind: "virtualMeeting" } as const;
  if (path === routes.roomHelp.path) return { kind: "roomHelp" } as const;
  if (path === routes.liveRoom.path || path.startsWith(routes.liveRoom.path + "?")) {
    const params = new URLSearchParams(path.split("?")[1]);
    return {
      kind: "liveRoom",
      id: params.get("assignment") ?? undefined,
      mode: params.get("mode") === "instructor" ? ("instructor" as const) : ("facilitator" as const),
    } as const;
  }
  if (path.startsWith(routes.calendar.path + "?")) {
    const params = new URLSearchParams(path.slice(path.indexOf("?") + 1));
    const date = params.get("date") ?? undefined;
    const eventId = params.get("event") ?? undefined;
    const scope = calendarScopes.find((item) => item === params.get("scope"));
    return {
      kind: "calendar",
      date: date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined,
      eventId: eventId && eventId.length <= 250 ? eventId : undefined,
      ...(scope ? { scope } : {}),
    } as const;
  }
  const [recordPath, recordQuery] = path.split("?", 2);
  const fromLesson = new URLSearchParams(recordQuery).get("fromLesson");
  const classContext = fromLesson && /^(intro|practice|apply|review)$/.test(fromLesson) ? { fromLesson } : {};
  const messageThread = new URLSearchParams(recordQuery).get("thread");
  if (recordPath === routes.messages.path && messageThread && /^(welcome|thread-\d+)$/.test(messageThread))
    return { kind: "messages", threadId: messageThread, ...classContext } as const;
  if (recordPath === routes.assessmentAttempt.path) return { kind: "assessmentAttempt", ...classContext } as const;
  const selectedRecord = new URLSearchParams(recordQuery).get("record");
  if (recordPath === routes.credentials.path && new URLSearchParams(recordQuery).get("workspace") === "dashboard") {
    return {
      kind: "credentials",
      workspace: "dashboard",
      ...(selectedRecord && /^[a-zA-Z0-9_-]{1,180}$/.test(selectedRecord) ? { learnerRecordId: selectedRecord } : {}),
    } as const;
  }
  if (selectedRecord && /^[a-zA-Z0-9_-]{1,180}$/.test(selectedRecord)) {
    if (recordPath === routes.grades.path) return { kind: "grades", learnerRecordId: selectedRecord } as const;
    if (recordPath === routes.records.path) return { kind: "records", learnerRecordId: selectedRecord } as const;
    if (recordPath === routes.reportCards.path)
      return { kind: "reportCards", learnerRecordId: selectedRecord } as const;
    if (recordPath === routes.credentials.path)
      return { kind: "credentials", learnerRecordId: selectedRecord } as const;
    if (recordPath === "/family/transcripts")
      return { kind: "records", family: true, learnerRecordId: selectedRecord } as const;
    if (recordPath === "/family/report-cards")
      return { kind: "reportCards", family: true, learnerRecordId: selectedRecord } as const;
  }
  const recordScope = calendarScopes.find((item) => item === new URLSearchParams(recordQuery).get("scope"));
  const publicEvent = /^\/community\/events\/(site-1|event-[a-z0-9-]{1,80})$/.exec(recordPath!);
  if (publicEvent)
    return {
      kind: "publicEvent",
      id: publicEvent[1]!,
      ...(new URLSearchParams(path.split("?")[1]).get("preview") === "learner"
        ? { previewLearner: true as const }
        : {}),
    } as const;
  const calendarRecord = /^\/calendar\/events\/([^/?]+)$/.exec(recordPath!);
  if (calendarRecord) {
    try {
      const eventId = decodeURIComponent(calendarRecord[1]!);
      if (/^(site-1|event-[a-z0-9-]{1,80})$/.test(eventId))
        return { kind: "communityEvent", id: eventId, ...(recordScope ? { scope: recordScope } : {}) } as const;
      if (eventId.length <= 250)
        return { kind: "event", eventId, ...(recordScope ? { scope: recordScope } : {}) } as const;
    } catch {
      // Invalid record identifiers are not valid destinations.
    }
    return { kind: "missing" } as const;
  }
  const assignment = /^\/learning\/assignments\/(a[1-9]\d*)$/.exec(recordPath!);
  if (assignment)
    return {
      kind: "assignments",
      assignmentId: assignment[1]!,
      ...classContext,
      ...(recordScope ? { scope: recordScope } : {}),
    } as const;
  const organizationReport =
    /^\/workspace\/reporting\/(national-denomination|regional-jurisdiction|local-congregation|community-university|shcu|theological-institute|secondary-academy)$/.exec(
      path,
    );
  if (organizationReport) return { kind: "scopedReporting", organizationId: organizationReport[1]! } as const;
  if (path === routes.scopedReporting.path) return { kind: "scopedReporting" } as const;
  const accountSection = accountSections.find((section) => accountSectionPath(section.id) === path);
  if (accountSection) return { kind: "personalAccount", section: accountSection.id } as const;
  if (path === routes.practice.path) return { kind: "practice" } as const;
  if (path === routes.educatorProfile.path) return { kind: "educatorProfile" } as const;
  if (path === routes.publicEducator.path) return { kind: "publicEducator" } as const;
  if (path === routes.affiliations.path) return { kind: "affiliations" } as const;
  if (path === routes.educatorCurriculum.path) return { kind: "educatorCurriculum" } as const;
  const educatorCourse = /^\/teaching\/curriculum\/(ai-business-curriculum|course-[1-9]\d*)$/.exec(path);
  if (educatorCourse) return { kind: "educatorCurriculumDetail", courseId: educatorCourse[1]! } as const;
  if (path === routes.offerings.path) return { kind: "offerings" } as const;
  if (path === routes.faculty.path) return { kind: "faculty" } as const;
  if (path === routes.facultyReview.path) return { kind: "facultyReview" } as const;
  const entrepreneurClass = /^\/classes\/(ai-business|offering-[1-9]\d*)$/.exec(path);
  if (entrepreneurClass) return { kind: "entrepreneurClass", offeringId: entrepreneurClass[1]! } as const;
  if (path === routes.educatorAgreements.path) return { kind: "educatorAgreements" } as const;
  if (path === routes.siteAgreements.path) return { kind: "siteAgreements" } as const;
  const curriculumPurchase = /^\/marketplace\/procurement\/(listing-[1-9]\d*)\/(center|east-bay|site-[1-9]\d*)$/.exec(
    path,
  );
  if (curriculumPurchase)
    return {
      kind: "curriculumPurchase",
      listingId: curriculumPurchase[1]!,
      siteId: curriculumPurchase[2]!,
    } as const;
  if (path === routes.curriculumMarketplace.path) return { kind: "curriculumMarketplace" } as const;
  if (path === routes.publisherLicensing.path) return { kind: "publisherLicensing" } as const;
  if (path === routes.siteLicensing.path) return { kind: "siteLicensing" } as const;
  const listing = /^\/marketplace\/curriculum\/(listing-[1-9]\d*)$/.exec(path);
  if (listing) return { kind: "curriculumListing", listingId: listing[1]! } as const;
  if (path === routes.networkOpportunities.path) return { kind: "networkOpportunities" } as const;
  if (path === routes.siteOpportunities.path) return { kind: "siteOpportunities" } as const;
  if (path === routes.educatorOpportunities.path) return { kind: "educatorOpportunities" } as const;
  const opportunity =
    /^\/teaching\/practice\/opportunities\/(openworks|community-skills|opportunity-[1-9]\d*)\/(center|east-bay|site-[1-9]\d*)$/.exec(
      path,
    );
  if (opportunity)
    return {
      kind: "opportunityDetail",
      opportunityId: opportunity[1]!,
      siteId: opportunity[2]!,
    } as const;
  if (path === routes.educatorServices.path) return { kind: "educatorServices" } as const;
  if (path === routes.serviceDiscovery.path) return { kind: "serviceDiscovery" } as const;
  const serviceEngagement =
    /^\/(teaching\/practice\/services|marketplace\/educators\/services)\/(engagement-[1-9]\d*)$/.exec(path);
  if (serviceEngagement)
    return {
      kind: "serviceEngagement",
      engagementId: serviceEngagement[2]!,
      provider: serviceEngagement[1] === "teaching/practice/services",
    } as const;
  if (path === routes.educatorEarnings.path) return { kind: "educatorEarnings" } as const;
  const educatorDelivery = /^\/teaching\/practice\/classes\/(ai-business|offering-[1-9]\d*)$/.exec(path);
  if (educatorDelivery) return { kind: "educatorDelivery", offeringId: educatorDelivery[1]! } as const;
  if (path === "/family/registration/demo-after-school")
    return { kind: "demoRegistration", offeringId: "demo-after-school", guardian: true } as const;
  const demoRegistration = /^\/register\/(demo-[a-z-]+|network-local|program-[1-9]\d*)$/.exec(path);
  if (demoRegistration) return { kind: "demoRegistration", offeringId: demoRegistration[1]!, guardian: false } as const;
  const educatorRegistration = /^\/register\/(ai-business|offering-[1-9]\d*)$/.exec(path);
  if (educatorRegistration) return { kind: "educatorRegistration", offeringId: educatorRegistration[1]! } as const;
  if (path === routes.dashboard.path) return { kind: "dashboard" } as const;
  if (path === routes.adult.path) return { kind: "adult" } as const;
  if (path === routes.olderAdult.path) return { kind: "olderAdult" } as const;
  const publicFaculty = /^\/community\/faculty\/([a-z0-9-]+)$/.exec(path);
  if (publicFaculty) return { kind: "publicFaculty", id: publicFaculty[1]! } as const;
  const publicProgram = /^\/community\/programs\/([a-z0-9-]+)$/.exec(path);
  if (publicProgram) return { kind: "publicProgram", id: publicProgram[1]! } as const;
  const publicSite = /^\/community\/sites\/([a-z0-9-]+)$/.exec(path);
  if (publicSite) return { kind: "publicLearningSite", id: publicSite[1]! } as const;
  const publicInstitution = /^\/community\/institutions\/([a-z0-9-]+)$/.exec(path);
  if (publicInstitution) return { kind: "publicInstitution", id: publicInstitution[1]! } as const;
  const publicLearning = /^\/community\/classes\/(demo-[a-z-]+|program-[1-9]\d*|network-local)$/.exec(path);
  if (publicLearning) return { kind: "publicLearning", offeringId: publicLearning[1]! } as const;
  const personalClass =
    /^\/personal-learning\/classes\/(demo-finance|demo-technology|demo-community|demo-shcu-digital|demo-ira-rollovers|demo-social-security|demo-online-safety|program-[1-9]\d*|network-local)(?:\?(.*))?$/.exec(
      path,
    );
  if (personalClass)
    return {
      kind: "personalLearningClass",
      classId: personalClass[1]!,
      lesson: new URLSearchParams(personalClass[2]).get("lesson") ?? undefined,
    } as const;
  if (recordPath === routes.learning.path) {
    const section = myLearningSections.find((item) => item === new URLSearchParams(recordQuery).get("section"));
    return section ? ({ kind: "learning", section } as const) : ({ kind: "learning" } as const);
  }
  if (path === routes.family.path) return { kind: "family" } as const;
  if (path === routes.familyContext.path) return { kind: "familyContext" } as const;
  if (recordPath === routes.familyMembers.path)
    return { kind: "familyMembers", learnerId: new URLSearchParams(recordQuery).get("learner") ?? undefined } as const;
  if (path === routes.teaching.path) return { kind: "teaching" } as const;
  if (path === routes.facilitation.path) return { kind: "facilitation" } as const;
  if (path === "/people/teacher") return { kind: "teacher" } as const;
  const personRecord = /^\/people\/record\/([a-zA-Z0-9_-]{1,100})$/.exec(recordPath!);
  if (personRecord)
    return {
      kind: "personRecord",
      personId: personRecord[1]!,
      ...(new URLSearchParams(recordQuery).get("from") === "class-roster" ? { from: "class-roster" as const } : {}),
    } as const;
  if (path === routes.registrar.path) return { kind: "registrar" } as const;
  if (path === routes.siteHome.path) return { kind: "siteHome" } as const;
  if (path === routes.organizations.path) return { kind: "organizations" } as const;
  if (recordPath === routes.organizations.path && new URLSearchParams(recordQuery).get("create") === "organization")
    return { kind: "organizations", create: true } as const;
  if (recordPath === routes.organization.path)
    return {
      kind: "organization",
      ...recordTab(recordQuery, ["overview", "operations", "sites", "calendar"]),
    } as const;
  const demoOrganization =
    /^\/organizations\/(national-denomination|regional-jurisdiction|local-congregation|community-university|shcu|theological-institute|secondary-academy)$/.exec(
      path,
    );
  if (demoOrganization) return { kind: "organization", recordId: demoOrganization[1]! } as const;
  const createdOrganization = /^\/organizations\/(org-[1-9]\d*)$/.exec(recordPath ?? "");
  if (createdOrganization)
    return {
      kind: "organization",
      recordId: createdOrganization[1]!,
      ...recordTab(recordQuery, ["overview", "sites"]),
    } as const;
  if (path === routes.people.path) return { kind: "people" } as const;
  const organizationPeople = /^\/organizations\/(org-[1-9]\d*)\/people$/.exec(recordPath);
  if (organizationPeople) return { kind: "people", recordId: organizationPeople[1]! } as const;
  const organizationSiteLaunch = /^\/organizations\/([a-z][a-z0-9-]*)\/sites\/(east-bay|site-[1-9]\d*)\/launch$/.exec(
    recordPath ?? "",
  );
  if (organizationSiteLaunch)
    return {
      kind: "launch",
      organizationId: organizationSiteLaunch[1]!,
      siteId: organizationSiteLaunch[2]!,
      section: launchSection(new URLSearchParams(recordQuery).get("section")),
    } as const;
  // Every registry site except the Community Learning Center, seeded or created, uses this route.
  const organizationSite = /^\/organizations\/([a-z][a-z0-9-]*)\/sites\/(east-bay|site-[1-9]\d*)$/.exec(
    recordPath ?? "",
  );
  if (organizationSite)
    return {
      kind: "site",
      organizationId: organizationSite[1]!,
      recordId: organizationSite[2]!,
      ...recordTab(recordQuery, ["overview", "programs", "staff"]),
    } as const;
  if (recordPath === routes.site.path) {
    const tab = new URLSearchParams(recordQuery).get("tab");
    if (tab === null) return { kind: "site" } as const;
    if (siteTabs.some((item) => item === tab)) return { kind: "site", tab } as const;
    return { kind: "missing" } as const;
  }
  if (path === "/programs/create") return { kind: "programs", create: true } as const;
  if (recordPath === routes.programs.path) {
    const id = new URLSearchParams(recordQuery).get("program");
    return {
      kind: "programs",
      create: false,
      ...(id && /^program-[1-9]\d*$/.test(id) ? { recordId: id } : {}),
    } as const;
  }
  if (recordPath === routes.program.path)
    return {
      kind: "program",
      ...recordTab(recordQuery, ["overview", "offerings", "deployments", "faculty", "calendar"]),
    } as const;
  if (path === routes.deployments.path) return { kind: "deployments" } as const;
  if (recordPath === "/deployments/network-local")
    return {
      kind: "deployment",
      recordId: "network-local",
      ...recordTab(recordQuery, ["overview", "classes"]),
    } as const;
  if (recordPath === routes.deployment.path)
    return { kind: "deployment", ...recordTab(recordQuery, ["overview", "classes"]) } as const;
  if (path === routes.classes.path) return { kind: "classes" } as const;
  if (recordPath === routes.classRecord.path)
    return {
      kind: "classRecord",
      ...recordTab(recordQuery, ["overview", "curriculum", "roster", "schedule", "staff", "calendar"]),
    } as const;
  if (recordPath === "/classes/network-local")
    return {
      kind: "classRecord",
      recordId: "network-local",
      ...recordTab(recordQuery, ["overview", "curriculum", "roster"]),
    } as const;
  const demoClassRecord = /^\/classes\/(demo-finance|demo-technology|demo-after-school)$/.exec(recordPath!);
  if (demoClassRecord)
    return {
      kind: "classRecord",
      recordId: demoClassRecord[1]!,
      ...recordTab(recordQuery, ["overview", "roster"]),
    } as const;
  const academicEnrollment = /^\/enrollments\/(demo-ministry|demo-secondary)$/.exec(path);
  if (academicEnrollment) return { kind: "enrollment", recordId: academicEnrollment[1]! } as const;
  if (path === "/enrollments/setup" || path === "/enrollments/settings")
    return { kind: "enrollmentPolicy", setup: path.endsWith("/setup") } as const;
  if (recordPath === routes.enrollment.path) {
    const params = new URLSearchParams(recordQuery);
    const workspace = params.get("workspace") === "siteHome" ? ("siteHome" as const) : undefined;
    const review = params.get("review");
    return {
      kind: "enrollment",
      ...(workspace ? { workspace } : {}),
      ...(review === "applicant" || review === "demo-after-school"
        ? { review: review as "applicant" | "demo-after-school" }
        : {}),
    } as const;
  }
  if (path === routes.registration.path) return { kind: "registration" } as const;
  if (path === routes.assignments.path) return { kind: "assignments" } as const;
  if (path === routes.grades.path) return { kind: "grades" } as const;
  if (path === routes.attendance.path) return { kind: "attendance" } as const;
  if (path === "/family/transcripts") return { kind: "records", family: true } as const;
  // Report cards and the credential wallet render learner.awards, which link each issued document, revision and
  // credential record directly.
  if (path === "/family/report-cards") return { kind: "reportCards", family: true, awards: true } as const;
  if (path === routes.records.path) return { kind: "records" } as const;
  if (path === routes.reportCards.path) return { kind: "reportCards", awards: true } as const;
  if (path === routes.familyCredentials.path) return { kind: "credentials", family: true, awards: true } as const;
  if (path === routes.credentials.path) return { kind: "credentials", awards: true } as const;
  if (path === routes.familyRecords.path) return { kind: "familyRecords" } as const;
  if (path === routes.messages.path) return { kind: "messages" } as const;
  if (path === routes.notifications.path) return { kind: "notifications" } as const;
  if (path === routes.calendar.path) return { kind: "calendar" } as const;
  if (path === "/launch/family" || path === onboardingPaths.family)
    return { kind: "launchOnboarding", audience: "family" } as const;
  if (path === "/launch/student" || path === onboardingPaths.student)
    return { kind: "launchOnboarding", audience: "student" } as const;
  if (path === "/launch/staff" || path === onboardingPaths.staff)
    return { kind: "launchOnboarding", audience: "staff" } as const;
  if (path === onboardingPaths.enrollmentReview || path === onboardingPaths.staffReview)
    return { kind: "onboardingReview", staff: path === onboardingPaths.staffReview } as const;
  if (path === "/launch/hub/school") return { kind: "launch" } as const;
  if (recordPath === routes.launch.path) {
    const query = new URLSearchParams(path.split("?")[1]);
    return {
      kind: "launch",
      organizationId: seededOrganizationId,
      siteId: "center",
      section: launchSection(query.get("section")),
      legacy: query.get("legacy") === "1",
    } as const;
  }
  if (path === routes.shcuExecutive.path) return { kind: "shcuExecutive" } as const;
  if (path === routes.intelligence.path) return { kind: "intelligence" } as const;
  if (path === routes.geography.path) return { kind: "geography" } as const;
  if (path === routes.funding.path) return { kind: "funding" } as const;
  if (path === routes.impact.path) return { kind: "impact" } as const;
  if (path === routes.reports.path) return { kind: "reports" } as const;
  if (path === routes.analysis.path) return { kind: "analysis" } as const;
  if (path === routes.reportCenter.path) return { kind: "reportCenter" } as const;
  if (path === routes.executiveDashboard.path) return { kind: "executiveDashboard" } as const;
  if (path === routes.workspaceHome.path) return { kind: "workspaceHome" } as const;
  if (path.split("?")[0] === routes.instructorReview.path) {
    const classId = new URLSearchParams(path.split("?")[1]).get("class");
    return {
      kind: "instructorReview",
      ...(classId && /^[a-z0-9-]{1,80}$/.test(classId) ? { classId } : {}),
    } as const;
  }
  if (path === routes.facilitatorPeriod.path) return { kind: "facilitatorPeriod" } as const;
  if (path === routes.personalPeriod.path) return { kind: "personalPeriod" } as const;
  if (path === routes.executiveScorecard.path) return { kind: "executiveScorecard" } as const;
  if (path === routes.platform.path) return { kind: "platform" } as const;
  if (path === routes.launchApprovals.path) return { kind: "launchApprovals" } as const;
  if (path === routes.askSettings.path) return { kind: "askSettings" } as const;
  if (path === routes.campaigns.path + "/setup") return { kind: "campaigns", setup: true } as const;
  if (path === routes.campaigns.path) return { kind: "campaigns", setup: false } as const;
  const campaign = /^\/organizations\/community\/campaigns\/([1-9]\d*)$/.exec(path);
  if (campaign) return { kind: "campaignDetail", campaignId: Number(campaign[1]) } as const;
  if (path === routes.services.path) return { kind: "services" } as const;
  if (path === routes.assistant.path) return { kind: "assistant" } as const;
  if (path === routes.curriculum.path) return { kind: "curriculum" } as const;
  const organizationCurriculum = /^\/organizations\/(org-[1-9]\d*)\/curriculum$/.exec(path);
  if (organizationCurriculum) return { kind: "curriculum", organizationId: organizationCurriculum[1]! } as const;
  const courseEditor = /^\/curriculum\/(digital|course-[1-9]\d*)$/.exec(path);
  if (courseEditor) return { kind: "curriculumDetail", courseId: courseEditor[1]! } as const;
  if (path === routes.connect.path) return { kind: "connect" } as const;
  if (path === "/assessment-scoring/demo-secondary") return { kind: "academicScoring" } as const;
  if (path === "/academic-records/demo-secondary") return { kind: "academicIssuance" } as const;
  if (path === routes.scoring.path) return { kind: "scoring" } as const;
  if (path === routes.assessmentAttempt.path) return { kind: "assessmentAttempt" } as const;
  if (path === routes.course.path) return { kind: "course" } as const;
  if (path === routes.studyGroup.path) return { kind: "studyGroup" } as const;
  if (path === routes.professional.path) return { kind: "professional" } as const;
  if (path === routes.conferences.path) return { kind: "conferences" } as const;
  if (path === routes.conferenceBookings.path) return { kind: "conferenceBookings" } as const;
  if (path === routes.groups.path) return { kind: "groups" } as const;
  if (path === routes.newPersonalAppointment.path || path.startsWith(routes.newPersonalAppointment.path + "?")) {
    const start = new URLSearchParams(path.split("?")[1]).get("start");
    return {
      kind: "newPersonalAppointment",
      ...(start && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(start) ? { start } : {}),
    } as const;
  }
  const personalAppointment = /^\/calendar\/appointments\/([a-z0-9-]{1,120})$/.exec(path);
  if (personalAppointment) return { kind: "personalAppointment", eventId: personalAppointment[1]! } as const;
  const classAnnouncements = /^\/classes\/([a-z0-9-]{1,80})\/announcements$/.exec(path);
  if (classAnnouncements) return { kind: "classAnnouncements", classId: classAnnouncements[1]! } as const;
  if (path === routes.websiteBrand.path) return { kind: "websiteBrand" } as const;
  if (path === routes.websitePreview.path) return { kind: "websitePreview" } as const;
  if (path === routes.staffAttendance.path) return { kind: "staffAttendance" } as const;
  if (path === routes.accountAccess.path) return { kind: "accountAccess" } as const;
  if (path === routes.accountHelp.path) return { kind: "accountHelp" } as const;
  if (path === routes.purchase.path) return { kind: "purchase" } as const;
  if (path === routes.procurement.path) return { kind: "procurement" } as const;
  if (path === routes.billing.path) return { kind: "billing" } as const;
  const organizationInvoice = /^\/organizations\/community\/billing\/(inv-\d{4})$/.exec(path);
  if (organizationInvoice) return { kind: "organizationInvoice", invoiceId: organizationInvoice[1]! } as const;
  if (path === routes.onlineSales.path) return { kind: "onlineSales" } as const;
  const offeringPrices = /^\/catalog\/organizations\/community\/offering-versions\/([a-z0-9-]{1,80})\/prices$/.exec(
    path,
  );
  if (offeringPrices) return { kind: "offeringPrices", offeringVersionId: offeringPrices[1]! } as const;
  if (path === routes.urgentAlerts.path) return { kind: "urgentAlerts" } as const;
  const urgentAlert = /^\/alerts\/(alert-[1-9]\d*)$/.exec(path);
  if (urgentAlert) return { kind: "urgentAlert", alertId: urgentAlert[1]! } as const;
  if (path === routes.myPurchases.path) return { kind: "myPurchases" } as const;
  const purchaseReceipt = /^\/me\/purchases\/(inv-\d{4})$/.exec(path);
  if (purchaseReceipt) return { kind: "purchaseReceipt", invoiceId: purchaseReceipt[1]! } as const;
  const purchaseReturn = /^\/purchases\/([a-z-]{1,40})$/.exec(path);
  if (purchaseReturn)
    return {
      kind: "purchaseReturn",
      outcome:
        purchaseReturn[1] === "complete" || purchaseReturn[1] === "cancelled"
          ? (purchaseReturn[1] as "complete" | "cancelled")
          : null,
    } as const;
  if (path === routes.organizationFunding.path) return { kind: "organizationFunding" } as const;
  if (path === routes.organizationFundingLedger.path) return { kind: "organizationFundingLedger" } as const;
  if (path === routes.organizationBilling.path) return { kind: "organizationBilling" } as const;
  if (path === routes.institutionalPurchasing.path) return { kind: "institutionalPurchasing" } as const;
  if (path === routes.serviceRequest.path) return { kind: "serviceRequest" } as const;
  if (path === routes.campaignRecords.path) return { kind: "campaignRecords" } as const;
  const campaignRecord = /^\/organizations\/community\/campaigns\/records\/(cmp-\d{3})$/.exec(path);
  if (campaignRecord) return { kind: "campaignRecord", campaignId: campaignRecord[1]! } as const;
  if (path === routes.surveyCommands.path) return { kind: "surveyCommands" } as const;
  const surveyInvitation = /^\/surveys\/invitations\/([^/]+)$/.exec(path);
  if (surveyInvitation) return { kind: "surveyInvitation", invitationId: surveyInvitation[1]! } as const;
  if (path === routes.session.path) return { kind: "session" } as const;
  if (path === routes.display.path) return { kind: "display" } as const;
  const siteSettings =
    /^\/organizations\/([a-z][a-z0-9-]*)\/sites\/(center|east-bay|site-[1-9]\d*)\/settings(?:\/(profile|location|rooms|website|routes|people|approval|close))?$/.exec(
      path,
    );
  if (siteSettings)
    return {
      kind: "siteSettings",
      organizationId: siteSettings[1]!,
      siteId: siteSettings[2]!,
      section: siteSettings[3] ?? "overview",
    } as const;
  if (path === routes.websiteTemplates.path) return { kind: "websiteTemplates" } as const;
  if (path === routes.siteCreation.path) return { kind: "siteCreation" } as const;
  if (path === routes.launchStudio.path) return { kind: "launchStudio" } as const;
  if (path === routes.programStudio.path) return { kind: "programStudio" } as const;
  const credentialRecord = /^\/(classes\/digital|deployments\/pilot)\/credentials$/.exec(path);
  if (credentialRecord)
    return {
      kind: "credentialAdministration",
      recordKind: credentialRecord[1]!.startsWith("classes") ? ("class" as const) : ("deployment" as const),
      recordId: credentialRecord[1]!.split("/")[1]!,
    } as const;
  if (path === routes.programsOverview.path) return { kind: "programsOverview" } as const;
  // Launch Studio's operational workspace at its Becomuna route shape; `?legacy=1` remains an alias.
  if (path === routes.launchWorkspace.path)
    return {
      kind: "launch",
      organizationId: seededOrganizationId,
      siteId: "center",
      section: launchSection(null),
      legacy: true,
    } as const;
  if (path === routes.relationships.path) return { kind: "relationships" } as const;
  if (path === routes.classification.path) return { kind: "classification" } as const;
  if (path === routes.settings.path) return { kind: "settings" } as const;
  if (path === routes.guardianGroups.path) return { kind: "guardianGroups" } as const;
  if (path === routes.guardianFieldTrips.path) return { kind: "guardianFieldTrips" } as const;
  if (path === routes.surveys.path) return { kind: "surveys" } as const;
  if (path === routes.surveyResponse.path) return { kind: "surveyResponse" } as const;
  if (path === routes.studentServices.path) return { kind: "studentServices" } as const;
  if (path === routes.safeguarding.path) return { kind: "safeguarding" } as const;
  if (path === routes.studentCare.path) return { kind: "studentCare" } as const;
  if (recordPath === "/catalog/setup") {
    const programId = new URLSearchParams(recordQuery).get("program");
    return {
      kind: "catalog",
      setup: true,
      ...(programId && /^program-[1-9]\d*$/.test(programId) ? { programId } : {}),
    } as const;
  }
  if (path === routes.catalog.path) return { kind: "catalog", setup: false } as const;
  if (path === routes.completion.path) return { kind: "completion" } as const;
  if (path === routes.completionPolicies.path) return { kind: "completionPolicies" } as const;
  if (path === routes.offeringCatalog.path) return { kind: "offeringCatalog" } as const;
  if (path === "/completion/demo-leadership") return { kind: "completion", leadership: true } as const;
  const offeringCompletion = /^\/completion\/(demo-ministry|network-local)$/.exec(recordPath!);
  if (offeringCompletion) {
    // Reviewed completion is per learner: Alex Morgan by default, or a registered learner by id.
    const learner = new URLSearchParams(recordQuery).get("learner");
    if (learner !== null && !/^(adult|olderAdult|teaching|learner-[1-9]\d*)$/.test(learner))
      return { kind: "missing" } as const;
    return {
      kind: "completion",
      offeringId: offeringCompletion[1]!,
      ...(learner ? { learnerId: learner } : {}),
    } as const;
  }
  if (recordPath === routes.activity.path)
    return {
      kind: "activity",
      currentSessionOnly: new URLSearchParams(recordQuery).get("session") === "current",
    } as const;
  if (path === routes.documents.path) return { kind: "documents" } as const;
  if (path === routes.meetingRoom.path) return { kind: "meetingRoom" } as const;
  if (path === routes.workQueue.path) return { kind: "workQueue" } as const;
  if (path === routes.discovery.path) return { kind: "discovery" } as const;
  const discoveryDetail = /^\/discover\/([a-z0-9-]{1,80})$/.exec(path);
  if (discoveryDetail) return { kind: "discoveryDetail", deploymentId: discoveryDetail[1]! } as const;
  if (path === routes.fieldTrips.path) return { kind: "fieldTrips" } as const;
  if (path === routes.schoolYears.path + "/setup") return { kind: "schoolYears", setup: true } as const;
  if (path === routes.schoolYears.path) return { kind: "schoolYears", setup: false } as const;
  if (path === routes.goLinks.path) return { kind: "goLinks" } as const;
  if (path === routes.enrichment.path) return { kind: "enrichment" } as const;
  if (path === routes.workflows.path) return { kind: "workflows" } as const;
  const programTeaching = /^\/teaching\/program-classes\/(program-[1-9]\d*)$/.exec(recordPath!);
  if (programTeaching) return { kind: "programClassTeaching", programId: programTeaching[1]! } as const;
  const staffTeaching = /^\/teaching\/staff\/(staff-[1-9]\d*)$/.exec(recordPath!);
  if (staffTeaching) return { kind: "staffTeaching", staffId: staffTeaching[1]! } as const;
  const staff = /^\/teaching\/classes\/([^/?]+)$/.exec(recordPath!);
  if (staff) {
    try {
      const params = new URLSearchParams(recordQuery);
      const tab = params.get("tab");
      if (
        tab !== null &&
        !["overview", "roster", "schedule", "attendance", "gradebook", "resources", "submissions"].includes(tab)
      )
        return { kind: "missing" } as const;
      const mode = params.get("mode");
      if (mode !== null && mode !== "instructor" && mode !== "facilitator") return { kind: "missing" } as const;
      return {
        kind: "staffClass",
        classId: decodeURIComponent(staff[1]!),
        mode: mode === "facilitator" ? "facilitator" : "instructor",
        ...(tab ? { tab } : {}),
      } as const;
    } catch {
      return { kind: "missing" } as const;
    }
  }
  const match = /^\/learning\/classes\/([^/?]+)$/.exec(recordPath!);
  if (match) {
    try {
      const params = new URLSearchParams(recordQuery);
      const lesson = params.get("lesson");
      const tab = params.get("tab");
      if (lesson !== null && !/^[a-z0-9-]{1,80}$/.test(lesson)) return { kind: "missing" } as const;
      const tabs = ["overview", "calendar", "resources", "notes"];
      if (decodeURIComponent(match[1]!) === "digital")
        tabs.push("assignments", "assessments", "discussions", "transcript");
      if (tab !== null && !tabs.includes(tab)) return { kind: "missing" } as const;
      return {
        kind: "class",
        classId: decodeURIComponent(match[1]!),
        ...(lesson ? { lesson } : {}),
        ...(tab ? { tab } : {}),
      } as const;
    } catch {
      // Malformed fragments are not valid destinations.
    }
  }
  return { kind: "missing" } as const;
}

export function programClassTeachingPath(id: string) {
  return routes.programClassTeaching.path.replace(":programId", encodeURIComponent(id));
}

export function staffTeachingPath(id: string) {
  return routes.staffTeaching.path.replace(":staffId", encodeURIComponent(id));
}

export function staffClassPath(id: string, mode: "instructor" | "facilitator", tab?: string) {
  const params = new URLSearchParams({ mode });
  if (tab) params.set("tab", tab);
  return routes.staffClass.path.replace(":classId", encodeURIComponent(id)) + "?" + params.toString();
}

// Contextual catalog entries reuse existing route behavior; no duplicate page or route.
export const contextualCatalog = {
  "shared.dashboard": "persona-selected workspace home",
  "shared.not-found": "missing-route recovery",
} as const;

export function campaignPath(id: number) {
  return routes.campaigns.path + "/" + id;
}

/** An organization's curriculum library. The community keeps its established path. */
export function curriculumLibraryPath(organizationId: string) {
  return organizationId === "community" ? routes.curriculum.path : organizationPath(organizationId) + "/curriculum";
}

export function curriculumPath(id: string) {
  return routes.curriculum.path + "/" + encodeURIComponent(id);
}

export function educatorCoursePath(id: string) {
  return routes.educatorCurriculum.path + "/" + encodeURIComponent(id);
}

export function educatorClassPath(id: string, view: "record" | "delivery" | "registration") {
  const prefix = view === "record" ? "/classes/" : view === "delivery" ? "/teaching/practice/classes/" : "/register/";
  return prefix + encodeURIComponent(id);
}

export function curriculumListingPath(id: string) {
  return routes.curriculumMarketplace.path + "/" + encodeURIComponent(id);
}

export function curriculumPurchasePath(id: string, site: string) {
  return routes.procurement.path + "/" + encodeURIComponent(id) + "/" + site;
}

export function opportunityPath(id: string, site: string) {
  return routes.educatorOpportunities.path + "/" + encodeURIComponent(id) + "/" + site;
}

export function serviceEngagementPath(id: string, provider: boolean) {
  return (provider ? routes.educatorServices.path : routes.serviceDiscovery.path) + "/" + encodeURIComponent(id);
}
