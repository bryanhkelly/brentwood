import assert from "node:assert/strict";
import test from "node:test";
import {
  registerLearnerForClass,
  attendanceCells,
  classEvidence,
  assessmentChangeBlocked,
  defineClassAssessment,
  recordClassScore,
  acceptSeatOffer,
  classSeatOffers,
  declineSeatOffer,
  offerWaitlistSeats,
  addClassSession,
  cancelClassSession,
  classSessions,
  scheduleChangeBlocked,
  classCompletionCredentials,
  classEvidenceFacts,
  classFull,
  classRoster,
  classWaitlist,
  canInstruct,
  completionEligible,
  joinClassWaitlist,
  learnerCompletion,
  leaveClassWaitlist,
  recordClassAttendance,
  learnerCompletionHistory,
  restoreClassInstruction,
  setClassCompletion,
  substituteInstructor,
} from "./class-instruction-state.ts";
import { createOrganization, createSite } from "./institution-state.ts";
import { restoreProgramPlan } from "./program-plan-state.ts";
import { inviteStaff, transitionStaff } from "./staff-state.ts";
import { initialState, restoreState, type PilotState } from "./state.ts";
import { publishCurriculum } from "../../src/reference/fixtures/curriculum-state.ts";
import { credentialInForce, visibleCredentialRecords } from "./record-access.ts";
import { executeCommand } from "./interaction-contract.ts";
import { enrollmentOperations as enrollmentOps } from "./enrollment-operations.ts";
import { createLearnerAccount } from "./learner-account-state.ts";
import { programRegistrationCount, programSeatsTaken, referenceOfferings } from "./reference-offerings.ts";
import { notificationItems } from "./notification-state.ts";

const at = "2026-12-14T18:00:00.000Z";

function harborClass(
  id: string,
  title: string,
  course: PilotState["authoredCourses"][number],
): PilotState["programPlans"][number] {
  return restoreProgramPlan(
    {
      id,
      organizationId: "org-1",
      title,
      description: "Plan a budget",
      audience: "Adults",
      profile: "workshop",
      delivery: "Online",
      notes: "",
      classRecords: [
        {
          id,
          title,
          courseId: course.id,
          curriculumVersion: 1,
          classCurriculumVersion: 1,
          deployment: { delivery: "digital", capacity: 12, facultyId: "staff-1", notes: "", site: "site-1" },
          schedules: [{ date: "2026-12-19", start: "18:00", end: "19:30" }],
          published: true,
          registrationOpen: true,
        },
      ],
    },
    [course],
  )!;
}

function setup(): PilotState {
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
  staffInvitations = transitionStaff(transitionStaff(staffInvitations, "staff-1", "accepted"), "staff-1", "active");
  const seed = initialState();
  const course: PilotState["authoredCourses"][number] = {
    id: "course-1",
    organizationId: "org-1",
    code: "HBR-101",
    title: "Harbor Financial Basics",
    subject: "Financial literacy",
    curriculum: publishCurriculum({
      draft: [{ id: "intro", kind: "content", title: "Introduction", body: "Plan a budget.", points: "" }],
      versions: [],
      published: null,
    }),
  };
  return {
    ...seed,
    institutions,
    staffInvitations,
    authoredCourses: [course],
    programPlans: [
      harborClass("program-1", "Money matters", course),
      harborClass("program-2", "Money matters · Spring", course),
    ],
    personalLearning: {
      ...seed.personalLearning,
      adult: { ...seed.personalLearning.adult, "program-1": [] },
      olderAdult: { ...seed.personalLearning.olderAdult, "program-1": [], "program-2": [] },
    },
  };
}

test("rosters derive from registrations and Classes keep independent records", () => {
  const state = setup();
  assert.deepEqual(
    classRoster(state, "program-1").map((row) => row.name),
    ["Danielle Mitchell", "Evelyn Brooks"],
  );
  assert.deepEqual(
    classRoster(state, "program-2").map((row) => row.name),
    ["Evelyn Brooks"],
  );
  const attended = recordClassAttendance(state, "program-1", "session-1", "olderAdult", "present", "staff-1");
  assert.equal(attended.classInstruction["program-1"]?.attendance["session-1"]?.olderAdult, "present");
  assert.equal(attended.classInstruction["program-2"], undefined, "the second cohort is untouched");
  assert.equal(completionEligible(attended, "program-2", "olderAdult"), false);
});

