import { decideLaunchApproval, requestLaunchApproval } from "./launch-approval-state.ts";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning.ts";
import {
  aggregateLearningDemand,
  aggregateParticipantEvidence,
  saveParticipantProfile,
  emptyParticipantProfile,
  learningPreferenceDraft,
} from "./participant-intelligence.ts";
import { shcuParticipation } from "./organization-reporting.ts";
import { learnerDataExport, personalLearnerDataExport } from "./learner-data-export.ts";
import { additionalWorkspaceRecords, conversationRecords, learnerResourceRecords } from "./workspace-record-index.ts";
import { clearWorkDraft, restoreWorkDrafts, writeWorkDraft } from "./work-drafts.ts";
import { executeCommand } from "./interaction-contract.ts";
import { attendanceCells, recordClassAttendance } from "./class-instruction-state.ts";
import { programClassOperations as programOps } from "./program-class-operations.ts";
import type { PilotState } from "./state.ts";
import { enrollmentOperations as enrollmentOps } from "./enrollment-operations.ts";
import { siteProjection as projectSite } from "./state.ts";

// Contract-backed transitions. Rejected and unchanged results return the original state object.
const adoptCurriculum = (state: PilotState) =>
  executeCommand(programOps.adoptForDeployment, state, undefined, undefined).state;
const pinClassCurriculum = (state: PilotState) =>
  executeCommand(programOps.pinPilotClass, state, undefined, undefined).state;
const transitionProgramClass = (
  state: PilotState,
  programId: string,
  action: "publish" | "open-registration" | "close-registration",
) =>
  action === "publish"
    ? executeCommand(programOps.publish, state, { programId }, undefined)
    : executeCommand(programOps.setRegistration, state, { programId, open: action === "open-registration" }, undefined);
const enrollDemo = (
  placements: EcosystemState,
  offeringId: string,
  offerings: readonly DemoOffering[] = allDemoOfferings,
) => executeCommand(enrollmentOps.registerDirect, placements, { offeringId }, { offerings }).state;
const registerPilotApplicant = (state: PilotState, source: "public" | "registrar") =>
  executeCommand(enrollmentOps.registerApplicant, state, { source }, undefined).state;
const holdPilotSeat = (state: PilotState, source: "public" | "registrar") =>
  executeCommand(
    projectSite(state).available ? enrollmentOps.holdSeat : enrollmentOps.joinWaitlist,
    state,
    { source },
    undefined,
  ).state;
import { intakeRecord, intakeSpec, intakeSpecifications } from "./intake-records.ts";
import { restoreSchoolYear, defaultSchoolYear } from "./school-year-state.ts";
import {
  personalProgramProjection,
  personalSkillEvidence,
  personalCredentialProjection,
  personalLearningRecommendations,
  sendLearningShare,
  personalLearningOfferings,
  toggleSavedLearning,
  demoOfferings as allDemoOfferings,
  type DemoOffering,
  type EcosystemState,
} from "./ecosystem-state.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { advanceSurvey, submitSurvey } from "./survey-state.ts";
import { bookConference, cancelConference, completeConference, prepareConference } from "./conference-state.ts";
import { organizationReport, organizationReportLinks } from "./organization-reporting.ts";
import { scopedBreakdown } from "./scoped-analytics.ts";
import { instructionalEvidence } from "./instructional-intelligence.ts";
import {
  historicalReport,
  historyDeliveries,
  historyRegistrations,
  historyTotals,
  historyCohorts,
  historyMonthEvidence,
} from "./intelligence-history.ts";
import {
  academicRecordRows,
  changeAcademicRecord,
  initialAcademicRecord,
  restoreAcademicRecord,
} from "./academic-state.ts";
import { restorePeoplePreferences, choosePeopleView, savePeopleView } from "./people-view.ts";
import {
  calendarOccurrences,
  exportCalendarIcs,
  respondToCalendarEvent,
  restoreCalendarEvents,
  visiblePersonalEvents,
} from "./calendar-state.ts";
import {
  notificationItems,
  changeNotificationStatus,
  markNotificationsRead,
  reconcileNotificationEvents,
  notificationDeliveryHistory,
  manageNotification,
} from "./notification-state.ts";
import {
  assignmentPath,
  classPath,
  classWorkPath,
  messageThreadPath,
  resolveRoute,
  routes,
  staffClassPath,
} from "./routes.ts";
import {
  acceptFaculty,
  affiliationAt,
  approveOffering,
  inviteFaculty,
  publishOffering,
  submitOffering,
} from "./educator-state.ts";
import { confirmCompletion, issueCompletion } from "../../src/reference/fixtures/completion-state.ts";
import { publishCurriculum } from "../../src/reference/fixtures/curriculum-state.ts";
import {
  attendanceFor,
  completeActivity,
  enrolledPeople,
  initialState,
  offeringCompletion,
  credentialProjection,
  progress,
  restoreState,
  saveNote,
  sendPilotMessage,
  instructorFor,
  publishProfile,
  saveProfile,
} from "./state.ts";

test("one state drives learner home, learning collection and Class progress", () => {
  const seed = initialState();
  const next = completeActivity(seed, "practice");
  assert.deepEqual(progress(seed), { value: 1, max: 4 });
  assert.deepEqual(progress(next), { value: 2, max: 4 });
  assert.equal(completeActivity(next, "practice"), next);
  assert.equal(completeActivity(next, "unknown"), next);
  assert.deepEqual(restoreState(JSON.stringify(next)), next);
});

test("notes survive reload, invalid data resets or is discarded", () => {
  const saved = saveNote(initialState(), "practice", "Check evidence.");
  assert.deepEqual(restoreState(JSON.stringify(saved)), saved);
  assert.deepEqual(restoreState("broken"), initialState());
  assert.deepEqual(restoreState('{"completed":["intro","intro","unknown"],"notes":{"intro":"ok","unknown":"no"}}'), {
    ...initialState(),
    completed: ["intro"],
    notes: { intro: "ok" },
  });
});

test("working copies survive reload and remain separate by actor, record and revision", () => {
  const key = "dashboard:assignment-response:a3:1";
  const staffKey = "teaching:assignment-author:a3:1";
  const seed = initialState();
  const workDrafts = writeWorkDraft(
    writeWorkDraft(seed.workDrafts, key, { response: "  unfinished answer  " }),
    staffKey,
    {
      instructions: "Private instructor draft",
    },
  );
  const restored = restoreState(JSON.stringify({ ...seed, workDrafts }));
  assert.equal(restored.workDrafts[key]?.response, "  unfinished answer  ");
  assert.equal(restored.workDrafts[staffKey]?.instructions, "Private instructor draft");
  assert.equal(restored.assignments.find((record) => record.id === "a3")?.response, undefined);
  assert.deepEqual(clearWorkDraft(restored.workDrafts, key), {
    [staffKey]: { instructions: "Private instructor draft" },
  });
  assert.deepEqual(restoreWorkDrafts({ "unknown:assignment-response:a3": { response: "invalid" } }), {});
  assert.deepEqual(initialState().workDrafts, {});
});

test("structured intake evidence is complete, scoped and restored only with its domain record", () => {
  const key = "dashboard:registration:demo-ministry";
  const spec = intakeSpecifications[key];
  assert.equal(intakeRecord(key, "Fictional goal", [spec.checks[0]]), undefined);
  assert.equal(intakeRecord(key, " ", [...spec.checks]), undefined);
  assert.equal(intakeRecord("unknown", "Fictional goal", [...spec.checks]), undefined);
  const record = intakeRecord(key, "  Fictional goal  ", [...spec.checks, "unrecognized"]);
  assert.deepEqual(record, { note: "Fictional goal", checks: [...spec.checks] });
  const seed = initialState();
  const draft = { ...seed, intakeRecords: { [key]: record } };
  assert.deepEqual(restoreState(JSON.stringify(draft)).intakeRecords, {});
  const submitted = { ...draft, academicAdmissions: { "demo-ministry": "submitted" as const } };
  assert.deepEqual(restoreState(JSON.stringify(submitted)).intakeRecords, { [key]: record });
  assert.equal(Object.hasOwn(restoreState(JSON.stringify(submitted)).ecosystem, "demo-ministry"), false);
  const facultyKey = "siteHome:faculty-invite:east-bay";
  const selection = intakeRecord(facultyKey, "Fictional interview", [...intakeSpec(facultyKey)!.checks]);
  const invited = {
    ...seed,
    practice: inviteFaculty(seed.practice, "east-bay"),
    intakeRecords: { [facultyKey]: selection },
  };
  assert.deepEqual(restoreState(JSON.stringify(invited)).intakeRecords, { [facultyKey]: selection });
  assert.equal(restoreState(JSON.stringify(invited)).practice.affiliations["east-bay"], "invited");
  assert.equal(affiliationAt(restoreState(JSON.stringify(invited)).practice, "center"), "none");
});

test("an independent educator works with any registry site, and records follow the site's existence", () => {
  const seed = initialState();
  const withSite = {
    ...seed,
    institutions: {
      ...seed.institutions,
      sites: [
        ...seed.institutions.sites,
        {
          id: "site-1",
          organizationId: "community",
          name: "Harbor Room",
          kind: seed.institutions.sites[0]!.kind,
          timezone: "America/Chicago",
          status: "active" as const,
        },
      ],
    },
  };
  const facultyKey = "siteHome:faculty-invite:site-1";
  const selection = intakeRecord(facultyKey, "Fictional interview", [...intakeSpec(facultyKey)!.checks]);
  assert.ok(selection);
  const practice = acceptFaculty(inviteFaculty(withSite.practice, "site-1"), "site-1");
  assert.equal(affiliationAt(practice, "site-1"), "active");
  assert.equal(inviteFaculty(withSite.practice, "elsewhere"), withSite.practice, "only registry site ids");
  // A class is proposed, approved and published at the created site, and its record survives reload.
  const curriculum = publishCurriculum(withSite.educatorCurriculum);
  const draft = {
    title: "Harbor workshop",
    site: "site-1",
    course: "ai-business-curriculum",
    start: "2027-02-06",
    capacity: 12,
    tuition: 0,
  };
  const submitted = submitOffering(practice, curriculum, draft);
  const offeringId = submitted.offerings[0]!.id;
  const published = publishOffering(approveOffering(submitted, offeringId), offeringId);
  assert.equal(published.offerings[0]?.site, "site-1");
  assert.equal(published.offerings[0]?.status, "published");
  assert.equal(submitOffering(practice, curriculum, { ...draft, site: "east-bay" }), practice, "no relationship there");
  assert.deepEqual(
    restoreState(JSON.stringify({ ...withSite, educatorCurriculum: curriculum, practice: published })).practice,
    published,
  );
  const state = { ...withSite, practice, intakeRecords: { [facultyKey]: selection } };
  const restored = restoreState(JSON.stringify(state));
  assert.equal(affiliationAt(restored.practice, "site-1"), "active");
  assert.deepEqual(restored.intakeRecords, { [facultyKey]: selection });
  // Without the site, its faculty evidence is not kept.
  const orphaned = restoreState(JSON.stringify({ ...state, institutions: seed.institutions }));
  assert.deepEqual(orphaned.intakeRecords, {});
  assert.equal(affiliationAt(orphaned.practice, "site-1"), "none");
});

test("workspace search indexes visible resources and conversations, not hidden posts or unauthorized drafts", () => {
  const seed = initialState();
  const state = {
    ...seed,
    messageWorkspace: {
      ...seed.messageWorkspace,
      threads: [
        {
          id: "thread-1",
          classId: pilotClass.id,
          kind: "class_discussion" as const,
          subject: "Study discussion",
          creator: { role: "instructor" as const, id: "teacher" },
          locked: false,
          read: {},
          posts: [
            { id: "thread-1-1", sender: { role: "instructor" as const, id: "teacher" }, body: "Visible explanation" },
            {
              id: "thread-1-2",
              sender: { role: "learner" as const, id: "dashboard" },
              body: "Hidden text",
              hiddenReason: "Moderated",
            },
          ],
        },
      ],
    },
  };
  assert.deepEqual(conversationRecords(state, "family"), []);
  assert.deepEqual(
    conversationRecords(state, "teaching:staff-1"),
    [],
    "an acting staff member has their own conversations",
  );
  for (const persona of ["dashboard", "teaching"] as const) {
    const thread = conversationRecords(state, persona).find((item) => item.path === messageThreadPath("thread-1"));
    assert.ok(thread?.keywords?.includes("Visible explanation"));
    assert.equal(thread?.keywords?.includes("Hidden text"), false);
    assert.deepEqual(resolveRoute(thread!.path), { kind: "messages", threadId: "thread-1" });
  }
  const resources = learnerResourceRecords(state);
  assert.ok(resources.some((item) => item.detail.includes("Source evaluation checklist")));
  assert.ok(additionalWorkspaceRecords(state, "dashboard").some((group) => group.id === "event-records"));
  assert.ok(additionalWorkspaceRecords(state, "siteHome").some((group) => group.id === "institution-records"));
  assert.equal(
    additionalWorkspaceRecords(state, "dashboard").some((group) => group.id === "authorized-people"),
    false,
  );
});

test("personal learning export includes own notes and released evidence only", () => {
  const seed = saveNote(initialState(), "practice", "Personal evidence");
  const data = learnerDataExport(seed);
  assert.equal(data.notes[0]?.body, "Personal evidence");
  assert.equal(data.submissions.find((record) => record.id === "a1")?.releasedResult?.points, "18");
  assert.equal(data.submissions.find((record) => record.id === "a2")?.releasedResult, undefined);
  assert.equal(JSON.stringify(data).includes("scoringKey"), false);
  assert.equal(JSON.stringify(data).includes("workDrafts"), false);
  assert.equal(data.learnerId, "alex");
});

test("personal learning search and export are isolated from other learner portfolios", () => {
  const state = initialState();
  const group = (persona: "adult" | "olderAdult" | "teaching" | "family") =>
    additionalWorkspaceRecords(state, persona).find((row) => row.id === "personal-learning-records");
  assert.ok(group("adult")?.items.some((row) => row.label === "Financial Wellness"));
  assert.equal(
    group("adult")?.items.some((row) => row.label === "Technology for Older Adults"),
    false,
  );
  assert.ok(group("olderAdult")?.items.some((row) => row.label === "Technology for Older Adults"));
  assert.ok(group("teaching")?.items.some((row) => row.label === "Community Health Education"));
  assert.equal(group("family"), undefined);
  for (const row of group("adult")!.items) assert.equal(resolveRoute(row.path).kind, "personalLearningClass");
  const adult = personalLearnerDataExport(state, "adult");
  const older = personalLearnerDataExport(state, "olderAdult");
  assert.deepEqual(adult.classes.map((row) => row.id).sort(), ["demo-community", "demo-finance", "demo-shcu-digital"]);
  assert.deepEqual(older.classes.map((row) => row.id).sort(), ["demo-finance", "demo-shcu-digital", "demo-technology"]);
  assert.equal(adult.credentials.length, 2);
  assert.equal(older.credentials.length, 0);
  assert.equal(JSON.stringify(adult).includes("I compared independent sources"), false);
});

test("Class work links preserve a known lesson without permitting arbitrary return destinations", () => {
  assert.deepEqual(resolveRoute(classWorkPath(assignmentPath("a2"), "practice")), {
    kind: "assignments",
    assignmentId: "a2",
    fromLesson: "practice",
  });
  assert.deepEqual(resolveRoute(classWorkPath(messageThreadPath(), "practice")), {
    kind: "messages",
    threadId: "welcome",
    fromLesson: "practice",
  });
  assert.deepEqual(resolveRoute(classWorkPath(routes.assessmentAttempt.path, "practice")), {
    kind: "assessmentAttempt",
    fromLesson: "practice",
  });
  assert.deepEqual(resolveRoute(classWorkPath(assignmentPath("a2"), "/account/security")), {
    kind: "assignments",
    assignmentId: "a2",
  });
});

test("catalog destinations resolve; malformed and unknown routes do not", () => {
  assert.deepEqual(resolveRoute("/"), { kind: "dashboard" });
  assert.deepEqual(resolveRoute("/learning"), { kind: "learning" });
  assert.deepEqual(resolveRoute(classPath("digital")), { kind: "class", classId: "digital" });
  assert.deepEqual(resolveRoute("/learning/classes/%"), { kind: "missing" });
  assert.deepEqual(resolveRoute("/unknown"), { kind: "missing" });
});

test("learner deep links preserve lesson, tab and message thread context", () => {
  assert.deepEqual(resolveRoute(classPath("digital", { lesson: "practice", tab: "notes" })), {
    kind: "class",
    classId: "digital",
    lesson: "practice",
    tab: "notes",
  });
  for (const tab of ["assignments", "assessments", "discussions"]) {
    assert.deepEqual(resolveRoute(classPath("digital", { lesson: "practice", tab })), {
      kind: "class",
      classId: "digital",
      lesson: "practice",
      tab,
    });
    assert.deepEqual(resolveRoute(classPath("demo-finance", { tab })), { kind: "missing" });
  }
  assert.deepEqual(resolveRoute(classPath("digital", { tab: "invalid" })), { kind: "missing" });
  assert.deepEqual(resolveRoute(classPath("digital", { lesson: "%" })), { kind: "missing" });
  assert.deepEqual(resolveRoute(messageThreadPath()), { kind: "messages", threadId: "welcome" });
});

test("instructor and facilitator routes retain their reference persona", () => {
  assert.deepEqual(resolveRoute(staffClassPath("digital", "facilitator")), {
    kind: "staffClass",
    classId: "digital",
    mode: "facilitator",
  });
  assert.deepEqual(resolveRoute("/family"), { kind: "family" });
});

test("shared session attendance survives refresh and updates guardian projection", () => {
  const state = initialState();
  const next = recordClassAttendance(state, "digital", "m3", "alex", "present", "teacher");
  assert.deepEqual(attendanceFor(state, "alex"), { attended: 2, recorded: 2 });
  assert.deepEqual(attendanceFor(restoreState(JSON.stringify(next)), "alex"), { attended: 3, recorded: 3 });
});

test("registration updates the shared roster and preserves attendance across reload", () => {
  const next = { ...initialState(), applicantEnrolled: true };
  assert.equal(enrolledPeople(next).length, 5);
  const recorded = recordClassAttendance(next, "digital", "m3", "applicant", "present", "teacher");
  const restored = restoreState(JSON.stringify(recorded));
  assert.equal(enrolledPeople(restored).length, 5);
  assert.equal(attendanceCells(restored)["applicant:m3"], "present");
});

test("private profile saves do not publish; published projection survives reload", () => {
  const seed = initialState();
  const draft = saveProfile(seed, { ...seed.privateProfile, displayName: "Jordan M. Williams" });
  assert.equal(instructorFor(draft).name, "Jordan Williams");
  const published = publishProfile(draft);
  assert.equal(instructorFor(restoreState(JSON.stringify(published))).name, "Jordan M. Williams");
  assert.equal(instructorFor(initialState()).name, "Jordan Williams");
});

test("saved website revisions are immutable and publication does not enable enrollment", async () => {
  const { initialWebsiteDraft, saveWebsiteRevision, approveWebsiteRevision, publishWebsiteRevision } =
    await import("../../src/reference/fixtures/site-launch-state.ts");
  const seed = initialState();
  const first = saveWebsiteRevision(seed.website, initialWebsiteDraft());
  assert.equal(publishWebsiteRevision(first, 1), first);
  const published = publishWebsiteRevision(approveWebsiteRevision(first, 1), 1);
  const second = saveWebsiteRevision(published, { ...first.revisions[0]!.content, identity: "New name" });
  assert.equal(second.published, 1);
  assert.equal(second.revisions[0]!.content.identity, "Community Learning Center");
  const restored = restoreState(JSON.stringify({ ...seed, website: second }));
  assert.equal(restored.website.published, 1);
  assert.equal(restored.launch.enrollment, false);
  assert.equal(restored.website.revisions.length, 2);
});

test("website design and site-type contracts are separately pinned in immutable revisions", async () => {
  const { initialWebsiteDraft, saveWebsiteRevision } =
    await import("../../src/reference/fixtures/site-launch-state.ts");
  const seed = initialState();
  const first = saveWebsiteRevision(seed.website, initialWebsiteDraft());
  const second = saveWebsiteRevision(first, {
    ...first.revisions[0]!.content,
    templateCode: "licensed-school",
    designId: "classic",
  });
  assert.equal(second.revisions[0]!.content.designId, "community");
  assert.equal(second.revisions[1]!.content.templateCode, "licensed-school");
  assert.equal(saveWebsiteRevision(second, { ...second.revisions[1]!.content, designId: "unknown" }), second);
  const restored = restoreState(JSON.stringify({ ...seed, website: second }));
  assert.equal(restored.website.revisions[1]!.content.designId, "classic");
});

test("website page copy is pinned to its saved revision and survives reload", async () => {
  const { initialWebsiteDraft, saveWebsiteRevision, approveWebsiteRevision, publishWebsiteRevision } =
    await import("../../src/reference/fixtures/site-launch-state.ts");
  const seed = initialState();
  const first = saveWebsiteRevision(seed.website, {
    ...initialWebsiteDraft(),
    heroHeadline: "Learn together",
    vision: "Accessible education",
  });
  const published = publishWebsiteRevision(approveWebsiteRevision(first, 1), 1);
  const second = saveWebsiteRevision(published, {
    ...first.revisions[0]!.content,
    heroHeadline: "New private headline",
    leadershipWelcome: "Welcome from our team",
  });
  assert.equal(second.published, 1);
  assert.equal(second.revisions[0]!.content.heroHeadline, "Learn together");
  assert.equal(second.revisions[1]!.content.heroHeadline, "New private headline");
  assert.equal(saveWebsiteRevision(second, { ...second.revisions[1]!.content, vision: "x".repeat(2001) }), second);
  const restored = restoreState(JSON.stringify({ ...seed, website: second }));
  assert.deepEqual(restored.website, second);
  assert.equal(restored.launch.enrollment, false);
});

test("website media and typefaces use finite revision-pinned references", async () => {
  const { initialWebsiteDraft, saveWebsiteRevision, approveWebsiteRevision, publishWebsiteRevision } =
    await import("../../src/reference/fixtures/site-launch-state.ts");
  const seed = initialState();
  const draft = {
    ...initialWebsiteDraft(),
    palette: "oxford",
    headingFont: "georgia",
    bodyFont: "system",
    logoId: "mark",
    heroMediaId: "site",
    heroMediaAlt: "Community center illustration",
  };
  assert.equal(saveWebsiteRevision(seed.website, { ...draft, heroMediaAlt: "" }), seed.website);
  assert.equal(saveWebsiteRevision(seed.website, { ...draft, heroMediaId: "https://example.org/image" }), seed.website);
  assert.equal(saveWebsiteRevision(seed.website, { ...draft, headingFont: "external font" }), seed.website);
  const saved = saveWebsiteRevision(seed.website, draft);
  const published = publishWebsiteRevision(approveWebsiteRevision(saved, 1), 1);
  const next = saveWebsiteRevision(published, { ...draft, heroMediaId: "class", heroMediaAlt: "Digital learning" });
  assert.equal(next.revisions[0]!.content.heroMediaId, "site");
  assert.equal(next.published, 1);
  assert.deepEqual(restoreState(JSON.stringify({ ...seed, website: next })).website, next);
});

test("website navigation pins page ordering and Site Story reuse requires explicit saved consent", async () => {
  const {
    applySiteStorySuggestion,
    initialPlanning,
    initialWebsiteDraft,
    saveWebsiteRevision,
    enabledWebsitePages,
    restorePlanning,
  } = await import("../../src/reference/fixtures/site-launch-state.ts");
  const seed = initialState();
  const draft = initialWebsiteDraft();
  const site = { ...initialPlanning.site, purpose: "Our learning community" };
  assert.equal(applySiteStorySuggestion(draft, site), draft);
  const consented = restorePlanning({ ...initialPlanning, site: { ...site, contentReuseConsent: true } }).site;
  assert.equal(applySiteStorySuggestion(draft, consented).communityStory, site.purpose);
  const authored = { ...draft, communityStory: "My own words" };
  assert.equal(applySiteStorySuggestion(authored, consented), authored);
  const order = ["home", "programs", "contact"];
  const saved = saveWebsiteRevision(seed.website, { ...draft, pageOrder: order });
  order.push("about");
  assert.deepEqual(enabledWebsitePages(saved.revisions[0]!.content), ["home", "programs", "contact"]);
  assert.equal(saveWebsiteRevision(saved, { ...draft, pageOrder: ["home"] }), saved);
  assert.equal(saveWebsiteRevision(saved, { ...draft, pageOrder: ["home", "contact", "contact"] }), saved);
  assert.deepEqual(restoreState(JSON.stringify({ ...seed, website: saved })).website, saved);
});

