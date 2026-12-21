import assert from "node:assert/strict";
import test from "node:test";
import { currentPrimaryPath, primaryNavigation } from "./primary-navigation.ts";
import {
  homeFor,
  isLearnerRecordId,
  isStaffWorkspace,
  personas,
  readPersona,
  routePersona,
  staffWorkspace,
  workspacePersona,
  workspaceStaffId,
} from "./persona.ts";
import { pageArrivalKey } from "./page-arrival-key.ts";
import {
  enrollmentPath,
  onboardingPaths,
  learnerRecordPath,
  personRecordPath,
  recordTabPath,
  resolveRoute,
  routes,
  siteTabPath,
} from "./routes.ts";

test("each persona has a home and shared routes do not force a learner switch", () => {
  for (const persona of personas) assert.equal(routePersona(resolveRoute(homeFor(persona))), persona);
  for (const path of [
    "/messages",
    "/calendar",
    "/notifications",
    "/workspace/reporting",
    "/account",
    "/account/profile",
    "/account/privacy",
    "/account/security/access",
    "/missing",
  ]) {
    assert.equal(routePersona(resolveRoute(path)), undefined);
  }
  assert.equal(readPersona("invalid"), "dashboard");
});

test("independent practice routes select their own persona", () => {
  for (const path of [
    "/teaching/practice",
    "/account/organizations/affiliations",
    "/teaching/curriculum",
    "/teaching/offerings",
    "/teaching/earnings",
    "/account/profile/practice",
  ]) {
    assert.equal(routePersona(resolveRoute(path)), "practice");
  }
  assert.equal(routePersona(resolveRoute("/teaching")), "teaching");
  assert.equal(routePersona(resolveRoute("/people/independent-educator")), undefined);
});

test("launch onboarding entry routes select their respective personas", () => {
  assert.equal(routePersona(resolveRoute("/launch/hub/school")), "siteHome");
  assert.equal(routePersona(resolveRoute("/launch/family")), "family");
  assert.equal(routePersona(resolveRoute("/launch/student")), "dashboard");
  assert.equal(routePersona(resolveRoute("/launch/staff")), "teaching");
  assert.equal(routePersona(resolveRoute(onboardingPaths.family)), "family");
  assert.equal(routePersona(resolveRoute(onboardingPaths.student)), "dashboard");
  assert.equal(routePersona(resolveRoute(onboardingPaths.staff)), "teaching");
  assert.equal(routePersona(resolveRoute(onboardingPaths.enrollmentReview)), "registrar");
  assert.equal(routePersona(resolveRoute(onboardingPaths.staffReview)), "siteHome");
  assert.equal(currentPrimaryPath("family", onboardingPaths.family), routes.familyMembers.path);
  assert.equal(currentPrimaryPath("dashboard", onboardingPaths.student), routes.learning.path);
  assert.equal(currentPrimaryPath("teaching", onboardingPaths.staff), routes.myTeaching.path);
  assert.equal(currentPrimaryPath("registrar", onboardingPaths.enrollmentReview), routes.enrollment.path);
  assert.equal(currentPrimaryPath("siteHome", onboardingPaths.staffReview), routes.people.path);
});

test("academic records and scoring destinations preserve the intended reference workspace", () => {
  assert.equal(routePersona(resolveRoute("/family/report-cards")), "family");
  assert.equal(routePersona(resolveRoute("/family/transcripts")), "family");
  assert.equal(routePersona(resolveRoute("/learning/records")), "dashboard");
  assert.equal(routePersona(resolveRoute("/learning/credentials")), undefined);
  const detail = resolveRoute("/learning/credentials?record=danielle-budgeting-badge");
  assert.deepEqual(detail, { kind: "credentials", learnerRecordId: "danielle-budgeting-badge" });
  assert.equal(routePersona(detail), undefined);
  const learnerWallet = resolveRoute("/learning/credentials?workspace=dashboard");
  assert.deepEqual(learnerWallet, { kind: "credentials", workspace: "dashboard" });
  assert.equal(routePersona(learnerWallet), "dashboard");
  assert.equal(routePersona(resolveRoute("/learning/credentials?workspace=unknown")), undefined);
  assert.equal(routePersona(resolveRoute("/assessment-scoring/demo-secondary")), "teaching");
  assert.equal(routePersona(resolveRoute("/academic-records/demo-secondary")), "registrar");
});