test("only the active lead instructor records evidence for rostered learners", () => {
  const state = setup();
  assert.equal(recordClassAttendance(state, "program-1", "session-1", "adult", "present", "teacher"), state);
  assert.equal(recordClassAttendance(state, "program-1", "session-1", "dashboard", "present", "staff-1"), state);
  assert.equal(recordClassAttendance(state, "program-1", "session-9", "adult", "present", "staff-1"), state);
  const inactive = { ...state, staffInvitations: transitionStaff(state.staffInvitations, "staff-1", "inactive") };
  assert.equal(recordClassAttendance(inactive, "program-1", "session-1", "adult", "present", "staff-1"), inactive);
});

test("completion follows attendance and persists; recorded completion blocks clearing attendance", () => {
  const state = setup();
  assert.equal(setClassCompletion(state, "program-1", "adult", true, "staff-1", { at }), state, "no attendance yet");
  const absent = recordClassAttendance(state, "program-1", "session-1", "adult", "absent", "staff-1");
  assert.equal(setClassCompletion(absent, "program-1", "adult", true, "staff-1", { at }), absent);
  const late = recordClassAttendance(absent, "program-1", "session-1", "adult", "late", "staff-1");
  const complete = setClassCompletion(late, "program-1", "adult", true, "staff-1", { at });
  assert.equal(learnerCompletion(complete, "program-1", "adult"), true);
  assert.equal(learnerCompletion(complete, "program-1", "olderAdult"), false);
  assert.equal(recordClassAttendance(complete, "program-1", "session-1", "adult", null, "staff-1"), complete);
  const restored = restoreState(JSON.stringify(complete));
  assert.deepEqual(restored.classInstruction, complete.classInstruction);
  const reopened = setClassCompletion(complete, "program-1", "adult", false, "staff-1", {
    at,
    reason: "Attendance was recorded in error.",
  });
  assert.equal(learnerCompletion(reopened, "program-1", "adult"), false);
  assert.deepEqual(
    restoreClassInstruction(
      { "program-1": { completions: { adult: "confirmed" } }, "program-9": { completions: { adult: "confirmed" } } },
      state,
    ),
    {},
    "completion without supporting attendance, or for an unknown Class, is not restored",
  );
});

test("credentials and site evidence derive from the same Class records", () => {
  const state = setup();
  const harbor = new Set(["site-1"]);
  assert.deepEqual(classEvidenceFacts(state, harbor), [
    { label: "Published Classes", value: "2" },
    { label: "Enrolled learners", value: "3" },
    { label: "Session attendance", value: "Not recorded" },
    { label: "Completions", value: "0" },
  ]);
  const attended = recordClassAttendance(
    recordClassAttendance(state, "program-1", "session-1", "adult", "present", "staff-1"),
    "program-1",
    "session-1",
    "olderAdult",
    "absent",
    "staff-1",
  );
  const complete = setClassCompletion(attended, "program-1", "adult", true, "staff-1", { at });
  assert.deepEqual(classEvidenceFacts(complete, harbor).slice(2), [
    { label: "Session attendance", value: "1 of 2 recorded attended" },
    { label: "Completions", value: "1" },
  ]);
  assert.deepEqual(
    classEvidenceFacts(complete, new Set(["center"])),
    classEvidenceFacts(state, new Set(["center"])),
    "other sites are unaffected",
  );
  const [credential] = classCompletionCredentials(complete, "adult");
  assert.equal(credential?.title, "Money matters · Certificate of completion");
  assert.equal(credential?.issuer, "Harbor");
  assert.deepEqual(classCompletionCredentials(complete, "olderAdult"), []);
  assert.ok(visibleCredentialRecords(complete, "adult").some((row) => row.id === "class-completion-program-1"));
  const reopened = setClassCompletion(complete, "program-1", "adult", false, "staff-1", {
    at,
    reason: "Attendance was recorded in error.",
  });
  const revoked = visibleCredentialRecords(reopened, "adult").find((row) => row.id === "class-completion-program-1");
  assert.deepEqual(
    [revoked?.status.label, revoked?.detail],
    ["Revoked", "Revoked: Attendance was recorded in error."],
    "reopening revokes the certificate, which stays on the record with its reason",
  );
  assert.equal(credentialInForce(revoked!), false);
  assert.equal(classEvidenceFacts(reopened, harbor).at(-1)?.value, "0", "a revoked completion is not counted");
});

