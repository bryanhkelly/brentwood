import { formatDate } from "../../components/ui/format-date";
import { useEffect, useMemo, useState } from "react";
import type { ProgramStudioDraft } from "./program-studio-draft";
import {
  ProgramStudioPage,
  type AdministrationFormState,
  type ProgramAudienceBand,
  type ProgramAdmissionDraft,
  type ProgramAudienceDraft,
  type ProgramCalendarDraft,
  type ProgramCredentialTypeOption,
  type ProgramOutcomesDraft,
  type ProgramPricingDraft,
  type ProgramReviewDraft,
  type ProgramRulesDraft,
  type ProgramStartDraft,
  type ProgramStudioAudienceStep,
  type ProgramStudioBlueprint,
  type ProgramStudioObligation,
  type ProgramStudioPublishAction,
  type ProgramStudioReviewSection,
  type ProgramStudioPageProps,
  type ProgramStudioStep,
  type ProgramStudioWebsiteClaim,
  type ProgramStudioWebsiteFact,
  type ProgramWebsiteDraft,
} from "../../index";

type Command = AdministrationFormState<ProgramStartDraft>["command"];

/** The audience bands the host's catalog offers. */
export const programAudienceBands: readonly ProgramAudienceBand[] = [
  { key: "grade_pre_k", audience: "minors", basis: "grade", label: "Pre-K", minAge: 3, maxAge: 5 },
  { key: "grade_k_2", audience: "minors", basis: "grade", label: "Grades K–2", minAge: 4, maxAge: 9 },
  { key: "grade_3_5", audience: "minors", basis: "grade", label: "Grades 3–5", minAge: 7, maxAge: 12 },
  { key: "grade_6_8", audience: "minors", basis: "grade", label: "Grades 6–8", minAge: 10, maxAge: 15 },
  { key: "grade_9_12", audience: "minors", basis: "grade", label: "Grades 9–12", minAge: 13, maxAge: 19 },
  { key: "age_0_4", audience: "minors", basis: "age", label: "Ages 0–4", minAge: 0, maxAge: 4 },
  { key: "age_5_7", audience: "minors", basis: "age", label: "Ages 5–7", minAge: 5, maxAge: 7 },
  { key: "age_8_10", audience: "minors", basis: "age", label: "Ages 8–10", minAge: 8, maxAge: 10 },
  { key: "age_11_13", audience: "minors", basis: "age", label: "Ages 11–13", minAge: 11, maxAge: 13 },
  { key: "age_14_17", audience: "minors", basis: "age", label: "Ages 14–17", minAge: 14, maxAge: 17 },
  { key: "adult_early", audience: "adults", basis: null, label: "Young adults", minAge: 18, maxAge: 24 },
  { key: "adult_core", audience: "adults", basis: null, label: "Adults", minAge: 25, maxAge: 54 },
  { key: "adult_older", audience: "adults", basis: null, label: "Older adults", minAge: 55, maxAge: 64 },
  { key: "adult_senior", audience: "adults", basis: null, label: "Seniors", minAge: 65, maxAge: null },
];

const credential = (
  key: string,
  outcome: "credit" | "certificate",
  label: string,
  needs: Partial<Omit<ProgramCredentialTypeOption, "key" | "outcome" | "label">> = {},
): ProgramCredentialTypeOption => ({
  key,
  outcome,
  label,
  requiresIssuer: false,
  requiresUnits: false,
  requiresContactHours: false,
  requiresCertifyingBody: false,
  requiresExamName: false,
  requiresCompletionRule: false,
  requiresCredit: false,
  ...needs,
});

export const programCredentialTypes: readonly ProgramCredentialTypeOption[] = [
  credential("high_school", "credit", "High school credit", { requiresIssuer: true, requiresUnits: true }),
  credential("college", "credit", "College credit", { requiresIssuer: true, requiresUnits: true }),
  credential("dual_credit", "credit", "Dual credit", { requiresIssuer: true, requiresUnits: true }),
  credential("ceu", "credit", "Continuing education units", { requiresIssuer: true, requiresContactHours: true }),
  credential("completion_certificate", "certificate", "Certificate of completion", { requiresCompletionRule: true }),
  credential("participation_certificate", "certificate", "Certificate of participation"),
  credential("industry_certification_prep", "certificate", "Industry certification preparation", {
    requiresCertifyingBody: true,
    requiresExamName: true,
  }),
  credential("badge", "certificate", "Digital badge"),
  credential("diploma", "certificate", "Diploma", { requiresIssuer: true, requiresCredit: true }),
  credential("equivalency_exam_prep", "certificate", "Equivalency exam preparation", { requiresExamName: true }),
];

export const programUnitTypes = [
  { value: "carnegie_unit", label: "Carnegie units" },
  { value: "semester_hour", label: "Semester hours" },
  { value: "quarter_hour", label: "Quarter hours" },
  { value: "ceu", label: "CEUs" },
] as const;

export const programBlueprints: readonly ProgramStudioBlueprint[] = [
  {
    id: "bp-after-school",
    title: "After-school enrichment",
    summary: "Grades K–8, families may attend, no credit.",
    owner: "Becomuna",
  },
  {
    id: "bp-high-school-credit",
    title: "High school credit course",
    summary: "Grades 9–12 for high school credit.",
    owner: "Becomuna",
  },
  {
    id: "bp-adult-workforce",
    title: "Adult workforce training",
    summary: "Adults, with a certificate of completion.",
    owner: "Harbor Learning Network",
  },
];

const blueprintAudience: Record<string, Partial<ProgramAudienceDraft>> = {
  "bp-after-school": {
    audience: "minors",
    minorBasis: "grade",
    minorBands: ["grade_k_2", "grade_3_5", "grade_6_8"],
    familyParticipation: "guardian_may_attend",
  },
  "bp-high-school-credit": { audience: "minors", minorBasis: "grade", minorBands: ["grade_9_12"] },
  "bp-adult-workforce": { audience: "adults", adultBands: ["adult_early", "adult_core", "adult_older"] },
};

const emptyAudience: ProgramAudienceDraft = {
  audience: "minors",
  minorBasis: "grade",
  minorBands: [],
  adultBands: [],
  customMinAge: "",
  customMaxAge: "",
  ageMeasuredOn: "program_start",
  ageCutoffDate: "",
  familyParticipation: "none",
  ageExceptionsAllowed: false,
};

/** Further enrollment conditions the host offers, and how each may be checked. */
export const programEligibilityKinds = [
  { value: "residency", label: "Where the learner lives" },
  { value: "prerequisite", label: "A prerequisite" },
  { value: "membership", label: "Membership" },
  { value: "income", label: "Household income" },
  { value: "other", label: "Something else" },
] as const;

