import assert from "node:assert/strict";
import { test } from "node:test";
import { restoreStudioDraft, type ProgramStudioDraft } from "../../src/reference/fixtures/program-studio-draft.ts";
import { prepareStudioPlan } from "./program-studio-handoff.ts";
import { restoreProgramPlan } from "./program-plan-state.ts";
import { writeWorkDraft, restoreWorkDrafts } from "./work-drafts.ts";

const design: ProgramStudioDraft = {
  current: "publish",
  complete: ["start", "audience", "outcomes", "rules", "calendar", "admission", "pricing", "website", "review"],
  start: { blueprintId: null, title: "Digital foundations", description: "Practice digital skills." },
  audience: {
    audience: "adults",
    minorBasis: "age",
    minorBands: [],
    adultBands: ["adult_core"],
    customMinAge: "",
    customMaxAge: "",
    ageMeasuredOn: "program_start",
    ageCutoffDate: "",
    familyParticipation: "none",
    ageExceptionsAllowed: false,
  },
  outcomes: { isCredit: false, isCertificate: false, credentials: [] },
  rules: {
    attendanceStyle: "per_session",
    minimumAttendancePercent: "",
    minimumSeatHours: "",
    assessmentRequired: false,
    eligibility: [],
    learnersPerAdult: "",
    curriculumApprovalRequired: false,
  },
  calendar: {
    startsOn: "2027-01-05",
    endsOn: "2027-01-05",
    ongoing: false,
    reviewOn: "",
    calendarSource: "own",
    academicYearId: "",
    dates: [],
    pattern: "one_time",
    daysOfWeek: [],
    startTime: "10:00",
    endTime: "11:00",
    timezone: "America/Los_Angeles",
    deliveryMode: "onsite",
    onsiteDaysPerWeek: "",
    onsiteSupervised: false,
    siteId: "center",
  },
  admission: {
    admission: "direct",
    commitment: "full_program",
    capacity: "20",
    waitlist: false,
    familyEnrollment: false,
    registrationWindows: [],
  },
  pricing: {
    priceModel: "free",
    amount: "",
    currency: "USD",
    billingInterval: "",
    refundPolicy: "",
    refundTerms: "",
    fundingSources: [],
  },
  website: {
    headline: "Practice digital skills",
    summary: "Learn together.",
    highlights: [],
    sections: [],
    questions: [],
  },
  review: { jurisdictionId: "", confirmed: true },
};

test("Studio draft round trips through the scoped reference draft store and rejects malformed snapshots", () => {
  const encoded = JSON.stringify(design);
  const key = "siteHome:program-studio:community:siteHome";
  const drafts = writeWorkDraft({}, key, { studio: encoded });
  assert.deepEqual(restoreStudioDraft(restoreWorkDrafts(drafts)[key]?.studio), design);
  assert.equal(
    restoreStudioDraft(JSON.stringify({ ...design, website: { ...design.website, sections: [null] } })),
    undefined,
  );
  assert.equal(
    restoreStudioDraft(JSON.stringify({ ...design, audience: { ...design.audience, audience: "unknown" } })),
    undefined,
  );
  assert.deepEqual(writeWorkDraft({}, "siteHome:program-studio:community:invalid/actor", { studio: encoded }), {});
});

test("reviewed compatible design creates an unpublished shared program plan and retains the evidence", () => {
  const result = prepareStudioPlan(design, [{ id: "community" }], []);
  assert.ok("plan" in result);
  assert.equal(result.plan.profile, "workshop");
  assert.equal(result.plan.classRecord, undefined);
  const plan = restoreProgramPlan({ ...result.plan, studioDesign: JSON.stringify(design) });
  assert.deepEqual(restoreStudioDraft(plan?.studioDesign), design);
  assert.ok("reason" in prepareStudioPlan(design, [], []));
  assert.ok("reason" in prepareStudioPlan(design, [{ id: "community" }, { id: "org-1" }], []));
  assert.ok(
    "reason" in
      prepareStudioPlan(
        { ...design, admission: { ...design.admission, admission: "invitation" } },
        [{ id: "community" }],
        [],
      ),
  );
  assert.ok(
    "reason" in
      prepareStudioPlan({ ...design, audience: { ...design.audience, audience: "minors" } }, [{ id: "community" }], []),
  );
});