test("website program projection excludes unpublished and other-site offerings", async () => {
  const { websiteProgramProjection } = await import("./state.ts");
  const seed = initialState();
  const base = {
    id: "offering-1",
    site: "center" as const,
    course: "ai-business",
    title: "AI business workshop",
    version: 1,
    status: "published" as const,
    start: "2027-01-09",
    capacity: 20,
    tuition: 0,
    registered: false,
    agreementId: null,
    payment: "none" as const,
    attendance: {},
  };
  const state = {
    ...seed,
    practice: {
      ...seed.practice,
      offerings: [
        base,
        { ...base, id: "offering-2", title: "Private draft", status: "submitted" as const },
        { ...base, id: "offering-3", title: "Other site", site: "east-bay" as const },
      ],
    },
  };
  const rows = websiteProgramProjection(state);
  assert.deepEqual(
    rows.map((row) => row.id),
    [
      "digital",
      "demo-finance",
      "demo-technology",
      "demo-after-school",
      "demo-ira-rollovers",
      "demo-social-security",
      "demo-online-safety",
      base.id,
    ],
  );
  const independent = rows.find((row) => row.id === base.id)!;
  assert.equal(independent.title, base.title);
  assert.equal(independent.faculty, seed.educatorPublicProfile.displayName);
  assert.equal(rows.find((row) => row.id === "digital")!.registrationOpen, false);
  assert.equal(rows.find((row) => row.id === "demo-after-school")!.registrationOpen, false);
  assert.equal(independent.registrationOpen, true);
  const enrolled = websiteProgramProjection({
    ...state,
    practice: { ...state.practice, offerings: [{ ...base, registered: true }] },
  });
  assert.equal(enrolled.find((row) => row.id === base.id)!.registered, true);
  assert.equal(enrolled.find((row) => row.id === base.id)!.registrationOpen, false);
  const paid = websiteProgramProjection({
    ...state,
    practice: { ...state.practice, offerings: [{ ...base, tuition: 100 }] },
  });
  assert.equal(paid.find((row) => row.id === base.id)!.registrationOpen, false);
});

test("survey and guardian decisions persist in the shared reference state", () => {
  const next = {
    ...initialState(),
    groupPermission: true,
    surveyOpen: true,
    surveyStage: "invited" as const,
    surveyResponse: "Useful practice.",
  };
  assert.deepEqual(restoreState(JSON.stringify(next)), next);
  const legacy = { ...next, surveyStage: undefined, surveyQuestion: undefined };
  assert.deepEqual(restoreState(JSON.stringify(legacy)), next);
  assert.equal(initialState().groupPermission, false);
  assert.equal(initialState().surveyOpen, false);
});

test("student support and safeguarding review persist independently", () => {
  const next = { ...initialState(), careStatus: "reviewed" as const, safeguardingReviewed: true };
  assert.deepEqual(restoreState(JSON.stringify(next)), next);
  assert.equal(initialState().careStatus, "none");
});

test("completion award cannot be restored without complete activity evidence", () => {
  const seed = initialState();
  assert.equal(restoreState(JSON.stringify({ ...seed, completionAwarded: true })).completionAwarded, false);
  const complete = ["practice", "apply", "review"].reduce(completeActivity, seed);
  assert.equal(restoreState(JSON.stringify({ ...complete, completionAwarded: true })).completionAwarded, false);
});

test("site operations persist and unpublished links cannot be active", () => {
  const seed = initialState();
  const next = { ...seed, tripApproved: true, schoolYearConfirmed: true, enrichmentReviewed: true };
  assert.deepEqual(restoreState(JSON.stringify(next)), next);
  assert.equal(restoreState(JSON.stringify({ ...next, goLinkActive: true })).goLinkActive, false);
});

test("academic year planning validates dates and restores only confirmed plans", () => {
  assert.equal(restoreSchoolYear({ ...defaultSchoolYear, firstDay: "2027-02-30" }), undefined);
  assert.equal(restoreSchoolYear({ ...defaultSchoolYear, lastDay: "2027-01-01" }), undefined);
  const plan = { ...defaultSchoolYear, year: "2028–2029", firstDay: "2028-08-21", lastDay: "2029-06-01" };
  const seed = initialState();
  assert.equal(restoreState(JSON.stringify({ ...seed, schoolYearPlan: plan })).schoolYearPlan, undefined);
  const confirmed = { ...seed, schoolYearConfirmed: true, schoolYearPlan: plan };
  assert.deepEqual(restoreState(JSON.stringify(confirmed)), confirmed);
  const draft = writeWorkDraft(seed.workDrafts, "siteHome:school-year-setup:community", { ...plan, step: "2" });
  assert.deepEqual(restoreState(JSON.stringify({ ...seed, workDrafts: draft })).workDrafts, draft);
});

test("site capacity and completion records derive from shared evidence", async () => {
  const { siteProjection, credentialProjection } = await import("./state.ts");
  const seed = initialState();
  assert.equal(siteProjection({ ...seed, applicantEnrolled: true }).available, siteProjection(seed).available - 1);
  assert.equal(siteProjection(seed).registrationOpen, seed.launch.enrollment);
  assert.deepEqual(credentialProjection({ ...seed, completionAwarded: true }), []);
  const complete = ["practice", "apply", "review"].reduce(completeActivity, seed);
  assert.equal(credentialProjection({ ...complete, completionAwarded: true }).length, 0);
});

test("public classroom projection survives reload without private data", () => {
  const state = initialState();
  const classroom = {
    join: null,
    prompt: { text: "Which source is reliable?", choices: ["First", "Second"] },
  };
  const restored = restoreState(JSON.stringify({ ...state, classroom: { ...classroom, answers: ["private"] } }));
  assert.deepEqual(restored.classroom, classroom);
  assert.deepEqual(restoreState(JSON.stringify(state)), state);
  const invalid = restoreState(JSON.stringify({ ...state, classroom: { join: { code: "real-code" }, prompt: 42 } }));
  assert.deepEqual(invalid.classroom, { join: null, prompt: null });
});

test("launch site information and program intent survive reload independently", () => {
  const seed = initialState();
  const planning = {
    site: {
      siteType: "church_community",
      faithOrientation: "faith_based",
      faithTradition: "christian",
      host: "Example Church",
      delivery: "both",
      affiliation: "explore",
      purpose: "Skills",
    },
    program: {
      interests: ["adult", "senior"],
      audiences: "Adult learners",
      timing: ["evenings"],
      experiences: "Workshop",
    },
  };
  const restored = restoreState(JSON.stringify({ ...seed, launch: { ...seed.launch, planning } }));
  assert.deepEqual(restored.launch.planning, planning);
  assert.equal(restored.launch.enrollment, false);
  const invalid = restoreState(
    JSON.stringify({
      ...seed,
      launch: { ...seed.launch, planning: { program: { interests: ["adult", "unknown", "adult"] } } },
    }),
  );
  assert.deepEqual(invalid.launch.planning.program.interests, ["adult"]);
});

test("launch readiness consumes current site, planning, staffing and safety evidence", async () => {
  const { launchPreparationEvidence, recordLaunchPreparation, reconcileLaunchReadiness, saveLocalDeploymentPlan } =
    await import("./state.ts");
  const { publishCurriculum } = await import("../../src/reference/fixtures/curriculum-state.ts");
  const seed = initialState();
  const planning = {
    site: {
      siteType: "church_community",
      faithOrientation: "faith_based",
      faithTradition: "christian",
      host: "Example Church",
      delivery: "both",
      affiliation: "independent",
      purpose: "Digital learning",
    },
    program: { interests: ["adult"], audiences: "Adults", timing: ["evenings"], experiences: "Workshop" },
  };
  let state: ReturnType<typeof initialState> = { ...seed, launch: { ...seed.launch, savedName: "Example", planning } };
  assert.equal(recordLaunchPreparation(state, "safety"), state);
  assert.equal(recordLaunchPreparation(state, "facilities"), state);
  assert.equal(recordLaunchPreparation(state, "catalog"), state);
  const deployment = { delivery: "both" as const, capacity: 24, facultyId: "teacher" as const, notes: "Workshop" };
  assert.equal(saveLocalDeploymentPlan(state, deployment), state);
  state = pinClassCurriculum(adoptCurriculum({ ...state, curriculum: publishCurriculum(state.curriculum) }));
  assert.equal(saveLocalDeploymentPlan(state, { ...deployment, capacity: 0 }), state);
  state = saveLocalDeploymentPlan(state, deployment);
  assert.equal(launchPreparationEvidence(state).find((item) => item.id === "catalog")?.status, "pending");
  const facilityPlan = {
    room: "Room A",
    occupancy: "24",
    internet: "yes",
    wifi: "yes",
    downloadMbps: "100",
    devices: "24",
    stepFree: "yes",
    accessibleRestroom: "yes",
    equipment: "Display",
    notes: "",
  };
  assert.equal(recordLaunchPreparation(state, "team"), state);
  assert.equal(recordLaunchPreparation(state, "schedule"), state);
  assert.equal(recordLaunchPreparation(state, "funding"), state);
  const operationsPlan = {
    team: ["leader", "instructor", "registrar", "facilitator"],
    scheduleConfirmed: true,
    scheduleNotes: "Reviewed existing sessions",
    funding: "free" as const,
    sponsor: "",
    registrationRequirements: "Complete learner registration",
  };
  state = { ...state, safeguardingReviewed: true, launch: { ...state.launch, facilityPlan, operationsPlan } };
  assert.equal(recordLaunchPreparation(state, "safety"), state);
  const { applicableQuestions, saveQualification, submitQualification, reviewQualification } =
    await import("../../src/reference/fixtures/launch-qualification-state.ts");
  const answers = Object.fromEntries(applicableQuestions("both").map((question) => [question.id, "yes" as const]));
  const assessment = saveQualification(undefined, "both", answers, "Fictional evidence reviewed")!;
  const qualification = reviewQualification(submitQualification(assessment), "ready", "Demo review completed");
  state = { ...state, launch: { ...state.launch, qualification } };
  for (const item of launchPreparationEvidence(state)) {
    state = recordLaunchPreparation(state, item.id);
  }
  assert.ok(launchPreparationEvidence(state).every((item) => item.status === "reviewed"));
  const { composeOutreach, initialOutreachDraft, saveOutreach } =
    await import("../../src/reference/fixtures/outreach-state.ts");
  const materials = saveOutreach(
    [],
    composeOutreach({ ...initialOutreachDraft, title: "Invitation", audience: "Adults" }, "Example", "adult learning"),
    "Unbranded example preview",
  );
  state = {
    ...state,
    outreachPlans: [{ ...materials[0]!, reviewed: true }],
    launch: { ...state.launch, outreach: true, generation: "succeeded", review: true },
  };
  assert.deepEqual(restoreState(JSON.stringify(state)), state);
  const changed = {
    ...state,
    launch: {
      ...state.launch,
      planning: { ...planning, program: { ...planning.program, timing: ["weekends"] } },
    },
  };
  const invalidated = reconcileLaunchReadiness(changed);
  assert.equal(invalidated.launch.review, false);
  assert.equal(invalidated.launch.preparation.schedule, undefined);
  assert.equal(launchPreparationEvidence(invalidated).find((item) => item.id === "schedule")?.status, "pending");
  const reverted = { ...invalidated, launch: { ...invalidated.launch, planning } };
  assert.equal(launchPreparationEvidence(reverted).find((item) => item.id === "schedule")?.status, "pending");
  const reducedCapacity = reconcileLaunchReadiness({
    ...state,
    launch: { ...state.launch, facilityPlan: { ...facilityPlan, occupancy: "12" } },
  });
  assert.equal(reducedCapacity.launch.preparation.facilities, undefined);
  assert.equal(reducedCapacity.launch.review, false);
  assert.equal(launchPreparationEvidence(reducedCapacity).find((item) => item.id === "facilities")?.status, "blocked");
  const { saveAdditionalRoom, removeAdditionalRoom, launchSessionRoom, validFacilityPlan } =
    await import("../../src/reference/fixtures/site-launch-state.ts");
  assert.equal(saveAdditionalRoom(state.launch, facilityPlan), state.launch);
  assert.equal(
    validFacilityPlan({ ...facilityPlan, deviceCategories: [{ category: "Laptop", quantity: "23" }] }),
    false,
  );
  const withRoom = saveAdditionalRoom(state.launch, {
    ...facilityPlan,
    room: "Room B",
    occupancy: "12",
    deviceCategories: [{ category: "Laptop", quantity: "24" }],
  });
  const assigned = {
    ...withRoom,
    operationsPlan: { ...operationsPlan, sessionRooms: { m1: "room-1" } },
  };
  assert.equal(launchSessionRoom(assigned, "m1")?.room, "Room B");
  const undersized = reconcileLaunchReadiness({ ...state, launch: assigned });
  assert.equal(launchPreparationEvidence(undersized).find((item) => item.id === "facilities")?.status, "blocked");
  assert.equal(launchPreparationEvidence(undersized).find((item) => item.id === "schedule")?.status, "blocked");
  assert.equal(restoreState(JSON.stringify(undersized)).launch.additionalRooms?.[0]?.room, "Room B");
  const removed = removeAdditionalRoom(assigned, "room-1");
  assert.equal(removed.operationsPlan?.scheduleConfirmed, false);
  assert.equal(launchSessionRoom(removed, "m1")?.room, "Room A");
  const { launchSchedule, validLaunchSchedule, validSessionTime } =
    await import("../../src/reference/fixtures/site-launch-state.ts");
  assert.equal(validSessionTime({ date: "2026-02-30", start: "09:00", end: "10:00" }), false);
  assert.equal(validSessionTime({ date: "2026-12-07", start: "11:00", end: "10:00" }), false);
  const movedPlan = {
    ...operationsPlan,
    sessionTimes: { m3: { date: "2026-12-09", start: "14:30", end: "15:30" } },
  };
  assert.equal(validLaunchSchedule(movedPlan), true);
  assert.equal(
    validLaunchSchedule({ ...movedPlan, sessionTimes: { m3: { date: "2026-12-03", start: "09:30", end: "10:30" } } }),
    false,
  );
  const moved = reconcileLaunchReadiness({ ...state, launch: { ...state.launch, operationsPlan: movedPlan } });
  assert.equal(moved.launch.preparation.schedule, undefined);
  assert.equal(moved.launch.review, false);
  const restoredSchedule = launchSchedule(restoreState(JSON.stringify(moved)).launch);
  assert.equal(restoredSchedule.find((item) => item.id === "m3")?.date, "2026-12-09");
  assert.equal(restoredSchedule.find((item) => item.id === "m3")?.timeLabel, "2:30 PM");
  const incompleteTeam = reconcileLaunchReadiness({
    ...state,
    launch: { ...state.launch, operationsPlan: { ...operationsPlan, team: ["leader", "instructor"] } },
  });
  assert.equal(incompleteTeam.launch.preparation.team, undefined);
  assert.equal(incompleteTeam.launch.review, false);
  const missingSponsor = reconcileLaunchReadiness({
    ...state,
    launch: { ...state.launch, operationsPlan: { ...operationsPlan, funding: "sponsored" } },
  });
  assert.equal(missingSponsor.launch.preparation.funding, undefined);
  assert.equal(missingSponsor.launch.review, false);
  const changedDeployment = reconcileLaunchReadiness(saveLocalDeploymentPlan(state, { ...deployment, capacity: 20 }));
  assert.equal(changedDeployment.launch.preparation.catalog, undefined);
  assert.equal(changedDeployment.launch.review, false);
  assert.equal(changedDeployment.deploymentPlan?.capacity, 20);
  assert.equal(restoreState(JSON.stringify(changedDeployment)).deploymentPlan?.capacity, 20);
  const unavailable = reconcileLaunchReadiness({ ...state, safeguardingReviewed: false });
  assert.equal(unavailable.launch.preparation.safety, undefined);
  assert.equal(unavailable.launch.review, false);
  const archived = reconcileLaunchReadiness({
    ...state,
    outreachPlans: state.outreachPlans.map((item) => ({ ...item, archived: true })),
  });
  assert.equal(archived.launch.outreach, false);
  assert.equal(archived.launch.generation, "idle");
  assert.equal(archived.launch.review, false);
});

test("versioned qualification assesses applicable questions and separates draft, submission and recommendation", async () => {
  const { applicableQuestions, saveQualification, submitQualification, reviewQualification, restoreQualification } =
    await import("../../src/reference/fixtures/launch-qualification-state.ts");
  assert.equal(applicableQuestions("both").length, 20);
  assert.equal(applicableQuestions("digital").length, 15);
  const draft = saveQualification(undefined, "both", { room: "yes" }, "")!;
  assert.equal(submitQualification(draft), draft);
  const answers = Object.fromEntries(applicableQuestions("both").map((question) => [question.id, "yes" as const]));
  const incomplete = submitQualification(
    saveQualification(draft, "both", { ...answers, devices: "no" }, "Device gap")!,
  );
  assert.equal(reviewQualification(incomplete, "ready", "Not ready"), incomplete);
  const followup = reviewQualification(incomplete, "follow-up", "Supply devices");
  assert.deepEqual(restoreQualification(JSON.parse(JSON.stringify(followup))), followup);
  const revised = saveQualification(followup, "both", answers, "Gap resolved")!;
  assert.equal(revised.submitted, false);
  assert.equal(revised.review, undefined);
  const ready = reviewQualification(submitQualification(revised), "ready", "Reviewed");
  assert.equal(ready.review?.decision, "ready");
  assert.deepEqual(restoreQualification(JSON.parse(JSON.stringify(ready))), ready);
});

test("audience preparation is revisioned and independent of placement and staff authority", async () => {
  const { saveAudienceDraft, submitAudienceDraft } = await import("../../src/reference/fixtures/site-launch-state.ts");
  const seed = initialState();
  const family = saveAudienceDraft({}, "family", "Application notes", false);
  assert.equal(submitAudienceDraft(family, "family"), family);
  const ready = saveAudienceDraft(family, "family", "Application notes", true);
  const submitted = submitAudienceDraft(ready, "family");
  assert.equal(submitted.family?.submittedRevision, 2);
  const student = saveAudienceDraft(submitted, "student", "Learning goals", true);
  const staff = saveAudienceDraft(student, "staff", "Qualification notes", true);
  assert.equal(staff.family?.submittedRevision, 2);
  assert.equal(staff.staff?.submittedRevision, null);
  const state = restoreState(JSON.stringify({ ...seed, launch: { ...seed.launch, audienceDrafts: staff } }));
  assert.deepEqual(state.launch.audienceDrafts, staff);
  assert.equal(state.applicantEnrolled, false);
  assert.equal(state.launch.enrollment, false);
  assert.equal(saveAudienceDraft(staff, "family", "New application notes", true).family?.submittedRevision, null);
});

test("audience evidence requires a complete submission and pins operator review to the submitted revision", async () => {
  const { saveAudienceDraft, submitAudienceDraft, reviewAudienceDraft, launchAudienceEvidence } =
    await import("../../src/reference/fixtures/site-launch-state.ts");
  const seed = initialState();
  const incomplete = saveAudienceDraft({}, "family", "Application notes", true, ["guardian", "unknown"]);
  assert.deepEqual(incomplete.family?.evidence, ["guardian"]);
  assert.equal(submitAudienceDraft(incomplete, "family"), incomplete);
  assert.equal(reviewAudienceDraft(incomplete, "family", "accepted", "Reviewed"), incomplete);
  const ready = saveAudienceDraft(
    incomplete,
    "family",
    "Application notes",
    true,
    launchAudienceEvidence.family.map((item) => item.id),
  );
  const submitted = submitAudienceDraft(ready, "family");
  assert.equal(reviewAudienceDraft(submitted, "family", "accepted", ""), submitted);
  const reviewed = reviewAudienceDraft(submitted, "family", "returned", "Clarify application");
  assert.equal(reviewed.family?.review?.decision, "returned");
  assert.equal(reviewAudienceDraft(reviewed, "family", "accepted", "Reviewed"), reviewed);
  const restored = restoreState(JSON.stringify({ ...seed, launch: { ...seed.launch, audienceDrafts: reviewed } }));
  assert.deepEqual(restored.launch.audienceDrafts, reviewed);
  assert.equal(restored.applicantEnrolled, false);
  const revised = saveAudienceDraft(reviewed, "family", "Updated application notes", true);
  assert.equal(revised.family?.review, undefined);
  assert.equal(revised.family?.submittedRevision, null);
  assert.equal(revised.family?.revision, 3);
});

test("outreach snapshots survive reload and only reviewed active email materials can seed campaigns", async () => {
  const { initialOutreachDraft, composeOutreach, saveOutreach, eligibleCampaign } =
    await import("../../src/reference/fixtures/outreach-state.ts");
  const seed = initialState();
  const draft = composeOutreach(
    { ...initialOutreachDraft, title: "Invitation", audience: "Adults" },
    "Example center",
    "adult learning",
  );
  const saved = saveOutreach([], draft, "Unbranded example preview");
  assert.equal(eligibleCampaign(saved, 1), undefined);
  const reviewed = [{ ...saved[0]!, reviewed: true }];
  const restored = restoreState(JSON.stringify({ ...seed, outreachPlans: reviewed, outreachHandoff: 1 }));
  assert.deepEqual(restored.outreachPlans, reviewed);
  assert.equal(restored.outreachHandoff, 1);
  const duplicate = saveOutreach(reviewed, { ...draft, title: "New invitation" }, "Website revision 2");
  assert.equal(duplicate[0]!.content.title, "Invitation");
  assert.equal(duplicate[1]!.reviewed, false);
  const archived = [{ ...reviewed[0]!, archived: true }];
  assert.equal(
    restoreState(JSON.stringify({ ...seed, outreachPlans: archived, outreachHandoff: 1 })).outreachHandoff,
    null,
  );
});

test("outreach restores structured planning and rejects incomplete recipient selection", async () => {
  const { initialOutreachDraft, normalizeOutreachDraft, validOutreachDraft } =
    await import("../../src/reference/fixtures/outreach-state.ts");
  const draft = normalizeOutreachDraft({
    ...initialOutreachDraft,
    title: "Plan",
    audience: "Adults",
    headline: "Hello",
    message: "Explore learning",
    recipients: ["Adult learners", "Unknown"],
    supportingHighlights: "One\nTwo\nThree",
  });
  assert.deepEqual(draft.recipients, ["Adult learners"]);
  assert.equal(draft.supportingHighlights, "One\nTwo");
  assert.equal(validOutreachDraft(draft), true);
  assert.equal(validOutreachDraft({ ...draft, recipients: [] }), false);
});

test("campaign lifecycle preserves the frozen audience and delivery outcomes across reload", async () => {
  const { newCampaign, changeCampaign, restoreCampaigns } =
    await import("../../src/reference/fixtures/campaign-state.ts");
  const seed = initialState();
  const draft = newCampaign(1, 4, "Invitation", "Example copy");
  draft.draft.audience = "Admitted applicants";
  const scheduled = changeCampaign(draft, "schedule");
  assert.equal(scheduled.status, "scheduled");
  assert.ok(scheduled.snapshot?.consented.every((item) => item.outcome === "Pending"));
  assert.equal(changeCampaign(scheduled, "schedule"), scheduled);
  const sent = changeCampaign(scheduled, "reconcile");
  assert.equal(sent.snapshot?.consented.find((item) => item.name === "Alex Morgan")?.outcome, "Failed");
  const retried = changeCampaign(sent, "retry");
  assert.ok(retried.snapshot?.consented.every((item) => item.outcome === "Delivered"));
  assert.deepEqual(restoreState(JSON.stringify({ ...seed, campaigns: [retried] })).campaigns, [retried]);
  assert.deepEqual(restoreCampaigns([changeCampaign(scheduled, "cancel")]), [changeCampaign(scheduled, "cancel")]);
  assert.equal(changeCampaign(sent, "cancel"), sent);
  assert.equal(changeCampaign(newCampaign(2), "schedule").status, "draft");
});

test("curriculum publishes immutable saved content versions independently of draft edits", async () => {
  const { initialCurriculumSnapshot, publishCurriculum } =
    await import("../../src/reference/fixtures/curriculum-state.ts");
  const seed = initialState();
  const first = publishCurriculum(initialCurriculumSnapshot);
  assert.equal(first.published, 1);
  const draft = first.draft.map((item) => ({ ...item, title: item.title + " revised" }));
  const second = publishCurriculum({ ...first, draft });
  assert.equal(second.published, 2);
  assert.notEqual(second.versions[0]!.items[0]!.title, second.draft[0]!.title);
  assert.deepEqual(restoreState(JSON.stringify({ ...seed, curriculum: second })).curriculum, second);
  assert.equal(publishCurriculum(second), second);
});

