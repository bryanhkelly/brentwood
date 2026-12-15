import assert from "node:assert/strict";
import test from "node:test";
import {
  registerLearnerForClass,
  attendanceCells,
  classEvidence,
  assessmentChangeBlocked,
  defineClassAssessment,
  recordClassScore,
  classFull,
  classWaitlist,
  joinClassWaitlist,
  leaveClassWaitlist,
  acceptSeatOffer,
  classSeatOffers,
  declineSeatOffer,
  offerWaitlistSeats,
  substituteInstructor,
  canInstruct,
  addClassSession,
  cancelClassSession,
  classSessions,
  scheduleChangeBlocked,
  classCompletionCredentials,
  classEvidenceFacts,
  classRoster,
  completionEligible,
  learnerCompletion,
  recordClassAttendance,
  learnerCompletionHistory,
  restoreClassInstruction,
  setClassCompletion,
} from "./class-instruction-state.ts";
import { createOrganization, createSite } from "./institution-state.ts";
import { restoreProgramPlan } from "./program-plan-state.ts";
import { inviteStaff, transitionStaff } from "./staff-state.ts";
import { initialState, restoreState, type PilotState } from "./state.ts";
import { createAuthoredCourse, publishCurriculum } from "../../src/reference/fixtures/curriculum-state.ts";
import { credentialInForce, visibleCredentialRecords } from "./record-access.ts";

const at = "2026-12-14T18:00:00.000Z";

function harborClass(id: string, title: string): PilotState["programPlans"][number] {
  return {
    ...restoreProgramPlan({
      id,
      organizationId: "org-1",
      title,
      description: "Plan a budget",
      audience: "Adults",
      profile: "workshop",
      delivery: "Online",
      notes: "",
    })!,
    classRecord: {
      courseId: "course-1",
      curriculumVersion: 1,
      classCurriculumVersion: 1,
      deployment: { delivery: "digital", capacity: 12, facultyId: "staff-1", notes: "", site: "site-1" },
      schedule: { date: "2026-12-19", start: "18:00", end: "19:30" },
      published: true,
      registrationOpen: true,
    },
  };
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
  // Harbor's own published curriculum: a Harbor Program's Class cannot use another organization's course.
  const harborCourse = createAuthoredCourse([], {
    code: "FIN-110",
    title: "Harbor Financial Basics",
    subject: "Financial literacy",
    organizationId: "org-1",
  })!;
  return {
    ...seed,
    curriculum: publishCurriculum(seed.curriculum),
    authoredCourses: [{ ...harborCourse, curriculum: publishCurriculum(seed.curriculum) }],
    institutions,
    staffInvitations,
    programPlans: [harborClass("program-1", "Money matters"), harborClass("program-2", "Money matters · Spring")],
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

test("full Classes reject registration, keep an ordered waitlist and promote on withdrawal", async () => {
  const { executeCommand } = await import("./interaction-contract.ts");
  const { enrollmentOperations } = await import("./enrollment-operations.ts");
  const { referenceOfferings, programRegistrationCount, programSeatsTaken } = await import("./reference-offerings.ts");
  const { notificationItems } = await import("./notification-state.ts");
  const base = setup();
  // program-2 seats one learner; Evelyn already holds it.
  const state = {
    ...base,
    programPlans: base.programPlans.map((plan) =>
      plan.id === "program-2"
        ? {
            ...plan,
            classRecord: { ...plan.classRecord!, deployment: { ...plan.classRecord!.deployment, capacity: 1 } },
          }
        : plan,
    ),
  };
  assert.equal(classFull(state, "program-2"), true);
  const rejected = executeCommand(
    enrollmentOperations.registerDirect,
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
      enrollmentOperations.registerDirect,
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
  assert.equal(swapped.programPlans[0]?.classRecord?.deployment.facultyId, "staff-2");
  assert.equal(canInstruct(swapped, "program-1", "staff-1"), false);
  assert.equal(canInstruct(swapped, "program-1", "staff-2"), true);
  assert.equal(swapped.classInstruction["program-1"]?.attendance["session-1"]?.adult, "present", "history kept");
  assert.deepEqual(swapped.classInstruction["program-1"]?.instructorChanges, [{ from: "staff-1", to: "staff-2" }]);
  assert.equal(swapped.programPlans[1]?.classRecord?.deployment.facultyId, "staff-1", "other cohort unchanged");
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
    classRecord: {
      ...seed.programPlans[0]!.classRecord!,
      deployment: { ...seed.programPlans[0]!.classRecord!.deployment, site: undefined, facultyId: "teacher" },
    },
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
    learnerAccounts: createLearnerAccount([], { firstName: "Rosa", lastName: "Alvarez", email: "rosa@example.org" }),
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
            classRecord: { ...plan.classRecord!, deployment: { ...plan.classRecord!.deployment, capacity: 1 } },
          }
        : plan,
    ),
  };
  assert.equal(
    registerLearnerForClass(full, "program-2", "learner-1").message,
    "This Class is full. Join the waitlist to be offered a seat.",
  );
  const attended = recordClassAttendance(registered.state, "program-1", "session-1", "learner-1", "present", "staff-1");
  const complete = setClassCompletion(attended, "program-1", "learner-1", true, "staff-1", { at });
  assert.equal(learnerCompletion(complete, "program-1", "learner-1"), true);
  assert.equal(
    classCompletionCredentials(complete, "learner-1")[0]?.title,
    "Money matters · Certificate of completion",
  );
  assert.deepEqual(classCompletionCredentials(complete, "adult"), [], "other learners are not credited");
});