test("completion decisions keep an ordered history; reopening needs a reason and a valid time", () => {
  const state = setup();
  const attended = recordClassAttendance(state, "program-1", "session-1", "adult", "present", "staff-1");
  assert.equal(setClassCompletion(attended, "program-1", "adult", true, "staff-1", { at: "yesterday" }), attended);
  const complete = setClassCompletion(attended, "program-1", "adult", true, "staff-1", { at });
  assert.equal(setClassCompletion(complete, "program-1", "adult", false, "staff-1", { at }), complete, "no reason");
  assert.equal(setClassCompletion(complete, "program-1", "adult", false, "staff-1", { at, reason: "   " }), complete);
  const reopened = setClassCompletion(complete, "program-1", "adult", false, "staff-1", {
    at: "2026-12-15T09:30:00.000Z",
    reason: " Wrong learner marked present. ",
  });
  const again = setClassCompletion(reopened, "program-1", "adult", true, "staff-1", { at: "2026-12-16T10:00:00.000Z" });
  assert.deepEqual(learnerCompletionHistory(again, "program-1", "adult"), [
    { learnerId: "adult", action: "confirmed", actorId: "staff-1", at },
    {
      learnerId: "adult",
      action: "reopened",
      actorId: "staff-1",
      at: "2026-12-15T09:30:00.000Z",
      reason: "Wrong learner marked present.",
    },
    { learnerId: "adult", action: "confirmed", actorId: "staff-1", at: "2026-12-16T10:00:00.000Z" },
  ]);
  assert.equal(
    visibleCredentialRecords(again, "adult").find((row) => row.id === "class-completion-program-1")?.status.label,
    "Confirmed",
    "confirming again reissues the certificate",
  );
  assert.deepEqual(learnerCompletionHistory(again, "program-2", "adult"), [], "other Classes are unaffected");
  assert.deepEqual(learnerCompletionHistory(again, "program-1", "olderAdult"), [], "other learners are unaffected");
  // History persists; a learner whose history disagrees with their completion, or malformed rows, are dropped.
  const restored = restoreState(JSON.stringify(again));
  assert.deepEqual(
    restored.classInstruction["program-1"]?.completionHistory,
    again.classInstruction["program-1"]?.completionHistory,
  );
  const tampered = JSON.parse(JSON.stringify(again));
  tampered.classInstruction["program-1"].completionHistory.push(
    { learnerId: "olderAdult", action: "confirmed", actorId: "staff-1", at },
    { learnerId: "adult", action: "confirmed", actorId: "intruder", at },
    { learnerId: "ghost", action: "confirmed", actorId: "staff-1", at },
  );
  assert.deepEqual(
    restoreState(JSON.stringify(tampered)).classInstruction["program-1"]?.completionHistory,
    again.classInstruction["program-1"]?.completionHistory,
  );
});