test("course creation isolates drafts and rejects duplicate course codes", async () => {
  const { createAuthoredCourse } = await import("../../src/reference/fixtures/curriculum-state.ts");
  const seed = initialState();
  const course = createAuthoredCourse([], {
    code: "WORK-101",
    title: "Workplace communication",
    subject: "Workforce",
    organizationId: "community",
  })!;
  assert.equal(course.curriculum.published, null);
  assert.equal(
    createAuthoredCourse([course], { code: "work-101", title: "Duplicate", subject: "Workforce" }),
    undefined,
  );
  assert.deepEqual(restoreState(JSON.stringify({ ...seed, authoredCourses: [course] })).authoredCourses, [course]);
  const orphan = { ...course, id: "course-2", code: "ORPHAN-1", organizationId: "org-9" };
  assert.deepEqual(
    restoreState(JSON.stringify({ ...seed, authoredCourses: [course, orphan] })).authoredCourses,
    [course],
    "a course whose organization no longer exists is dropped",
  );
  assert.equal(seed.curriculum.published, null);
});

test("deployment adoption does not overwrite the existing class curriculum pin", async () => {
  const { publishCurriculum } = await import("../../src/reference/fixtures/curriculum-state.ts");
  const seed = initialState();
  assert.equal(adoptCurriculum(seed), seed);
  const first = pinClassCurriculum(adoptCurriculum({ ...seed, curriculum: publishCurriculum(seed.curriculum) }));
  assert.equal(first.classCurriculumVersion, 1);
  const revised = first.curriculum.draft.map((item) => ({ ...item, title: item.title + " revised" }));
  const second = adoptCurriculum({
    ...first,
    curriculum: publishCurriculum({ ...first.curriculum, draft: revised }),
  });
  assert.equal(second.deploymentCurriculumVersion, 2);
  assert.equal(second.classCurriculumVersion, 1);
  assert.equal(pinClassCurriculum(second), second);
  const replay = executeCommand(programOps.pinPilotClass, second, undefined, undefined);
  assert.equal(replay.status === "unchanged" && replay.reason, "The Class remains pinned to version 1.");
  assert.equal(executeCommand(programOps.adoptForDeployment, seed, undefined, undefined).status, "rejected");
  assert.deepEqual(restoreState(JSON.stringify(second)), second);
});

test("independent educator invitation, pinned curriculum and publication survive reload", () => {
  const seed = initialState();
  const curriculum = publishCurriculum(seed.educatorCurriculum);
  const draft = {
    title: "AI workshop",
    site: "center" as const,
    course: "ai-business-curriculum",
    start: "2027-01-09",
    capacity: 20,
    tuition: 0,
  };
  assert.equal(submitOffering(seed.practice, curriculum, draft), seed.practice);
  const invited = inviteFaculty(seed.practice);
  assert.equal(inviteFaculty(invited), invited);
  const active = acceptFaculty(invited);
  assert.equal(submitOffering(active, seed.educatorCurriculum, draft), active);
  const submitted = submitOffering(active, curriculum, draft);
  const id = submitted.offerings[0]!.id;
  assert.equal(publishOffering(submitted, id), submitted);
  const published = publishOffering(approveOffering(submitted, id), id);
  assert.equal(published.offerings[0]?.status, "published");
  assert.equal(published.offerings[0]?.version, curriculum.published);
  assert.deepEqual(
    restoreState(JSON.stringify({ ...seed, educatorCurriculum: curriculum, practice: published })).practice,
    published,
  );
  assert.equal(restoreState(JSON.stringify({ ...seed, practice: published })).practice.offerings.length, 0);
});

test("completion and separate issuance survive approved correction without deleting history", async () => {
  const { updateCompletion, credentialProjection } = await import("./state.ts");
  const {
    confirmCompletion,
    issueCompletion,
    requestCompletionCorrection,
    approveCompletionCorrection,
    applyCompletionCorrection,
  } = await import("../../src/reference/fixtures/completion-state.ts");
  const seed = initialState();
  const required = ["intro", "practice", "apply", "review"];
  assert.equal(confirmCompletion(seed.completion, required, seed.completed), seed.completion);
  let state = ["practice", "apply", "review"].reduce(completeActivity, seed);
  state = updateCompletion(state, confirmCompletion(state.completion, required, state.completed));
  assert.equal(state.completionAwarded, true);
  assert.deepEqual(credentialProjection(state), []);
  state = updateCompletion(state, issueCompletion(state.completion, required, state.completed));
  assert.equal(credentialProjection(state)[0]?.status.label, "Confirmed");
  const requested = requestCompletionCorrection(state.completion, "Verified correction of source evidence");
  assert.equal(applyCompletionCorrection(requested, state.completed), requested);
  state = updateCompletion(state, applyCompletionCorrection(approveCompletionCorrection(requested), state.completed));
  assert.equal(state.completionAwarded, false);
  assert.equal(state.completion.decisions.length, 2);
  assert.equal(credentialProjection(state)[0]?.status.label, "Superseded");
  assert.deepEqual(restoreState(JSON.stringify(state)), state);
});

test("independent educator identity and curriculum are separate from classroom teaching", async () => {
  const { saveEducatorProfile, publishEducatorProfile } = await import("./state.ts");
  const seed = initialState();
  assert.notEqual(seed.publicProfile.displayName, seed.educatorPublicProfile.displayName);
  const changed = publishEducatorProfile(
    saveEducatorProfile(seed, {
      ...seed.educatorPrivateProfile,
      displayName: "Marcus J. Johnson",
    }),
  );
  const next = { ...changed, educatorCurriculum: publishCurriculum(changed.educatorCurriculum) };
  assert.equal(next.curriculum.published, null);
  assert.equal(next.publicProfile.displayName, seed.publicProfile.displayName);
  assert.equal(next.educatorPublicProfile.displayName, "Marcus J. Johnson");
  assert.deepEqual(restoreState(JSON.stringify(next)), next);
});

test("private classroom response is bound to the released prompt and current pairing", async () => {
  const { classroomPromptKey, restoreClassroomLearner } =
    await import("../../src/reference/fixtures/classroom-state.ts");
  const seed = initialState();
  const classroom = {
    ...seed.classroom,
    prompt: { text: "Example question", choices: ["Yes", "No"], releaseId: "r1" },
  };
  const classroomLearner = {
    pairedCode: classroom.join!.code,
    response: { promptKey: classroomPromptKey(classroom.prompt), value: "0" },
  };
  const restored = restoreState(JSON.stringify({ ...seed, classroom, classroomLearner }));
  assert.deepEqual(restored.classroomLearner, classroomLearner);
  assert.equal(restoreClassroomLearner(classroomLearner, { ...classroom, join: null }).response, null);
  assert.equal(
    restoreClassroomLearner(classroomLearner, { ...classroom, prompt: { ...classroom.prompt, releaseId: "r2" } })
      .response,
    null,
  );
});

test("purchase, organization procurement and invoice status survive reload independently", async () => {
  const { changePurchase, changeBilling } = await import("../../src/reference/fixtures/commerce-state.ts");
  const seed = initialState();
  const purchase = { ...seed.commerce.purchase, beneficiary: "dependent" as const };
  assert.equal(changePurchase(purchase, "access"), purchase);
  const failed = changePurchase(purchase, "submit");
  const pending = changePurchase(failed, "submit");
  const settled = changePurchase(pending, "payment");
  const fulfilled = changePurchase(settled, "access");
  assert.equal(fulfilled.status, "fulfilled");
  assert.equal(changePurchase(fulfilled, "submit"), fulfilled);
  const billing = changeBilling(
    changeBilling(changeBilling(changeBilling("partial", "pay"), "payment"), "refund"),
    "refund-status",
  );
  assert.equal(billing, "refunded");
  const state = { ...seed, commerce: { ...seed.commerce, purchase: fulfilled, billing } };
  assert.deepEqual(restoreState(JSON.stringify(state)), state);
  assert.equal(state.commerce.procurement.status, "review");
  const invalid = restoreState(
    JSON.stringify({
      ...seed,
      commerce: { billing: "invalid", procurement: { beneficiary: "dependent", status: "unknown" } },
    }),
  );
  assert.deepEqual(invalid.commerce, seed.commerce);
});

test("pilot messages retain sender identity and migrate legacy snapshots", async () => {
  const { sendPilotMessage } = await import("./state.ts");
  const seed = initialState();
  const learner = sendPilotMessage(seed, "learner", "Can you clarify the exercise?");
  const teacher = sendPilotMessage(learner, "instructor", "Review the second source.");
  assert.deepEqual(restoreState(JSON.stringify(teacher)).replies, [
    { sender: "learner", body: "Can you clarify the exercise?" },
    { sender: "instructor", body: "Review the second source." },
  ]);
  assert.equal(sendPilotMessage(teacher, "instructor", " "), teacher);
  const legacy = { ...seed, replies: ["Old reply", { sender: "unknown", body: "Discard" }] };
  assert.deepEqual(restoreState(JSON.stringify(legacy)).replies, [{ sender: "learner", body: "Old reply" }]);
});

test("engagement and scoped grant history survive refresh with guarded transitions", async () => {
  const { advanceEngagement, changeGrant, acceptAssignment } =
    await import("../../src/reference/fixtures/engagement-state.ts");
  const seed = initialState();
  assert.equal(advanceEngagement(seed.engagement, "settled"), seed.engagement);
  const engagement = (["requested", "accepted", "scheduled", "delivered", "reviewed", "settled"] as const).reduce(
    advanceEngagement,
    seed.engagement,
  );
  assert.equal(engagement.status, "settled");
  assert.equal(engagement.agreedSlot, seed.engagement.slot);
  const granted = changeGrant(seed.grantRegistry, "alex", "Registrar", "North site");
  const accepted = acceptAssignment(granted, granted.grants.at(-1)!.id, "alex");
  const grantRegistry = changeGrant(accepted, "alex", "Registrar", "North site", true);
  assert.equal(grantRegistry.grants.at(-1)?.state, "Revoked");
  assert.equal(changeGrant(grantRegistry, "alex", "Registrar", "North site", true), grantRegistry);
  assert.equal(changeGrant(seed.grantRegistry, "unknown", "Registrar", "North site"), seed.grantRegistry);
  const state = { ...seed, engagement, grantRegistry };
  assert.deepEqual(restoreState(JSON.stringify(state)), state);
});

test("scheduled dashboard announcements reach their audience during the display window", async () => {
  const { newCampaign, changeCampaign } = await import("../../src/reference/fixtures/campaign-state.ts");
  const base = newCampaign(1, null, "Winter schedule", "Classes resume January 5.");
  const draft = {
    ...base,
    draft: {
      ...base.draft,
      placement: "dashboard" as const,
      audience: "Active learners",
      date: "2026-12-10",
      endDate: "2026-12-20",
    },
  };
  const scheduled = changeCampaign(draft, "schedule");
  assert.equal(scheduled.status, "scheduled");
  const state = { ...initialState(), campaigns: [scheduled] };
  const shown = (persona: Parameters<typeof notificationItems>[0], now: string, values = {}) =>
    notificationItems(persona, state, values, now).find((row) => row.id === "site-announcement:1");
  assert.equal(shown("dashboard", "2026-12-15T18:00:00Z")?.title, "Winter schedule");
  assert.equal(shown("dashboard", "2026-12-15T18:00:00Z")?.category, "Community");
  assert.equal(shown("dashboard", "2026-12-09T18:00:00Z"), undefined);
  assert.equal(shown("dashboard", "2026-12-21T18:00:00Z"), undefined);
  assert.equal(shown("teaching", "2026-12-15T18:00:00Z"), undefined);
  assert.equal(shown("dashboard", "2026-12-15T18:00:00Z", { "Announcements:In-app": "off" }), undefined);
  const everyone = changeCampaign({ ...draft, draft: { ...draft.draft, audience: "All site members" } }, "schedule");
  assert.ok(
    notificationItems("teaching", { ...state, campaigns: [everyone] }, {}, "2026-12-15T18:00:00Z").some(
      (row) => row.id === "site-announcement:1",
    ),
  );
  const cancelled = { ...state, campaigns: [changeCampaign(scheduled, "cancel")] };
  assert.equal(
    notificationItems("dashboard", cancelled, {}, "2026-12-15T18:00:00Z").some(
      (row) => row.id === "site-announcement:1",
    ),
    false,
  );
});

test("notification events follow recipient scope, delivery preferences and persistence", () => {
  const seed = initialState();
  const time = "2026-12-07T04:00:00.000Z";
  const sent = sendPilotMessage(seed, "instructor", "Review your assignment.");
  const next = reconcileNotificationEvents(seed, sent, { dashboard: { "Direct messages:Email": "on" } }, time);
  const event = notificationItems("dashboard", next).find((row) => row.id === "event:reply:0");
  assert.equal(event?.title, "New instructor message");
  assert.equal(event?.status, "unread");
  assert.equal(
    notificationItems("teaching", next).some((row) => row.id === event?.id),
    false,
  );
  assert.equal(changeNotificationStatus(next, "teaching", event!.id, "read"), next);
  const dismissed = changeNotificationStatus(next, "dashboard", event!.id, "dismissed");
  const restored = restoreState(JSON.stringify(dismissed));
  assert.deepEqual(restored.notificationEvents, next.notificationEvents);
  assert.equal(notificationItems("dashboard", restored).find((row) => row.id === event!.id)?.status, "dismissed");
  assert.equal(
    notificationDeliveryHistory("dashboard", restored)[0]?.detail,
    "In-app: available · Email: external delivery unavailable",
  );
  assert.equal(
    notificationItems("dashboard", markNotificationsRead(restored, "dashboard")).some((row) => row.status === "unread"),
    false,
  );
  assert.deepEqual(reconcileNotificationEvents(seed, next, {}, time).notificationEvents, next.notificationEvents);
  const optedOut = reconcileNotificationEvents(
    seed,
    sent,
    { dashboard: { "Direct messages:In-app": "off", "Direct messages:Email": "on" } },
    time,
  );
  assert.equal(
    notificationItems("dashboard", optedOut).some((row) => row.id === "event:reply:0"),
    false,
  );
  assert.equal(notificationDeliveryHistory("dashboard", optedOut)[0]?.detail, "Email: external delivery unavailable");
});

test("notification topic rules and snooze persist independently from read status", () => {
  const state = initialState();
  const now = "2026-12-07T04:00:00.000Z";
  const message = notificationItems("dashboard", state, {}, now).find((row) => row.id === "message")!;
  const snoozed = manageNotification({}, message, "snooze", now);
  assert.equal(
    notificationItems("dashboard", state, snoozed, now).find((row) => row.id === message.id)?.snoozedUntil,
    "2026-12-07T05:00:00.000Z",
  );
  assert.equal(
    notificationItems("dashboard", state, snoozed, "2026-12-07T05:01:00.000Z").find((row) => row.id === message.id)
      ?.snoozedUntil,
    undefined,
  );
  assert.equal(
    notificationItems("dashboard", markNotificationsRead(state, "dashboard", snoozed, now)).find(
      (row) => row.id === message.id,
    )?.status,
    "unread",
  );
  const muted = manageNotification({}, message, "mute", now);
  const sent = sendPilotMessage(state, "instructor", "A new message");
  const next = reconcileNotificationEvents(state, sent, { dashboard: muted }, now);
  assert.equal(
    notificationItems("dashboard", next).some((row) => row.id === "event:reply:0"),
    false,
  );
  const followed = manageNotification(muted, message, "follow", now);
  assert.equal(
    notificationItems("dashboard", state, followed, now).find((row) => row.id === message.id)?.topicState,
    "followed",
  );
  assert.equal(
    notificationItems("dashboard", reconcileNotificationEvents(state, sent, { dashboard: followed }, now)).some(
      (row) => row.id === "event:reply:0",
    ),
    true,
  );
});

test("personal calendar events persist and are visible only to owner and invitees", () => {
  const event = {
    id: "personal-test",
    owner: "teaching" as const,
    title: "Planning conference",
    description: "Fictional appointment",
    date: "2026-12-10",
    start: "09:00",
    end: "10:00",
    invitees: ["family" as const],
    cancelled: false,
  };
  const saved = restoreState(JSON.stringify({ ...initialState(), calendarEvents: [event] }));
  assert.deepEqual(saved.calendarEvents, [event]);
  assert.deepEqual(visiblePersonalEvents(saved.calendarEvents ?? [], "teaching"), [event]);
  assert.deepEqual(visiblePersonalEvents(saved.calendarEvents ?? [], "family"), [event]);
  assert.deepEqual(visiblePersonalEvents(saved.calendarEvents ?? [], "dashboard"), []);
  assert.deepEqual(
    restoreCalendarEvents([
      { ...event, date: "2026-02-30" },
      { ...event, end: "08:00" },
    ]),
    [],
  );
  const cancelled = { ...event, cancelled: true };
  assert.deepEqual(restoreCalendarEvents([cancelled]), [cancelled]);
});

test("calendar recurrence, all-day spans, exceptions, RSVP and ICS export", () => {
  const event = restoreCalendarEvents([
    {
      id: "series",
      owner: "teaching",
      title: "Community, learning",
      description: "Line one\nLine two",
      date: "2026-12-07",
      start: "09:00",
      end: "10:00",
      invitees: ["family"],
      cancelled: false,
      repeat: "weekly",
      count: 3,
      allDay: true,
      through: "2026-12-08",
      excludedDates: ["2026-12-14"],
    },
  ])[0]!;
  assert.deepEqual(
    calendarOccurrences(event).map((occurrence) => occurrence.date),
    ["2026-12-07", "2026-12-08", "2026-12-21", "2026-12-22"],
  );
  assert.equal(respondToCalendarEvent(event, "dashboard", "accepted"), event);
  const accepted = respondToCalendarEvent(event, "family", "accepted");
  assert.equal(restoreCalendarEvents([accepted])[0]?.responses?.family, "accepted");
  const ics = exportCalendarIcs([
    { id: event.id, date: event.date, title: event.title, timeLabel: "All day", allDay: true },
  ]);
  assert.match(ics, /DTSTART;VALUE=DATE:20261207/);
  assert.match(ics, /SUMMARY:Community\\, learning/);
  assert.match(ics, /END:VCALENDAR\r\n$/);
});

test("editorial campaigns respect schedule, audience, cancellation, and preferences", async () => {
  const { homeEditorial } = await import("./home-editorial.ts");
  const { newCampaign, changeCampaign, restoreCampaigns } =
    await import("../../src/reference/fixtures/campaign-state.ts");
  const record = newCampaign(1, null, "Community recognition", "Join our celebration.");
  const draft = {
    ...record,
    draft: {
      ...record.draft,
      placement: "dashboard" as const,
      audience: "Active learners",
      date: "2027-02-01",
      time: "09:00",
      zone: "UTC",
      endDate: "2027-02-28",
    },
  };
  const scheduled = changeCampaign(draft, "schedule");
  assert.equal(scheduled.status, "scheduled");
  assert.equal(changeCampaign(scheduled, "reconcile"), scheduled);
  assert.deepEqual(restoreCampaigns([scheduled]), [scheduled]);
  const state = { ...initialState(), campaigns: [scheduled] };
  const active = "2027-02-01T09:00:00Z";
  assert.equal(
    homeEditorial("dashboard", state, {}, active).some((item) => item.id === "campaign-1"),
    true,
  );
  assert.equal(
    homeEditorial("family", state, {}, active).some((item) => item.id === "campaign-1"),
    false,
  );
  assert.equal(
    homeEditorial("dashboard", state, {}, "2027-02-01T08:59:00Z").some((item) => item.id === "campaign-1"),
    false,
  );
  assert.equal(
    homeEditorial("dashboard", state, {}, "2027-03-01T00:00:00Z").some((item) => item.id === "campaign-1"),
    false,
  );
  assert.deepEqual(homeEditorial("dashboard", state, { homeEditorial: "Hide" }, active), []);
  for (const persona of ["dashboard", "adult", "olderAdult", "family", "teaching", "siteHome", "platform"] as const) {
    assert.equal(
      homeEditorial(persona, state, {}, active).some((item) => item.id.startsWith("featured-learning-")),
      false,
    );
  }
  assert.equal(
    homeEditorial("platform", state, {}, active).some((item) => item.id === "black-history-month"),
    true,
  );
  const cancelled = { ...state, campaigns: [changeCampaign(scheduled, "cancel")] };
  assert.equal(
    homeEditorial("dashboard", cancelled, {}, active).some((item) => item.id === "campaign-1"),
    false,
  );
});

test("calendar and assignment deep links resolve the selected record", async () => {
  const { assignmentPath, calendarPath, calendarRecordPath, resolveRoute } = await import("./routes.ts");
  const { routePersona } = await import("./persona.ts");
  const selected = resolveRoute(calendarPath("2026-12-03", "m2"));
  assert.deepEqual(selected, { kind: "calendar", date: "2026-12-03", eventId: "m2" });
  assert.deepEqual(resolveRoute(calendarRecordPath("personal-1:2026-12-03:1")), {
    kind: "event",
    eventId: "personal-1:2026-12-03:1",
  });
  assert.deepEqual(resolveRoute("/calendar/events/m3"), { kind: "event", eventId: "m3" });
  const assignment = resolveRoute(assignmentPath("a2"));
  assert.deepEqual(assignment, { kind: "assignments", assignmentId: "a2" });
  assert.equal(routePersona(selected), undefined);
  assert.equal(routePersona(assignment), undefined);
});

test("people directory preferences restore only recognized columns, sorts and saved views", () => {
  const initial = restorePeoplePreferences(undefined);
  const changed = { ...initial, query: "Alex", columns: ["role", "name"], filter: "learners" as const };
  const saved = savePeopleView(changed, "view-1", "My learners");
  const restored = restorePeoplePreferences(JSON.stringify(saved));
  assert.deepEqual(restored, saved);
  const reset = choosePeopleView(restored, "all");
  assert.equal(reset.query, "");
  const chosen = choosePeopleView(reset, "view-1");
  assert.equal(chosen.query, "Alex");
  assert.deepEqual(chosen.columns, ["role", "name"]);
  const corrupt = restorePeoplePreferences(
    '{"columns":["unavailable","role"],"sort":[{"column":"unknown","direction":"ascending"}],"widths":{"role":"wide","unknown":"compact"}}',
  );
  assert.deepEqual(corrupt.columns, ["name", "role"]);
  assert.deepEqual(corrupt.widths, { role: "wide" });
  assert.equal(corrupt.sort[0]?.column, "name");
});

test("scoped calendar routes preserve return context and availability excludes overlap", async () => {
  const { assignmentPath, calendarPath, calendarRecordPath, resolveRoute } = await import("./routes.ts");
  const { commonAvailability } = await import("./calendar-state.ts");
  assert.deepEqual(resolveRoute(calendarPath("2026-12-07", "m3", "class")), {
    kind: "calendar",
    date: "2026-12-07",
    eventId: "m3",
    scope: "class",
  });
  assert.deepEqual(resolveRoute(calendarRecordPath("m3", "class")), { kind: "event", eventId: "m3", scope: "class" });
  assert.deepEqual(resolveRoute(assignmentPath("a2", "program")), {
    kind: "assignments",
    assignmentId: "a2",
    scope: "program",
  });
  assert.deepEqual(
    commonAvailability([{ busy: [{ start: 540, end: 600 }] }, { busy: [{ start: 630, end: 660 }] }], 30, 540, 690),
    [600, 660],
  );
  assert.deepEqual(commonAvailability([{ busy: [{ start: 0, end: 1440 }] }], 30), []);
  assert.deepEqual(commonAvailability([], 0), []);
});

test("directory configuration validates pinned columns and custom schemas", () => {
  const ids = ["name", "capacity", "status"];
  const restored = restorePeoplePreferences(
    '{"columns":["capacity","name"],"pinned":"capacity","sort":[{"column":"capacity","direction":"descending"}]}',
    ids,
  );
  assert.equal(restored.pinned, "capacity");
  assert.equal(restored.sort[0]?.column, "capacity");
  const saved = savePeopleView(restored, "view-capacity", "Capacity", ids);
  assert.equal(restorePeoplePreferences(JSON.stringify(saved), ids).saved[0]?.view.pinned, "capacity");
  assert.equal(restorePeoplePreferences('{"columns":["name"],"pinned":"capacity"}', ids).pinned, undefined);
});

