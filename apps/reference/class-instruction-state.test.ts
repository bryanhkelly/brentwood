import assert from "node:assert/strict";
import test from "node:test";
import {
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
  restoreClassInstruction,
  setClassCompletion,
} from "./class-instruction-state.ts";
import { createOrganization, createSite } from "./institution-state.ts";
import { restoreProgramPlan } from "./program-plan-state.ts";
import { inviteStaff, transitionStaff } from "./staff-state.ts";
import { initialState, restoreState, type PilotState } from "./state.ts";
import { publishCurriculum } from "../../src/reference/fixtures/curriculum-state.ts";
import { visibleCredentialRecords } from "./record-access.ts";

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
    createOrganization(initialState().institutions, { name: "Harbor", kind: "Nonprofit learning organization" }),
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
  assert.equal(setClassCompletion(state, "program-1", "adult", true, "staff-1"), state, "no attendance yet");
  const absent = recordClassAttendance(state, "program-1", "session-1", "adult", "absent", "staff-1");
  assert.equal(setClassCompletion(absent, "program-1", "adult", true, "staff-1"), absent);
  const late = recordClassAttendance(absent, "program-1", "session-1", "adult", "late", "staff-1");
  const complete = setClassCompletion(late, "program-1", "adult", true, "staff-1");
  assert.equal(learnerCompletion(complete, "program-1", "adult"), true);
  assert.equal(learnerCompletion(complete, "program-1", "olderAdult"), false);
  assert.equal(recordClassAttendance(complete, "program-1", "session-1", "adult", null, "staff-1"), complete);
  const restored = restoreState(JSON.stringify(complete));
  assert.deepEqual(restored.classInstruction, complete.classInstruction);
  const reopened = setClassCompletion(complete, "program-1", "adult", false, "staff-1");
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
  const complete = setClassCompletion(attended, "program-1", "adult", true, "staff-1");
  assert.deepEqual(classEvidenceFacts(complete, harbor).slice(2), [
    { label: "Session attendance", value: "1 of 2 recorded attended" },
    { label: "Completions", value: "1" },
  ]);
  assert.equal(classEvidenceFacts(complete, new Set(["center"]))[0]?.value, "0", "other sites are unaffected");
  const [credential] = classCompletionCredentials(complete, "adult");
  assert.equal(credential?.title, "Money matters · Certificate of completion");
  assert.equal(credential?.issuer, "Harbor");
  assert.deepEqual(classCompletionCredentials(complete, "olderAdult"), []);
  assert.ok(visibleCredentialRecords(complete, "adult").some((row) => row.id === "class-completion-program-1"));
  const reopened = setClassCompletion(complete, "program-1", "adult", false, "staff-1");
  assert.equal(
    visibleCredentialRecords(reopened, "adult").some((row) => row.id === "class-completion-program-1"),
    false,
    "reopening the completion withdraws the credential",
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
  const complete = setClassCompletion(both, "program-1", "adult", true, "staff-1");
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