test("instructors add and cancel sessions; completion requires every remaining session", () => {
  const state = setup();
  const second = { date: "2026-12-26", start: "18:00", end: "19:30" };
  assert.equal(addClassSession(state, "program-1", second, "teacher"), state, "not the lead instructor");
  assert.equal(addClassSession(state, "program-1", { ...second, end: "17:00" }, "staff-1"), state);
  assert.equal(
    addClassSession(state, "program-1", { date: "2026-12-19", start: "18:00", end: "19:30" }, "staff-1"),
    state,
    "duplicate of the first session",
  );
  const added = addClassSession(state, "program-1", second, "staff-1");
  assert.deepEqual(
    classSessions(added, "program-1").map((row) => row.id),
    ["session-1", "session-2"],
  );
  assert.deepEqual(
    classSessions(added, "program-2").map((row) => row.id),
    ["session-1"],
    "the other cohort's schedule is unchanged",
  );
  const first = recordClassAttendance(added, "program-1", "session-1", "adult", "present", "staff-1");
  assert.equal(completionEligible(first, "program-1", "adult"), false, "second session still required");
  const both = recordClassAttendance(first, "program-1", "session-2", "adult", "late", "staff-1");
  assert.equal(cancelClassSession(both, "program-1", "session-2", "staff-1"), both, "attendance recorded");
  const complete = setClassCompletion(both, "program-1", "adult", true, "staff-1", { at });
  assert.equal(
    scheduleChangeBlocked(complete, "program-1"),
    "Reopen confirmed completions before changing the schedule.",
  );
  assert.equal(addClassSession(complete, "program-1", { ...second, date: "2027-01-02" }, "staff-1"), complete);
  assert.deepEqual(restoreState(JSON.stringify(complete)).classInstruction, complete.classInstruction);

  const third = addClassSession(added, "program-1", { ...second, date: "2027-01-02" }, "staff-1");
  const cancelled = cancelClassSession(third, "program-1", "session-3", "staff-1");
  assert.deepEqual(
    classSessions(cancelled, "program-1").map((row) => row.id),
    ["session-1", "session-2"],
  );
  assert.equal(cancelClassSession(cancelled, "program-1", "session-1", "staff-1"), cancelled, "first session");
  assert.deepEqual(restoreState(JSON.stringify(cancelled)).classInstruction, cancelled.classInstruction);
});

test("UI-created learners use the same enrollment, instruction, recognition and persistence lifecycle", () => {
  let state = setup();
  assert.equal(
    createLearnerAccount(state.learnerAccounts, { firstName: "Amara", lastName: "Ellis", email: "invalid" }, "org-1"),
    state.learnerAccounts,
  );
  for (const draft of [
    { firstName: "Amara", lastName: "Ellis", email: "amara@example.org" },
    { firstName: "Noah", lastName: "Bennett", email: "noah@example.org" },
  ]) {
    const learnerAccounts = createLearnerAccount(state.learnerAccounts, draft, "org-1");
    assert.equal(learnerAccounts.length, state.learnerAccounts.length + 1);
    state = { ...state, learnerAccounts };
  }
  assert.deepEqual(
    state.learnerAccounts.map((learner) => learner.id),
    ["learner-1", "learner-2"],
  );
  assert.equal(
    createLearnerAccount(
      state.learnerAccounts,
      {
        firstName: "Amara",
        lastName: "Ellis",
        email: "amara@example.org",
      },
      "org-1",
    ),
    state.learnerAccounts,
  );
  const otherOrganizationLearners = createLearnerAccount(
    state.learnerAccounts,
    { firstName: "Other", lastName: "Organization", email: "" },
    "community",
  );
  const crossOrganization = executeCommand(
    enrollmentOps.registerLearner,
    { ...state, learnerAccounts: otherOrganizationLearners },
    { classId: "program-1", learnerId: "learner-3" },
    undefined,
  );
  assert.equal(crossOrganization.status, "rejected");
  assert.equal(
    crossOrganization.status === "rejected" && crossOrganization.error.message,
    "This learner belongs to a different organization.",
  );
  for (const learnerId of ["learner-1", "learner-2"]) {
    const result = executeCommand(enrollmentOps.registerLearner, state, { classId: "program-1", learnerId }, undefined);
    assert.equal(result.status, "applied");
    state = result.state;
  }
  assert.equal(
    executeCommand(enrollmentOps.registerLearner, state, { classId: "program-1", learnerId: "learner-1" }, undefined)
      .status,
    "unchanged",
  );
  assert.equal(programRegistrationCount(state, "program-1"), 4);
  assert.equal(programRegistrationCount(state, "program-2"), 1);
  assert.deepEqual(
    classRoster(state, "program-1")
      .filter((learner) => learner.id.startsWith("learner-"))
      .map((learner) => learner.name),
    ["Amara Ellis", "Noah Bennett"],
  );
  state = recordClassAttendance(state, "program-1", "session-1", "learner-1", "present", "staff-1");
  state = recordClassAttendance(state, "program-1", "session-1", "learner-2", "absent", "staff-1");
  assert.equal(completionEligible(state, "program-1", "learner-2"), false);
  state = setClassCompletion(state, "program-1", "learner-1", true, "staff-1", { at });
  assert.equal(learnerCompletion(state, "program-1", "learner-1"), true);
  assert.equal(learnerCompletion(state, "program-1", "learner-2"), false);
  assert.equal(classCompletionCredentials(state, "learner-1")[0]?.title, "Money matters · Certificate of completion");
  assert.equal(classCompletionCredentials(state, "learner-2").length, 0);

  const restored = restoreState(JSON.stringify(state));
  assert.deepEqual(restored.learnerAccounts, state.learnerAccounts);
  assert.deepEqual(restored.personalLearning["learner-1"], { "program-1": [] });
  assert.deepEqual(restored.classInstruction["program-1"], state.classInstruction["program-1"]);
  assert.equal(classCompletionCredentials(restored, "learner-1").length, 1);

  const full = {
    ...state,
    programPlans: state.programPlans.map((plan) =>
      plan.id === "program-1"
        ? {
            ...plan,
            classRecords: plan.classRecords.map((record) => ({
              ...record,
              deployment: { ...record.deployment, capacity: 4 },
            })),
          }
        : plan,
    ),
  };
  assert.equal(
    referenceOfferings(full).find((offering) => offering.id === "program-1")?.registrationOpen,
    true,
    "a full Class stays open for its waitlist",
  );
  assert.equal(
    executeCommand(enrollmentOps.registerLearner, full, { classId: "program-1", learnerId: "teaching" }, undefined)
      .status,
    "rejected",
  );
});