test("community event lifecycle preserves identity, queue order, attendance and feedback", async () => {
  const { changeEvent, eventCounts, blankEvent, canViewEvent } = await import("./event-state.ts");
  const { calendarRecordPath } = await import("./routes.ts");
  let rows = initialState().communityEvents;
  const apply = (actor: Parameters<typeof changeEvent>[1], command: Parameters<typeof changeEvent>[2]) => {
    const result = changeEvent(rows, actor, command);
    assert.equal(result.error, undefined);
    rows = result.rows;
  };
  apply("siteHome", {
    kind: "create",
    id: "event-test",
    draft: { ...blankEvent(), title: "Test workshop", location: "Online", capacity: 1 },
  });
  assert.equal(
    canViewEvent(
      rows.find((r) => r.id === "event-test")!,
      "dashboard",
    ),
    false,
  );
  apply("siteHome", { kind: "publish", id: "event-test" });
  apply("dashboard", { kind: "register", id: "event-test" });
  apply("family", { kind: "register", id: "event-test" });
  assert.equal(eventCounts(rows.find((r) => r.id === "event-test")!).waitlisted, 1);
  assert.ok(changeEvent(rows, "dashboard", { kind: "start", id: "event-test" }).error);
  apply("dashboard", { kind: "withdraw", id: "event-test" });
  assert.equal(
    rows.find((r) => r.id === "event-test")!.registrations.find((r) => r.person === "family")!.status,
    "confirmed",
  );
  apply("siteHome", { kind: "start", id: "event-test" });
  assert.ok(changeEvent(rows, "siteHome", { kind: "complete", id: "event-test" }).error);
  apply("siteHome", { kind: "attendance", id: "event-test", person: "family", attendance: "present" });
  apply("siteHome", { kind: "complete", id: "event-test" });
  apply("siteHome", { kind: "followup", id: "event-test", text: "Thanks for attending." });
  apply("family", { kind: "feedback", id: "event-test", text: "Useful workshop." });
  assert.deepEqual(restoreState(JSON.stringify({ ...initialState(), communityEvents: rows })).communityEvents, rows);
  assert.deepEqual(resolveRoute(calendarRecordPath("event-test", "site")), {
    kind: "communityEvent",
    id: "event-test",
    scope: "site",
  });
});
test("event room publishing rejects overlap and insufficient capacity", async () => {
  const { changeEvent, blankEvent } = await import("./event-state.ts");
  const draft = { ...blankEvent(), title: "Room booking", location: "Room 1", roomId: "room", capacity: 10 };
  const { rows } = changeEvent([], "siteHome", { kind: "create", id: "event-room", draft });
  const command = { kind: "publish", id: "event-room" } as const;
  assert.ok(changeEvent(rows, "siteHome", command, { rooms: [{ id: "room", capacity: 8 }], bookings: [] }).error);
  assert.ok(
    changeEvent(rows, "siteHome", command, {
      rooms: [{ id: "room", capacity: 20 }],
      bookings: [{ roomId: "room", date: draft.date, start: "09:30", end: "10:30" }],
    }).error,
  );
  assert.equal(
    changeEvent(rows, "siteHome", command, {
      rooms: [{ id: "room", capacity: 20 }],
      bookings: [{ roomId: "room", date: draft.date, start: "09:00", end: "10:00" }],
    }).rows[0]!.status,
    "published",
  );
});

test("cancelled drafts stay private and event notification follows registration state", async () => {
  const { changeEvent, blankEvent, canViewEvent } = await import("./event-state.ts");
  let rows = changeEvent([], "siteHome", {
    kind: "create",
    id: "event-private",
    draft: { ...blankEvent(), title: "Private draft", location: "Online", audience: "public" },
  }).rows;
  rows = changeEvent(rows, "siteHome", { kind: "cancel", id: "event-private" }).rows;
  assert.equal(canViewEvent(rows[0]!, "dashboard"), false);
  assert.equal(
    canViewEvent(
      restoreState(JSON.stringify({ ...initialState(), communityEvents: rows })).communityEvents[0]!,
      "dashboard",
    ),
    false,
  );
  rows = changeEvent(initialState().communityEvents, "dashboard", { kind: "register", id: "site-1" }).rows;
  const state = { ...initialState(), communityEvents: rows };
  assert.ok(notificationItems("dashboard", state).some((row) => row.id === "community-event:site-1:confirmed"));
  assert.ok(!notificationItems("family", state).some((row) => row.id.startsWith("community-event:")));
  rows = changeEvent(rows, "siteHome", { kind: "cancel", id: "site-1" }).rows;
  assert.ok(
    notificationItems("dashboard", { ...state, communityEvents: rows }).some(
      (row) => row.id === "community-event:site-1:cancelled",
    ),
  );
});

test("public site event projection excludes private, cancelled, completed and other organizers' events", async () => {
  const { initialEvents, publicEvents, changeEvent, blankEvent } = await import("./event-state.ts");
  const rows = initialEvents();
  assert.equal(publicEvents(rows).length, 1);
  const next = changeEvent(rows, "siteHome", {
    kind: "create",
    id: "event-draft",
    draft: { ...blankEvent(), title: "Private planning", location: "Online", audience: "public" },
  }).rows;
  assert.equal(publicEvents(next).length, 1);
  assert.equal(publicEvents(changeEvent(next, "siteHome", { kind: "cancel", id: "site-1" }).rows).length, 0);
});

test("published event rescheduling retains registrations and updates the schedule notification", async () => {
  const { initialEvents, changeEvent } = await import("./event-state.ts");
  let rows = changeEvent(initialEvents(), "dashboard", { kind: "register", id: "site-1" }).rows;
  const draft = { ...rows[0]!, date: "2026-12-13", start: "13:00", end: "14:00" };
  assert.ok(changeEvent(rows, "dashboard", { kind: "reschedule", id: "site-1", draft }).error);
  rows = changeEvent(rows, "siteHome", { kind: "reschedule", id: "site-1", draft }).rows;
  assert.equal(rows[0]!.scheduleRevision, 1);
  assert.equal(rows[0]!.registrations[0]!.status, "confirmed");
  assert.ok(
    notificationItems("dashboard", { ...initialState(), communityEvents: rows }).some(
      (row) => row.id === "community-event:site-1:schedule:1",
    ),
  );
  const { publicEventPath } = await import("./routes.ts");
  assert.deepEqual(resolveRoute(publicEventPath("site-1")), { kind: "publicEvent", id: "site-1" });
});

test("leadership credential requires independent assessment and a reviewed completion", async () => {
  const { credentialProjection, leadershipConfirmed, leadershipEvidence, leadershipRequirements } =
    await import("./state.ts");
  const { confirmCompletion, issueCompletion } = await import("../../src/reference/fixtures/completion-state.ts");
  const { demoOfferings, completeDemoLesson } = await import("./ecosystem-state.ts");
  const offering = demoOfferings.find((item) => item.id === "demo-leadership")!;
  let state = initialState();
  state = { ...state, ecosystem: enrollDemo(state.ecosystem, offering.id) };
  for (const lesson of offering.lessons)
    state = { ...state, ecosystem: completeDemoLesson(state.ecosystem, offering.id, lesson) };
  assert.equal(
    confirmCompletion(state.leadershipCompletion, leadershipRequirements, leadershipEvidence(state)),
    state.leadershipCompletion,
  );
  state = { ...state, leadershipAssessmentPassed: true };
  const decision = confirmCompletion(state.leadershipCompletion, leadershipRequirements, leadershipEvidence(state));
  assert.equal(credentialProjection({ ...state, leadershipCompletion: decision }).length, 0);
  state = {
    ...state,
    leadershipCompletion: issueCompletion(decision, leadershipRequirements, leadershipEvidence(state)),
  };
  const restored = restoreState(JSON.stringify(state));
  assert.equal(leadershipConfirmed(restored), true);
  assert.equal(credentialProjection(restored)[0]?.title, "National Leadership Initiative");
  assert.equal(leadershipConfirmed({ ...restored, leadershipAssessmentPassed: false }), false);
});

test("ministry credentials require reviewed completion and separate issuance", () => {
  const seed = initialState();
  const id = "demo-ministry";
  const required = offeringCompletion(seed, id).required;
  assert.ok(required.length > 0);
  const enrolled = {
    ...seed,
    academicAdmissions: { [id]: "approved" as const },
    ecosystem: { [id]: [...required] },
  };
  const current = offeringCompletion(enrolled, id).current;
  assert.equal(issueCompletion(current, required, required), current);
  const confirmed = confirmCompletion(current, required, required);
  assert.equal(credentialProjection({ ...enrolled, offeringCompletions: { [id]: confirmed } }).length, 0);
  const issued = issueCompletion(confirmed, required, required);
  const restored = restoreState(JSON.stringify({ ...enrolled, offeringCompletions: { [id]: issued } }));
  assert.equal(credentialProjection(restored)[0]?.detail, "Noncredit ministry certificate");
  assert.equal(offeringCompletion(restored, id).confirmed, true);
  const withoutAdmission = restoreState(JSON.stringify({ ...restored, academicAdmissions: {} }));
  assert.equal(credentialProjection(withoutAdmission).length, 0);
});

test("academic records require independent adoption, credit and immutable issuance", () => {
  const lessons = ["Orientation", "Academic planning"];
  const seed = initialAcademicRecord;
  const apply = (record: typeof seed, action: Parameters<typeof changeAcademicRecord>[2]) =>
    changeAcademicRecord(record, lessons, action);
  assert.equal(changeAcademicRecord(seed, undefined, "save", { orientation: "80", planning: "90" }), seed);
  const scored = changeAcademicRecord(seed, lessons, "save", { orientation: "80", planning: "90" });
  assert.equal(changeAcademicRecord(scored, ["Orientation"], "release"), scored);
  assert.equal(apply(scored, "transcript"), scored);
  const released = apply(scored, "release");
  assert.equal(apply(released, "credit"), released);
  assert.equal(apply(released, "transcript"), released);
  const adopted = apply(released, "adopt");
  const issued = apply(adopted, "transcript");
  assert.equal(issued.reportCard, false);
  assert.equal(academicRecordRows(issued, "records")[0]?.result, "85% · 0 example credits earned");
  const credited = apply(issued, "credit");
  const corrected = apply(credited, "transcript");
  assert.equal(corrected.transcripts[1]?.priorIssuanceId, issued.transcripts[0]?.id);
  assert.deepEqual(corrected.transcripts[0], issued.transcripts[0]);
  assert.equal(academicRecordRows(corrected, "records")[1]?.result, "85% · 0.5 example credits earned");
  assert.equal(apply(corrected, "transcript"), corrected);
  const report = apply(corrected, "report");
  assert.equal(apply(report, "reopen"), report);
  const draft = changeAcademicRecord(report, lessons, "reopen", {}, "Moderated scoring correction");
  assert.equal(draft.history.at(-1)?.reason, "Moderated scoring correction");
  const cancelled = apply(draft, "cancel");
  assert.equal(cancelled.released, true);
  assert.deepEqual(cancelled.scores, report.scores);
  assert.deepEqual(cancelled.reports, report.reports);
  assert.equal(apply(cancelled, "cancel"), cancelled);
  const reopened = changeAcademicRecord(cancelled, lessons, "reopen", {}, "Moderated scoring correction");
  const rescored = changeAcademicRecord(reopened, lessons, "save", { orientation: "30", planning: "40" });
  assert.equal(rescored.officialGrade?.result, 85);
  const revised = apply(apply(rescored, "release"), "adopt");
  assert.equal(apply(revised, "credit"), revised);
  const reissued = apply(revised, "transcript");
  assert.equal(academicRecordRows(reissued, "records")[2]?.result, "35% · 0 example credits earned");
  const correctedReport = apply(reissued, "report");
  assert.equal(academicRecordRows(correctedReport, "reportCards")[0]?.status.label, "Superseded");
  assert.equal(academicRecordRows(correctedReport, "reportCards")[1]?.result, "35% · 0 example credits earned");
  assert.deepEqual(restoreAcademicRecord(correctedReport, lessons), correctedReport);
  const legacy = {
    ...correctedReport,
    history: correctedReport.history.map((event) => (event.action === "reopen" ? { action: event.action } : event)),
  };
  const restoredLegacy = restoreAcademicRecord(legacy, lessons);
  assert.equal(academicRecordRows(restoredLegacy, "records")[2]?.result, "35% · 0 example credits earned");
  assert.equal(
    restoredLegacy.history.find((event) => event.action === "reopen")?.reason,
    "Recorded before correction rationale was captured",
  );
  assert.deepEqual(restoreAcademicRecord(correctedReport), seed);
  assert.equal(changeAcademicRecord(correctedReport, lessons, "save", { orientation: "0" }), correctedReport);
});

test("organization reporting reconciles local evidence without including independent institutions", () => {
  const seed = initialState();
  const state = {
    ...seed,
    ecosystem: { "demo-ministry": ["Church history"], "demo-secondary": ["Orientation"] },
  };
  const national = organizationReport(state, "national-denomination");
  const academy = organizationReport(state, "secondary-academy");
  assert.equal(national?.measures[0]?.value, enrolledPeople(seed).length);
  assert.equal(academy?.measures[0]?.value, 1);
  assert.equal(academy?.measures[1]?.value, 1);
  assert.equal(organizationReport(state, "regional-jurisdiction")?.measures[0]?.value, 0);
  assert.equal(organizationReport(state, "unknown"), undefined);
  assert.deepEqual(
    organizationReportLinks("regional-jurisdiction", true).map((link) => link.id),
    ["local-congregation"],
  );
});

test("distributed Class readiness and evidence reconcile across national, regional and local reports", () => {
  const seed = initialState();
  const distribution = {
    regionalVersion: 1,
    localVersion: 1,
    classVersion: 1,
    siteReady: true,
    facilitatorId: "jordan" as const,
    registrationOpen: true,
  };
  const curriculum = publishCurriculum(seed.curriculum);
  const lessons = curriculum.versions.find((version) => version.id === 1)!.items.map((item) => item.title);
  const state = {
    ...seed,
    curriculum,
    networkDistribution: distribution,
    ecosystem: { "network-local": lessons },
    networkClassEvidence: { attendance: "late" as const, assessmentScore: 4 },
  };
  // A pre-migration save's single-learner evidence moves into the distributed Class's per-learner records.
  const restored = restoreState(JSON.stringify(state));
  assert.deepEqual(restored.classInstruction["network-local"], {
    attendance: { "local-session": { dashboard: "late" } },
    completions: {},
    assessment: { title: "Local assessment", maxPoints: 5, passing: 0 },
    scores: { dashboard: 4 },
  });
  assert.deepEqual(restoreState(JSON.stringify(restored)).classInstruction, restored.classInstruction);
  const rows = ["national-denomination", "regional-jurisdiction", "local-congregation"].map(
    (id) => scopedBreakdown("intelligence", restored, id)?.rows,
  );
  for (const row of rows) {
    assert.deepEqual(
      row?.map((item) => item.values.value),
      [1, 1, 1, 1, 4, 0],
    );
  }
  const national = Object.fromEntries(
    organizationReport(restored, "national-denomination")!.measures.map((measure) => [measure.id, measure.value]),
  );
  assert.equal(national.operational, 1);
  assert.equal(national["local-attendance"], 1);
  assert.equal(national["local-assessments"], 1);
  const malformed = restoreState(
    JSON.stringify({
      ...state,
      networkDistribution: { ...distribution, siteReady: false, facilitatorId: "unknown" },
      networkClassEvidence: { attendance: "invalid", assessmentScore: 99 },
    }),
  );
  assert.equal(malformed.classInstruction["network-local"], undefined);
  const empty = scopedBreakdown("intelligence", initialState(), "national-denomination")!;
  assert.deepEqual(
    empty.rows.map((row) => row.values.value),
    [null, null, null, null, null, null],
  );
});

test("survey lifecycle gates campaign opening, invitation and immutable response", () => {
  const seed = initialState();
  assert.equal(advanceSurvey(seed, "published"), seed);
  assert.equal(submitSurvey(seed, "Too early"), seed);
  const draft = advanceSurvey(seed, "none");
  assert.equal(advanceSurvey(draft, "draft", " "), draft);
  const question = advanceSurvey(draft, "draft", "What improved?");
  const published = advanceSurvey(question, "question");
  const campaign = advanceSurvey(published, "published");
  const open = advanceSurvey(campaign, "campaign");
  assert.equal(submitSurvey(open, "No invitation"), open);
  const invited = advanceSurvey(open, "open");
  const submitted = submitSurvey(invited, "Useful practice");
  assert.equal(submitted.surveyQuestion, "What improved?");
  assert.equal(submitted.surveyResponse, "Useful practice");
  assert.equal(submitSurvey(submitted, "Changed"), submitted);
  const restored = restoreState(JSON.stringify(submitted));
  assert.equal(restored.surveyStage, "invited");
  assert.equal(restored.surveyResponse, "Useful practice");
});

test("conference replacement, private preparation and actual outcome persist separately", () => {
  const seed = initialState();
  const first = seed.conferences;
  assert.equal(bookConference(first, "conf-slot-2"), first);
  const next = bookConference(first, "conf-slot-2", "conf-1");
  assert.equal(next.bookings[0]?.state, "cancelled");
  const current = next.bookings[1]!;
  assert.equal(current.replacedBookingId, "conf-1");
  const prepared = prepareConference(next, current.id, "Staff note", "staff_private");
  assert.equal(prepared.bookings[1]?.state, "booked");
  const completed = completeConference(prepared, current.id, "Held", "authorized_participants", "held");
  assert.equal(completed.bookings[1]?.state, "completed");
  assert.equal(cancelConference(completed, current.id), completed);
  assert.deepEqual(restoreState(JSON.stringify({ ...seed, conferences: completed })).conferences, completed);
});

test("a new course cannot be approved or published until every section has learner content", async () => {
  const { createAuthoredCourse, curriculumApprovalBlocker, publishReviewedCurriculum, reviewCurriculum } =
    await import("../../src/reference/fixtures/curriculum-state.ts");
  const course = createAuthoredCourse([], {
    code: "WORK-101",
    title: "Workplace communication",
    subject: "Workforce",
    organizationId: "community",
  })!;
  const empty = course.curriculum;
  assert.equal(
    curriculumApprovalBlocker(empty.draft),
    "Add learning content to “Introduction” before approving this draft.",
  );
  assert.equal(reviewCurriculum(empty, "approved"), empty);
  assert.equal(reviewCurriculum(empty, "rejected").review?.decision, "rejected");
  const legacyApproved = { ...empty, review: { decision: "approved" as const, items: empty.draft } };
  assert.equal(publishReviewedCurriculum(legacyApproved), legacyApproved);
  const written = { ...empty, draft: empty.draft.map((item) => ({ ...item, body: "Practice a clear request." })) };
  assert.equal(curriculumApprovalBlocker(written.draft), undefined);
  assert.equal(publishReviewedCurriculum(reviewCurriculum(written, "approved")).published, 1);
});

test("curriculum review applies to exact saved content and withdrawal preserves historical versions", async () => {
  const {
    curriculumReviewDecision,
    initialCurriculumSnapshot,
    publishReviewedCurriculum,
    reviewCurriculum,
    withdrawCurriculum,
  } = await import("../../src/reference/fixtures/curriculum-state.ts");
  const draft = initialCurriculumSnapshot;
  assert.equal(publishReviewedCurriculum(draft), draft);
  const rejected = reviewCurriculum(draft, "rejected");
  assert.equal(publishReviewedCurriculum(rejected), rejected);
  const approved = reviewCurriculum(rejected, "approved");
  const changed = { ...approved, draft: approved.draft.map((item) => ({ ...item, title: "Changed" })) };
  assert.equal(curriculumReviewDecision(changed), undefined);
  assert.equal(publishReviewedCurriculum(changed), changed);
  const published = publishReviewedCurriculum(approved);
  const pinned = pinClassCurriculum(adoptCurriculum({ ...initialState(), curriculum: published }));
  const withdrawn = { ...pinned, curriculum: withdrawCurriculum(published, "Superseded source") };
  assert.equal(withdrawn.curriculum.published, null);
  assert.equal(withdrawn.classCurriculumVersion, 1);
  assert.equal(adoptCurriculum(withdrawn), withdrawn);
  const restored = restoreState(JSON.stringify(withdrawn));
  assert.deepEqual(restored.curriculum, withdrawn.curriculum);
  assert.equal(restored.classCurriculumVersion, 1);
  const unpinned = { ...withdrawn, classCurriculumVersion: null };
  assert.equal(pinClassCurriculum(unpinned), unpinned);
});

test("assignment draft, submission, finalization and release are separate persisted revisions", async () => {
  const {
    saveAssignmentDraft,
    publishAssignment,
    submitAssignment,
    finalizeAssignmentGrade,
    releaseAssignmentGrade,
    releasedGrade,
  } = await import("./assignment-state.ts");
  const seed = initialState();
  const draft = saveAssignmentDraft(seed.assignments, { title: "New task", instructions: "Explain evidence", max: 10 });
  const id = draft.at(-1)!.id;
  assert.equal(submitAssignment(draft, id, "Too early"), draft);
  assert.equal(publishAssignment(draft, id, 2), draft);
  const published = publishAssignment(draft, id, 1);
  const submitted = submitAssignment(published, id, "My evidence");
  assert.equal(submitAssignment(submitted, id, "Duplicate"), submitted);
  assert.equal(finalizeAssignmentGrade(submitted, id, 0, "11", ""), submitted);
  const graded = finalizeAssignmentGrade(submitted, id, 0, "8", "Good work");
  assert.equal(releasedGrade(graded.at(-1)!), undefined);
  const released = releaseAssignmentGrade(graded, id, 1);
  assert.equal(releasedGrade(released.at(-1)!)?.points, "8");
  const corrected = finalizeAssignmentGrade(released, id, 1, "9", "Updated", "Rubric correction");
  assert.equal(releasedGrade(corrected.at(-1)!)?.points, "8");
  const second = releaseAssignmentGrade(corrected, id, 2);
  assert.equal(releasedGrade(second.at(-1)!)?.points, "9");
  assert.deepEqual(restoreState(JSON.stringify({ ...seed, assignments: second })).assignments, second);
});

test("assessment gates access, exact response, score, review, adoption and release", async () => {
  const {
    initialAssessment,
    advanceAssessment,
    configureAssessment,
    startAssessment,
    saveAssessmentResponse,
    submitAssessment,
    scoreAssessment,
    finalizeAssessment,
    reviewAssessment,
    adoptAssessment,
    releaseAssessment,
  } = await import("./assessment-state.ts");
  let record = initialAssessment();
  assert.equal(startAssessment(record), record);
  for (const stage of ["none", "item", "itemPublished", "form", "formPublished", "administration"] as const)
    record = advanceAssessment(record, stage, "Prompt", "Key");
  assert.equal(startAssessment(record), record);
  record = configureAssessment(configureAssessment(record, "access"), "scorer");
  record = startAssessment(record);
  assert.equal(submitAssessment(record), record);
  record = saveAssessmentResponse(record, 0, "Response");
  assert.equal(saveAssessmentResponse(record, 0, "Stale"), record);
  record = submitAssessment(record);
  assert.equal(saveAssessmentResponse(record, 1, "Late"), record);
  assert.equal(finalizeAssessment(record), record);
  record = scoreAssessment(record, 0, "4");
  record = finalizeAssessment(record);
  assert.equal(adoptAssessment(record), record);
  record = reviewAssessment(record, "returned", "Check score");
  assert.equal(adoptAssessment(record), record);
  record = scoreAssessment(record, 1, "5");
  record = reviewAssessment(finalizeAssessment(record), "accepted", "");
  assert.equal(releaseAssessment(record), record);
  record = releaseAssessment(adoptAssessment(record));
  assert.equal(record.released, true);
  assert.deepEqual(restoreState(JSON.stringify({ ...initialState(), assessment: record })).assessment, record);
});

test("daily attendance corrections, notices and excuse approvals preserve independent records", async () => {
  const { currentDailyRecords, recordDaily, requestExcuse, reviewExcuse, submitAbsenceNotice, resolveAbsenceNotice } =
    await import("./daily-attendance-state.ts");
  const seed = initialState();
  const notice = submitAbsenceNotice(seed.dailyAttendance, "2026-12-07", "Appointment");
  assert.deepEqual(notice.records, seed.dailyAttendance.records);
  const acknowledged = resolveAbsenceNotice(notice, 0, "acknowledged");
  const recorded = recordDaily(acknowledged, "alex", "2026-12-07", "absent", "Staff observation");
  const row = currentDailyRecords(recorded).find((item) => item.person === "alex" && item.date === "2026-12-07")!;
  assert.equal(recordDaily(recorded, "alex", row.date, "late", "No prior"), recorded);
  const requested = requestExcuse(recorded, row.id, "Appointment");
  assert.equal(currentDailyRecords(requested).find((item) => item.id === row.id)?.state, "absent");
  const approved = reviewExcuse(requested, requested.excuses[0]!.id, "approved", "Verified appointment");
  assert.equal(approved.records.at(-1)?.priorId, row.id);
  assert.equal(approved.records.at(-1)?.state, "excused");
  assert.equal(
    currentDailyRecords(approved).some((item) => item.id === row.id),
    false,
  );
  assert.deepEqual(restoreState(JSON.stringify({ ...seed, dailyAttendance: approved })).dailyAttendance, approved);
  assert.deepEqual(seed.classInstruction, initialState().classInstruction);
});