export const programVerifications = [
  { value: "self_attested", label: "The family says so" },
  { value: "document", label: "A document is checked" },
  { value: "staff_review", label: "Staff review it" },
] as const;

export const emptyProgramRules: ProgramRulesDraft = {
  attendanceStyle: "",
  minimumAttendancePercent: "",
  minimumSeatHours: "",
  assessmentRequired: false,
  eligibility: [],
  learnersPerAdult: "",
  curriculumApprovalRequired: false,
};

/** Rules answered for an after-school program, with two further enrollment conditions. */
export const filledProgramRules: ProgramRulesDraft = {
  attendanceStyle: "daily_sign_in_out",
  minimumAttendancePercent: "80",
  minimumSeatHours: "",
  assessmentRequired: false,
  eligibility: [
    {
      kind: "residency",
      description: "Lives in the Riverbend school district.",
      verification: "document",
    },
    {
      kind: "prerequisite",
      description: "Finished Riverbend Explorers: First Steps.",
      verification: "staff_review",
    },
  ],
  learnersPerAdult: "12",
  curriculumApprovalRequired: true,
};

/** The organization's academic years, labelled with their dates. */
export const programAcademicYears = [
  { value: "ay-2027", label: "2027–28 school year (Aug 23, 2027 – Jun 2, 2028)" },
  { value: "ay-2028", label: "2028–29 school year (Aug 21, 2028 – May 31, 2029)" },
] as const;

/** Terms and closures each academic year brings with it. */
export const programAdoptedDates: Record<
  string,
  readonly { name: string; kind: string; startsOn: string; endsOn: string }[]
> = {
  "ay-2027": [
    { name: "Fall term", kind: "Term", startsOn: "2027-08-23", endsOn: "2027-12-17" },
    { name: "Thanksgiving break", kind: "Closure", startsOn: "2027-11-24", endsOn: "2027-11-26" },
    { name: "Spring term", kind: "Term", startsOn: "2028-01-05", endsOn: "2028-06-02" },
  ],
  "ay-2028": [
    { name: "Fall term", kind: "Term", startsOn: "2028-08-21", endsOn: "2028-12-15" },
    { name: "Spring term", kind: "Term", startsOn: "2029-01-08", endsOn: "2029-05-31" },
  ],
};

export const programDateKinds = [
  { value: "term", label: "Term" },
  { value: "closure", label: "Closure" },
  { value: "key_date", label: "Key date" },
] as const;

export const programPatterns = [
  { value: "weekly", label: "Weekly" },
  { value: "daily", label: "Every day" },
  { value: "intensive", label: "Intensive, over a few days" },
  { value: "one_time", label: "One time" },
  { value: "self_paced", label: "Self-paced" },
] as const;

export const programWeekdays = [
  { value: "monday", label: "Monday" },
  { value: "tuesday", label: "Tuesday" },
  { value: "wednesday", label: "Wednesday" },
  { value: "thursday", label: "Thursday" },
  { value: "friday", label: "Friday" },
  { value: "saturday", label: "Saturday" },
  { value: "sunday", label: "Sunday" },
] as const;

export const programDeliveryModes = [
  { value: "onsite", label: "On site" },
  { value: "online_live", label: "Online, live" },
  { value: "self_paced", label: "Online, self-paced" },
  { value: "blended", label: "Blended" },
  { value: "facilitated", label: "Facilitated at a partner site" },
] as const;

export const programSites = [
  { value: "site-riverbend-main", label: "Riverbend Learning Center, Main Street" },
  { value: "site-riverbend-north", label: "Riverbend Learning Center, North Campus" },
] as const;

export const programTimezones = [
  { value: "America/New_York", label: "Eastern time" },
  { value: "America/Chicago", label: "Central time" },
  { value: "America/Denver", label: "Mountain time" },
  { value: "America/Los_Angeles", label: "Pacific time" },
] as const;

export const emptyProgramCalendar: ProgramCalendarDraft = {
  startsOn: "",
  endsOn: "",
  ongoing: false,
  reviewOn: "",
  calendarSource: "own",
  academicYearId: "",
  dates: [],
  pattern: "",
  daysOfWeek: [],
  startTime: "",
  endTime: "",
  timezone: "",
  deliveryMode: "",
  onsiteDaysPerWeek: "",
  onsiteSupervised: false,
  siteId: "",
};

/** An after-school program that follows the school year, meets twice a week and keeps two dates of its own. */
export const filledProgramCalendar: ProgramCalendarDraft = {
  startsOn: "2027-09-07",
  endsOn: "2028-05-26",
  ongoing: false,
  reviewOn: "",
  calendarSource: "academic_year",
  academicYearId: "ay-2027",
  dates: [
    { kind: "key_date", name: "Family science night", startsOn: "2027-10-14", endsOn: "" },
    { kind: "closure", name: "Staff training day", startsOn: "2028-02-11", endsOn: "" },
  ],
  pattern: "weekly",
  daysOfWeek: ["tuesday", "thursday"],
  startTime: "15:30",
  endTime: "17:30",
  timezone: "America/Chicago",
  deliveryMode: "onsite",
  onsiteDaysPerWeek: "",
  onsiteSupervised: false,
  siteId: "site-riverbend-main",
};

const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

export function programCalendarErrors(draft: ProgramCalendarDraft) {
  const errors: Partial<Record<keyof ProgramCalendarDraft, string>> = {};
  const dateErrors: Record<number, Record<string, string>> = {};
  if (!isDate(draft.startsOn)) errors.startsOn = "Choose the start date.";
  if (!draft.ongoing) {
    if (!isDate(draft.endsOn)) errors.endsOn = "Choose the end date.";
    else if (draft.startsOn && draft.endsOn < draft.startsOn) errors.endsOn = "End on or after the start date.";
  }
  if (draft.ongoing && !isDate(draft.reviewOn)) errors.reviewOn = "Choose when the program is next reviewed.";
  if (draft.calendarSource === "academic_year" && !draft.academicYearId)
    errors.academicYearId = "Choose an academic year.";
  draft.dates.forEach((date, index) => {
    const missing: Record<string, string> = {};
    if (!date.kind) missing.kind = "Choose a kind.";
    if (!date.name.trim()) missing.name = "Name the date.";
    if (!isDate(date.startsOn)) missing.startsOn = "Choose the start date.";
    if (date.endsOn && date.startsOn && date.endsOn < date.startsOn) missing.endsOn = "End on or after the start date.";
    if (Object.keys(missing).length) dateErrors[index] = missing;
  });
  if (Object.keys(dateErrors).length) errors.dates = "Some dates need more details.";
  if (!draft.pattern) errors.pattern = "Choose how often learners meet.";
  if (draft.pattern === "weekly" && draft.daysOfWeek.length === 0) errors.daysOfWeek = "Choose at least one day.";
  if (draft.pattern && draft.pattern !== "self_paced") {
    if (!draft.startTime) errors.startTime = "Choose the start time.";
    if (!draft.endTime) errors.endTime = "Choose the end time.";
    else if (draft.startTime && draft.endTime <= draft.startTime) errors.endTime = "End after the start time.";
  }
  if (!draft.timezone) errors.timezone = "Choose a time zone.";
  if (!draft.deliveryMode) errors.deliveryMode = "Choose how the program is delivered.";
  if (draft.deliveryMode === "blended" && !/^[1-7]$/.test(draft.onsiteDaysPerWeek))
    errors.onsiteDaysPerWeek = "Enter a number of days from 1 to 7.";
  if (
    draft.deliveryMode &&
    draft.deliveryMode !== "online_live" &&
    draft.deliveryMode !== "self_paced" &&
    !draft.siteId
  )
    errors.siteId = "Choose a site.";
  return { errors, dateErrors };
}