test("a duplicate learner record merges into the kept record with its Class records", async () => {
  const { createLearnerAccount } = await import("./learner-account-state.ts");
  const { learnerMergeBlocker, mergeLearnerRecords } = await import("./state.ts");
  const base = setup();
  const accounts = createLearnerAccount(
    createLearnerAccount([], { firstName: "Rosa", lastName: "Alvarez", email: "rosa@example.org" }),
    { firstName: "Rosa", lastName: "Alvarez", email: "r.alvarez@example.org" },
  );
  const state = { ...base, learnerAccounts: accounts };
  // The duplicate attended and completed program-1; the kept record is registered in program-2.
  const kept = registerLearnerForClass(state, "program-2", "learner-1").state;
  const registered = registerLearnerForClass(kept, "program-1", "learner-2").state;
  const attended = recordClassAttendance(registered, "program-1", "session-1", "learner-2", "present", "staff-1");
  const complete = setClassCompletion(attended, "program-1", "learner-2", true, "staff-1", { at });
  assert.equal(learnerMergeBlocker(complete, "learner-1", "learner-1"), "Choose another learner record to merge.");
  assert.equal(mergeLearnerRecords(complete, "learner-1", "learner-9"), complete);
  const conflict = registerLearnerForClass(complete, "program-1", "learner-1").state;
  assert.equal(
    learnerMergeBlocker(conflict, "learner-1", "learner-2"),
    "Both records hold a place in the same Class. Withdraw one of the places before merging.",
  );
  assert.equal(mergeLearnerRecords(conflict, "learner-1", "learner-2"), conflict);

  const merged = mergeLearnerRecords(complete, "learner-1", "learner-2");
  assert.deepEqual(
    merged.learnerAccounts.map((row) => [row.id, row.mergedFrom?.map((item) => item.email)]),
    [["learner-1", ["r.alvarez@example.org"]]],
  );
  assert.deepEqual(Object.keys(merged.personalLearning["learner-1"] ?? {}).sort(), ["program-1", "program-2"]);
  assert.equal(merged.personalLearning["learner-2"], undefined);
  assert.equal(merged.classInstruction["program-1"]?.attendance["session-1"]?.["learner-1"], "present");
  assert.equal(learnerCompletion(merged, "program-1", "learner-1"), true);
  assert.deepEqual(
    merged.classInstruction["program-1"]?.completionHistory?.map((row) => row.learnerId),
    ["learner-1"],
  );
  assert.equal(
    classCompletionCredentials(merged, "learner-1")[0]?.title,
    "Money matters · Certificate of completion",
    "the certificate follows the kept record",
  );
  assert.deepEqual(classCompletionCredentials(merged, "learner-2"), []);
  assert.deepEqual(
    classRoster(merged, "program-1")
      .map((row) => row.id)
      .filter((id) => id.startsWith("learner-")),
    ["learner-1"],
  );
  // The merge persists, and the retired id is not issued again.
  const restored = restoreState(JSON.stringify(merged));
  assert.deepEqual(restored.learnerAccounts, merged.learnerAccounts);
  assert.deepEqual(restored.personalLearning["learner-1"], merged.personalLearning["learner-1"]);
  assert.equal(learnerCompletion(restored, "program-1", "learner-1"), true);
  assert.equal(
    createLearnerAccount(merged.learnerAccounts, { firstName: "Ana", lastName: "Silva", email: "ana@example.org" }).at(
      -1,
    )?.id,
    "learner-3",
  );
});

test("a created learner's record belongs to the sites of their Classes", async () => {
  const { createLearnerAccount } = await import("./learner-account-state.ts");
  const { learnerRecordSites } = await import("./state.ts");
  const state = {
    ...setup(),
    learnerAccounts: createLearnerAccount([], { firstName: "Rosa", lastName: "Alvarez", email: "rosa@example.org" }),
  };
  assert.deepEqual(learnerRecordSites(state, "learner-1"), ["center"], "a community sign-up without Classes");
  const registered = registerLearnerForClass(state, "program-1", "learner-1").state;
  assert.deepEqual(learnerRecordSites(registered, "learner-1"), ["site-1"]);
});