test("full Classes reject registration, keep an ordered waitlist and promote on withdrawal", () => {
  const base = setup();
  const state = {
    ...base,
    programPlans: base.programPlans.map((plan) =>
      plan.id === "program-2"
        ? {
            ...plan,
            classRecords: plan.classRecords.map((record) => ({
              ...record,
              deployment: { ...record.deployment, capacity: 1 },
            })),
          }
        : plan,
    ),
  };
  assert.equal(classFull(state, "program-2"), true);
  const rejected = executeCommand(
    enrollmentOps.registerDirect,
    state.personalLearning.adult ?? {},
    { offeringId: "program-2" },
    { offerings: referenceOfferings(state), registeredCount: (id) => programRegistrationCount(state, id) },
  );
  assert.equal(rejected.status, "rejected");
  assert.equal(joinClassWaitlist(state, "program-2", "olderAdult"), state, "already registered");
  assert.equal(joinClassWaitlist(state, "program-1", "dashboard"), state, "program-1 is not full");
  const waiting = joinClassWaitlist(joinClassWaitlist(state, "program-2", "adult"), "program-2", "dashboard");
  assert.deepEqual(classWaitlist(waiting, "program-2"), ["adult", "dashboard"]);
  assert.deepEqual(restoreState(JSON.stringify(waiting)).classInstruction["program-2"]?.waitlist, [
    "adult",
    "dashboard",
  ]);
  assert.equal(offerWaitlistSeats(waiting, "program-2"), waiting, "no seat yet");
  const { "program-2": _left, ...evelyn } = waiting.personalLearning.olderAdult!;
  const offered = offerWaitlistSeats(
    { ...waiting, personalLearning: { ...waiting.personalLearning, olderAdult: evelyn } },
    "program-2",
  );
  // The freed seat is held for the first in line, not registered for them.
  assert.deepEqual(classSeatOffers(offered, "program-2"), ["adult"]);
  assert.equal(Object.hasOwn(offered.personalLearning.adult ?? {}, "program-2"), false);
  assert.deepEqual(classWaitlist(offered, "program-2"), ["dashboard"]);
  assert.equal(classFull(offered, "program-2"), true, "a held seat counts against capacity");
  assert.equal(
    executeCommand(
      enrollmentOps.registerDirect,
      offered.personalLearning.olderAdult ?? {},
      { offeringId: "program-2" },
      { offerings: referenceOfferings(offered), registeredCount: (id) => programSeatsTaken(offered, id) },
    ).status,
    "rejected",
    "nobody else can take the held seat",
  );
  assert.deepEqual(restoreState(JSON.stringify(offered)).classInstruction["program-2"]?.seatOffers, ["adult"]);
  assert.ok(
    notificationItems("adult", offered).some((row) => row.id === "seat-offer:program-2"),
    "the learner is notified",
  );
  const accepted = acceptSeatOffer(offered, "program-2", "adult");
  assert.ok(Object.hasOwn(accepted.personalLearning.adult!, "program-2"), "accepting registers");
  assert.deepEqual(classSeatOffers(accepted, "program-2"), []);
  // Declining passes the held seat to the next learner.
  const declined = declineSeatOffer(offered, "program-2", "adult");
  assert.equal(Object.hasOwn(declined.personalLearning.adult ?? {}, "program-2"), false);
  assert.deepEqual(classSeatOffers(declined, "program-2"), ["dashboard"]);
  assert.deepEqual(classWaitlist(declined, "program-2"), []);
  assert.deepEqual(classWaitlist(leaveClassWaitlist(offered, "program-2", "dashboard"), "program-2"), []);
});