test("scoped reporting selects the workspace for the organization level", () => {
  for (const organizationId of ["national-denomination", "regional-jurisdiction"]) {
    assert.equal(routePersona(resolveRoute(`/workspace/reporting/${organizationId}`)), "intelligence");
  }
  for (const organizationId of [
    "local-congregation",
    "community-university",
    "theological-institute",
    "secondary-academy",
  ]) {
    assert.equal(routePersona(resolveRoute(`/workspace/reporting/${organizationId}`)), "siteHome");
  }
  assert.equal(routePersona(resolveRoute("/workspace/reporting")), undefined);
});

test("person record links preserve the active persona and resolve stable IDs", () => {
  assert.equal(personRecordPath("teacher"), "/people/teacher");
  assert.equal(personRecordPath("independent-educator"), "/people/independent-educator");
  const route = resolveRoute(personRecordPath("alex"));
  assert.deepEqual(route, { kind: "personRecord", personId: "alex" });
  assert.equal(routePersona(route), undefined);
  assert.equal(resolveRoute(personRecordPath("../unknown")).kind, "missing");
});

test("issued learner records use stable deep links and retain guardian context", () => {
  const route = resolveRoute(learnerRecordPath("records", "secondary-transcript", true));
  assert.deepEqual(route, { kind: "records", family: true, learnerRecordId: "secondary-transcript" });
  assert.equal(routePersona(route), "family");
  assert.deepEqual(resolveRoute(learnerRecordPath("grades", "secondary-planning")), {
    kind: "grades",
    learnerRecordId: "secondary-planning",
  });
  assert.equal(resolveRoute(learnerRecordPath("records", "../unknown")).kind, "missing");
});

test("room supervision and instructional controls choose distinct personas", () => {
  assert.equal(routePersona(resolveRoute("/facilitation/room?assignment=morning-lab")), "facilitation");
  assert.equal(routePersona(resolveRoute("/facilitation/room?assignment=afternoon-lab&mode=instructor")), "teaching");
  assert.equal(routePersona(resolveRoute("/facilitation/session")), "teaching");
});

test("teaching portfolio, queue and assignment links select their intended workspace", () => {
  for (const path of ["/teaching/portfolio", "/teaching/work", "/teaching/assignments/a2"]) {
    assert.equal(routePersona(resolveRoute(path)), "teaching");
  }
  for (const path of ["/teaching/practice/portfolio", "/teaching/practice/work"]) {
    assert.equal(routePersona(resolveRoute(path)), "practice");
  }
  assert.deepEqual(resolveRoute("/teaching/classes/digital?mode=instructor&tab=attendance"), {
    kind: "staffClass",
    classId: "digital",
    mode: "instructor",
    tab: "attendance",
  });
});

test("primary navigation is bounded, stable, and resolves for every demo persona", () => {
  for (const persona of personas) {
    const entries = primaryNavigation(persona);
    assert.ok(entries.length >= (persona === "shcuExecutive" ? 2 : 3) && entries.length <= 6, persona);
    assert.equal(entries[0]?.label, "Home");
    assert.equal(entries[0]?.path, homeFor(persona));
    assert.equal(new Set(entries.map((entry) => entry.path)).size, entries.length);
    for (const entry of entries) {
      assert.notEqual(resolveRoute(entry.path).kind, "missing", entry.path);
      assert.notEqual(entry.path, "/organizations/community/sites/center/launch");
      assert.notEqual(entry.path, "/learning/assessments/pilot");
    }
  }
});

