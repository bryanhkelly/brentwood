import type { Persona } from "./persona.ts";
import { resolveRoute, routes, siteTabPath } from "./routes.ts";

type Entry = (typeof routes)[keyof typeof routes];
type NavigationEntry = { path: string; label: string; icon: Entry["icon"] };
const named = (entry: Entry, label: string): NavigationEntry => ({ path: entry.path, icon: entry.icon, label });

/** Stable task-oriented destinations. The complete route catalog remains separate. */
export function primaryNavigation(role: Persona): readonly NavigationEntry[] {
  const home: NavigationEntry = { ...named(routes[role], "Home"), icon: "home" };
  switch (role) {
    case "dashboard":
      return [home, routes.learning, routes.assignments, routes.calendar, routes.messages, routes.discovery];
    case "adult":
    case "olderAdult":
      return [home, routes.learning, routes.calendar, routes.messages, routes.discovery];
    case "family":
      return [home, routes.familyMembers, routes.calendar, routes.messages, routes.discovery];
    case "teaching":
      return [home, routes.myTeaching, routes.teachingQueue, routes.calendar, routes.messages];
    case "practice":
      return [home, routes.practiceTeaching, named(routes.offerings, "My offerings"), routes.calendar, routes.messages];
    case "facilitation":
      return [home, named(routes.liveRoom, "My Sessions"), routes.calendar, routes.messages];
    case "registrar":
      return [home, routes.enrollment, routes.calendar];
    case "siteHome":
      return [
        home,
        routes.people,
        named(routes.programsOverview, "Programs"),
        { ...named(routes.site, "Operations"), path: siteTabPath() },
        routes.calendar,
        named(routes.campaigns, "Communications"),
      ];
    case "shcuExecutive":
      return [home, named(routes.scopedReporting, "Reports")];
    case "intelligence":
      return [home, named(routes.analysis, "Reports"), routes.calendar];
    case "platform":
      return [
        home,
        routes.calendar,
        named(routes.scopedReporting, "Reports"),
        routes.launchApprovals,
        routes.askSettings,
      ];
  }
}

/** Choose one owning primary destination. Detail pages remain independently addressable. */
export function currentPrimaryPath(role: Persona, path: string): string | undefined {
  const entries = primaryNavigation(role);
  const exact = entries.find((entry) => entry.path === path);
  if (exact) return exact.path;
  const route = resolveRoute(path);
  const kind: string = route.kind;
  const base = path.split("?")[0];
  const direct = entries.find((entry) => entry.path === base);
  if (direct) return direct.path;
  const owns = (...kinds: string[]) => kinds.includes(kind);
  let target: string | undefined;
  if (
    owns(
      "calendar",
      "event",
      "communityEvent",
      "publicEvent",
      "conferences",
      "conferenceBookings",
      "personalAppointment",
      "newPersonalAppointment",
    )
  )
    target = routes.calendar.path;
  else if (owns("messages")) target = routes.messages.path;
  else if (role === "dashboard" || role === "adult" || role === "olderAdult") {
    if (role === "dashboard" && owns("assignments", "assessmentAttempt")) target = routes.assignments.path;
    else if (
      owns(
        "virtualMeeting",
        "launchOnboarding",
        "class",
        "personalLearningClass",
        "publicLearning",
        "publicInstitution",
        "publicLearningSite",
        "publicFaculty",
        "publicProgram",
        "grades",
        "records",
        "reportCards",
        "credentials",
        "attendance",
        "teacher",
        "studyGroup",
        "groups",
        "assignments",
        "assessmentAttempt",
      )
    )
      target = routes.learning.path;
    else if (
      owns(
        "discovery",
        "discoveryDetail",
        "registration",
        "demoRegistration",
        "educatorRegistration",
        "serviceDiscovery",
      )
    )
      target = routes.discovery.path;
  } else if (
    role === "family" &&
    owns("discovery", "discoveryDetail", "registration", "educatorRegistration", "serviceDiscovery")
  ) {
    target = routes.discovery.path;
  } else if (
    role === "family" &&
    owns(
      "launchOnboarding",
      "familyMembers",
      "familyContext",
      "familyRecords",
      "records",
      "reportCards",
      "credentials",
      "guardianGroups",
      "guardianFieldTrips",
      "demoRegistration",
    )
  ) {
    target = routes.familyMembers.path;
  } else if (role === "teaching") {
    if (owns("assignments", "scoring", "academicScoring", "staffAttendance")) target = routes.teachingQueue.path;
    else if (
      owns(
        "virtualMeeting",
        "launchOnboarding",
        "staffClass",
        "programClassTeaching",
        "staffTeaching",
        "session",
        "liveRoom",
        "curriculumDetail",
      )
    )
      target = routes.myTeaching.path;
  } else if (role === "practice") {
    if (owns("educatorDelivery", "teachingWorkspace")) target = routes.practiceTeaching.path;
    else if (
      owns(
        "educatorCurriculum",
        "educatorCurriculumDetail",
        "publisherLicensing",
        "educatorAgreements",
        "educatorEarnings",
      )
    )
      target = routes.offerings.path;
  } else if (role === "facilitation" && owns("staffClass", "liveRoom", "display")) {
    target = routes.liveRoom.path;
  } else if (
    role === "registrar" &&
    owns("onboardingReview", "enrollment", "enrollmentPolicy", "academicIssuance", "personRecord")
  ) {
    target = routes.enrollment.path;
  } else if (role === "siteHome") {
    if (owns("onboardingReview", "people", "personRecord", "faculty", "facultyReview", "siteAgreements"))
      target = routes.people.path;
    else if (
      owns(
        "program",
        "programs",
        "programsOverview",
        "credentialAdministration",
        "classes",
        "classRecord",
        "deployment",
        "deployments",
        "catalog",
        "curriculum",
        "curriculumDetail",
        "course",
        "siteLicensing",
        "curriculumMarketplace",
        "curriculumListing",
        "curriculumPurchase",
      )
    )
      target = routes.programsOverview.path;
    else if (owns("campaignDetail", "campaigns", "surveys", "urgentAlerts")) target = routes.campaigns.path;
    else if (
      owns(
        "site",
        "organization",
        "organizations",
        "websiteBrand",
        "websitePreview",
        "websiteTemplates",
        "siteCreation",
        "launchStudio",
        "programStudio",
        "siteSettings",
        "relationships",
        "classification",
        "goLinks",
        "launch",
        "fieldTrips",
        "schoolYears",
        "enrichment",
        "workflows",
        "safeguarding",
        "settings",
        "enrollment",
        "enrollmentPolicy",
        "studentServices",
        "completion",
        "completionPolicies",
        "offeringCatalog",
        "services",
        "procurement",
        "billing",
        "organizationInvoice",
        "onlineSales",
        "offeringPrices",
        "siteOpportunities",
      )
    )
      target = siteTabPath();
  } else if (
    role === "intelligence" &&
    owns(
      "scopedReporting",
      "reports",
      "analysis",
      "funding",
      "organizationFunding",
      "geography",
      "impact",
      "networkOpportunities",
      "reportCenter",
      "executiveDashboard",
      "executiveScorecard",
    )
  ) {
    target = routes.analysis.path;
  } else if (
    (role === "platform" || role === "shcuExecutive") &&
    owns("scopedReporting", "reports", "analysis", "funding", "networkOpportunities")
  ) {
    target = routes.scopedReporting.path;
  }
  return entries.some((entry) => entry.path === target) ? target : undefined;
}