test("corrected attendance closes obsolete excuse requests without rewriting either history", async () => {
  const { closeObsoleteExcuse, currentDailyRecords, recordDaily, requestExcuse, reviewExcuse } =
    await import("./daily-attendance-state.ts");
  const seed = initialState();
  const recorded = recordDaily(seed.dailyAttendance, "alex", "2026-12-07", "absent", "Staff observation");
  const row = currentDailyRecords(recorded).find((item) => item.person === "alex" && item.date === "2026-12-07")!;
  const requested = requestExcuse(recorded, row.id, "Medical appointment");
  const requestId = requested.excuses[0]!.id;
  assert.equal(closeObsoleteExcuse(requested, requestId, "Cannot close a current request"), requested);

  const corrected = recordDaily(requested, "alex", row.date, "present", "Teacher confirmed arrival", row.id);
  assert.equal(reviewExcuse(corrected, requestId, "approved", "Too late"), corrected);
  assert.equal(reviewExcuse(corrected, requestId, "denied", "Too late"), corrected);
  assert.equal(closeObsoleteExcuse(corrected, requestId, " "), corrected);
  assert.equal(closeObsoleteExcuse(corrected, "missing", "Unknown request"), corrected);

  const closed = closeObsoleteExcuse(corrected, requestId, "Teacher confirmed the learner arrived");
  assert.equal(closed.excuses[0]?.decision, "closed");
  assert.equal(closed.excuses[0]?.reviewReason, "Teacher confirmed the learner arrived");
  assert.equal(
    currentDailyRecords(closed).find((item) => item.person === "alex" && item.date === row.date)?.state,
    "present",
  );
  assert.deepEqual(closed.records, corrected.records);
  assert.equal(closeObsoleteExcuse(closed, requestId, "Duplicate closure"), closed);
  assert.deepEqual(restoreState(JSON.stringify({ ...seed, dailyAttendance: closed })).dailyAttendance, closed);

  const invalidClosure = restoreState(
    JSON.stringify({
      ...seed,
      dailyAttendance: { ...closed, excuses: [{ ...closed.excuses[0], reviewReason: " " }] },
    }),
  );
  assert.equal(invalidClosure.dailyAttendance.excuses.length, 0);
});

test("classroom response receipts survive activity closure and device disconnect without implying attendance", async () => {
  const {
    initialClassroomEvidence,
    connectDevice,
    heartbeatDevice,
    disconnectDevice,
    recordClassroomResponse,
    recordParticipation,
    restoreClassroomEvidence,
  } = await import("./classroom-evidence.ts");
  const seed = initialState();
  const prompt = { text: "Which source?", choices: ["Primary", "Unknown"], releaseId: "release-1" };
  const connected = heartbeatDevice(connectDevice(initialClassroomEvidence()));
  const responded = recordClassroomResponse(connected, prompt, "0");
  assert.equal(recordClassroomResponse(responded, prompt, "1"), responded);
  const disconnected = disconnectDevice(responded);
  assert.equal(recordClassroomResponse(disconnected, { ...prompt, releaseId: "release-2" }, "1"), disconnected);
  const checkedIn = recordParticipation(disconnected, "check_in");
  const checkedOut = recordParticipation(checkedIn, "check_out");
  assert.equal(checkedOut.responses.length, 1);
  assert.deepEqual(restoreClassroomEvidence(checkedOut, false), checkedOut);
  const restored = restoreState(JSON.stringify({ ...seed, classroomEvidence: checkedOut }));
  assert.deepEqual(restored.classroomEvidence, checkedOut);
  assert.deepEqual(restored.classInstruction, seed.classInstruction);
  assert.deepEqual(restored.dailyAttendance, seed.dailyAttendance);
});

test("credential version governance, issuance, replacement and revocation preserve evidence", async () => {
  const {
    initialCompletion,
    createCredentialDraft,
    credentialVersions,
    transitionCredential,
    confirmCompletion,
    issueCompletion,
    revokeCredential,
    credentialAwardStatus,
    restoreCompletion,
  } = await import("../../src/reference/fixtures/completion-state.ts");
  const required = ["intro"];
  const draft = createCredentialDraft(initialCompletion, "Digital skills badge", "digital_badge", "author");
  const first = credentialVersions(draft).at(-1)!;
  assert.equal(transitionCredential(draft, first.id, "published", "author"), draft);
  assert.equal(issueCompletion(draft, required, required, first.id), draft);
  const published = transitionCredential(draft, first.id, "published", "approver");
  assert.equal(issueCompletion(published, required, required, first.id), published);
  const confirmed = confirmCompletion(published, required, required);
  const issued = issueCompletion(confirmed, required, required, first.id);
  assert.equal(issued.awards.length, 1);
  assert.equal(issueCompletion(issued, required, required, first.id), issued);
  const retired = transitionCredential(issued, first.id, "retired", "approver");
  assert.equal(credentialAwardStatus(retired, retired.awards[0]!, true), "Confirmed");
  assert.equal(issueCompletion(retired, required, required, first.id, 1), retired);
  const revision = createCredentialDraft(
    retired,
    "Digital skills badge v2",
    "digital_badge",
    "author",
    first.definitionId,
  );
  const second = credentialVersions(revision).at(-1)!;
  const ready = transitionCredential(revision, second.id, "published", "approver");
  const replaced = issueCompletion(ready, required, required, second.id, 1);
  assert.equal(credentialAwardStatus(replaced, replaced.awards[0]!, true), "Superseded");
  assert.equal(replaced.awards[1]?.priorIssuanceId, 1);
  const revoked = revokeCredential(replaced, 2, "Issuer correction");
  assert.equal(credentialAwardStatus(revoked, revoked.awards[1]!, true), "Revoked");
  assert.deepEqual(restoreCompletion(revoked, required), revoked);
});

test("program credential drafts record their required classes and verified activity time", async () => {
  const { initialCompletion, createCredentialDraft, credentialVersions, credentialEvidenceLabel, restoreCompletion } =
    await import("../../src/reference/fixtures/completion-state.ts");
  const timed = createCredentialDraft(initialCompletion, "Digital hours", "digital_badge", "author", undefined, {
    requiredClassIds: ["digital"],
    minimumVerifiedMinutes: 240,
  });
  const version = credentialVersions(timed).at(-1)!;
  assert.deepEqual(version.evidence, { requiredClassIds: ["digital"], minimumVerifiedMinutes: 240 });
  assert.equal(credentialEvidenceLabel(version), "240 verified minutes");
  assert.deepEqual(restoreCompletion(timed, ["intro"]), timed);
  const completion = createCredentialDraft(
    initialCompletion,
    "Program certificate",
    "completion_certificate",
    "a",
    "",
    {
      requiredClassIds: ["digital", "career"],
      minimumVerifiedMinutes: null,
    },
  );
  assert.equal(credentialEvidenceLabel(credentialVersions(completion).at(-1)!), "2 completed Classes");
  for (const evidence of [
    { requiredClassIds: [], minimumVerifiedMinutes: null },
    { requiredClassIds: ["digital"], minimumVerifiedMinutes: 0 },
    { requiredClassIds: ["digital", "digital"], minimumVerifiedMinutes: null },
  ])
    assert.equal(
      createCredentialDraft(initialCompletion, "Invalid", "digital_badge", "author", undefined, evidence),
      initialCompletion,
    );
  assert.equal(credentialEvidenceLabel(credentialVersions(initialCompletion)[0]!), "Class completion");
});

test("identity binding, scoped assignment acceptance and suspension are distinct", async () => {
  const {
    initialRegistry,
    changeGrant,
    bindDemoIdentity,
    acceptAssignment,
    effectiveGrants,
    suspendOrganizationAccess,
    setDemoGlobalAccountStatus,
    accountStatus,
    restoreRegistry,
  } = await import("../../src/reference/fixtures/engagement-state.ts");
  const seed = initialRegistry();
  const organization = "Community Learning Network";
  const partner = "Partner Learning Network";
  assert.equal(acceptAssignment(seed, "sam", "sam"), seed);
  assert.equal(bindDemoIdentity(seed, "sam", "wrong@example.com", organization), seed);
  assert.equal(bindDemoIdentity(seed, "sam", "sam@example.com", partner), seed);
  const bound = bindDemoIdentity(seed, "sam", "sam@example.com", organization);
  assert.equal(acceptAssignment(bound, "sam", "alex"), bound);
  const active = acceptAssignment(bound, "sam", "sam");
  assert.equal(accountStatus(active, "sam"), "active");
  assert.equal(changeGrant(active, "sam", "Registrar", partner), active);
  const invited = changeGrant(active, "sam", "Registrar", partner, false, partner);
  const accepted = acceptAssignment(invited, invited.grants.at(-1)!.id, "sam");
  const suspended = suspendOrganizationAccess(accepted, "sam", organization);
  assert.equal(accountStatus(suspended, "sam"), "active");
  assert.equal(effectiveGrants(suspended, "sam").length, 1);
  assert.equal(effectiveGrants(suspended, "sam")[0]?.scope, partner);
  assert.equal(setDemoGlobalAccountStatus(suspended, "sam", "disabled", false), suspended);
  const disabled = setDemoGlobalAccountStatus(suspended, "sam", "disabled", true);
  assert.equal(effectiveGrants(disabled, "sam").length, 0);
  const enabled = setDemoGlobalAccountStatus(disabled, "sam", "active", true);
  assert.equal(effectiveGrants(enabled, "sam").length, 1);
  assert.deepEqual(restoreRegistry(enabled), enabled);
});

test("guardian authority is purpose-bound, scoped, and independently revocable", async () => {
  const {
    initialRegistry,
    bindDemoIdentity,
    acceptAssignment,
    establishGuardianAuthority,
    guardianCanRead,
    revokeGuardianAuthority,
    restoreRegistry,
  } = await import("../../src/reference/fixtures/engagement-state.ts");
  const organization = "Community Learning Network";
  const seed = initialRegistry();
  const bound = bindDemoIdentity(seed, "sam", "sam@example.com", organization);
  const active = acceptAssignment(bound, "sam", "sam");
  assert.equal(guardianCanRead(active, "sam", "alex", "learning"), false);
  assert.equal(
    establishGuardianAuthority(active, "sam", "learning", "Partner Learning Network", "partner-admin"),
    active,
  );
  const granted = establishGuardianAuthority(active, "sam", "learning", organization, "community-admin");
  assert.equal(guardianCanRead(granted, "sam", "alex", "learning"), true);
  assert.equal(guardianCanRead(granted, "sam", "alex", "attendance"), false);
  assert.equal(guardianCanRead(granted, "sam", "another-learner", "learning"), false);
  assert.equal(revokeGuardianAuthority(granted, "authority-1", "partner-admin"), granted);
  const revoked = revokeGuardianAuthority(granted, "authority-1", "community-admin");
  assert.equal(guardianCanRead(revoked, "sam", "alex", "learning"), false);
  assert.deepEqual(restoreRegistry(revoked), revoked);
});

test("Class conversations follow the Class's lead instructor and roster", async () => {
  const {
    initialMessages,
    createThread,
    postThread,
    markThreadRead,
    lockDiscussion,
    hideDiscussionPost,
    unreadPosts,
    canAccessThread,
    restoreMessageWorkspace,
  } = await import("./message-state.ts");
  const scope = { classId: "program-1", instructorId: "staff-1", learnerIds: ["adult", "learner-1"] };
  const priya = { role: "instructor", id: "staff-1" } as const;
  const danielle = { role: "learner", id: "adult" } as const;
  const rosa = { role: "learner", id: "learner-1" } as const;
  const outsider = { role: "learner", id: "olderAdult" } as const;
  // Only the Class's instructor and rostered learners take part; a learner writes privately to the instructor.
  assert.equal(createThread(initialMessages, scope, outsider, "private", "Question", "Help please"), initialMessages);
  assert.equal(
    createThread(initialMessages, scope, danielle, "class_discussion", "Question", "Help please"),
    initialMessages,
  );
  assert.equal(
    createThread(initialMessages, scope, priya, "private", "Check-in", "How is it going?", "olderAdult"),
    initialMessages,
    "the instructor writes only to rostered learners",
  );
  const asked = createThread(initialMessages, scope, danielle, "private", "Question", "Help please");
  assert.equal(asked.threads[0]?.learnerId, "adult");
  assert.equal(unreadPosts(asked.threads[0]!, priya), 1);
  assert.equal(canAccessThread(asked.threads[0]!, scope, rosa), false, "another learner cannot read it");
  assert.equal(postThread(asked, scope, rosa, "thread-1", "Me too"), asked);
  const read = markThreadRead(asked, scope, priya, "thread-1");
  assert.equal(unreadPosts(read.threads[0]!, priya), 0);
  const answered = postThread(read, scope, priya, "thread-1", "Bring your notes.");
  assert.equal(unreadPosts(answered.threads[0]!, danielle), 1);
  assert.equal(hideDiscussionPost(answered, scope, priya, "thread-1", "thread-1-1", "reason"), answered);
  // A Class discussion for the whole roster, moderated by the instructor.
  const discussion = createThread(answered, scope, priya, "class_discussion", "Sources", "Evaluate the evidence");
  const replied = postThread(discussion, scope, rosa, "thread-2", "Compare sources");
  assert.equal(canAccessThread(replied.threads[1]!, scope, danielle), true);
  assert.equal(lockDiscussion(replied, scope, rosa, "thread-2", true), replied);
  const locked = lockDiscussion(replied, scope, priya, "thread-2", true);
  assert.equal(postThread(locked, scope, danielle, "thread-2", "Another reply"), locked);
  const moderated = hideDiscussionPost(locked, scope, priya, "thread-2", "thread-2-2", "Moderation review");
  assert.equal(moderated.threads[1]?.posts[1]?.hiddenReason, "Moderation review");
  assert.equal(moderated.threads[1]?.posts[1]?.body, "Compare sources");
  // A substitution hands the conversations to the new lead instructor.
  const substituted = { ...scope, instructorId: "staff-2" };
  assert.equal(canAccessThread(moderated.threads[0]!, substituted, priya), false);
  assert.equal(canAccessThread(moderated.threads[0]!, substituted, { role: "instructor", id: "staff-2" }), true);
  // Conversations persist; ids stay unique after a removed Class's threads are dropped.
  assert.deepEqual(restoreMessageWorkspace(moderated, 1), moderated);
  const gap = restoreMessageWorkspace({ ...moderated, threads: [moderated.threads[1]] }, 1);
  assert.deepEqual(
    gap.threads.map((thread) => thread.id),
    ["thread-2"],
  );
  assert.equal(
    createThread(gap, scope, danielle, "private", "Next", "Another question").threads.at(-1)?.id,
    "thread-3",
  );
  const forged = JSON.parse(JSON.stringify(moderated));
  forged.threads[0].posts[1].sender = { role: "learner", id: "learner-1" };
  assert.deepEqual(
    restoreMessageWorkspace(forged, 1).threads[0]?.posts.map((post) => post.id),
    ["thread-1-1"],
    "a private thread holds only its own learner and the instructor",
  );

  const body = "@Jordan Lee Compare evidence";
  const content = JSON.stringify([
    {
      id: "block-1",
      kind: "quote",
      text: body,
      marks: [{ start: 0, end: 11, quote: "@Jordan Lee", kind: "mention", mentionId: "jordan" }],
    },
  ]);
  const formattedReply = postThread(discussion, scope, danielle, "thread-2", body, content);
  assert.equal(formattedReply.threads[1]?.posts[1]?.content, content);
  assert.deepEqual(restoreMessageWorkspace(formattedReply, 1), formattedReply);
  const mismatched = postThread(discussion, scope, danielle, "thread-2", "Plain projection retained", content);
  assert.equal(mismatched.threads[1]?.posts[1]?.body, "Plain projection retained");
  assert.equal(mismatched.threads[1]?.posts[1]?.content, undefined);
});

test("operating authorization requires approved qualification and pins readiness evidence", async () => {
  const {
    initialLaunch,
    grantOperatingAuthorization,
    currentOperatingAuthorization,
    revokeOperatingAuthorization,
    launchPreparationIds,
  } = await import("../../src/reference/fixtures/site-launch-state.ts");
  const { applicableQuestions, saveQualification, submitQualification, reviewQualification } =
    await import("../../src/reference/fixtures/launch-qualification-state.ts");
  assert.equal(grantOperatingAuthorization(initialLaunch, "reason"), initialLaunch);
  const answers = Object.fromEntries(applicableQuestions("digital").map((question) => [question.id, "yes" as const]));
  const qualification = reviewQualification(
    submitQualification(saveQualification(undefined, "digital", answers, "")!),
    "ready",
    "Second-person review",
  );
  const ready = {
    ...initialLaunch,
    qualification,
    review: true,
    savedName: "Site",
    preparation: Object.fromEntries(launchPreparationIds.map((id) => [id, "reviewed"])),
  };
  const granted = grantOperatingAuthorization(ready, "Independent operating review");
  assert.equal(currentOperatingAuthorization(granted)?.qualificationRevision, qualification.revision);
  assert.equal(currentOperatingAuthorization({ ...granted, savedName: "Changed site" }), undefined);
  const revoked = revokeOperatingAuthorization({ ...granted, enrollment: true }, "Withdraw authorization");
  assert.equal(revoked.enrollment, false);
  assert.equal(currentOperatingAuthorization(revoked), undefined);
});

test("website previews are revision-bound, expiring and independently revocable", async () => {
  const {
    initialWebsite,
    initialWebsiteDraft,
    saveWebsiteRevision,
    createWebsitePreview,
    resolveWebsitePreview,
    revokeWebsitePreview,
    approveWebsiteRevision,
    publishWebsiteRevision,
    withdrawWebsiteRevision,
    restoreWebsite,
  } = await import("../../src/reference/fixtures/site-launch-state.ts");
  const first = saveWebsiteRevision(initialWebsite, initialWebsiteDraft());
  const token = "fictional-preview-123456";
  const granted = createWebsitePreview(first, 1, token, 1000);
  assert.equal(resolveWebsitePreview(granted, token, 1001)?.id, 1);
  assert.equal(resolveWebsitePreview(granted, token, 3601000), undefined);
  const second = saveWebsiteRevision(granted, { ...first.revisions[0]!.content, identity: "Another site" });
  assert.equal(resolveWebsitePreview(second, token, 1001)?.id, 1);
  const published = publishWebsiteRevision(approveWebsiteRevision(second, 1), 1);
  const replaced = publishWebsiteRevision(approveWebsiteRevision(published, 2), 2);
  assert.equal(replaced.publications?.[0]?.withdrawn, true);
  const withdrawn = withdrawWebsiteRevision(replaced);
  assert.equal(withdrawn.published, null);
  assert.equal(resolveWebsitePreview(withdrawn, token, 1001)?.id, 1);
  const revoked = revokeWebsitePreview(withdrawn, 1);
  assert.equal(resolveWebsitePreview(revoked, token, 1001), undefined);
  assert.deepEqual(restoreWebsite(revoked), revoked);
});

test("curriculum order, seller payment allocation, license fulfillment and adoption are separate", async () => {
  const {
    initialLicensing,
    listCurriculum,
    submitLicenseOrder,
    allocateLicensePayment,
    fulfillLicenseOrder,
    pinLicensedCurriculum,
    withdrawListing,
    restoreLicensing,
  } = await import("./licensing-state.ts");
  const { publishCurriculum } = await import("../../src/reference/fixtures/curriculum-state.ts");
  const curriculum = publishCurriculum(initialState().educatorCurriculum);
  const courses = [{ id: "course", title: "Example", subject: "Technology", curriculum }];
  const version = curriculum.published!;
  const listed = listCurriculum(initialLicensing(), courses, "course", version, 250, "Published example");
  assert.equal(listed.listings.length, 1);
  const ordered = submitLicenseOrder(listed, "listing-1", "center");
  assert.equal(ordered.orders?.[0]?.status, "pending");
  assert.equal(ordered.licenses.length, 0);
  assert.equal(submitLicenseOrder(ordered, "listing-1", "center"), ordered);
  assert.equal(fulfillLicenseOrder(ordered, "order-1", "center"), ordered);
  assert.equal(allocateLicensePayment(ordered, "order-1", "buyer", 25000, "payment-1"), ordered);
  assert.equal(allocateLicensePayment(ordered, "order-1", "seller-finance", 24999, "payment-1"), ordered);
  const paid = allocateLicensePayment(ordered, "order-1", "seller-finance", 25000, "payment-1");
  assert.equal(paid.licenses.length, 0);
  const withdrawn = withdrawListing(paid, "listing-1");
  assert.equal(fulfillLicenseOrder(withdrawn, "order-1", "east-bay"), withdrawn);
  const fulfilled = fulfillLicenseOrder(withdrawn, "order-1", "center");
  assert.equal(fulfilled.orders?.[0]?.licenseId, "license-1");
  assert.equal(fulfilled.listings[0]?.status, "withdrawn");
  assert.equal(fulfillLicenseOrder(fulfilled, "order-1", "center"), fulfilled);
  // A license supplements Classes at its own site only: the pilot and a center Program Class, not East Bay's.
  assert.equal(pinLicensedCurriculum(fulfilled, "license-1", "program-9", "east-bay"), fulfilled);
  assert.equal(pinLicensedCurriculum(fulfilled, "license-1", "program-9", undefined), fulfilled);
  const adopted = pinLicensedCurriculum(fulfilled, "license-1", pilotClass.id, "center");
  const twice = pinLicensedCurriculum(adopted, "license-1", "program-2", "center");
  assert.equal(pinLicensedCurriculum(twice, "license-1", "program-2", "center"), twice, "pinned once per Class");
  assert.deepEqual(twice.classPins, [
    { licenseId: "license-1", classId: pilotClass.id },
    { licenseId: "license-1", classId: "program-2" },
  ]);
  const sites = { [pilotClass.id]: "center", "program-2": "center" };
  assert.deepEqual(restoreLicensing(twice, courses, sites), twice);
  assert.deepEqual(
    restoreLicensing(twice, courses, { [pilotClass.id]: "center", "program-2": "east-bay" }).classPins,
    [{ licenseId: "license-1", classId: pilotClass.id }],
    "a pin whose Class moved off the licensed site, or no longer exists, is dropped",
  );
  const { licensedMaterials, licensePins } = await import("./licensing-state.ts");
  assert.deepEqual(licensePins(twice, "license-1"), [pilotClass.id, "program-2"]);
  assert.equal(licensedMaterials(twice, courses, "program-2").length, 1);
  assert.equal(licensedMaterials(twice, courses, "program-3").length, 0);
});

test("sponsored funding separates commitment, scoped claims and reconciled disbursements", async () => {
  const { initialOpportunities, awardFunding, submitFundingClaim, reconcileFundingClaim, fundingBalance } =
    await import("./opportunity-state.ts");
  const seed = initialOpportunities();
  const deployed = {
    ...seed,
    candidates: [
      {
        id: "candidate-1",
        opportunityId: "community-skills",
        site: "center" as const,
        stage: "deployed" as const,
        statement: "Application",
        review: "Review",
        classId: "example-class",
      },
    ],
  };
  assert.equal(awardFunding(deployed, "candidate-1", 100000, "Decision", "site"), deployed);
  const awarded = awardFunding(deployed, "candidate-1", 100000, "Decision", "sponsor");
  assert.equal(awardFunding(awarded, "candidate-1", 100000, "Decision", "sponsor"), awarded);
  assert.equal(submitFundingClaim(awarded, "award-1", "east-bay", 10000, "Expense"), awarded);
  const claimed = submitFundingClaim(awarded, "award-1", "center", 60000, "Expense");
  assert.equal(submitFundingClaim(claimed, "award-1", "center", 60000, "Another expense"), claimed);
  assert.equal(submitFundingClaim(claimed, "award-1", "center", 60000, "Expense"), claimed);
  assert.deepEqual(fundingBalance(claimed, "award-1"), {
    awarded: 100000,
    claimed: 60000,
    reconciled: 0,
    available: 40000,
  });
  assert.equal(reconcileFundingClaim(claimed, "claim-1", "site", "receipt"), claimed);
  const settled = reconcileFundingClaim(claimed, "claim-1", "sponsor", "receipt");
  assert.equal(reconcileFundingClaim(settled, "claim-1", "sponsor", "receipt"), settled);
  assert.equal(fundingBalance(settled, "award-1").reconciled, 60000);
});