export const programAdmissions = [
  { value: "direct", label: "Direct enrollment", description: "Families enroll while places are open." },
  {
    value: "application",
    label: "By application",
    description: "Families apply and staff decide who gets a place.",
  },
  { value: "invitation", label: "By invitation", description: "Only learners who are invited can enroll." },
  {
    value: "sponsored_cohort",
    label: "Sponsored cohort",
    description: "A partner enrolls a group of learners it sponsors.",
  },
] as const;

export const programCommitments = [
  { value: "full_program", label: "The full program" },
  { value: "drop_in", label: "Drop-in sessions" },
] as const;

export const emptyProgramAdmission: ProgramAdmissionDraft = {
  admission: "",
  commitment: "",
  capacity: "",
  waitlist: false,
  familyEnrollment: false,
  registrationWindows: [],
};

/** Direct enrollment for 24 learners with a waitlist, an early and a general registration window. */
export const filledProgramAdmission: ProgramAdmissionDraft = {
  admission: "direct",
  commitment: "full_program",
  capacity: "24",
  waitlist: true,
  familyEnrollment: true,
  registrationWindows: [
    { label: "Returning families", opensOn: "2027-05-03", closesOn: "2027-05-21", lateUntil: "" },
    { label: "Open registration", opensOn: "2027-06-01", closesOn: "2027-08-20", lateUntil: "2027-09-10" },
  ],
};

export function programAdmissionErrors(draft: ProgramAdmissionDraft) {
  const errors: Partial<Record<keyof ProgramAdmissionDraft, string>> = {};
  const windowErrors: Record<number, Record<string, string>> = {};
  if (!draft.admission) errors.admission = "Choose how learners are admitted.";
  if (!draft.commitment) errors.commitment = "Choose how learners join.";
  if (draft.capacity && (!/^[1-9]\d{0,4}$/.test(draft.capacity) || Number(draft.capacity) > 10000))
    errors.capacity = "Enter a whole number from 1 to 10,000.";
  draft.registrationWindows.forEach((entry, index) => {
    const missing: Record<string, string> = {};
    if (!entry.label.trim()) missing.label = "Name the window.";
    if (!isDate(entry.opensOn)) missing.opensOn = "Choose when registration opens.";
    if (!isDate(entry.closesOn)) missing.closesOn = "Choose when registration closes.";
    else if (entry.opensOn && entry.closesOn < entry.opensOn) missing.closesOn = "Close on or after the opening date.";
    if (entry.lateUntil && entry.closesOn && entry.lateUntil <= entry.closesOn)
      missing.lateUntil = "Late registration ends after registration closes.";
    if (Object.keys(missing).length) windowErrors[index] = missing;
  });
  if (Object.keys(windowErrors).length) errors.registrationWindows = "Some registration windows need more details.";
  return { errors, windowErrors };
}

export const programPriceModels = [
  { value: "free", label: "Free", description: "Families pay nothing." },
  { value: "tuition", label: "Tuition", description: "One price for the whole program." },
  { value: "per_session", label: "Per session", description: "Families pay for each session a learner attends." },
  { value: "subscription", label: "Subscription", description: "Families pay each month or each year." },
  { value: "sponsored", label: "Sponsored", description: "A partner pays; families pay nothing." },
] as const;

export const programCurrencies = [
  { value: "USD", label: "US dollars (USD)" },
  { value: "CAD", label: "Canadian dollars (CAD)" },
] as const;

export const programBillingIntervals = [
  { value: "month", label: "Each month" },
  { value: "year", label: "Each year" },
] as const;

export const programRefundPolicies = [
  { value: "none", label: "No refunds" },
  { value: "full_before_start", label: "A full refund before the program starts" },
  { value: "prorated", label: "A prorated refund" },
  { value: "custom", label: "Our own terms" },
] as const;

export const programFundingSources = [
  { value: "scholarship", label: "Riverbend scholarships", description: "Need-based awards from the center." },
  {
    value: "esa",
    label: "Education savings accounts",
    description: "State accounts families direct to approved programs.",
  },
  {
    value: "employer",
    label: "Employer sponsorship",
    description: "An employer pays for its staff or their families.",
  },
] as const;

export const emptyProgramPricing: ProgramPricingDraft = {
  priceModel: "",
  amount: "",
  currency: "USD",
  billingInterval: "",
  refundPolicy: "",
  refundTerms: "",
  fundingSources: [],
};

/** A monthly subscription with its own refund terms and two kinds of funding. */
export const filledProgramPricing: ProgramPricingDraft = {
  priceModel: "subscription",
  amount: "85.00",
  currency: "USD",
  billingInterval: "month",
  refundPolicy: "custom",
  refundTerms: "Cancel before the 1st of a month for a full refund of that month.",
  fundingSources: ["scholarship", "esa"],
};

export function programPricingErrors(draft: ProgramPricingDraft) {
  const errors: Partial<Record<keyof ProgramPricingDraft, string>> = {};
  const priced = ["tuition", "per_session", "subscription"].includes(draft.priceModel);
  if (!draft.priceModel) errors.priceModel = "Choose how families pay.";
  if (priced && !/^\d+(\.\d{1,2})?$/.test(draft.amount)) errors.amount = "Enter an amount, such as 85.00.";
  if (priced && !draft.currency) errors.currency = "Choose a currency.";
  if (draft.priceModel === "subscription" && !draft.billingInterval)
    errors.billingInterval = "Choose how often families pay.";
  if (draft.priceModel && draft.priceModel !== "free" && !draft.refundPolicy)
    errors.refundPolicy = "Choose a refund policy.";
  if (draft.refundPolicy === "custom" && !draft.refundTerms.trim()) errors.refundTerms = "Write the refund terms.";
  return { errors };
}

