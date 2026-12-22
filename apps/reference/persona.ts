import { resolveRoute, routes } from "./routes.ts";

export const personas = [
  "dashboard",
  "adult",
  "olderAdult",
  "family",
  "teaching",
  "practice",
  "facilitation",
  "registrar",
  "siteHome",
  "intelligence",
  "shcuExecutive",
  "platform",
] as const;
export type Persona = (typeof personas)[number];

const adminRouteKinds = new Set<string>([
  "siteHome",
  "organizations",
  "organization",
  "people",
  "site",
  "programs",
  "program",
  "deployments",
  "deployment",
  "classes",
  "classRecord",
]);

export function routePersona(route: ReturnType<typeof resolveRoute>): Persona | undefined {
  if (route.kind === "shcuExecutive") return "shcuExecutive";
  if (route.kind === "scopedReporting" && "organizationId" in route && route.organizationId === "shcu")
    return "shcuExecutive";
  if (route.kind === "enrollment" && "workspace" in route && route.workspace === "siteHome") return "siteHome";
  if (route.kind === "teachingWorkspace") return route.role;
  if (route.kind === "assignments" && "teacher" in route) return "teaching";
  if (route.kind === "onboardingReview") return route.staff ? "siteHome" : "registrar";
  if (route.kind === "launchOnboarding")
    return route.audience === "family" ? "family" : route.audience === "staff" ? "teaching" : "dashboard";
  if (route.kind === "scopedReporting" && typeof route.organizationId === "string")
    return ["national-denomination", "regional-jurisdiction"].includes(route.organizationId)
      ? "intelligence"
      : "siteHome";
  if (route.kind === "roomHelp") return "dashboard";
  if (route.kind === "liveRoom") return route.mode === "instructor" ? "teaching" : "facilitation";
  if (route.kind === "session") return "teaching";
  if (route.kind === "academicScoring") return "teaching";
  if (route.kind === "academicIssuance") return "registrar";
  if (route.kind === "records" || route.kind === "reportCards") return "family" in route ? "family" : "dashboard";
  if (route.kind === "adult") return "adult";
  if (route.kind === "olderAdult") return "olderAdult";
  if (route.kind === "personalLearningClass") return undefined;
  if (route.kind === "credentials")
    return "workspace" in route ? route.workspace : "family" in route ? "family" : undefined;
  if (route.kind === "demoRegistration") return route.guardian ? "family" : "dashboard";
  if (
    route.kind === "dashboard" ||
    route.kind === "assessmentAttempt" ||
    (route.kind === "publicEvent" && "previewLearner" in route) ||
    route.kind === "class" ||
    route.kind === "activity" ||
    route.kind === "studentCare" ||
    route.kind === "discovery"
  )
    return "dashboard";
  if (
    [
      "practice",
      "affiliations",
      "educatorCurriculum",
      "offerings",
      "educatorEarnings",
      "educatorProfile",
      "educatorAgreements",
    ].includes(route.kind)
  )
    return "practice";
  if (
    route.kind === "educatorDelivery" ||
    route.kind === "educatorCurriculumDetail" ||
    route.kind === "publisherLicensing"
  )
    return "practice";
  if (
    route.kind === "curriculumMarketplace" ||
    route.kind === "curriculumListing" ||
    route.kind === "siteLicensing" ||
    route.kind === "curriculumPurchase"
  )
    return "siteHome";
  if (route.kind === "educatorOpportunities" || route.kind === "opportunityDetail") return "practice";
  if (route.kind === "siteOpportunities") return "siteHome";
  if (route.kind === "networkOpportunities") return "intelligence";
  // Organization finance and urgent alerts are the community administrator's; funding records are executive.
  if (["onlineSales", "offeringPrices", "urgentAlerts", "organizationInvoice"].includes(route.kind)) return "siteHome";
  if (route.kind === "organizationFunding") return "intelligence";
  if (route.kind === "educatorServices") return "practice";
  if (route.kind === "serviceDiscovery") return "dashboard";
  if (route.kind === "serviceEngagement") return route.provider ? "practice" : "dashboard";
  if (route.kind === "educatorRegistration") return "dashboard";
  if (["faculty", "facultyReview", "entrepreneurClass", "siteAgreements"].includes(route.kind)) return "siteHome";
  // Report-center reports open in the workspace of the person they describe; the center itself is shared.
  if (route.kind === "instructorReview") return "teaching";
  if (route.kind === "facilitatorPeriod") return "facilitation";
  const executive = [
    "intelligence",
    "geography",
    "funding",
    "impact",
    "reports",
    "analysis",
    "executiveDashboard",
    "executiveScorecard",
  ].includes(route.kind);
  const platform = route.kind === "platform" || route.kind === "launchApprovals";
  return executive
    ? "intelligence"
    : platform
      ? "platform"
      : route.kind === "registrar" || route.kind === "enrollment"
        ? "registrar"
        : adminRouteKinds.has(route.kind) ||
            [
              "launch",
              "relationships",
              "classification",
              "settings",
              "siteSettings",
              "websiteTemplates",
              "siteCreation",
              "launchStudio",
              "programStudio",
              "credentialAdministration",
              "programsOverview",
              "surveys",
              "studentServices",
              "catalog",
              "completion",
              "completionPolicies",
              "offeringCatalog",
              "fieldTrips",
              "schoolYears",
              "goLinks",
              "enrichment",
              "workflows",
              "safeguarding",
              "websiteBrand",
              "websitePreview",
              "campaigns",
              "campaignDetail",
              "services",
              "procurement",
              "billing",
              "curriculum",
              "curriculumDetail",
              "course",
            ].includes(route.kind)
          ? "siteHome"
          : [
                "family",
                "familyMembers",
                "familyContext",
                "familyRecords",
                "guardianGroups",
                "guardianFieldTrips",
              ].includes(route.kind)
            ? "family"
            : route.kind === "teaching" ||
                route.kind === "professional" ||
                route.kind === "scoring" ||
                route.kind === "staffAttendance" ||
                route.kind === "programClassTeaching" ||
                route.kind === "staffTeaching" ||
                (route.kind === "staffClass" && route.mode === "instructor")
              ? "teaching"
              : route.kind === "facilitation" ||
                  route.kind === "display" ||
                  (route.kind === "staffClass" && route.mode === "facilitator")
                ? "facilitation"
                : undefined;
}