test("current intelligence uses funding and enrollment evidence without inventing geography or disclosing small cells", async () => {
  const { currentIntelligence } = await import("./reporting-state.ts");
  const seed = initialState();
  const funding = {
    ...seed,
    opportunities: {
      ...seed.opportunities,
      fundingAwards: [
        {
          id: "award-1",
          candidateId: "candidate-1",
          opportunityId: "community-skills",
          site: "center" as const,
          classId: "class-1",
          amountCents: 100000,
          currency: "USD" as const,
          evidence: "Decision",
        },
        {
          id: "award-2",
          candidateId: "candidate-2",
          opportunityId: "community-skills",
          site: "east-bay" as const,
          classId: "class-2",
          amountCents: 200000,
          currency: "USD" as const,
          evidence: "Decision",
        },
      ],
      fundingClaims: [
        {
          id: "claim-1",
          awardId: "award-1",
          amountCents: 30000,
          evidence: "Expense",
          disbursement: { reference: "example", amountCents: 30000 },
        },
      ],
    },
  };
  const measures = currentIntelligence(funding, "funding", "center");
  assert.equal(measures.find((row) => row.id === "funding_award_commitment")?.value, 1000);
  assert.equal(measures.find((row) => row.id === "funding_reconciled_receipts")?.value, 300);
  assert.equal(
    currentIntelligence(funding, "funding", "east-bay").find((row) => row.id === "funding_reconciled_receipts")?.value,
    0,
  );
  assert.equal(currentIntelligence(seed, "geography").find((row) => row.id === "geographic_coverage")?.value, null);
  const sensitive = currentIntelligence(
    {
      ...seed,
      surveyResponse: "Private response",
      classInstruction: { digital: { attendance: { m1: { alex: "present" } }, completions: {} } },
    },
    "impact",
  );
  assert.equal(sensitive.find((row) => row.id === "survey_response_records")?.suppressed, true);
  assert.equal(sensitive.find((row) => row.id === "survey_response_records")?.value, null);
  assert.equal(sensitive.find((row) => row.id === "attendance_present_or_late_rate")?.value, null);
});

test("resources require verification, pin immutable revisions and revoke purpose grants", async () => {
  const {
    initialResources,
    beginResourceUpload,
    resolveResourceUpload,
    createDocumentVersion,
    pinResourceVersion,
    lessonResources,
    registerExternalResource,
    issueResourceGrant,
    revokeResourceGrant,
    resourceGrantActive,
    restoreResources,
  } = await import("./resource-state.ts");
  const seed = initialResources();
  const staged = beginResourceUpload(seed, "community", "New checklist", "New fictional content");
  assert.equal(createDocumentVersion(staged, "community", "upload-2", "document-1", 1), staged);
  assert.equal(resolveResourceUpload(staged, "partner", "upload-2", "verified"), staged);
  const verified = resolveResourceUpload(staged, "community", "upload-2", "verified");
  assert.equal(createDocumentVersion(verified, "community", "upload-2", "document-1", 0), verified);
  const saved = createDocumentVersion(verified, "community", "upload-2", "document-1", 1);
  assert.equal(lessonResources(saved, "intro")[0]?.revision, 1);
  assert.equal(pinResourceVersion(saved, "partner", "intro", "document-1", "document-1-v2"), saved);
  const pinned = pinResourceVersion(saved, "community", "intro", "document-1", "document-1-v2");
  assert.equal(lessonResources(pinned, "intro")[0]?.body, "New fictional content");
  assert.equal(registerExternalResource(pinned, "community", "Bad", "http://localhost"), pinned);
  const registered = registerExternalResource(
    pinned,
    "community",
    "Example meeting",
    "https://zoom.us/j/123456789?pwd=SECRET",
  );
  assert.equal(registered.external[0]?.canonicalUrl, "https://zoom.us/j/123456789");
  assert.equal(JSON.stringify(registered).includes("SECRET"), false);
  assert.equal(issueResourceGrant(registered, "partner", "external-1", "community", "meeting", 0, 100), registered);
  const granted = issueResourceGrant(registered, "community", "external-1", "partner", "meeting", 0, 100);
  assert.equal(resourceGrantActive(granted.grants[0]!, 99), true);
  assert.equal(resourceGrantActive(granted.grants[0]!, 100), false);
  assert.equal(revokeResourceGrant(granted, "partner", "grant-1"), granted);
  const revoked = revokeResourceGrant(granted, "community", "grant-1");
  assert.equal(resourceGrantActive(revoked.grants[0]!, 99), false);
  assert.deepEqual(restoreResources(revoked), revoked);
});

test("teaching work queue reflects assignment release and keeps practice work separate", async () => {
  const { teachingPortfolio, teachingWork } = await import("./teaching-state.ts");
  const { initialState } = await import("./state.ts");
  const state = initialState();
  assert.equal(teachingPortfolio(state, "teaching").length, 2);
  assert.equal(teachingPortfolio(state, "practice").length, 0);
  assert.equal(teachingWork(state, "practice").length, 0);
  assert.ok(teachingWork(state, "teaching").some((item) => item.id === "a2"));
  const assignments = state.assignments.map((record) =>
    record.id === "a2" ? { ...record, grades: record.grades.map((grade) => ({ ...grade, released: true })) } : record,
  );
  assert.ok(!teachingWork({ ...state, assignments }, "teaching").some((item) => item.id === "a2"));
});

test("assignment submissions and grade releases remain independent for each enrolled learner", async () => {
  const { assignmentSubmission, submitAssignment, finalizeAssignmentGrade, releaseAssignmentGrade, releasedGrade } =
    await import("./assignment-state.ts");
  const seed = initialState();
  const roster = enrolledPeople(seed).map((learner) => learner.id);
  const submitted = submitAssignment(seed.assignments, "a3", "Independent evidence", "sam", roster);
  assert.equal(submitAssignment(submitted, "a3", "Not enrolled", "applicant", roster), submitted);
  assert.equal(
    assignmentSubmission(
      submitted.find((row) => row.id === "a3")!,
      "alex",
    ).response,
    undefined,
  );
  const graded = finalizeAssignmentGrade(submitted, "a3", 0, "12", "Good work", "", "sam", roster, 1, {
    evidence: "8",
    reasoning: "4",
  });
  assert.equal(
    releasedGrade(
      graded.find((row) => row.id === "a3")!,
      "sam",
    ),
    undefined,
  );
  const released = releaseAssignmentGrade(graded, "a3", 1, "sam", roster);
  const record = released.find((row) => row.id === "a3")!;
  assert.equal(releasedGrade(record, "sam")?.points, "12");
  assert.equal(releasedGrade(record, "alex"), undefined);
  assert.deepEqual(restoreState(JSON.stringify({ ...seed, assignments: released })).assignments, released);
  assert.equal(releaseAssignmentGrade(released, "a3", 1, "sam", roster), released);
});

test("legacy assignment snapshots recover only the original synthetic roster submissions", async () => {
  const { assignmentSubmission, restoreAssignments } = await import("./assignment-state.ts");
  const seed = initialState();
  const legacy = seed.assignments.map((record) => {
    const { otherSubmissions: _otherSubmissions, ...rest } = record;
    return rest;
  });
  const restored = restoreAssignments(legacy);
  assert.equal(assignmentSubmission(restored[0]!, "sam").grades[0]?.points, "16");
  assert.equal(assignmentSubmission(restored[2]!, "sam").response, undefined);
  assert.equal(assignmentSubmission(restored[0]!, "applicant").response, undefined);
});

test("personal learning records survive reload without changing another learner's record", () => {
  const seed = initialState();
  assert.equal(seed.personalLearning.adult?.["demo-finance"]?.length, 4);
  assert.equal(seed.personalLearning.olderAdult?.["demo-finance"]?.length, 1);
  assert.deepEqual(seed.ecosystem, {});
  const next: typeof seed = {
    ...seed,
    personalLearning: {
      ...seed.personalLearning,
      adult: { ...seed.personalLearning.adult, "demo-community": ["Healthy habits", "Community resources"] },
    },
  };
  const restored = restoreState(JSON.stringify(next));
  assert.deepEqual(restored.personalLearning, next.personalLearning);
  assert.deepEqual(restored.ecosystem, seed.ecosystem);
  assert.deepEqual(restored.personalLearning["olderAdult"], seed.personalLearning["olderAdult"]);
  assert.deepEqual(resolveRoute("/personal-learning/classes/demo-finance?lesson=budgeting"), {
    kind: "personalLearningClass",
    classId: "demo-finance",
    lesson: "budgeting",
  });
});

test("personal pathways, skills, credentials and recommendations derive from separate learning records", () => {
  const seed = initialState();
  const adult = seed.personalLearning.adult ?? {};
  const older = seed.personalLearning.olderAdult ?? {};
  assert.equal(personalProgramProjection("adult", adult)[0]?.completed, 1);
  assert.equal(personalProgramProjection("olderAdult", older)[0]?.completed, 0);
  assert.equal(personalCredentialProjection("adult", adult).length, 2);
  assert.equal(personalCredentialProjection("olderAdult", adult).length, 0);
  assert.ok(personalSkillEvidence(adult).some((item) => item.skill === "Budget planning"));
  assert.ok(!personalSkillEvidence(adult).some((item) => item.skill === "Digital safety"));
  const next = enrollDemo(adult, "demo-technology", personalLearningOfferings);
  assert.deepEqual(
    personalLearningRecommendations(next)
      .map((offering) => offering.id)
      .sort(),
    ["demo-ira-rollovers", "demo-online-safety", "demo-social-security"],
  );
  assert.ok(personalLearningRecommendations(next).every((offering) => !Object.hasOwn(next, offering.id)));
  assert.ok(!Object.hasOwn(adult, "demo-technology"));
  assert.equal(personalProgramProjection("adult", next)[0]?.completed, 1);
});

test("revision requests preserve released results and isolate subsequent attempts and rubric grades", async () => {
  const {
    assignmentSubmission,
    finalizeAssignmentGrade,
    publishAssignment,
    releaseAssignmentGrade,
    releasedGrade,
    requestAssignmentRevision,
    restoreAssignments,
    saveAssignmentDraft,
    submitAssignment,
  } = await import("./assignment-state.ts");
  const roster = ["alex", "sam"];
  let records = saveAssignmentDraft([], {
    title: "Evidence review",
    instructions: "Compare evidence",
    max: 10,
    rubric: "evidence-v1",
  });
  records = publishAssignment(records, "a1", 1);
  records = submitAssignment(records, "a1", "First response", "alex", roster);
  assert.equal(finalizeAssignmentGrade(records, "a1", 0, "8", "", "", "alex", roster, 1), records);
  assert.equal(
    finalizeAssignmentGrade(records, "a1", 0, "8", "", "", "alex", roster, 1, {
      evidence: "7",
      reasoning: "1",
    }),
    records,
  );
  records = finalizeAssignmentGrade(records, "a1", 0, "8", "First grade", "", "alex", roster, 1, {
    evidence: "5",
    reasoning: "3",
  });
  assert.equal(requestAssignmentRevision(records, "a1", 1, 1, "Improve", "alex", roster), records);
  records = releaseAssignmentGrade(records, "a1", 1, "alex", roster, 1);
  records = requestAssignmentRevision(records, "a1", 1, 1, "Improve", "alex", roster);
  records = submitAssignment(records, "a1", "Improved response", "alex", roster, 1);
  assert.equal(releasedGrade(records[0]!)?.points, "8");
  assert.equal(assignmentSubmission(records[0]!).priorAttempts?.[0]?.response, "First response");
  assert.equal(assignmentSubmission(records[0]!, "sam").response, undefined);
  assert.equal(
    finalizeAssignmentGrade(records, "a1", 0, "10", "", "", "alex", roster, 1, {
      evidence: "6",
      reasoning: "4",
    }),
    records,
  );
  records = finalizeAssignmentGrade(records, "a1", 0, "10", "Revised grade", "", "alex", roster, 2, {
    evidence: "6",
    reasoning: "4",
  });
  assert.equal(releasedGrade(records[0]!)?.points, "8");
  assert.equal(releaseAssignmentGrade(records, "a1", 1, "alex", roster, 1), records);
  records = releaseAssignmentGrade(records, "a1", 1, "alex", roster, 2);
  assert.equal(releasedGrade(records[0]!)?.points, "10");
  assert.deepEqual(restoreAssignments(JSON.parse(JSON.stringify(records)), roster), records);
});

test("teacher-authored Class participation requires enrollment and uses only pinned activity IDs", async () => {
  const { completePracticeActivity, practiceCurriculumVersion, restorePractice } = await import("./educator-state.ts");
  const { publishCurriculum } = await import("../../src/reference/fixtures/curriculum-state.ts");
  const seed = initialState();
  const first = publishCurriculum(seed.educatorCurriculum);
  const later = publishCurriculum({
    ...first,
    draft: [
      ...first.draft,
      { id: "future", kind: "content", title: "Future content", body: "Later version", points: "" },
    ],
  });
  const affiliated = acceptFaculty(inviteFaculty(seed.practice));
  const proposed = submitOffering(affiliated, first, {
    site: "center",
    course: "ai-business-curriculum",
    title: "Pinned teacher-authored Class",
    start: "2027-01-09",
    capacity: 20,
    tuition: 0,
  });
  const id = proposed.offerings[0]!.id;
  const published = publishOffering(approveOffering(proposed, id), id);
  const { registerPracticeLearner } = await import("./educator-state.ts");
  assert.equal(completePracticeActivity(published, id, "intro", later), published);
  const registered = registerPracticeLearner(published, id);
  assert.equal(practiceCurriculumVersion(registered.offerings[0]!, later)?.id, 1);
  assert.equal(completePracticeActivity(registered, id, "future", later), registered);
  const completed = completePracticeActivity(registered, id, "intro", later);
  assert.deepEqual(completed.offerings[0]!.completedActivityIds, ["intro"]);
  assert.equal(completePracticeActivity(completed, id, "intro", later), completed);
  assert.deepEqual(restorePractice(completed, later), completed);
  assert.deepEqual(completed.offerings[0]!.attendance, {});
});

test("opening history persists separately from current enrollment and policy draft", async () => {
  const { restoreLaunch, initialLaunch } = await import("../../src/reference/fixtures/site-launch-state.ts");
  const { reconcileLaunchReadiness } = await import("./state.ts");
  const seed = initialState();
  const prior = { ...seed, launch: { ...seed.launch, opened: true, enrollment: false } };
  assert.equal(restoreState(JSON.stringify(prior)).launch.opened, true);
  assert.equal(reconcileLaunchReadiness(prior).launch.opened, true);
  assert.equal(restoreLaunch(initialLaunch, false).opened, undefined);
  assert.equal(
    reconcileLaunchReadiness({ ...seed, launch: { ...seed.launch, enrollment: true } }).launch.opened,
    undefined,
  );
  const drafts = writeWorkDraft({}, "registrar:enrollment-policy:community", {
    funding: "free",
    requirements: "Consent",
    step: "1",
  });
  assert.deepEqual(restoreWorkDrafts(drafts), drafts);
  assert.deepEqual(clearWorkDraft(drafts, "registrar:enrollment-policy:community"), {});
});

test("scoped intelligence breakdowns preserve learner and institutional boundaries", () => {
  const state = initialState();
  const adult = scopedBreakdown("adult", state)!;
  const older = scopedBreakdown("olderAdult", state)!;
  assert.ok(adult.rows.some((row) => row.id === "demo-finance"));
  assert.ok(older.rows.some((row) => row.id === "demo-technology"));
  assert.ok(!adult.rows.some((row) => row.id === "demo-technology"));
  const family = scopedBreakdown("family", state)!;
  assert.deepEqual(
    family.rows.map((row) => row.id),
    ["alex", "jordan"],
  );
  assert.equal(family.rows[0]?.values.done, progress(state).value);
  assert.equal(family.rows[1]?.values.done, null);
  assert.ok(family.rows.every((row) => row.path?.includes("?learner=" + row.id)));
  assert.equal(scopedBreakdown("siteHome", state, "secondary-academy"), undefined);
  const site = scopedBreakdown("siteHome", state)!;
  assert.ok(!site.rows.some((row) => row.id === "demo-secondary" || row.id === "demo-ministry"));
  const registrar = scopedBreakdown("registrar", state)!;
  assert.deepEqual(
    registrar.rows.map((row) => row.id),
    ["pilot"],
  );
  assert.ok(registrar.rows.every((row) => (row.values.available ?? -1) >= 0));
  const room = scopedBreakdown("facilitation", state)!;
  assert.equal(
    room.rows.reduce((sum, row) => sum + (row.values.people ?? 0), 0),
    4,
  );
});

test("historical intelligence uses internally consistent closed fictional cohort records", () => {
  assert.equal(historyDeliveries.length, 24);
  assert.equal(new Set(historyRegistrations.map((row) => row.id)).size, historyRegistrations.length);
  for (const delivery of historyDeliveries) {
    const records = historyRegistrations.filter((row) => row.deliveryId === delivery.id);
    assert.equal(records.length, delivery.count);
    assert.ok(records.length <= delivery.capacity);
    for (const record of records) {
      assert.equal(record.programId, delivery.programId);
      assert.ok(record.registeredAt.startsWith(delivery.month));
      assert.ok(record.activities.every((activity) => activity.at >= record.registeredAt));
      if (record.reviewedAt) {
        assert.ok(record.activities.length > 0);
        assert.ok(record.activities.every((activity) => activity.at <= record.reviewedAt!));
      }
    }
  }
  const full = historicalReport(12, []);
  assert.equal(full.months.length, 12);
  assert.equal(full.prior, null);
  assert.equal(full.current.registrations, historyRegistrations.length);
  assert.equal(
    full.current.registrations,
    full.monthly.reduce((sum, row) => sum + row.registrations, 0),
  );
  assert.ok(full.current.participants < full.monthly.reduce((sum, row) => sum + row.participants, 0));
  assert.ok(full.current.reviewed <= full.current.started);
  assert.ok(full.current.started <= full.current.registrations);
  const recent = historicalReport(3, ["pilot"]);
  assert.equal(recent.previous.length, 3);
  assert.ok(recent.prior);
  assert.deepEqual(
    recent.programs.map((row) => row.id),
    ["pilot"],
  );
  assert.equal(recent.current.registrations, recent.programs[0]!.current.registrations);
  assert.equal(historyTotals(historyRegistrations.slice(0, 4)).rate, null);
});

test("SHCU reports reconcile placements without including unrelated activity", () => {
  const state = initialState();
  const projection = shcuParticipation(state);
  assert.equal(projection.registrations.length, 2);
  assert.equal(projection.started.length, 2);
  assert.equal(projection.finished.length, 0);
  const report = organizationReport(state, "shcu")!;
  const metric = (id: string) => report.measures.find((row) => row.id === id)?.value;
  assert.equal(metric("reach"), 2);
  assert.equal(metric("activities"), 3);
  assert.equal(metric("official-completion"), null);
  assert.equal(metric("feedback"), null);
  const changed = { ...state, ecosystem: { ...state.ecosystem, "demo-leadership": ["Leadership foundations"] } };
  assert.deepEqual(organizationReport(changed, "shcu"), report);
});
test("SHCU activity stays in its own scope and unavailable outcomes stay unavailable", () => {
  const state = initialState();
  const measures = (value: typeof state) =>
    Object.fromEntries(organizationReport(value, "shcu")!.measures.map((row) => [row.id, row.value]));
  const before = measures(state);
  assert.equal(before["activity-completions"], 0);
  assert.equal(before.attendance, null);
  assert.equal(before.credentials, null);
  const next = {
    ...state,
    personalLearning: {
      ...state.personalLearning,
      adult: {
        ...state.personalLearning.adult,
        "demo-shcu-digital": ["Digital foundations", "AI basics", "Practical application", "Review"],
      },
    },
  };
  const after = measures(next);
  assert.equal(after.activities, 5);
  assert.equal(after["activity-completions"], 1);
  assert.equal(after["in-progress"], 1);
  assert.equal(after.reach, before.reach);
  // Finishing activities is not an official result.
  assert.equal(after["official-completion"], null);
  assert.equal(after.credentials, null);
  assert.deepEqual(
    organizationReport(state, "national-denomination"),
    organizationReport(next, "national-denomination"),
  );
  assert.equal(resolveRoute("/executive/shcu").kind, "shcuExecutive");
  assert.equal(resolveRoute("/personal-learning/classes/demo-shcu-digital").kind, "personalLearningClass");
  assert.deepEqual(organizationReportLinks("shcu", true), []);
});
test("an executive cannot record participant goals or feedback", () => {
  const state = initialState();
  const profile = { ...emptyParticipantProfile(), goals: ["Digital confidence" as const], shareAggregate: true };
  assert.equal(
    saveParticipantProfile(state.participantIntelligence, state.personalLearning, "shcuExecutive", profile),
    state.participantIntelligence,
  );
});
test("participant evidence requires eligible completed placements, consent and group size", () => {
  const state = initialState();
  const profile = {
    ...emptyParticipantProfile(),
    shareAggregate: true,
    goals: ["Digital confidence" as const],
    reflections: {
      "demo-shcu-digital": { satisfaction: 5, confidenceBefore: 1, confidenceAfter: 5 },
      "demo-finance": { satisfaction: 4 },
    },
  };
  const saved = saveParticipantProfile(state.participantIntelligence, state.personalLearning, "adult", profile);
  assert.equal(saved.adult?.reflections["demo-shcu-digital"], undefined);
  assert.equal(saved.adult?.reflections["demo-finance"]?.satisfaction, 4);
  assert.deepEqual(aggregateParticipantEvidence(saved, state.personalLearning, ["demo-shcu-digital"]), {
    goals: null,
    feedback: null,
    confidence: null,
  });
  assert.deepEqual(
    restoreState(JSON.stringify({ ...state, participantIntelligence: saved })).participantIntelligence,
    saved,
  );
});

test("cohort repeat registrations preserve first-observed identity and unobserved months", () => {
  const full = historyCohorts(12, []);
  const recent = historyCohorts(3, []);
  assert.equal(full.length, 12);
  assert.deepEqual(
    recent.map((row) => row.id),
    full.slice(-3).map((row) => row.id),
  );
  for (const row of full) {
    if (row.size !== null) assert.equal(row.cells[0]?.rate, 100);
    for (const cell of row.cells) {
      if (!cell.observedMonth || row.size === null) assert.equal(cell.rate, null);
      if (cell.rate !== null) assert.ok(cell.rate >= 0 && cell.rate <= 100);
    }
  }
  assert.equal(full.at(-1)?.cells[1]?.rate, null);
  assert.equal(recent[0]?.size, full.at(-3)?.size);
  const evidence = historyMonthEvidence("2026-11", ["pilot"]);
  assert.ok(evidence.every((row) => row.programId === "pilot" && row.registeredAt.startsWith("2026-11")));
  assert.equal(evidence.length, historicalReport(3, ["pilot"]).monthly.at(-1)?.registrations);
  assert.deepEqual(historyMonthEvidence("invalid", []), []);
});

test("class recommendations persist and notify only the selected recipient", () => {
  const state = initialState();
  const shareId = "learning-share-demo-test";
  const learningShares = sendLearningShare(
    [],
    "adult",
    "olderAdult",
    "demo-ira-rollovers",
    shareId,
    "2026-12-07T18:00:00Z",
  );
  const restored = restoreState(JSON.stringify({ ...state, learningShares }));
  assert.deepEqual(restored.learningShares, learningShares);
  const received = notificationItems("olderAdult", restored).find((row) => row.id === shareId);
  assert.equal(received?.href, "#/community/classes/demo-ira-rollovers");
  assert.equal(
    notificationItems("adult", restored).some((row) => row.id === shareId),
    false,
  );
  assert.equal(
    notificationItems("family", restored).some((row) => row.id === shareId),
    false,
  );
  assert.equal(Object.hasOwn(restored.personalLearning.olderAdult ?? {}, "demo-ira-rollovers"), false);
});

test("program-month decomposition reconciles registrations without adding distinct participant counts", () => {
  const report = historicalReport(6, []);
  for (const program of report.programs) {
    assert.equal(program.monthly.length, 6);
    assert.equal(
      program.current.registrations,
      program.monthly.reduce((sum, row) => sum + row.registrations, 0),
    );
    assert.equal(
      program.current.reviewed,
      program.monthly.reduce((sum, row) => sum + row.reviewed, 0),
    );
    assert.ok(program.current.participants <= program.monthly.reduce((sum, row) => sum + row.participants, 0));
    for (const month of program.monthly) {
      assert.equal(month.registrations, historyMonthEvidence(month.id, [program.id]).length);
    }
  }
  assert.equal(
    report.current.registrations,
    report.programs.reduce((sum, program) => sum + program.current.registrations, 0),
  );
});