export const emptyProgramWebsite: ProgramWebsiteDraft = {
  headline: "",
  summary: "",
  highlights: [],
  sections: [],
  questions: [],
};

/** The public page of an after-school robotics club for ages 8 to 10. */
export const filledProgramWebsite: ProgramWebsiteDraft = {
  headline: "Build and program robots after school",
  summary:
    "Riverbend Explorers is an after-school robotics club for ages 8 to 10. Learners design, build and program robots in small teams, twice a week through the school year.",
  highlights: ["Small teams of four with one coach", "Every learner takes a robot home in May", "No experience needed"],
  sections: [
    {
      heading: "What learners do",
      body: "Each term ends with a challenge: a maze, a sumo match and a rescue mission. Teams plan, build, test and present their robot to families.",
    },
    {
      heading: "What to bring",
      body: "A water bottle and a snack. Kits, laptops and safety glasses are provided.",
    },
  ],
  questions: [
    {
      question: "Does my child need to know how to code?",
      answer: "No. Learners start with picture blocks and move to simple text code when they are ready.",
    },
    {
      question: "Who picks learners up?",
      answer: "An approved adult signs each learner out at 5:30 pm in the Main Street lobby.",
    },
  ],
};

/** Facts the public page takes from the other steps' answers. */
export const programWebsiteFacts: readonly ProgramStudioWebsiteFact[] = [
  { label: "Ages", value: "Ages 8–10", step: "audience" },
  { label: "Dates", value: "Sep 7, 2027 – May 26, 2028", step: "calendar" },
  { label: "Meets", value: "Tuesdays and Thursdays, 3:30–5:30 pm Central time", step: "calendar" },
  { label: "Location", value: "Riverbend Learning Center, Main Street", step: "calendar" },
  { label: "Places", value: "24 learners, with a waitlist", step: "admission" },
  { label: "Price", value: "$85.00 each month", step: "pricing" },
];

/** Claims the page makes, one verified and one that needs evidence. */
export const programWebsiteClaims: readonly ProgramStudioWebsiteClaim[] = [
  {
    id: "claim-coaches",
    label: "Coaches are background checked",
    state: "verified",
    reason: "Verified by Riverbend Learning Center on Dec 2, 2026.",
  },
  {
    id: "claim-standards",
    label: "Aligned with state science standards",
    state: "needs_evidence",
    reason: "Add the standards alignment before this claim shows on the page.",
  },
];

export function programWebsiteErrors(draft: ProgramWebsiteDraft) {
  const errors: Partial<Record<keyof ProgramWebsiteDraft, string>> = {};
  const sectionErrors: Record<number, Record<string, string>> = {};
  const questionErrors: Record<number, Record<string, string>> = {};
  if (!draft.headline.trim()) errors.headline = "Write a headline.";
  else if (draft.headline.length > 120) errors.headline = "Keep the headline to 120 characters.";
  if (!draft.summary.trim()) errors.summary = "Write a summary.";
  else if (draft.summary.length > 400) errors.summary = "Keep the summary to 400 characters.";
  if (draft.highlights.some((line) => !line.trim())) errors.highlights = "Write each highlight or remove it.";
  draft.sections.forEach((entry, index) => {
    const missing: Record<string, string> = {};
    if (!entry.heading.trim()) missing.heading = "Write a heading.";
    if (!entry.body.trim()) missing.body = "Write the section's text.";
    if (Object.keys(missing).length) sectionErrors[index] = missing;
  });
  if (Object.keys(sectionErrors).length) errors.sections = "Some sections need more details.";
  draft.questions.forEach((entry, index) => {
    const missing: Record<string, string> = {};
    if (!entry.question.trim()) missing.question = "Write the question.";
    if (!entry.answer.trim()) missing.answer = "Write the answer.";
    if (Object.keys(missing).length) questionErrors[index] = missing;
  });
  if (Object.keys(questionErrors).length) errors.questions = "Some questions need an answer.";
  return { errors, sectionErrors, questionErrors };
}

/** Jurisdictions whose published requirements a program may add. */
export const programJurisdictions = [
  { value: "jur-riverbend-county", label: "Riverbend County" },
  { value: "jur-prairie-state", label: "State of Prairie" },
] as const;

/** What the organization must do because the robotics club serves minors and signs learners in and out. */
export const programOrganizationObligations: readonly ProgramStudioObligation[] = [
  {
    id: "background-checks",
    label: "Background checks for every adult who works with learners",
    reason: "Because the program serves minors",
    source: "Riverbend Learning Center safeguarding policy",
    state: "ready",
  },
  {
    id: "sign-in-out",
    label: "Daily sign-in and sign-out by an approved adult",
    reason: "Because attendance uses daily sign-in and sign-out",
    state: "pending",
  },
];

/** What families must provide. */
export const programFamilyObligations: readonly ProgramStudioObligation[] = [
  {
    id: "birth-date",
    label: "Each learner's birth date",
    reason: "Because the program is for ages 8 to 10",
    state: "ready",
  },
  {
    id: "residency",
    label: "Proof of residency",
    reason: "Because enrollment is limited to where learners live",
    source: "Riverbend school district",
    state: "pending",
  },
];

/** What families see and acknowledge when they enroll. */
export const programAcknowledgements: readonly ProgramStudioObligation[] = [
  { id: "refund-terms", label: "Refund terms", reason: "Because the program charges tuition", state: "ready" },
  {
    id: "guardian-consent",
    label: "Guardian consent to participate",
    reason: "Because learners are minors",
    state: "blocked",
  },
];

/** A requirement a jurisdiction adds when it is chosen at Review. */
const jurisdictionObligations: Partial<Record<string, ProgramStudioObligation>> = {
  "jur-riverbend-county": {
    id: "county-exemption",
    label: "A child care exemption on file with the county",
    reason: "Because the county licenses programs for children under 13",
    source: "Riverbend County",
    state: "pending",
  },
  "jur-prairie-state": {
    id: "state-registration",
    label: "Registration as an out-of-school-time program",
    reason: "Because the state registers programs that meet more than once a week",
    source: "State of Prairie",
    state: "pending",
  },
};

export const emptyProgramReview: ProgramReviewDraft = { jurisdictionId: "", confirmed: false };