test("personal Class transfer promotes the source waitlist and preserves held destination seats", async () => {
  const { executeCommand } = await import("./interaction-contract.ts");
  const { personalEnrollmentOperations } = await import("./personal-enrollment-operations.ts");
  const { personalReferenceOfferings } = await import("./reference-offerings.ts");
  const base = setup();
  const state = {
    ...base,
    programPlans: base.programPlans.map((plan) =>
      plan.id === "program-2"
        ? {
            ...plan,
            classRecord: { ...plan.classRecord!, deployment: { ...plan.classRecord!.deployment, capacity: 1 } },
          }
        : plan,
    ),
  };
  const waiting = joinClassWaitlist(state, "program-2", "dashboard");
  assert.deepEqual(classWaitlist(waiting, "program-2"), ["dashboard"]);
  const context = { offerings: personalReferenceOfferings(waiting) };
  const result = executeCommand(
    personalEnrollmentOperations.transfer,
    waiting,
    { owner: "olderAdult", offeringId: "program-2", toOfferingId: "demo-ira-rollovers" },
    context,
  );
  assert.equal(result.status, "applied");
  assert.equal(Object.hasOwn(result.state.personalLearning.olderAdult ?? {}, "program-2"), false);
  assert.deepEqual(classSeatOffers(result.state, "program-2"), ["dashboard"]);
  assert.deepEqual(classWaitlist(result.state, "program-2"), []);
  const blocked = executeCommand(
    personalEnrollmentOperations.transfer,
    result.state,
    { owner: "adult", offeringId: "program-1", toOfferingId: "program-2" },
    { offerings: personalReferenceOfferings(result.state) },
  );
  assert.equal(blocked.status, "rejected");
  assert.equal(blocked.state, result.state);
});

test("seat commands preserve ordered offers, reject invalid claims and report replay", async () => {
  const { executeCommand } = await import("./interaction-contract.ts");
  const { seatOperations } = await import("./seat-operations.ts");
  const base = setup();
  const state = {
    ...base,
    programPlans: base.programPlans.map((plan) =>
      plan.id === "program-2"
        ? {
            ...plan,
            classRecord: { ...plan.classRecord!, deployment: { ...plan.classRecord!.deployment, capacity: 1 } },
          }
        : plan,
    ),
  };
  const adult = { classId: "program-2", learnerId: "adult" };
  const student = { classId: "program-2", learnerId: "dashboard" };
  const rejected = executeCommand(seatOperations.accept, state, adult, undefined);
  assert.equal(rejected.status, "rejected");
  assert.equal(rejected.state, state);
  const joined = executeCommand(seatOperations.join, state, adult, undefined);
  assert.equal(joined.status, "applied");
  assert.equal(executeCommand(seatOperations.join, joined.state, adult, undefined).status, "unchanged");
  const second = executeCommand(seatOperations.join, joined.state, student, undefined);
  assert.deepEqual(classWaitlist(second.state, adult.classId), ["adult", "dashboard"]);
  const { "program-2": _left, ...remaining } = second.state.personalLearning.olderAdult!;
  const held = offerWaitlistSeats(
    { ...second.state, personalLearning: { ...second.state.personalLearning, olderAdult: remaining } },
    adult.classId,
  );
  assert.deepEqual(classSeatOffers(held, adult.classId), ["adult"]);
  assert.equal(executeCommand(seatOperations.leave, held, adult, undefined).status, "rejected");
  const declined = executeCommand(seatOperations.decline, held, adult, undefined);
  assert.equal(declined.status, "applied");
  assert.deepEqual(classSeatOffers(declined.state, adult.classId), ["dashboard"]);
  const claimed = executeCommand(seatOperations.accept, declined.state, student, undefined);
  assert.equal(claimed.status, "applied");
  assert.ok(Object.hasOwn(claimed.state.ecosystem, adult.classId));
  assert.equal(executeCommand(seatOperations.accept, claimed.state, student, undefined).status, "unchanged");
});

test("registered instruction commands preserve instructor authority and completion evidence", async () => {
  const { classInstructionOperations: operations } = await import("./class-instruction-operations.ts");
  const { executeCommand } = await import("./interaction-contract.ts");
  const state = setup();
  const input = { classId: "program-1", actorId: "staff-1", learnerId: "adult" };
  const attendance = { ...input, sessionId: "session-1", code: "present" } as const;
  const rejected = executeCommand(
    operations.recordAttendance,
    state,
    { ...attendance, actorId: "teacher" },
    undefined,
  );
  assert.equal(rejected.status, "rejected");
  assert.equal(rejected.state, state);
  const early = executeCommand(operations.confirmCompletion, state, { ...input, at }, undefined);
  assert.equal(early.status, "rejected");
  const attended = executeCommand(operations.recordAttendance, state, attendance, undefined);
  assert.equal(attended.status, "applied");
  const confirmed = executeCommand(operations.confirmCompletion, attended.state, { ...input, at }, undefined);
  assert.equal(confirmed.status, "applied");
  const blocked = executeCommand(
    operations.clearAttendance,
    confirmed.state,
    { ...input, sessionId: "session-1" },
    undefined,
  );
  assert.equal(blocked.status, "rejected");
  assert.equal(blocked.state, confirmed.state);
  const reopened = executeCommand(
    operations.reopenCompletion,
    confirmed.state,
    { ...input, at, reason: "Correct recorded evidence" },
    undefined,
  );
  assert.equal(reopened.status, "applied");
  assert.equal(learnerCompletion(reopened.state, input.classId, input.learnerId), false);
  assert.equal(learnerCompletionHistory(reopened.state, input.classId, input.learnerId).length, 2);
});