test("learner preferences are optional, editable and persist independently of enrollment and aggregate consent", () => {
  const seed = initialState();
  const legacy = learningPreferenceDraft(undefined, { goals: "Learn to paint", interests: "Local history" });
  assert.equal(legacy.otherGoals, "Learn to paint");
  assert.equal(legacy.otherInterests, "Local history");
  const profile = {
    ...legacy,
    interests: ["Personal finance" as const],
    hobbies: ["Gardening" as const],
    preferenceSetup: "completed" as const,
    shareAggregate: false,
  };
  const participantIntelligence = saveParticipantProfile(
    seed.participantIntelligence,
    seed.personalLearning,
    "olderAdult",
    profile,
  );
  const restored = restoreState(JSON.stringify({ ...seed, participantIntelligence }));
  assert.deepEqual(restored.participantIntelligence.olderAdult?.interests, ["Personal finance"]);
  assert.deepEqual(restored.participantIntelligence.olderAdult?.hobbies, ["Gardening"]);
  assert.equal(restored.participantIntelligence.adult, undefined);
  assert.equal(restored.participantIntelligence.olderAdult?.shareAggregate, false);
  assert.deepEqual(restored.personalLearning, seed.personalLearning);
  const cleared = saveParticipantProfile(restored.participantIntelligence, restored.personalLearning, "olderAdult", {
    ...emptyParticipantProfile(),
    preferenceSetup: "completed",
  });
  assert.deepEqual(cleared.olderAdult?.hobbies, []);
  assert.deepEqual(cleared.olderAdult?.interests, []);
  assert.equal(learningPreferenceDraft(cleared.olderAdult, { interests: "Old text" }).otherInterests, "");
});

test("community demand is opt-in, scoped and suppressed below five topic contributors", () => {
  const profiles = Object.fromEntries(
    Array.from({ length: 6 }, (_, i) => [
      "p" + i,
      {
        ...emptyParticipantProfile(),
        interests: ["Personal finance" as const],
        hobbies: ["Reading" as const],
        shareAggregate: i !== 5,
        otherInterests: "private text",
      },
    ]),
  );
  const placements = Object.fromEntries(Array.from({ length: 6 }, (_, i) => ["p" + i, { "demo-finance": [] }]));
  const demand = aggregateLearningDemand(profiles, placements, ["demo-finance"]);
  assert.equal(demand.find((row) => row.label === "Personal finance")?.value, 5);
  assert.equal(demand.find((row) => row.label === "Technology & AI")?.value, null);
  assert.ok(aggregateLearningDemand(profiles, placements, ["demo-shcu-digital"]).every((row) => row.value === null));
  assert.ok(!JSON.stringify(demand).includes("private text"));
  assert.ok(
    aggregateLearningDemand({ ...profiles, p4: { ...emptyParticipantProfile(), shareAggregate: false } }, placements, [
      "demo-finance",
    ]).every((row) => row.value === null),
  );
});

test("a Program Class can be hosted at the partner site and projects that site to discovery", async () => {
  const { restoreProgramPlan } = await import("./program-plan-state.ts");
  const { configureProgramClass } = await import("./state.ts");
  const { referenceOfferings } = await import("./reference-offerings.ts");
  const { restoreLocalDeploymentPlan } = await import("./deployment-state.ts");
  const plan = restoreProgramPlan({
    id: "program-1",
    organizationId: "community",
    title: "East Bay workshop",
    description: "Practice digital skills",
    audience: "Adults",
    profile: "workshop",
    delivery: "Online",
    notes: "",
  })!;
  const deployment = {
    delivery: "digital",
    capacity: 12,
    facultyId: "teacher",
    notes: "",
    site: "east-bay",
  } as const;
  assert.deepEqual(restoreLocalDeploymentPlan(deployment, 0), deployment);
  assert.equal(restoreLocalDeploymentPlan({ ...deployment, site: "moon" }, 0)?.site, undefined);
  const ready = { ...initialState(), curriculum: publishCurriculum(initialState().curriculum), programPlans: [plan] };
  const configured = configureProgramClass(ready, plan.id, "digital", deployment, {
    date: "2026-12-19",
    start: "18:00",
    end: "19:30",
  });
  assert.equal(configured.programPlans[0]?.classRecord?.deployment.site, "east-bay");
  const record = configured.programPlans[0]!.classRecord!;
  const published = { ...configured, programPlans: [{ ...plan, classRecord: { ...record, published: true } }] };
  assert.equal(
    referenceOfferings(published).find((offering) => offering.id === plan.id)?.site,
    "East Bay Learning Center",
  );
  assert.equal(restoreState(JSON.stringify(published)).programPlans[0]?.classRecord?.deployment.site, "east-bay");
});

test("Program Classes run at any active registry site with an active Instructor there", async () => {
  const { restoreProgramPlan } = await import("./program-plan-state.ts");
  const { configureProgramClass, eligibleFaculty, organizationCourses } = await import("./state.ts");
  const { createOrganization, createSite, setSiteStatus } = await import("./institution-state.ts");
  const { inviteStaff, transitionStaff } = await import("./staff-state.ts");
  const { restoreLocalDeploymentPlan } = await import("./deployment-state.ts");
  const { referenceOfferings } = await import("./reference-offerings.ts");
  const plan = restoreProgramPlan({
    id: "program-1",
    organizationId: "org-1",
    title: "Harbor money matters",
    description: "Plan a budget",
    audience: "Adults",
    profile: "workshop",
    delivery: "Online",
    notes: "",
  })!;
  const institutions = createSite(
    createOrganization(
      initialState().institutions,
      { name: "Harbor", kind: "Nonprofit learning organization" },
      "siteHome",
    ),
    { organizationId: "org-1", name: "Harbor Main", kind: "Campus", timezone: "America/Chicago" },
  );
  const sites = institutions.sites.map((row) => row.id);
  let staffInvitations = inviteStaff(
    [],
    { name: "Priya Natarajan", email: "priya@example.org", role: "Instructor", site: "site-1" },
    sites,
  );
  const seed = { ...initialState(), institutions, staffInvitations };
  assert.deepEqual(eligibleFaculty(seed, "site-1"), [], "an invited instructor cannot lead yet");
  staffInvitations = transitionStaff(transitionStaff(staffInvitations, "staff-1", "accepted"), "staff-1", "active");
  const { createAuthoredCourse } = await import("../../src/reference/fixtures/curriculum-state.ts");
  const harborCourse = {
    ...createAuthoredCourse([], {
      code: "FIN-110",
      title: "Harbor Financial Basics",
      subject: "Financial literacy",
      organizationId: "org-1",
    })!,
    curriculum: publishCurriculum(seed.curriculum),
  };
  const ready = {
    ...seed,
    staffInvitations,
    curriculum: publishCurriculum(seed.curriculum),
    authoredCourses: [harborCourse],
    programPlans: [plan],
  };
  assert.deepEqual(eligibleFaculty(ready, "site-1"), [{ id: "staff-1", name: "Priya Natarajan" }]);
  assert.deepEqual(
    organizationCourses(ready, "org-1").map((row) => row.id),
    ["course-1"],
  );
  assert.deepEqual(
    organizationCourses(ready, "community").map((row) => row.id),
    ["digital"],
    "each organization's library holds only its own courses",
  );
  assert.deepEqual(
    eligibleFaculty(ready, "center").map((row) => row.id),
    ["teacher"],
    "the community instructor does not teach at another organization's site",
  );
  const deployment = { delivery: "digital", capacity: 12, facultyId: "staff-1", notes: "", site: "site-1" } as const;
  const schedule = { date: "2026-12-19", start: "18:00", end: "19:30" } as const;
  assert.equal(restoreLocalDeploymentPlan({ ...deployment, site: "../x" }, 0), null);
  assert.equal(restoreLocalDeploymentPlan({ ...deployment, facultyId: "anyone" }, 0), null);
  assert.equal(
    configureProgramClass(ready, plan.id, "course-1", { ...deployment, facultyId: "teacher" }, schedule),
    ready,
  );
  assert.equal(configureProgramClass(ready, plan.id, "course-1", { ...deployment, site: "site-9" }, schedule), ready);
  // A Harbor Program uses Harbor's curriculum at a Harbor site, not the community's course or center.
  assert.equal(configureProgramClass(ready, plan.id, "digital", deployment, schedule), ready);
  assert.equal(
    configureProgramClass(
      ready,
      plan.id,
      "course-1",
      { ...deployment, site: undefined, facultyId: "teacher" },
      schedule,
    ),
    ready,
  );
  const configured = configureProgramClass(ready, plan.id, "course-1", deployment, schedule);
  assert.equal(configured.programPlans[0]?.classRecord?.deployment.facultyId, "staff-1");
  assert.deepEqual(restoreState(JSON.stringify(configured)).programPlans, configured.programPlans);
  const published = executeCommand(programOps.publish, configured, { programId: plan.id }, undefined).state;
  const offering = referenceOfferings(published).find((item) => item.id === plan.id);
  assert.equal(offering?.organization, "Harbor");
  assert.equal(offering?.site, "Harbor Main");
  // Restore keeps owned records and drops a Program whose organization or curriculum owner does not match.
  const foreign = { ...configured.programPlans[0]!, id: "program-2", organizationId: "community" };
  assert.deepEqual(
    restoreState(JSON.stringify({ ...configured, programPlans: [...configured.programPlans, foreign] })).programPlans,
    configured.programPlans,
  );
  // Lost instructor access or an archived site stops further operations on the Class.
  const lost = { ...published, staffInvitations: transitionStaff(published.staffInvitations, "staff-1", "inactive") };
  assert.equal(
    executeCommand(programOps.setRegistration, lost, { programId: plan.id, open: true }, undefined).status,
    "rejected",
  );
  const archived = { ...configured, institutions: setSiteStatus(configured.institutions, "site-1", "archived") };
  assert.equal(executeCommand(programOps.publish, archived, { programId: plan.id }, undefined).status, "rejected");
  // Registration opens only while the site holds a current operating authorization.
  const { authorizeSiteOpening, revokeSiteOpening, siteOpeningBlocker } = await import("./state.ts");
  const openAttempt = executeCommand(
    programOps.setRegistration,
    published,
    { programId: plan.id, open: true },
    undefined,
  );
  assert.equal(openAttempt.status, "rejected");
  assert.equal(
    siteOpeningBlocker(lost, "site-1"),
    "Activate an Instructor at this site before authorizing it to open.",
  );
  assert.equal(authorizeSiteOpening(lost, "site-1", "Ready", "siteHome"), lost, "not ready without an Instructor");
  assert.equal(siteOpeningBlocker(published, "site-1"), null);
  const authorized = authorizeSiteOpening(published, "site-1", "Instructor active", "siteHome");
  const registering = executeCommand(
    programOps.setRegistration,
    authorized,
    { programId: plan.id, open: true },
    undefined,
  );
  assert.equal(registering.status, "applied");
  assert.equal(registering.state.programPlans[0]?.classRecord?.registrationOpen, true);
  const closed = revokeSiteOpening(registering.state, "site-1", "Inspection pending", "siteHome");
  assert.equal(closed.programPlans[0]?.classRecord?.registrationOpen, false, "revocation closes registration");
  assert.equal(closed.programPlans[0]?.classRecord?.published, true, "and keeps the Class published");
  // Restore closes registration at a site without a current authorization.
  const tampered = { ...closed, programPlans: registering.state.programPlans };
  assert.equal(restoreState(JSON.stringify(tampered)).programPlans[0]?.classRecord?.registrationOpen, false);
  assert.equal(restoreState(JSON.stringify(registering.state)).programPlans[0]?.classRecord?.registrationOpen, true);
});

test("program planning and class records validate, persist and remain separate from the pilot", async () => {
  const { restoreProgramPlan } = await import("./program-plan-state.ts");
  const { configureProgramClass } = await import("./state.ts");
  const { referenceOfferings } = await import("./reference-offerings.ts");
  const plan = restoreProgramPlan({
    id: "program-1",
    organizationId: "community",
    title: "Workshop",
    description: "Practice digital skills",
    audience: "Adults",
    profile: "workshop",
    delivery: "Online",
    notes: "",
  });
  assert.ok(plan);
  assert.equal(plan.admission, "Direct registration");
  assert.equal(restoreProgramPlan({ ...plan, profile: "unknown" }), undefined);
  const seed = initialState();
  const restored = restoreState(JSON.stringify({ ...seed, programPlans: [plan, plan] }));
  assert.deepEqual(restored.programPlans, [plan]);
  assert.deepEqual(restored.ecosystem, seed.ecosystem);
  const setupDraft = writeWorkDraft({}, "siteHome:program-setup:program-1", {
    step: "1",
    version: "digital:1",
    courseId: "digital",
  });
  assert.deepEqual(setupDraft, {
    "siteHome:program-setup:program-1": { step: "1", version: "digital:1", courseId: "digital" },
  });
  assert.deepEqual(resolveRoute("/catalog/setup?program=program-1"), {
    kind: "catalog",
    setup: true,
    programId: "program-1",
  });
  assert.equal(resolveRoute("/catalog/setup?program=unknown").kind, "catalog");

  const deployment = { delivery: "digital", capacity: 12, facultyId: "teacher", notes: "Evening workshop" } as const;
  const schedule = { date: "2026-12-19", start: "18:00", end: "19:30" } as const;
  assert.equal(configureProgramClass(seed, plan.id, "digital", deployment, schedule), seed);
  const ready = { ...seed, curriculum: publishCurriculum(seed.curriculum), programPlans: [plan] };
  const configured = configureProgramClass(ready, plan.id, "digital", deployment, schedule);
  assert.deepEqual(configured.programPlans[0]?.classRecord, {
    courseId: "digital",
    curriculumVersion: 1,
    classCurriculumVersion: 1,
    deployment,
    schedule,
    published: false,
    registrationOpen: false,
  });
  assert.equal(configured.deploymentCurriculumVersion, null);
  assert.equal(configured.classCurriculumVersion, null);
  assert.equal(configured.deploymentPlan, undefined);
  assert.deepEqual(restoreState(JSON.stringify(configured)), configured);
  assert.equal(
    configureProgramClass(configured, plan.id, "digital", { ...deployment, capacity: 0 }, schedule),
    configured,
  );
  assert.equal(
    configureProgramClass(configured, plan.id, "digital", { ...deployment, delivery: "physical" }, schedule),
    configured,
  );
  assert.equal(
    configureProgramClass(configured, plan.id, "digital", deployment, { ...schedule, end: "17:00" }),
    configured,
  );
  assert.equal(
    configureProgramClass(configured, plan.id, "digital", deployment, { ...schedule, date: "2026-02-30" }),
    configured,
  );
  assert.deepEqual(resolveRoute("/community/classes/program-1"), {
    kind: "publicLearning",
    offeringId: "program-1",
  });
  assert.deepEqual(resolveRoute("/register/program-1"), {
    kind: "demoRegistration",
    offeringId: "program-1",
    guardian: false,
  });
  assert.deepEqual(resolveRoute("/personal-learning/classes/program-1"), {
    kind: "personalLearningClass",
    classId: "program-1",
    lesson: undefined,
  });
  assert.equal(
    referenceOfferings(configured).some((offering) => offering.id === plan.id),
    false,
  );
  const earlyOpen = transitionProgramClass(configured, plan.id, "open-registration");
  assert.equal(earlyOpen.state, configured);
  assert.equal(
    earlyOpen.status === "rejected" && earlyOpen.error.message,
    "Publish the Class before changing registration.",
  );

  const publishResult = transitionProgramClass(configured, plan.id, "publish");
  assert.equal(publishResult.status, "applied");
  assert.deepEqual(publishResult.status === "applied" && publishResult.effects, [
    "discovery",
    "deployment",
    "calendar",
    "facilitation",
    "intelligence",
  ]);
  const published = publishResult.state;
  assert.equal(transitionProgramClass(published, plan.id, "publish").status, "unchanged");
  assert.equal(published.programPlans[0]?.classRecord?.published, true);
  assert.equal(published.programPlans[0]?.classRecord?.registrationOpen, false);
  assert.deepEqual(referenceOfferings(published).find((offering) => offering.id === plan.id)?.schedule, schedule);
  assert.equal(enrollDemo(published.ecosystem, plan.id, referenceOfferings(published)), published.ecosystem);
  const opened = transitionProgramClass(published, plan.id, "open-registration").state;
  const personalRegistered = {
    ...opened,
    personalLearning: {
      ...opened.personalLearning,
      adult: enrollDemo(opened.personalLearning.adult, plan.id, referenceOfferings(opened)),
    },
  };
  assert.deepEqual(personalRegistered.personalLearning.adult[plan.id], []);
  assert.deepEqual(restoreState(JSON.stringify(personalRegistered)).personalLearning.adult[plan.id], []);

  const openedOfferings = referenceOfferings(opened);
  const savedLearning = toggleSavedLearning({}, "adult", plan.id, openedOfferings);
  assert.deepEqual(savedLearning, { adult: [plan.id] });
  assert.equal(toggleSavedLearning(savedLearning, "adult", "demo-secondary", openedOfferings), savedLearning);
  assert.equal(toggleSavedLearning(savedLearning, "adult", "program-unknown", openedOfferings), savedLearning);
  const learningShares = sendLearningShare(
    [],
    "adult",
    "olderAdult",
    plan.id,
    "learning-share-program-1",
    "2026-12-12T18:00:00Z",
    openedOfferings,
  );
  assert.equal(learningShares.length, 1);
  assert.deepEqual(
    sendLearningShare(
      learningShares,
      "adult",
      "olderAdult",
      "demo-secondary",
      "learning-share-program-restricted",
      "2026-12-12T18:00:00Z",
      openedOfferings,
    ),
    learningShares,
  );
  assert.deepEqual(
    sendLearningShare(
      learningShares,
      "adult",
      "olderAdult",
      "program-unknown",
      "learning-share-program-unknown",
      "2026-12-12T18:00:00Z",
      openedOfferings,
    ),
    learningShares,
  );
  const actionState = restoreState(JSON.stringify({ ...personalRegistered, savedLearning, learningShares }));
  assert.deepEqual(actionState.savedLearning, savedLearning);
  assert.deepEqual(actionState.learningShares, learningShares);
  const restoredOfferings = referenceOfferings(actionState);
  const recommendation = notificationItems(
    "olderAdult",
    actionState,
    {},
    "2026-12-12T19:00:00Z",
    restoredOfferings,
  ).find((item) => item.id === "learning-share-program-1");
  assert.equal(recommendation?.title, "Class recommended to you");
  assert.equal(recommendation?.href, "#/community/classes/program-1");
  assert.equal(
    recommendation?.body,
    "Adult learner · " + openedOfferings.find((offering) => offering.id === plan.id)!.title,
  );
  assert.ok(
    !notificationItems("adult", actionState, {}, "2026-12-12T19:00:00Z", restoredOfferings).some(
      (item) => item.id === "learning-share-program-1",
    ),
  );
  assert.ok(
    !notificationItems("teaching", actionState, {}, "2026-12-12T19:00:00Z", restoredOfferings).some(
      (item) => item.id === "learning-share-program-1",
    ),
  );
  const readRecommendation = changeNotificationStatus(
    actionState,
    "olderAdult",
    "learning-share-program-1",
    "read",
    restoredOfferings,
  );
  assert.equal(readRecommendation.notificationStatuses["olderAdult:learning-share-program-1"], "read");

  const registered = {
    ...opened,
    ecosystem: enrollDemo(opened.ecosystem, plan.id, referenceOfferings(opened)),
  };
  assert.deepEqual(registered.ecosystem[plan.id], []);
  const closed = transitionProgramClass(registered, plan.id, "close-registration").state;
  assert.equal(closed.programPlans[0]?.classRecord?.registrationOpen, false);
  assert.deepEqual(restoreState(JSON.stringify(closed)), closed);
  assert.deepEqual(closed.ecosystem[plan.id], []);
  assert.equal(enrollDemo(closed.ecosystem, plan.id, referenceOfferings(closed)), closed.ecosystem);
  const closedPersonal = transitionProgramClass(actionState, plan.id, "close-registration").state;
  assert.deepEqual(restoreState(JSON.stringify(closedPersonal)).personalLearning.adult[plan.id], []);
  assert.equal(
    enrollDemo(closedPersonal.personalLearning.adult, plan.id, referenceOfferings(closedPersonal)),
    closedPersonal.personalLearning.adult,
  );

  const revised = {
    ...closed,
    curriculum: publishCurriculum({
      ...closed.curriculum,
      draft: closed.curriculum.draft.map((item, index) =>
        index === 0 ? { ...item, title: "Updated introduction" } : item,
      ),
    }),
  };
  const updated = configureProgramClass(revised, plan.id, "digital", { ...deployment, capacity: 16 }, schedule);
  assert.equal(updated.programPlans[0]?.classRecord?.curriculumVersion, 2);
  assert.equal(updated.programPlans[0]?.classRecord?.classCurriculumVersion, 1);
  assert.equal(updated.programPlans[0]?.classRecord?.deployment.capacity, 16);
  assert.equal(updated.programPlans[0]?.classRecord?.published, true);
  assert.equal(updated.programPlans[0]?.classRecord?.registrationOpen, false);
  const missingCourse = restoreState(
    JSON.stringify({
      ...configured,
      programPlans: [{ ...plan, classRecord: { ...configured.programPlans[0]!.classRecord!, courseId: "course-9" } }],
    }),
  );
  assert.equal(missingCourse.programPlans[0]?.classRecord, undefined);
});

test("profile branding reads only the published revision for the explicitly scoped site", async () => {
  const { siteProfileBrand, institutionProfileBrand, offeringProfileBrand } = await import("./profile-brand.ts");
  const {
    initialWebsiteDraft,
    saveWebsiteRevision,
    approveWebsiteRevision,
    publishWebsiteRevision,
    withdrawWebsiteRevision,
  } = await import("../../src/reference/fixtures/site-launch-state.ts");
  const draft = {
    ...initialWebsiteDraft(),
    logoId: "mark",
    heroMediaId: "site",
    heroMediaAlt: "Reference site",
    about: "Published introduction",
  };
  const saved = saveWebsiteRevision(initialState().website, draft);
  assert.deepEqual(siteProfileBrand("community-learning-center", saved), {});
  const published = publishWebsiteRevision(approveWebsiteRevision(saved, 1), 1);
  const brand = siteProfileBrand("community-learning-center", published);
  assert.ok(brand.imageSrc && brand.coverImageSrc);
  assert.equal(brand.about, "Published introduction");
  const privateEdit = saveWebsiteRevision(published, { ...draft, about: "Private revision", logoId: "" });
  assert.deepEqual(siteProfileBrand("community-learning-center", privateEdit), brand);
  assert.deepEqual(siteProfileBrand("community-learning-center", withdrawWebsiteRevision(privateEdit)), {});
  assert.deepEqual(siteProfileBrand("unknown", published), {});
  assert.equal(siteProfileBrand("shcu-reference-site", published).about, undefined);
  assert.notEqual(institutionProfileBrand("shcu").imageSrc, brand.imageSrc);
  assert.equal(
    offeringProfileBrand({ organization: "South Hayward Community University", site: "SHCU reference site" }, published)
      .siteImageSrc,
    undefined,
  );
});

test("institution follows survive restoration and announcements respect owner and opt-in", async () => {
  const { updateInstitutionFollow } = await import("./ecosystem-state.ts");
  const { notificationItems, changeNotificationStatus } = await import("./notification-state.ts");
  const seed = initialState();
  const follows = updateInstitutionFollow(
    updateInstitutionFollow({}, "adult", "shcu", "follow"),
    "adult",
    "shcu",
    "enable-announcements",
  );
  const next = restoreState(JSON.stringify({ ...seed, institutionFollows: follows }));
  assert.deepEqual(next.institutionFollows, follows);
  assert.deepEqual(next.personalLearning, seed.personalLearning);
  const row = notificationItems("adult", next).find(
    (item) => item.id === "institution-announcement:shcu-digital-welcome",
  );
  assert.equal(row?.sender?.name, "South Hayward Community University");
  assert.ok(!notificationItems("olderAdult", next).some((item) => item.id.startsWith("institution-announcement:")));
  assert.ok(
    !notificationItems("adult", next, { "Announcements:In-app": "off" }).some((item) =>
      item.id.startsWith("institution-announcement:"),
    ),
  );
  const read = changeNotificationStatus(next, "adult", row!.id, "read");
  assert.equal(notificationItems("adult", read).find((item) => item.id === row!.id)?.status, "read");
});

test("public attribution and shared-class notifications use the same institutional identity", async () => {
  const { institutionAttribution, offeringAttribution, siteAttribution } = await import("./profile-brand.ts");
  const { publicLearningOffering, sendLearningShare } = await import("./ecosystem-state.ts");
  const { notificationItems } = await import("./notification-state.ts");
  const { publicCommunitySearch } = await import("./public-community.ts");
  const seed = initialState();
  const provider = institutionAttribution("South Hayward Community University");
  assert.ok(provider.imageSrc);
  assert.deepEqual(offeringAttribution(publicLearningOffering("demo-shcu-digital")!).provider, provider);
  assert.equal(siteAttribution("unknown"), undefined);
  assert.equal(institutionAttribution("Unknown").href, undefined);
  const shares = sendLearningShare(
    [],
    "adult",
    "olderAdult",
    "demo-shcu-digital",
    "learning-share-consistency",
    "2026-12-07T18:00:00Z",
  );
  const row = notificationItems("olderAdult", { ...seed, learningShares: shares }).find(
    (item) => item.id === "learning-share-consistency",
  );
  assert.equal(row?.context, provider.name);
  assert.equal(row?.contextHref, provider.href);
  assert.equal(row?.topic, "community:learning-shares");
  assert.ok(publicCommunitySearch(seed.communityEvents).some((item) => item.path === "/community/events/site-1"));
  assert.ok(
    !publicCommunitySearch(seed.communityEvents.map((event) => ({ ...event, audience: "community" as const }))).some(
      (item) => item.path === "/community/events/site-1",
    ),
  );
});