test("substitution hands a published Class to another active Instructor and keeps history", () => {
  const base = setup();
  const sites = base.institutions.sites.map((row) => row.id);
  const invited = inviteStaff(
    base.staffInvitations,
    { name: "Marco Diaz", email: "marco@example.org", role: "Instructor", site: "site-1" },
    sites,
  );
  const pending = { ...base, staffInvitations: invited };
  assert.equal(substituteInstructor(pending, "program-1", "staff-2"), pending, "invited, not active");
  const state = {
    ...base,
    staffInvitations: transitionStaff(transitionStaff(invited, "staff-2", "accepted"), "staff-2", "active"),
  };
  const attended = recordClassAttendance(state, "program-1", "session-1", "adult", "present", "staff-1");
  const swapped = substituteInstructor(attended, "program-1", "staff-2");
  assert.equal(swapped.programPlans[0]?.classRecords[0]?.deployment.facultyId, "staff-2");
  assert.equal(canInstruct(swapped, "program-1", "staff-1"), false);
  assert.equal(canInstruct(swapped, "program-1", "staff-2"), true);
  assert.equal(swapped.classInstruction["program-1"]?.attendance["session-1"]?.adult, "present", "history kept");
  assert.deepEqual(swapped.classInstruction["program-1"]?.instructorChanges, [{ from: "staff-1", to: "staff-2" }]);
  assert.equal(swapped.programPlans[1]?.classRecords[0]?.deployment.facultyId, "staff-1", "other cohort unchanged");
  assert.equal(substituteInstructor(swapped, "program-1", "teacher"), swapped, "community instructor not eligible");
  assert.deepEqual(
    restoreState(JSON.stringify(swapped)).classInstruction["program-1"],
    swapped.classInstruction["program-1"],
  );
});