test("primary navigation resolves to one owning destination for contextual routes", () => {
  assert.equal(currentPrimaryPath("dashboard", "/learning/assignments/a2"), routes.assignments.path);
  assert.equal(
    currentPrimaryPath("dashboard", "/learning/classes/digital?lesson=practice&tab=notes"),
    routes.learning.path,
  );
  assert.equal(currentPrimaryPath("teaching", "/teaching/assignments/a2"), routes.teachingQueue.path);
  assert.equal(currentPrimaryPath("family", "/family/report-cards"), routes.familyMembers.path);
  assert.equal(currentPrimaryPath("adult", routes.discovery.path), routes.discovery.path);
  assert.equal(currentPrimaryPath("family", routes.discovery.path), routes.discovery.path);
  assert.equal(currentPrimaryPath("olderAdult", routes.serviceDiscovery.path), routes.discovery.path);
  assert.equal(currentPrimaryPath("dashboard", routes.studyGroup.path), routes.learning.path);
  assert.equal(currentPrimaryPath("adult", "/calendar/events/site-1"), routes.calendar.path);
  assert.equal(currentPrimaryPath("family", routes.conferences.path), routes.calendar.path);
  assert.equal(currentPrimaryPath("siteHome", routes.site.path), siteTabPath());
  assert.equal(currentPrimaryPath("siteHome", routes.faculty.path), routes.people.path);
  assert.equal(currentPrimaryPath("siteHome", routes.program.path), routes.programsOverview.path);
  assert.equal(currentPrimaryPath("registrar", "/enrollments/settings"), routes.enrollment.path);
  assert.equal(currentPrimaryPath("siteHome", "/enrollments/settings"), siteTabPath());
  assert.equal(currentPrimaryPath("facilitation", "/facilitation/room?assignment=morning-lab"), routes.liveRoom.path);
  assert.deepEqual(resolveRoute(siteTabPath()), { kind: "site", tab: "operations" });
  assert.equal(routePersona(resolveRoute(siteTabPath())), "siteHome");
  assert.equal(resolveRoute(routes.site.path + "?tab=unknown").kind, "missing");
});

test("community enrollment deep links retain workspace and only known review targets", () => {
  assert.equal(enrollmentPath(), "/enrollments");
  const site = enrollmentPath("siteHome", "applicant");
  assert.deepEqual(resolveRoute(site), { kind: "enrollment", workspace: "siteHome", review: "applicant" });
  assert.equal(routePersona(resolveRoute(site)), "siteHome");
  assert.equal(currentPrimaryPath("siteHome", site), siteTabPath());
  const registrar = enrollmentPath("registrar", "demo-after-school");
  assert.equal(routePersona(resolveRoute(registrar)), "registrar");
  assert.equal(currentPrimaryPath("registrar", registrar), routes.enrollment.path);
  assert.deepEqual(resolveRoute("/enrollments?workspace=dashboard&review=unknown"), { kind: "enrollment" });
  assert.equal(routePersona(resolveRoute("/enrollments/demo-secondary")), "registrar");
});

test("administrative record sections can be bookmarked and reopened", () => {
  for (const [path, tab, kind] of [
    [routes.organization.path, "sites", "organization"],
    [routes.program.path, "faculty", "program"],
    [routes.deployment.path, "classes", "deployment"],
    [routes.classRecord.path, "roster", "classRecord"],
    ["/classes/network-local", "curriculum", "classRecord"],
    ["/classes/demo-finance", "roster", "classRecord"],
  ] as const) {
    const route = resolveRoute(recordTabPath(path, tab));
    assert.equal(route.kind, kind);
    assert.equal("tab" in route && route.tab, tab);
    assert.equal(routePersona(route), "siteHome");
    assert.equal(recordTabPath(recordTabPath(path, tab), "overview"), path);
    assert.equal("tab" in resolveRoute(recordTabPath(path, "invalid")), false);
  }
  const person = resolveRoute(personRecordPath("alex") + "?from=class-roster");
  assert.deepEqual(person, { kind: "personRecord", personId: "alex", from: "class-roster" });
  assert.equal(routePersona(person), undefined);
});

test("SHCU executive has distinct institutional navigation", () => {
  assert.equal(routePersona(resolveRoute("/executive/shcu")), "shcuExecutive");
  assert.equal(routePersona(resolveRoute("/workspace/reporting/shcu")), "shcuExecutive");
  assert.equal(resolveRoute("/personal-learning/classes/demo-shcu-digital").kind, "personalLearningClass");
  assert.deepEqual(
    primaryNavigation("shcuExecutive").map((entry) => entry.path),
    ["/executive/shcu", "/workspace/reporting"],
  );
  assert.equal(currentPrimaryPath("shcuExecutive", "/workspace/reporting/shcu"), routes.scopedReporting.path);
});

test("guided program setup retains the Programs workspace", () => {
  assert.equal(resolveRoute("/catalog/setup").kind, "catalog");
  assert.equal(routePersona(resolveRoute("/catalog/setup")), "siteHome");
  assert.equal(currentPrimaryPath("siteHome", "/catalog/setup"), routes.programsOverview.path);
});