export function programReviewErrors(draft: ProgramReviewDraft, remaining: readonly string[]) {
  const errors: Partial<Record<keyof ProgramReviewDraft, string>> = {};
  if (remaining.length) errors.confirmed = "Finish every step before you confirm the review.";
  else if (!draft.confirmed) errors.confirmed = "Confirm that you have reviewed the answers.";
  return { errors };
}

const answered = (value: string | null | undefined) => (value && value.trim() ? value : "Not answered");
const optionLabel = (options: readonly { value: string; label: string }[], value: string) =>
  options.find((option) => option.value === value)?.label ?? "";

type PublishActionId = ProgramStudioPublishAction["id"];

/** When each publishing action was done; absent until it is. */
export type ProgramPublishTimes = Partial<Record<PublishActionId, string>>;

const publishCopy: Record<
  PublishActionId,
  { title: string; description: string; done: string; undo?: { label: string; done: string } }
> = {
  publish: {
    title: "Publish the program",
    description: "Fixes this version's answers. Changes after this need a new version.",
    done: "The program is published.",
  },
  open_registration: {
    title: "Open registration",
    description: "Families can register during the registration windows. Publishing alone doesn't open it.",
    done: "Registration is open.",
    undo: { label: "Close registration", done: "Registration is closed." },
  },
  go_live: {
    title: "Put the page live",
    description: "The public page appears on your website and in search results.",
    done: "The page is live.",
    undo: { label: "Take the page down", done: "The page is down." },
  },
};

const publishOrder: readonly PublishActionId[] = ["publish", "open_registration", "go_live"];

/**
 * The three publishing actions from when each was done. Each waits for the one before it, and publishing
 * waits for a confirmed review. Callbacks are given only to a person who can act.
 */
export function programPublishActions({
  done,
  reviewConfirmed,
  commands = {},
  onAction,
  onUndo,
}: {
  done: ProgramPublishTimes;
  reviewConfirmed: boolean;
  commands?: Partial<Record<PublishActionId | `undo_${PublishActionId}`, Command>>;
  onAction?: (id: PublishActionId) => void;
  onUndo?: (id: PublishActionId) => void;
}): ProgramStudioPublishAction[] {
  const blockedReasons: Record<PublishActionId, string> = {
    publish: "Confirm the review first.",
    open_registration: "Publish the program first.",
    go_live: "Open registration first.",
  };
  return publishOrder.map((id, index) => {
    const copy = publishCopy[id];
    const doneAt = done[id];
    const previous = index === 0 ? reviewConfirmed : Boolean(done[publishOrder[index - 1]!]);
    const state = doneAt ? "done" : previous ? "available" : "blocked";
    return {
      id,
      title: copy.title,
      description: copy.description,
      state,
      ...(state === "blocked" ? { blockedReason: blockedReasons[id] } : {}),
      ...(doneAt ? { doneAt } : {}),
      command: commands[id] ?? { kind: "idle" },
      ...(onAction ? { onAction: () => onAction(id) } : {}),
      ...(copy.undo && onUndo
        ? {
            undo: {
              label: copy.undo.label,
              onAction: () => onUndo(id),
              command: commands[`undo_${id}`] ?? { kind: "idle" },
            },
          }
        : {}),
    };
  });
}

/** The steps the reference flow can open. */
const studioSteps = [
  "start",
  "audience",
  "outcomes",
  "rules",
  "calendar",
  "admission",
  "pricing",
  "website",
  "review",
  "publish",
] as const;
type StudioStep = (typeof studioSteps)[number];

const stepTitles = [
  ["start", "Start from", "A blueprint or a blank program"],
  ["audience", "Who it's for", "Ages, grades and families"],
  ["outcomes", "What learners earn", "Credit and certificates"],
  ["rules", "Rules", "Attendance and requirements"],
  ["calendar", "Calendar", "Terms and sessions"],
  ["admission", "Admission", "How learners are admitted"],
  ["pricing", "Pricing", "Tuition and fees"],
  ["website", "Website", "The public program page"],
  ["review", "Review", "Check everything"],
  ["publish", "Publish", "Open the program"],
] as const;

function audienceErrors(draft: ProgramAudienceDraft) {
  const errors: Partial<Record<keyof ProgramAudienceDraft, string>> = {};
  const custom = draft.customMinAge.trim() !== "";
  if (draft.audience !== "adults" && draft.minorBands.length === 0 && !custom)
    errors.minorBands = "Choose at least one grade or age band.";
  if (draft.audience !== "minors" && draft.adultBands.length === 0 && !custom)
    errors.adultBands = "Choose at least one adult band.";
  if (draft.customMinAge && !/^\d{1,3}$/.test(draft.customMinAge)) errors.customMinAge = "Enter an age in years.";
  if (draft.customMaxAge && !/^\d{1,3}$/.test(draft.customMaxAge)) errors.customMaxAge = "Enter an age in years.";
  if (draft.ageMeasuredOn === "cutoff_date" && !draft.ageCutoffDate) errors.ageCutoffDate = "Choose the cutoff date.";
  return errors;
}

function outcomesErrors(draft: ProgramOutcomesDraft) {
  const errors: Partial<Record<keyof ProgramOutcomesDraft, string>> = {};
  const credentialErrors: Record<string, Record<string, string>> = {};
  if (draft.isCredit === null) errors.isCredit = "Say whether the program awards credit.";
  if (draft.isCertificate === null) errors.isCertificate = "Say whether the program awards a certificate.";
  for (const outcome of ["credit", "certificate"] as const) {
    const yes = outcome === "credit" ? draft.isCredit : draft.isCertificate;
    const chosen = draft.credentials.filter(
      (item) => programCredentialTypes.find((type) => type.key === item.type)?.outcome === outcome,
    );
    if (yes && chosen.length === 0)
      errors[outcome === "credit" ? "isCredit" : "isCertificate"] = `Choose at least one kind of ${outcome}.`;
  }
  for (const item of draft.credentials) {
    const type = programCredentialTypes.find((option) => option.key === item.type);
    if (!type) continue;
    const missing: Record<string, string> = {};
    if (type.requiresIssuer && !item.issuerOrganizationId && !item.issuerName.trim())
      missing.issuerName = "Say who awards it.";
    if (type.requiresUnits && !item.unitType) missing.unitType = "Choose a unit.";
    if (type.requiresUnits && !/^\d+(\.\d+)?$/.test(item.unitAmount)) missing.unitAmount = "Enter a number of units.";
    if (type.requiresContactHours && !/^\d+(\.\d+)?$/.test(item.contactHours))
      missing.contactHours = "Enter the contact hours.";
    if (type.requiresCertifyingBody && !item.certifyingBody.trim())
      missing.certifyingBody = "Name the certifying body.";
    if (type.requiresExamName && !item.examName.trim()) missing.examName = "Name the exam.";
    if (type.requiresCompletionRule && !item.completionRule.trim())
      missing.completionRule = "Say what learners must complete.";
    if (Object.keys(missing).length) credentialErrors[item.type] = missing;
  }
  if (Object.keys(credentialErrors).length) errors.credentials = "Some credentials need more details.";
  return { errors, credentialErrors };
}