/** A learner record created in the application. */
export type LearnerRecordId = `learner-${number}`;
/** Workspaces a created staff member can act in, by their role grant. */
export const staffWorkspacePersonas = ["teaching", "siteHome", "registrar", "facilitation"] as const;

/** The workspace each actable staff role works in. */
export const staffRoleWorkspaces: Partial<Record<string, (typeof staffWorkspacePersonas)[number]>> = {
  Instructor: "teaching",
  "Site leader": "siteHome",
  Registrar: "registrar",
  "Room facilitator": "facilitation",
  Specialist: "siteHome",
  Counselor: "siteHome",
  "Site staff": "siteHome",
  Paraeducator: "teaching",
  "Safeguarding responder": "siteHome",
  "Safeguarding lead": "siteHome",
  "Website editor": "siteHome",
};
/**
 * A created staff member acting in their workspace: the workspace persona and their staff record id, for
 * example `teaching:staff-1`.
 */
export type StaffWorkspace = `${(typeof staffWorkspacePersonas)[number]}:staff-${number}`;
/**
 * Whose workspace is open: a persona, a created learner using the adult learner workspace, or a created staff
 * member. Per-person data (account settings, messages, notifications) is keyed by this value; workspace
 * behavior follows `workspacePersona`.
 */
export type Workspace = Persona | LearnerRecordId | StaffWorkspace;

export function isLearnerRecordId(value: string): value is LearnerRecordId {
  return /^learner-[1-9]\d*$/.test(value);
}

export function isStaffWorkspace(value: string): value is StaffWorkspace {
  return /^(?:teaching|siteHome|registrar):staff-[1-9]\d*$/.test(value);
}

export function staffWorkspace(persona: (typeof staffWorkspacePersonas)[number], staffId: string): StaffWorkspace {
  return (persona + ":" + staffId) as StaffWorkspace;
}

/** The staff record id of a staff workspace. */
export function workspaceStaffId(workspace: StaffWorkspace) {
  return workspace.slice(workspace.indexOf(":") + 1);
}

/** The persona whose workspace behavior applies; a created staff member's is the workspace they act in. */
export function workspacePersona(workspace: Workspace): Persona {
  return isLearnerRecordId(workspace)
    ? "adult"
    : isStaffWorkspace(workspace)
      ? (workspace.slice(0, workspace.indexOf(":")) as Persona)
      : workspace;
}

export function homeFor(persona: Persona) {
  return routes[persona].path;
}

export function readPersona(value: string | null): Persona {
  return personas.find((persona) => persona === value) ?? "dashboard";
}

/** In-app drill-through history. Do not follow external browser history or invent a workspace context. */
export function nextProfileTrail(trail: readonly string[], previous: string, next: string): string[] {
  if (previous === next) return [...trail];
  const route = resolveRoute(next);
  const previousRoute = resolveRoute(previous);
  const isProfile =
    [
      "publicInstitution",
      "publicLearningSite",
      "publicFaculty",
      "publicProgram",
      "publicLearning",
      "publicEvent",
    ].includes(route.kind) && routePersona(route) === undefined;
  if (trail.at(-1) === next) return trail.slice(0, -1);
  if (!isProfile || previousRoute.kind === "missing" || previousRoute.kind === "assistant") return [];
  return [...trail.filter((path) => path !== previous), previous].slice(-12);
}