test("campaign and academic year setup retain their owning workspaces", () => {
  const campaign = routes.campaigns.path + "/setup";
  const year = routes.schoolYears.path + "/setup";
  assert.equal(resolveRoute(campaign).kind, "campaigns");
  assert.equal(resolveRoute(year).kind, "schoolYears");
  assert.equal(routePersona(resolveRoute(campaign)), "siteHome");
  assert.equal(routePersona(resolveRoute(year)), "siteHome");
  assert.equal(currentPrimaryPath("siteHome", campaign), routes.campaigns.path);
  assert.equal(currentPrimaryPath("siteHome", year), siteTabPath());
});

test("virtual meeting preserves persona and class navigation context", () => {
  assert.equal(resolveRoute(routes.virtualMeeting.path).kind, "virtualMeeting");
  assert.equal(routePersona(resolveRoute(routes.virtualMeeting.path)), undefined);
  assert.equal(currentPrimaryPath("dashboard", routes.virtualMeeting.path), routes.learning.path);
  assert.equal(currentPrimaryPath("teaching", routes.virtualMeeting.path), routes.myTeaching.path);
});

test("program creation and planned record selection belong to Programs", () => {
  assert.equal(resolveRoute("/programs/create").kind, "programs");
  assert.equal(routePersona(resolveRoute("/programs/create")), "siteHome");
  assert.equal(currentPrimaryPath("siteHome", "/programs/create"), routes.programsOverview.path);
  assert.deepEqual(resolveRoute("/programs?program=program-1"), {
    kind: "programs",
    create: false,
    recordId: "program-1",
  });
});

test("public institution and offering routes do not switch the active persona", () => {
  const institution = resolveRoute("/community/institutions/shcu");
  assert.deepEqual(institution, { kind: "publicInstitution", id: "shcu" });
  assert.equal(routePersona(institution), undefined);
  assert.equal(routePersona(resolveRoute("/community/classes/demo-shcu-digital")), undefined);
  assert.equal(resolveRoute("/community/institutions/../shcu").kind, "missing");
});

test("public learning site preserves the active identity and rejects path traversal", () => {
  const route = resolveRoute("/community/sites/shcu-reference-site");
  assert.deepEqual(route, { kind: "publicLearningSite", id: "shcu-reference-site" });
  assert.equal(routePersona(route), undefined);
  assert.equal(resolveRoute("/community/sites/../shcu").kind, "missing");
});

test("public community profiles retain persona unless explicit administrative preview is requested", () => {
  assert.equal(routePersona(resolveRoute("/community/faculty/shcu-maya-thompson")), undefined);
  assert.equal(routePersona(resolveRoute("/community/programs/shcu-digital-confidence")), undefined);
  assert.equal(routePersona(resolveRoute("/community/events/site-1")), undefined);
  assert.equal(routePersona(resolveRoute("/community/events/site-1?preview=learner")), "dashboard");
});

test("public profile drill-through returns to the actual origin without switching identity", async () => {
  const { nextProfileTrail } = await import("./persona.ts");
  const classPath = "/community/classes/demo-shcu-digital";
  const institution = "/community/institutions/shcu";
  const faculty = "/community/faculty/shcu-maya-thompson";
  let trail = nextProfileTrail([], "/calendar", classPath);
  trail = nextProfileTrail(trail, classPath, institution);
  trail = nextProfileTrail(trail, institution, faculty);
  assert.deepEqual(trail, ["/calendar", classPath, institution]);
  trail = nextProfileTrail(trail, faculty, institution);
  assert.deepEqual(trail, ["/calendar", classPath]);
  assert.deepEqual(nextProfileTrail(trail, institution, "/messages"), []);
});