export function programRulesErrors(draft: ProgramRulesDraft) {
  const errors: Partial<Record<keyof ProgramRulesDraft, string>> = {};
  const eligibilityErrors: Record<number, Record<string, string>> = {};
  if (!draft.attendanceStyle) errors.attendanceStyle = "Choose how attendance is taken.";
  if (
    draft.minimumAttendancePercent &&
    (!/^\d{1,3}$/.test(draft.minimumAttendancePercent) ||
      Number(draft.minimumAttendancePercent) < 1 ||
      Number(draft.minimumAttendancePercent) > 100)
  )
    errors.minimumAttendancePercent = "Enter a whole number from 1 to 100.";
  if (draft.minimumSeatHours && !/^\d+(\.\d+)?$/.test(draft.minimumSeatHours))
    errors.minimumSeatHours = "Enter a number of hours.";
  if (draft.learnersPerAdult && !/^[1-9]\d{0,2}$/.test(draft.learnersPerAdult))
    errors.learnersPerAdult = "Enter a whole number of learners.";
  draft.eligibility.forEach((rule, index) => {
    const missing: Record<string, string> = {};
    if (!rule.kind) missing.kind = "Choose a kind.";
    if (!rule.description.trim()) missing.description = "Describe the condition.";
    if (!rule.verification) missing.verification = "Choose how it's checked.";
    if (Object.keys(missing).length) eligibilityErrors[index] = missing;
  });
  if (Object.keys(eligibilityErrors).length) errors.eligibility = "Some conditions need more details.";
  return { errors, eligibilityErrors };
}

/**
 * Fictional Program Studio state: a new program is created at the first save of Who it's for, then each
 * step saves on its own. Saving is simulated locally.
 */
/** The organization and the partners it has a relationship with. */
export const programIssuers = [
  { value: "org-riverbend", label: "Riverbend Learning Center" },
  { value: "org-prairie-hs", label: "Prairie High School (partner)" },
] as const;