test("an assessment adds a passing score to completion and locks once completions exist", () => {
  const state = recordClassAttendance(
    recordClassAttendance(setup(), "program-1", "session-1", "adult", "present", "staff-1"),
    "program-1",
    "session-1",
    "olderAdult",
    "present",
    "staff-1",
  );
  const quiz = { title: "Budget check", maxPoints: 10, passing: 7 };
  assert.equal(recordClassScore(state, "program-1", "adult", 8, "staff-1"), state, "no assessment yet");
  assert.equal(defineClassAssessment(state, "program-1", quiz, "teacher"), state, "not the lead instructor");
  assert.equal(defineClassAssessment(state, "program-1", { ...quiz, passing: 11 }, "staff-1"), state);
  assert.equal(defineClassAssessment(state, "program-1", { ...quiz, title: " " }, "staff-1"), state);
  const defined = defineClassAssessment(state, "program-1", quiz, "staff-1");
  assert.equal(completionEligible(defined, "program-1", "adult"), false, "attendance alone no longer completes");
  assert.equal(recordClassScore(defined, "program-1", "adult", 11, "staff-1"), defined, "above maximum");
  assert.equal(recordClassScore(defined, "program-1", "adult", 7.5, "staff-1"), defined, "whole points only");
  assert.equal(recordClassScore(defined, "program-1", "dashboard", 9, "staff-1"), defined, "not on the roster");
  const scored = recordClassScore(
    recordClassScore(defined, "program-1", "adult", 8, "staff-1"),
    "program-1",
    "olderAdult",
    0,
    "staff-1",
  );
  assert.equal(scored.classInstruction["program-1"]?.scores?.olderAdult, 0, "zero is a recorded score");
  assert.equal(completionEligible(scored, "program-1", "adult"), true);
  assert.equal(completionEligible(scored, "program-1", "olderAdult"), false);
  assert.equal(defineClassAssessment(scored, "program-1", { ...quiz, maxPoints: 5, passing: 3 }, "staff-1"), scored);
  assert.equal(scored.classInstruction["program-2"], undefined, "the other cohort has no assessment");
  const complete = setClassCompletion(scored, "program-1", "adult", true, "staff-1", { at });
  assert.equal(recordClassScore(complete, "program-1", "adult", 9, "staff-1"), complete, "completed learner locked");
  assert.equal(
    assessmentChangeBlocked(complete, "program-1"),
    "Reopen confirmed completions before changing the assessment.",
  );
  assert.equal(defineClassAssessment(complete, "program-1", { ...quiz, passing: 5 }, "staff-1"), complete);
  assert.deepEqual(restoreState(JSON.stringify(complete)).classInstruction, complete.classInstruction);
});

test("site evidence counts the pilot Class and Program Classes at the same site together", async () => {
  const { enrolledPeople } = await import("./state.ts");
  const seed = setup();
  const pilotRoster = enrolledPeople(seed).length;
  const pilot = classEvidence(seed, new Set(["center"]));
  assert.equal(pilot.classes, 1);
  assert.equal(pilot.enrolled, pilotRoster);
  assert.equal(pilot.expected, pilotRoster * 3);
  // The pilot's existing session attendance and a Program Class hosted at the center both count.
  const centerClass = {
    ...seed.programPlans[0]!,
    id: "program-3",
    classRecords: seed.programPlans[0]!.classRecords.map((record) => ({
      ...record,
      id: "program-3",
      deployment: { ...record.deployment, site: undefined, facultyId: "teacher" },
    })),
  };
  const state = {
    ...seed,
    classInstruction: {
      ...seed.classInstruction,
      digital: { attendance: { m1: { alex: "present" as const }, m2: { alex: "absent" as const } }, completions: {} },
    },
    programPlans: [...seed.programPlans, centerClass],
    personalLearning: { ...seed.personalLearning, adult: { ...seed.personalLearning.adult, "program-3": [] } },
  };
  const center = classEvidence(state, new Set(["center"]));
  assert.equal(center.classes, 2);
  assert.equal(center.enrolled, pilotRoster + 1);
  assert.equal(center.attendanceRecords, 2);
  assert.equal(center.attended, 1);
  assert.equal(center.expected, pilotRoster * 3 + 1);
  assert.equal(classEvidence(state, new Set(["site-1"])).classes, 2, "Harbor counts only its own Classes");
});