test("page arrival distinguishes destinations from local views", () => {
  assert.notEqual(pageArrivalKey("/adult"), pageArrivalKey("/learning"));
  assert.notEqual(pageArrivalKey("/learning/credentials"), pageArrivalKey("/learning/credentials?record=badge-1"));
  assert.notEqual(
    pageArrivalKey("/learning/credentials?record=badge-1"),
    pageArrivalKey("/learning/credentials?record=badge-2"),
  );
  assert.notEqual(
    pageArrivalKey("/learning/classes/digital?lesson=intro"),
    pageArrivalKey("/learning/classes/digital?lesson=practice"),
  );
  assert.equal(
    pageArrivalKey("/learning/classes/digital?lesson=intro&tab=overview"),
    pageArrivalKey("/learning/classes/digital?tab=assignments&lesson=intro"),
  );
  assert.equal(pageArrivalKey("/calendar?date=2026-12-07"), pageArrivalKey("/calendar?date=2026-12-08&scope=personal"));
  assert.equal(pageArrivalKey("/messages?thread=welcome"), pageArrivalKey("/messages?thread=thread-1"));
  assert.equal(pageArrivalKey("/people?filter=active"), pageArrivalKey("/people?filter=all"));
});

test("family collection and individual student destinations keep the guardian persona", () => {
  assert.equal(routePersona(resolveRoute(routes.familyMembers.path)), "family");
  assert.deepEqual(resolveRoute(routes.familyMembers.path + "?learner=alex"), {
    kind: "familyMembers",
    learnerId: "alex",
  });
  assert.equal(currentPrimaryPath("family", routes.familyRecords.path), routes.familyMembers.path);
  assert.equal(currentPrimaryPath("family", routes.familyMembers.path + "?learner=alex"), routes.familyMembers.path);
});

test("community schedule presentation preserves Pacific calendar dates and twelve-hour time", async () => {
  const { communityDateLabel, communityTimeRange, communityScheduleLabel } = await import("./community-schedule.ts");
  assert.equal(communityDateLabel("2026-12-09", "long"), "Wednesday, December 9, 2026");
  assert.equal(communityTimeRange("00:00", "12:05"), "12:00 AM – 12:05 PM Pacific");
  assert.equal(communityTimeRange("10:00", "13:30"), "10:00 AM – 1:30 PM Pacific");
  assert.equal(
    communityScheduleLabel({ date: "2026-12-09", start: "10:00", end: "11:00" }),
    "Wed, Dec 9, 2026 · 10:00 AM – 11:00 AM Pacific",
  );
});

test("My Learning section URLs preserve role context and reject unknown sections", async () => {
  const { myLearningSectionPath } = await import("./routes.ts");
  assert.equal(myLearningSectionPath("overview"), routes.learning.path);
  assert.equal(myLearningSectionPath("unknown"), routes.learning.path);
  const path = myLearningSectionPath("achievements");
  assert.deepEqual(resolveRoute(path), { kind: "learning", section: "achievements" });
  assert.equal(routePersona(resolveRoute(path)), undefined);
  assert.equal(currentPrimaryPath("adult", path), routes.learning.path);
  assert.deepEqual(resolveRoute("/learning?section=unknown"), { kind: "learning" });
  assert.equal(pageArrivalKey(path), pageArrivalKey(routes.learning.path));
});

test("a created learner uses the adult learner workspace while keeping its own data key", () => {
  assert.equal(isLearnerRecordId("learner-1"), true);
  assert.equal(isLearnerRecordId("learner-0"), false);
  assert.equal(isLearnerRecordId("adult"), false);
  assert.equal(workspacePersona("learner-12"), "adult");
  assert.equal(workspacePersona("olderAdult"), "olderAdult");
  assert.equal(readPersona("learner-1"), "dashboard", "a learner id is not a persona");
});

test("a created staff member acts in their role's workspace under their own data key", () => {
  assert.equal(staffWorkspace("teaching", "staff-3"), "teaching:staff-3");
  assert.equal(isStaffWorkspace("siteHome:staff-12"), true);
  assert.equal(isStaffWorkspace("teaching:staff-0"), false);
  assert.equal(isStaffWorkspace("registrar:staff-1"), true);
  assert.equal(workspacePersona("registrar:staff-1"), "registrar");
  assert.equal(isStaffWorkspace("platform:staff-1"), false, "only roles that can be acted in");
  assert.equal(isStaffWorkspace("staff-1"), false);
  assert.equal(isStaffWorkspace("teaching"), false);
  assert.equal(workspacePersona("teaching:staff-3"), "teaching");
  assert.equal(workspacePersona("siteHome:staff-4"), "siteHome");
  assert.equal(workspaceStaffId("siteHome:staff-4"), "staff-4");
  assert.equal(readPersona("teaching:staff-1"), "dashboard", "a staff workspace is not a persona");
});