test("calendar conflicts use commitment status, all-day blocks and recurrence consistently", async () => {
  const { calendarBusyInterval, overlappingCalendarEntries } = await import("./calendar-state.ts");
  const day = "2026-12-07";
  const draft = {
    id: "personal-1",
    owner: "adult" as const,
    title: "New commitment",
    description: "",
    date: day,
    start: "10:00",
    end: "11:00",
    invitees: [],
    cancelled: false,
    repeat: "weekly" as const,
    count: 2,
  };
  const entries = [
    { id: "confirmed", date: day, startMinute: 600, endMinute: 660 },
    { id: "available-class", date: day, startMinute: 600, endMinute: 660, blocksTime: false },
    { id: "declined", date: day, startMinute: 600, endMinute: 660, blocksTime: false },
    { id: "own-series", date: day, allDay: true, seriesId: draft.id },
    { id: "holiday", date: day, allDay: true, sourceLabel: "Observances" },
    { id: "later-in-series", date: "2026-12-14", allDay: true },
    { id: "adjacent", date: day, startMinute: 660, endMinute: 720 },
  ];
  assert.deepEqual(
    overlappingCalendarEntries(entries, draft).map((entry) => entry.id),
    ["confirmed", "later-in-series"],
  );
  assert.equal(calendarBusyInterval(entries[1]!, day), undefined);
  assert.deepEqual(calendarBusyInterval(entries[5]!, "2026-12-14"), { start: 0, end: 1440 });
});

test("credential list, direct detail and search share the owner-scoped projection", async () => {
  const { visibleCredentialRecords, visibleCredentialDetail } = await import("./record-access.ts");
  const { personalLearningOfferings } = await import("./ecosystem-state.ts");
  const { additionalWorkspaceRecords } = await import("./workspace-record-index.ts");
  const seed = initialState();
  const finance = personalLearningOfferings.find((offering) => offering.id === "demo-finance")!;
  const state = {
    ...seed,
    personalLearning: { ...seed.personalLearning, adult: { [finance.id]: [...finance.lessons] } },
  };
  const rows = visibleCredentialRecords(state, "adult");
  assert.ok(rows.length > 0);
  const badge = visibleCredentialDetail(state, "adult", "danielle-budgeting-badge");
  assert.ok(badge);
  assert.equal(badge.sourceTitle, "Financial Wellness");
  assert.deepEqual(badge.evidence, finance.lessons);
  assert.deepEqual(badge.skills, ["Budget planning"]);
  assert.deepEqual(
    badge.related.map((row) => row.id),
    ["danielle-finance-certificate"],
  );
  assert.ok(badge.criteria[0]?.includes("all 4 activities"));
  assert.equal(visibleCredentialDetail(state, "olderAdult", "danielle-budgeting-badge"), undefined);
  assert.equal(visibleCredentialDetail(state, "family", "danielle-budgeting-badge"), undefined);
  const records = additionalWorkspaceRecords(state, "adult").find((group) => group.id === "credential-records");
  assert.deepEqual(
    records?.items.map((item) => item.label),
    rows.map((row) => row.title),
  );
  assert.ok(!visibleCredentialRecords(state, "olderAdult").some((row) => rows.some((award) => award.id === row.id)));
  // Conversation identities: created staff never act as the seeded instructor.
  const { workspaceParticipants } = await import("./class-instruction-state.ts");
  assert.deepEqual(workspaceParticipants("dashboard"), [{ role: "learner", id: "dashboard" }]);
  assert.deepEqual(workspaceParticipants("teaching:staff-1"), [{ role: "instructor", id: "staff-1" }]);
  assert.deepEqual(workspaceParticipants("learner-1"), [{ role: "learner", id: "learner-1" }]);
  assert.deepEqual(workspaceParticipants("registrar"), []);
});

test("instructional evidence reconciles attendance and stays in the assigned portfolio", () => {
  const state = initialState();
  const evidence = instructionalEvidence(state, "teaching", pilotClass.id)!;
  assert.ok(evidence);
  const value = (id: string) => evidence.measures.find((row) => row.id === id)?.value;
  const total = evidence.sessions.reduce(
    (sum, row) => sum + row.present + row.absent + row.excused + row.unrecorded,
    0,
  );
  assert.equal(total, enrolledPeople(state).length * evidence.sessions.length);
  assert.equal(
    value("recorded"),
    evidence.sessions.reduce((sum, row) => sum + row.present + row.absent + row.excused, 0),
  );
  assert.equal(value("learner-feedback"), null);
  assert.ok(Number(value("teacher-feedback")) <= Number(value("released")));
  assert.equal(instructionalEvidence(state, "practice", pilotClass.id), undefined);
  assert.equal(instructionalEvidence(state, "teaching", "not-assigned"), undefined);
});

test("family evidence is authorized by relationship and never copies another student's progress", async () => {
  const { familyStudentEvidence } = await import("./family-state.ts");
  const seed = initialState();
  const rows = familyStudentEvidence(seed);
  assert.deepEqual(
    rows.map((row) => row.id),
    ["alex", "jordan"],
  );
  assert.deepEqual(rows[0]?.progress, progress(seed));
  assert.equal(rows[1]?.progress, undefined);
  assert.ok(rows[1]?.daily.every((record) => record.person === "jordan"));
  const changed = familyStudentEvidence(recordClassAttendance(seed, "digital", "m1", "jordan", "absent", "teacher"));
  assert.deepEqual(changed[0]?.attendance, rows[0]?.attendance);
  assert.equal(changed[1]?.attendance.attended, (rows[1]?.attendance.attended ?? 0) - 1);
});

test("operational intelligence routes unresolved work to the owning workspace", async () => {
  const { operationalPriorities } = await import("./operational-priorities.ts");
  const state = initialState();
  const registrar = operationalPriorities(state, "registrar");
  const site = operationalPriorities(state, "siteHome");
  assert.ok(registrar.some((item) => item.href === "#/enrollments?review=applicant"));
  assert.ok(site.some((item) => item.href === "#/enrollments?workspace=siteHome&review=applicant"));
  assert.ok(
    !operationalPriorities({ ...state, applicantEnrolled: true }, "registrar").some(
      (item) => item.id === "pilot-application",
    ),
  );
  assert.ok(operationalPriorities(state, "teaching").some((item) => item.id === "pilot-attendance"));
  assert.deepEqual(operationalPriorities(state, "family"), []);
  assert.deepEqual(operationalPriorities(state, "shcuExecutive"), []);
});

test("teacher grade release reconciles family evidence and intelligence without leaking other learners", async () => {
  const { familyStudentEvidence } = await import("./family-state.ts");
  const { releaseAssignmentGrade } = await import("./assignment-state.ts");
  const seed = initialState();
  const roster = enrolledPeople(seed).map((person) => person.id);
  const before = familyStudentEvidence(seed);
  assert.ok(!before.find((student) => student.id === "jordan")?.results.some((row) => row.id === "a2"));
  const assignments = releaseAssignmentGrade(seed.assignments, "a2", 1, "jordan", roster);
  const next = restoreState(JSON.stringify({ ...seed, assignments }));
  const after = familyStudentEvidence(next);
  assert.deepEqual(after[0]?.results, before[0]?.results);
  assert.equal(after[1]?.results.find((row) => row.id === "a2")?.points, "8");
  const row = scopedBreakdown("family", next)?.rows.find((item) => item.id === "jordan");
  assert.equal(row?.values.feedback, after[1]?.results.filter((item) => item.feedback.trim()).length);
  const unrelated = releaseAssignmentGrade(assignments, "a2", 1, "sam", roster);
  assert.deepEqual(familyStudentEvidence({ ...next, assignments: unrelated }), after);
});

test("enrollment and attendance reconcile across authorized operational workspaces", async () => {
  const { pilotSessionCoverage, siteProjection } = await import("./state.ts");
  const { teachingPortfolio, teachingWork } = await import("./teaching-state.ts");
  const { operationalPriorities } = await import("./operational-priorities.ts");
  const { familyStudentEvidence } = await import("./family-state.ts");
  const seed = initialState();
  const original = siteProjection(seed);
  const held = holdPilotSeat(seed, "registrar");
  assert.equal(siteProjection(held).enrolled, original.enrolled);
  assert.equal(siteProjection(held).available, original.available - 1);
  const enrolled = registerPilotApplicant(held, "registrar");
  assert.equal(siteProjection(enrolled).enrolled, original.enrolled + 1);
  assert.equal(siteProjection(enrolled).available, original.available - 1);
  assert.equal(siteProjection(enrolled).held, 0);
  assert.equal(teachingPortfolio(enrolled, "teaching")[0]?.learners, original.enrolled + 1);
  assert.equal(pilotSessionCoverage(enrolled, "m3")?.unrecorded, original.enrolled + 1);
  assert.equal(pilotSessionCoverage(enrolled, "unknown"), undefined);
  const attendance = Object.fromEntries(
    enrolledPeople(enrolled).map((person) => [person.id + ":m3", person.id === "jordan" ? "absent" : "present"]),
  );
  // A pre-migration save (top-level attendance, no Class records) is carried into the pilot Class records.
  const next = restoreState(
    JSON.stringify({ ...enrolled, classInstruction: {}, attendance: { ...attendanceCells(enrolled), ...attendance } }),
  );
  assert.deepEqual(pilotSessionCoverage(next, "m3"), {
    expected: original.enrolled + 1,
    recorded: original.enrolled + 1,
    attended: original.enrolled,
    unrecorded: 0,
  });
  for (const persona of ["registrar", "siteHome"] as const) {
    const row = scopedBreakdown(persona, next)?.rows[0];
    assert.equal(row?.values.enrolled, original.enrolled + 1);
    assert.equal(row?.values.recorded, original.enrolled + 1);
    assert.equal(row?.values.unrecorded, 0);
  }
  assert.ok(!teachingWork(next, "teaching").some((item) => item.id === "pilot-attendance"));
  assert.ok(!operationalPriorities(next, "siteHome").some((item) => item.id === "attendance-coverage"));
  assert.equal(familyStudentEvidence(next)[0]?.attendance.attended, 3);
  assert.equal(familyStudentEvidence(next)[1]?.attendance.attended, 2);
  assert.ok(
    scopedBreakdown("siteHome", next)
      ?.rows.slice(1)
      .every((row) => row.values.recorded === null),
  );
});

test("pilot learning content is published, lesson-scoped and survives restore without duplicating records", async () => {
  const { seedPilotDiscussions, seedPilotResources, pilotKnowledgeChecks } = await import("./pilot-class-content.ts");
  const { initialMessages, postThread } = await import("./message-state.ts");
  const { initialResources, lessonResources } = await import("./resource-state.ts");
  const messages = seedPilotDiscussions(initialMessages);
  assert.equal(messages.threads.length, 3);
  const pilotScope = { classId: pilotClass.id, instructorId: "teacher", learnerIds: ["dashboard"] };
  const replied = postThread(
    messages,
    pilotScope,
    { role: "learner", id: "dashboard" },
    messages.threads[0]!.id,
    "My own example",
  );
  assert.deepEqual(seedPilotDiscussions(replied), replied);
  const resources = seedPilotResources(initialResources());
  assert.deepEqual(seedPilotResources(resources), resources);
  for (const lesson of ["intro", "practice", "apply", "review"]) {
    assert.ok(lessonResources(resources, lesson).length > 0);
    assert.ok(pilotKnowledgeChecks[lesson]?.options[pilotKnowledgeChecks[lesson]!.correct]);
  }
  const seed = initialState();
  const restored = restoreState(JSON.stringify({ ...seed, messageWorkspace: replied, resources }));
  assert.deepEqual(restored.messageWorkspace, replied);
  assert.deepEqual(restored.resources, resources);
});

test("pilot assignment fixtures retain their rubric scores and legacy points-only results", async () => {
  const { initialAssignments, restoreAssignments, releasedGrade, assignmentSubmission } =
    await import("./assignment-state.ts");
  const rows = initialAssignments();
  assert.deepEqual(restoreAssignments(rows), rows);
  assert.deepEqual(releasedGrade(rows[0]!)?.rubricScores, { evidence: "11", reasoning: "7" });
  const { rubric: _rubric, otherSubmissions: _other, ...legacy } = rows[0]!;
  const old = { ...legacy, grades: legacy.grades.map(({ rubricScores: _scores, ...grade }) => grade) };
  const restored = restoreAssignments([old])[0]!;
  assert.equal(restored.rubric, undefined);
  assert.equal(releasedGrade(restored)?.points, "18");
  assert.equal(assignmentSubmission(restored, "sam").grades[0]?.points, "16");
});

test("formatted responses keep only known structure that matches the submitted text", async () => {
  const { initialAssignments, responseBlocks, responseText, restoreAssignments, restoreContent, submitAssignment } =
    await import("./assignment-state.ts");
  const marks = [{ start: 0, end: 5, quote: "Check", kind: "strong" as const }];
  const content = [
    { id: "x", kind: "paragraph" as const, text: "Check the source", marks },
    { id: "y", kind: "bulletList" as const, text: "Publisher\nDate" },
  ];
  const response = responseText(content);
  const stored = restoreContent(JSON.stringify(content), response);
  assert.deepEqual(stored?.[0]?.marks, marks);
  assert.equal(restoreContent(JSON.stringify(content), "Different text"), undefined);
  assert.equal(restoreContent("{not json", response), undefined);
  assert.equal(restoreContent([{ kind: "resource", text: response }], response), undefined);
  assert.equal(
    restoreContent([{ kind: "paragraph", text: "Check", marks: [{ ...marks[0], quote: "Other" }] }], "Check")?.[0]
      ?.marks,
    undefined,
  );
  const submitted = submitAssignment(initialAssignments(), "a3", response, "alex", ["alex"], 1, content);
  const restored = restoreAssignments(JSON.parse(JSON.stringify(submitted))).find((record) => record.id === "a3");
  assert.equal(restored?.response, response);
  assert.deepEqual(restored?.content?.[0]?.marks, marks);
  assert.deepEqual(
    responseBlocks("First\n\nSecond").map((block) => block.text),
    ["First", "Second"],
  );
});

test("past-due work is flagged without changing its lifecycle status", async () => {
  const { assignmentPastDue, assignmentStatus, initialAssignments } = await import("./assignment-state.ts");
  const [, a2, a3] = initialAssignments();
  assert.equal(assignmentPastDue(a3!, "alex", "2026-12-14"), false);
  assert.equal(assignmentPastDue(a3!, "alex", "2026-12-15"), true);
  assert.equal(assignmentStatus(a3!), "Assigned");
  assert.equal(assignmentPastDue(a2!, "alex", "2027-01-01"), false);
  assert.equal(assignmentPastDue({ ...a3!, state: "draft" }, "alex", "2027-01-01"), false);
});

test("personal learners can register themselves for the distributed Class under its own rules", async () => {
  const { personalReferenceOfferings } = await import("./reference-offerings.ts");
  const { enrollmentOperations } = await import("./enrollment-operations.ts");
  const seed = initialState();
  const curriculum = publishCurriculum(seed.curriculum);
  const ready = {
    ...seed,
    curriculum,
    networkDistribution: {
      regionalVersion: 1,
      localVersion: 1,
      classVersion: 1,
      siteReady: true,
      facilitatorId: "jordan",
      registrationOpen: true,
    },
  };
  const register = (state: typeof ready) =>
    executeCommand(
      enrollmentOperations.registerDirect,
      {},
      { offeringId: "network-local" },
      { offerings: personalReferenceOfferings(state) },
    );
  assert.ok(personalReferenceOfferings(ready).some((offering) => offering.id === "network-local"));
  assert.equal(register(ready).status, "applied");
  const closed = { ...ready, networkDistribution: { ...ready.networkDistribution, registrationOpen: false } };
  const refused = register(closed);
  assert.equal(refused.status === "rejected" && refused.error.message, "Registration is closed for this Class.");
  assert.equal(
    personalReferenceOfferings(seed).some((offering) => offering.id === "network-local"),
    false,
    "the Class is not offered before it is pinned and ready",
  );
});

test("created staff organize community events under their own key", async () => {
  const { changeEvent, blankEvent, restoreEvents, canManageEvents, publicEvents } = await import("./event-state.ts");
  const draft = {
    ...blankEvent(),
    title: "Harbor budgeting night",
    description: "Bring receipts from one week.",
    date: "2027-01-14",
    start: "18:00",
    end: "19:30",
    location: "Harbor Main Campus",
    capacity: 12,
    audience: "public" as const,
  };
  assert.equal(canManageEvents("teaching:staff-1"), true);
  assert.equal(canManageEvents("siteHome:staff-2"), true);
  assert.equal(canManageEvents("registrar:staff-3"), false, "registrars do not organize events");
  assert.equal(canManageEvents("learner-1"), false);
  assert.ok(changeEvent([], "registrar:staff-3", { kind: "create", id: "event-x", draft }).error);
  const created = changeEvent([], "teaching:staff-1", { kind: "create", id: "event-harbor", draft });
  assert.equal(created.error, undefined);
  assert.equal(created.rows[0]?.owner, "teaching:staff-1");
  assert.equal(created.rows[0]?.publicSiteId, undefined, "not published on the community's public site");
  const published = changeEvent(created.rows, "teaching:staff-1", { kind: "publish", id: "event-harbor" });
  assert.equal(published.error, undefined);
  assert.ok(
    changeEvent(published.rows, "teaching", { kind: "cancel", id: "event-harbor" }).error,
    "only the organizer",
  );
  assert.equal(publicEvents(published.rows).length, 0);
  // Events persist while their organizer's record exists.
  assert.deepEqual(restoreEvents(JSON.parse(JSON.stringify(published.rows)), [], ["staff-1"]), published.rows);
  assert.deepEqual(restoreEvents(JSON.parse(JSON.stringify(published.rows)), [], []), []);
});

test("registered assessment commands preserve access, revision and grade release gates", async () => {
  const { assessmentOperations: operations } = await import("./assessment-operations.ts");
  const { executeCommand } = await import("./interaction-contract.ts");
  let record = initialState().assessment;
  const blocked = executeCommand(operations.start, record, undefined, undefined);
  assert.equal(blocked.status, "rejected");
  assert.equal(blocked.state, record);
  const authored = executeCommand(operations.authorItem, record, { prompt: "Prompt", key: "Key" }, undefined);
  assert.equal(authored.status, "applied");
  record = authored.state;
  for (const operation of [
    operations.publishItem,
    operations.authorForm,
    operations.publishForm,
    operations.createAdministration,
    operations.openAdministration,
    operations.grantAccess,
    operations.appointScorer,
    operations.start,
  ]) {
    const result = executeCommand(operation, record, undefined, undefined);
    assert.equal(result.status, "applied", operation.id);
    record = result.state;
  }
  const saved = executeCommand(operations.saveResponse, record, { revision: 0, response: "Response" }, undefined);
  assert.equal(saved.status, "applied");
  record = saved.state;
  const stale = executeCommand(operations.saveResponse, record, { revision: 0, response: "Stale" }, undefined);
  assert.equal(stale.status, "rejected");
  assert.equal(stale.state, record);
  record = executeCommand(operations.submit, record, undefined, undefined).state;
  record = executeCommand(operations.score, record, { revision: 0, score: "4" }, undefined).state;
  record = executeCommand(operations.finalize, record, undefined, undefined).state;
  assert.equal(executeCommand(operations.release, record, undefined, undefined).status, "rejected");
  record = executeCommand(operations.review, record, { decision: "accepted", reason: "" }, undefined).state;
  record = executeCommand(operations.adopt, record, undefined, undefined).state;
  const released = executeCommand(operations.release, record, undefined, undefined);
  assert.equal(released.status, "applied");
  assert.equal(released.state.released, true);
});

test("registered daily attendance commands keep notices and official revisions independent", async () => {
  const { dailyAttendanceOperations: operations } = await import("./daily-attendance-operations.ts");
  const { executeCommand } = await import("./interaction-contract.ts");
  const seed = initialState().dailyAttendance;
  const notice = executeCommand(
    operations.submitNotice,
    seed,
    { date: "2026-12-07", reason: "Appointment" },
    undefined,
  );
  assert.equal(notice.status, "applied");
  assert.equal(notice.state.records, seed.records);
  const acknowledged = executeCommand(
    operations.resolveNotice,
    notice.state,
    { index: 0, resolution: "acknowledged" },
    undefined,
  );
  assert.equal(acknowledged.status, "applied");
  assert.equal(acknowledged.state.records, seed.records);
  const input = { person: "alex", date: "2026-12-07", status: "absent", evidence: "Observation" } as const;
  const recorded = executeCommand(operations.record, acknowledged.state, input, undefined);
  assert.equal(recorded.status, "applied");
  const stale = executeCommand(operations.record, recorded.state, input, undefined);
  assert.equal(stale.status, "rejected");
  assert.equal(stale.state, recorded.state);
  const attendanceId = recorded.state.records.at(-1)!.id;
  const requested = executeCommand(
    operations.requestExcuse,
    recorded.state,
    { attendanceId, reason: "Appointment" },
    undefined,
  );
  assert.equal(requested.status, "applied");
  const id = requested.state.excuses[0]!.id;
  const corrected = executeCommand(
    operations.record,
    requested.state,
    { ...input, status: "present", priorId: attendanceId },
    undefined,
  );
  assert.equal(corrected.status, "applied");
  const obsolete = executeCommand(
    operations.reviewExcuse,
    corrected.state,
    { id, decision: "approved", reason: "Late review" },
    undefined,
  );
  assert.equal(obsolete.status, "rejected");
  assert.equal(obsolete.state, corrected.state);
  const closed = executeCommand(
    operations.closeObsolete,
    corrected.state,
    { id, reason: "Corrected attendance" },
    undefined,
  );
  assert.equal(closed.status, "applied");
  assert.equal(closed.state.records, corrected.state.records);
  assert.equal(closed.state.excuses[0]!.decision, "closed");
});

test("registered curriculum commands require current approval and retain withdrawn published versions", async () => {
  const { curriculumOperations: operations } = await import("./curriculum-operations.ts");
  const { executeCommand } = await import("./interaction-contract.ts");
  const { initialCurriculumSnapshot: seed } = await import("../../src/reference/fixtures/curriculum-state.ts");
  const unapproved = executeCommand(operations.publish, seed, undefined, undefined);
  assert.equal(unapproved.status, "rejected");
  assert.equal(unapproved.state, seed);
  const reviewed = executeCommand(operations.review, seed, { decision: "approved" }, undefined);
  assert.equal(reviewed.status, "applied");
  const items = seed.draft.map((item) => ({ ...item, body: item.body + " Revised." }));
  const saved = executeCommand(operations.saveDraft, reviewed.state, { items }, undefined);
  assert.equal(saved.status, "applied");
  assert.equal(saved.state.review, undefined);
  assert.equal(executeCommand(operations.publish, saved.state, undefined, undefined).status, "rejected");
  const approved = executeCommand(operations.review, saved.state, { decision: "approved" }, undefined);
  const published = executeCommand(operations.publish, approved.state, undefined, undefined);
  assert.equal(published.status, "applied");
  const versions = published.state.versions;
  const withdrawn = executeCommand(operations.withdraw, published.state, { reason: "Retired version" }, undefined);
  assert.equal(withdrawn.status, "applied");
  assert.equal(withdrawn.state.published, null);
  assert.equal(withdrawn.state.versions, versions);
  assert.equal(withdrawn.state.withdrawals?.at(-1)?.version, published.state.published);
});

test("launch approval decisions persist across reference reloads and reject incomplete decisions", () => {
  const pending = requestLaunchApproval("east-bay", "Site administrator", "2026-12-24T09:00:00Z");
  assert.equal(decideLaunchApproval(pending, "denied", " ", "Platform administrator", "2026-12-24T10:00:00Z"), pending);
  const declined = decideLaunchApproval(
    pending,
    "denied",
    "Complete staffing.",
    "Platform administrator",
    "2026-12-24T10:00:00Z",
  );
  assert.equal(declined.state, "declined");
  assert.equal(declined.note, "Complete staffing.");
  assert.equal(
    decideLaunchApproval(declined, "approved", "", "Platform administrator", "2026-12-24T11:00:00Z"),
    declined,
  );
  const restored = restoreState(
    JSON.stringify({
      ...initialState(),
      launchApprovalRequests: {
        "east-bay": declined,
        center: { ...pending, siteId: "center", state: "declined" },
      },
    }),
  );
  assert.deepEqual(restored.launchApprovalRequests, { "east-bay": declined });
});