test("the pilot Class keeps session attendance in its Class records and migrates older saves", () => {
  const seed = initialState();
  assert.equal(attendanceCells(seed)["alex:m1"], "present", "seeded attendance lives in the Class records");
  assert.equal(recordClassAttendance(seed, "digital", "m3", "alex", "present", "staff-1"), seed, "not the lead");
  assert.equal(recordClassAttendance(seed, "digital", "m9", "alex", "present", "teacher"), seed, "unknown meeting");
  assert.equal(recordClassAttendance(seed, "digital", "m3", "nobody", "present", "teacher"), seed, "not enrolled");
  const recorded = recordClassAttendance(seed, "digital", "m3", "alex", "late", "teacher");
  assert.equal(attendanceCells(recorded)["alex:m3"], "late");
  assert.deepEqual(restoreState(JSON.stringify(recorded)).classInstruction.digital, recorded.classInstruction.digital);
  assert.equal(
    setClassCompletion(recorded, "digital", "alex", true, "teacher", { at }),
    recorded,
    "pilot completion is separate",
  );
  // An older save with top-level attendance and no Class records.
  const { classInstruction: _records, ...legacy } = recorded;
  const migrated = restoreState(
    JSON.stringify({ ...legacy, attendance: { "alex:m3": "absent", "ghost:m3": "present" } }),
  );
  assert.equal(attendanceCells(migrated)["alex:m3"], "absent");
  assert.equal(attendanceCells(migrated)["alex:m1"], "present", "seed cells are kept beneath the saved ones");
  assert.equal(attendanceCells(migrated)["ghost:m3"], undefined, "unknown learners are dropped");
});

test("site staff register a created learner who then attends, completes and is recognized", async () => {
  const { createLearnerAccount } = await import("./learner-account-state.ts");
  const base = setup();
  const state = {
    ...base,
    learnerAccounts: createLearnerAccount(
      [],
      { firstName: "Rosa", lastName: "Alvarez", email: "rosa@example.org" },
      "org-1",
    ),
  };
  const registered = registerLearnerForClass(state, "program-1", "learner-1");
  assert.equal(registered.message, "Registered.");
  assert.ok(classRoster(registered.state, "program-1").some((row) => row.name === "Rosa Alvarez"));
  assert.equal(registerLearnerForClass(registered.state, "program-1", "learner-1").state, registered.state);
  assert.deepEqual(
    restoreState(JSON.stringify(registered.state)).personalLearning["learner-1"],
    registered.state.personalLearning["learner-1"],
    "a created learner's placements persist",
  );
  assert.equal(
    registerLearnerForClass(state, "program-1", "learner-9").message,
    "Choose a learner and a Program Class.",
  );
  const full = {
    ...state,
    programPlans: state.programPlans.map((plan) =>
      plan.id === "program-2"
        ? {
            ...plan,
            classRecords: plan.classRecords.map((record) => ({
              ...record,
              deployment: { ...record.deployment, capacity: 1 },
            })),
          }
        : plan,
    ),
  };
  assert.equal(
    registerLearnerForClass(full, "program-2", "learner-1").message,
    "This Class is full. Join the waitlist to be offered a seat.",
  );
  const fullOpen = {
    ...registered.state,
    learnerAccounts: createLearnerAccount(
      registered.state.learnerAccounts,
      {
        firstName: "Noah",
        lastName: "Bennett",
        email: "",
      },
      "org-1",
    ),
    programPlans: registered.state.programPlans.map((plan) =>
      plan.id === "program-1"
        ? {
            ...plan,
            classRecords: plan.classRecords.map((record) => ({
              ...record,
              deployment: { ...record.deployment, capacity: classRoster(registered.state, "program-1").length },
            })),
          }
        : plan,
    ),
  };
  const waiting = registerLearnerForClass(fullOpen, "program-1", "learner-2", true);
  assert.equal(waiting.message, "Joined the waitlist.");
  assert.deepEqual(classWaitlist(waiting.state, "program-1"), ["learner-2"]);
  assert.equal(Object.hasOwn(waiting.state.personalLearning["learner-2"] ?? {}, "program-1"), false);
  assert.equal(registerLearnerForClass(waiting.state, "program-1", "learner-2", true).state, waiting.state);
  assert.deepEqual(classWaitlist(restoreState(JSON.stringify(waiting.state)), "program-1"), ["learner-2"]);
  const attended = recordClassAttendance(registered.state, "program-1", "session-1", "learner-1", "present", "staff-1");
  const complete = setClassCompletion(attended, "program-1", "learner-1", true, "staff-1", { at });
  assert.equal(learnerCompletion(complete, "program-1", "learner-1"), true);
  assert.equal(
    classCompletionCredentials(complete, "learner-1")[0]?.title,
    "Money matters · Certificate of completion",
  );
  assert.deepEqual(classCompletionCredentials(complete, "adult"), [], "other learners are not credited");
});