export function useProgramStudioProps({
  frameId,
  backHref = "#/programs",
  initialStep = "start",
  existing = false,
  answeredByBlueprint = false,
  withIssuers = false,
  initialRules = emptyProgramRules,
  initialCalendar = emptyProgramCalendar,
  initialAdmission = emptyProgramAdmission,
  initialPricing = emptyProgramPricing,
  initialWebsite = emptyProgramWebsite,
  completed = [],
  initialPublished = {},
  hostPublishActions,
  initialDraft,
  onDraftSnapshot,
}: {
  frameId?: string;
  backHref?: string;
  initialStep?: StudioStep;
  /** An existing program opens with its starting point chosen. */
  existing?: boolean;
  /** The blueprint answered Who it's for completely. */
  answeredByBlueprint?: boolean;
  /** Issuers are chosen from the organization and its partners. */
  withIssuers?: boolean;
  /** The Rules step's answers when it opens. */
  initialRules?: ProgramRulesDraft;
  /** The Calendar step's answers when it opens. */
  initialCalendar?: ProgramCalendarDraft;
  /** The Admission step's answers when it opens. */
  initialAdmission?: ProgramAdmissionDraft;
  /** The Pricing step's answers when it opens. */
  initialPricing?: ProgramPricingDraft;
  /** The Website step's answers when it opens. */
  initialWebsite?: ProgramWebsiteDraft;
  /** Steps already complete when the flow opens, in addition to Start from for an existing program. */
  completed?: readonly StudioStep[];
  /** When each publishing action was already done. */
  initialPublished?: ProgramPublishTimes;
  /** Private reference host may replace simulated publication with a shared planning handoff. */
  initialDraft?: ProgramStudioDraft;
  onDraftSnapshot?: (draft: ProgramStudioDraft) => void;
  hostPublishActions?: (input: {
    start: ProgramStartDraft;
    audience: ProgramAudienceDraft;
    outcomes: ProgramOutcomesDraft;
    calendar: ProgramCalendarDraft;
    admission: ProgramAdmissionDraft;
    reviewed: boolean;
    snapshot: ProgramStudioDraft;
  }) => readonly ProgramStudioPublishAction[];
} = {}): ProgramStudioPageProps {
  const [current, setCurrent] = useState<string>(initialDraft?.current ?? initialStep);
  const [complete, setComplete] = useState<string[]>(
    initialDraft?.complete ?? [...(existing ? ["start"] : []), ...completed],
  );
  const [start, setStart] = useState<ProgramStartDraft>(
    initialDraft?.start ?? {
      blueprintId: existing ? "bp-after-school" : null,
      title: existing ? "Riverbend Explorers" : "",
      description: "",
    },
  );
  const [startCommand, setStartCommand] = useState<Command>({ kind: "idle" });
  const [audience, setAudience] = useState<ProgramAudienceDraft>(
    initialDraft?.audience ?? {
      ...emptyAudience,
      ...(existing ? blueprintAudience["bp-after-school"] : {}),
    },
  );
  const [audienceCommand, setAudienceCommand] = useState<Command>({ kind: "idle" });
  const [audienceDirty, setAudienceDirty] = useState(false);
  const [outcomes, setOutcomes] = useState<ProgramOutcomesDraft>(
    initialDraft?.outcomes ?? {
      isCredit: null,
      isCertificate: null,
      credentials: [],
    },
  );
  const [outcomesCommand, setOutcomesCommand] = useState<Command>({ kind: "idle" });
  const [rules, setRules] = useState<ProgramRulesDraft>(initialDraft?.rules ?? initialRules);
  const [rulesCommand, setRulesCommand] = useState<Command>({ kind: "idle" });
  const [calendar, setCalendar] = useState<ProgramCalendarDraft>(initialDraft?.calendar ?? initialCalendar);
  const [calendarCommand, setCalendarCommand] = useState<Command>({ kind: "idle" });
  const [admission, setAdmission] = useState<ProgramAdmissionDraft>(initialDraft?.admission ?? initialAdmission);
  const [admissionCommand, setAdmissionCommand] = useState<Command>({ kind: "idle" });
  const [pricing, setPricing] = useState<ProgramPricingDraft>(initialDraft?.pricing ?? initialPricing);
  const [pricingCommand, setPricingCommand] = useState<Command>({ kind: "idle" });
  const [website, setWebsite] = useState<ProgramWebsiteDraft>(initialDraft?.website ?? initialWebsite);
  const [websiteCommand, setWebsiteCommand] = useState<Command>({ kind: "idle" });
  const [review, setReview] = useState<ProgramReviewDraft>(initialDraft?.review ?? emptyProgramReview);
  const [reviewCommand, setReviewCommand] = useState<Command>({ kind: "idle" });
  const invalidateReview = () => {
    if (hostPublishActions) setComplete((done) => done.filter((step) => step !== "review"));
  };
  const snapshot = useMemo(
    () => ({
      current,
      complete,
      start,
      audience,
      outcomes,
      rules,
      calendar,
      admission,
      pricing,
      website,
      review,
    }),
    [current, complete, start, audience, outcomes, rules, calendar, admission, pricing, website, review],
  );
  useEffect(() => {
    onDraftSnapshot?.(snapshot);
  }, [onDraftSnapshot, snapshot]);
  const [published, setPublished] = useState<ProgramPublishTimes>(initialPublished);
  const [publishCommands, setPublishCommands] = useState<
    Partial<Record<PublishActionId | `undo_${PublishActionId}`, Command>>
  >({});
  const runPublish = (id: PublishActionId, undo: boolean) => {
    const key = undo ? (`undo_${id}` as const) : id;
    setPublishCommands((commands) => ({ ...commands, [key]: { kind: "pending" } }));
    window.setTimeout(() => {
      setPublished((times) => {
        const next = { ...times };
        if (undo) delete next[id];
        else next[id] = new Date().toISOString();
        return next;
      });
      // The other direction's earlier result no longer describes the action.
      setPublishCommands((commands) => ({
        ...commands,
        [undo ? id : `undo_${id}`]: { kind: "idle" },
        [key]: { kind: "accepted", detail: undo ? publishCopy[id].undo!.done : publishCopy[id].done },
      }));
    }, 300);
  };

  const finish = (step: string, next: string, setCommand: (command: Command) => void) => {
    setCommand({ kind: "pending" });
    window.setTimeout(() => {
      setCommand({ kind: "accepted", detail: "Saved." });
      setComplete((done) => (done.includes(step) ? done : [...done, step]));
      setCurrent(next);
    }, 300);
  };

  const steps: ProgramStudioStep[] = stepTitles.map(([id, title, description]) => ({
    id,
    title,
    description,
    status: id === current ? "current" : complete.includes(id) ? "complete" : "upcoming",
  }));
  const blueprint = programBlueprints.find((item) => item.id === start.blueprintId) ?? null;
  const ruled = blueprint
    ? (Object.fromEntries(
        Object.keys(blueprintAudience[blueprint.id] ?? {}).map((key) => [
          key,
          {
            kind: blueprint.owner === "Becomuna" ? "defaulted" : key === "audience" ? "locked" : "defaulted",
            source: blueprint.title,
          },
        ]),
      ) as ProgramStudioAudienceStep["rules"])
    : undefined;

  const startErrors = {
    ...(start.title.trim() ? {} : { title: "Name the program." }),
    ...(start.description.trim() ? {} : { description: "Describe the program in a sentence or two." }),
  };
  const outcomeCheck = outcomesErrors(outcomes);
  const rulesCheck = programRulesErrors(rules);
  const calendarCheck = programCalendarErrors(calendar);
  const admissionCheck = programAdmissionErrors(admission);
  const pricingCheck = programPricingErrors(pricing);
  const websiteCheck = programWebsiteErrors(website);
  const bandLabel = (key: string) => programAudienceBands.find((band) => band.key === key)?.label ?? key;
  const reviewAnswers: Record<string, { label: string; value: string }[]> = {
    start: [
      { label: "Program name", value: answered(start.title) },
      { label: "Starting point", value: blueprint?.title ?? "A blank program" },
    ],
    audience: [
      {
        label: "Who it's for",
        value:
          audience.audience === "minors" ? "Children and teens" : audience.audience === "adults" ? "Adults" : "Both",
      },
      { label: "Bands", value: answered([...audience.minorBands, ...audience.adultBands].map(bandLabel).join(", ")) },
    ],
    outcomes: [
      { label: "Credit", value: outcomes.isCredit === null ? "Not answered" : outcomes.isCredit ? "Yes" : "No" },
      {
        label: "Certificate",
        value: outcomes.isCertificate === null ? "Not answered" : outcomes.isCertificate ? "Yes" : "No",
      },
    ],
    rules: [
      {
        label: "Attendance",
        value: answered(
          rules.attendanceStyle === "daily_sign_in_out"
            ? "Daily sign-in and sign-out"
            : rules.attendanceStyle === "per_session"
              ? "Each session"
              : "",
        ),
      },
      { label: "Learners per adult", value: answered(rules.learnersPerAdult) },
    ],
    calendar: [
      {
        label: "Dates",
        value: answered(
          calendar.startsOn && `${formatDate(calendar.startsOn)} to ${formatDate(calendar.endsOn) ?? "ongoing"}`,
        ),
      },
      {
        label: "Meets",
        value: answered(
          [
            optionLabel(programPatterns, calendar.pattern),
            calendar.daysOfWeek.map((day) => optionLabel(programWeekdays, day)).join(", "),
          ]
            .filter(Boolean)
            .join(": "),
        ),
      },
    ],
    admission: [
      { label: "Admission", value: answered(optionLabel(programAdmissions, admission.admission)) },
      { label: "Capacity", value: admission.capacity ? `${admission.capacity} learners` : "No limit" },
    ],
    pricing: [
      { label: "Price", value: answered(optionLabel(programPriceModels, pricing.priceModel)) },
      { label: "Amount", value: pricing.amount ? `${pricing.amount} ${pricing.currency}` : "None" },
    ],
    website: [
      { label: "Headline", value: answered(website.headline) },
      { label: "Summary", value: answered(website.summary) },
    ],
  };
  const reviewSections: ProgramStudioReviewSection[] = stepTitles
    .filter(([id]) => id in reviewAnswers)
    .map(([id, title]) => ({ step: id, title, complete: complete.includes(id), answers: reviewAnswers[id] ?? [] }));
  const reviewCheck = programReviewErrors(
    review,
    reviewSections.filter((section) => !section.complete).map((section) => section.title),
  );
  const jurisdictionObligation = jurisdictionObligations[review.jurisdictionId];

  const step: ProgramStudioPageProps["step"] =
    current === "start"
      ? {
          kind: "start",
          blueprints: programBlueprints,
          chosen: blueprint,
          form: existing
            ? undefined
            : {
                draft: start,
                onDraftChange: (draft) => {
                  invalidateReview();
                  setStart(draft);
                  const defaults = draft.blueprintId ? blueprintAudience[draft.blueprintId] : undefined;
                  setAudience({ ...emptyAudience, ...defaults });
                },
                errors: startErrors,
                command: startCommand,
                onSubmit: () => finish("start", "audience", setStartCommand),
              },
        }
      : current === "audience"
        ? {
            kind: "audience",
            bands: programAudienceBands,
            rules: ruled,
            answeredBy: answeredByBlueprint && blueprint ? blueprint.title : undefined,
            form: {
              draft: audience,
              onDraftChange: (draft) => {
                invalidateReview();
                setAudience(draft);
                setAudienceDirty(true);
              },
              errors: audienceErrors(audience),
              dirty: audienceDirty,
              command: audienceCommand,
              onSubmit: () => finish("audience", "outcomes", setAudienceCommand),
            },
          }
        : current === "outcomes"
          ? {
              kind: "outcomes",
              credentialTypes: programCredentialTypes,
              unitTypes: programUnitTypes,
              ...(withIssuers ? { issuers: programIssuers } : {}),
              credentialErrors: outcomeCheck.credentialErrors,
              form: {
                draft: outcomes,
                onDraftChange: (draft) => {
                  setOutcomes(draft);
                  invalidateReview();
                },
                errors: outcomeCheck.errors,
                command: outcomesCommand,
                onSubmit: () => finish("outcomes", "rules", setOutcomesCommand),
              },
            }
          : current === "rules"
            ? {
                kind: "rules",
                eligibilityKinds: programEligibilityKinds,
                verifications: programVerifications,
                eligibilityErrors: rulesCheck.eligibilityErrors,
                form: {
                  draft: rules,
                  onDraftChange: (draft) => {
                    setRules(draft);
                    invalidateReview();
                  },
                  errors: rulesCheck.errors,
                  command: rulesCommand,
                  onSubmit: () => finish("rules", "calendar", setRulesCommand),
                },
              }
            : current === "pricing"
              ? {
                  kind: "pricing",
                  priceModels: programPriceModels,
                  currencies: programCurrencies,
                  billingIntervals: programBillingIntervals,
                  refundPolicies: programRefundPolicies,
                  fundingSources: programFundingSources,
                  form: {
                    draft: pricing,
                    onDraftChange: (draft) => {
                      setPricing(draft);
                      invalidateReview();
                    },
                    errors: pricingCheck.errors,
                    command: pricingCommand,
                    onSubmit: () => finish("pricing", "website", setPricingCommand),
                  },
                }
              : current === "publish"
                ? {
                    kind: "publish",
                    actions: hostPublishActions
                      ? hostPublishActions({
                          snapshot,
                          start,
                          audience,
                          outcomes,
                          calendar,
                          admission,
                          reviewed:
                            complete.includes("review") &&
                            !Object.keys(startErrors).length &&
                            !Object.keys(audienceErrors(audience)).length &&
                            !Object.keys(outcomeCheck.errors).length &&
                            !Object.keys(rulesCheck.errors).length &&
                            !Object.keys(calendarCheck.errors).length &&
                            !Object.keys(admissionCheck.errors).length &&
                            !Object.keys(pricingCheck.errors).length &&
                            !Object.keys(websiteCheck.errors).length &&
                            !Object.keys(reviewCheck.errors).length,
                        })
                      : programPublishActions({
                          done: published,
                          reviewConfirmed: complete.includes("review"),
                          commands: publishCommands,
                          onAction: (id) => runPublish(id, false),
                          onUndo: (id) => runPublish(id, true),
                        }),
                  }
                : current === "review"
                  ? {
                      kind: "review",
                      sections: reviewSections,
                      organization: jurisdictionObligation
                        ? [...programOrganizationObligations, jurisdictionObligation]
                        : programOrganizationObligations,
                      families: programFamilyObligations,
                      acknowledgements: programAcknowledgements,
                      jurisdictions: programJurisdictions,
                      form: {
                        draft: review,
                        onDraftChange: (draft) => {
                          setReview(draft);
                          invalidateReview();
                        },
                        errors: reviewCheck.errors,
                        command: reviewCommand,
                        onSubmit: () => finish("review", "publish", setReviewCommand),
                      },
                    }
                  : current === "website"
                    ? {
                        kind: "website",
                        facts: programWebsiteFacts,
                        claims: programWebsiteClaims,
                        sectionErrors: websiteCheck.sectionErrors,
                        questionErrors: websiteCheck.questionErrors,
                        form: {
                          draft: website,
                          onDraftChange: (draft) => {
                            setWebsite(draft);
                            invalidateReview();
                          },
                          errors: websiteCheck.errors,
                          command: websiteCommand,
                          onSubmit: () => finish("website", "review", setWebsiteCommand),
                        },
                      }
                    : current === "admission"
                      ? {
                          kind: "admission",
                          admissions: programAdmissions,
                          commitments: programCommitments,
                          windowErrors: admissionCheck.windowErrors,
                          form: {
                            draft: admission,
                            onDraftChange: (draft) => {
                              setAdmission(draft);
                              invalidateReview();
                            },
                            errors: admissionCheck.errors,
                            command: admissionCommand,
                            onSubmit: () => finish("admission", "pricing", setAdmissionCommand),
                          },
                        }
                      : {
                          kind: "calendar",
                          academicYears: programAcademicYears,
                          adoptedDates: programAdoptedDates[calendar.academicYearId] ?? [],
                          dateKinds: programDateKinds,
                          patterns: programPatterns,
                          weekdays: programWeekdays,
                          deliveryModes: programDeliveryModes,
                          sites: programSites,
                          timezones: programTimezones,
                          dateErrors: calendarCheck.dateErrors,
                          form: {
                            draft: calendar,
                            onDraftChange: (draft) => {
                              setCalendar(draft);
                              invalidateReview();
                            },
                            errors: calendarCheck.errors,
                            command: calendarCommand,
                            onSubmit: () => finish("calendar", "admission", setCalendarCommand),
                          },
                        };

  return {
    frameId,
    programName: existing || complete.includes("start") ? start.title : undefined,
    steps,
    onStepChange: (id) => {
      const next = studioSteps.find((item) => item === id);
      if (next) {
        if (next !== "start" && !complete.includes("start") && !existing) return;
        setCurrent(next);
      }
    },
    step,
    back: { label: "Back to programs", href: backHref },
  };
}

export function ProgramStudioExample(props: Parameters<typeof useProgramStudioProps>[0]) {
  return <ProgramStudioPage {...useProgramStudioProps(props)} />;
}
