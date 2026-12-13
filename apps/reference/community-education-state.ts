import {
  executeCommand,
  invalidInput,
  precondition,
  type CommandContract,
  type CommandResult,
  type RegisteredContract,
  type SdkBinding,
} from "./interaction-contract.ts";

/** Browser-local SC-03 simulation. These policies are synthetic projections, not Becomuna schema extensions. */
export type OfferingStatus = "interest" | "closed" | "open" | "cancelled" | "completed";
export type Participation = "one-time" | "cohort" | "series" | "drop-in";
export type RegistrationPolicy = "interest-only" | "whole-class" | "occurrences" | "walk-in" | "approval";
export type CompletionPolicy = "none" | "attendance" | "competency" | "facilitator-review";
export type RecognitionPolicy = "none" | "participation" | "noncredit-certificate";

export type CommunityPerson = {
  id: string;
  name: string;
  contact: string;
  channel: "email" | "phone" | "none";
  account: "active" | "none" | "pending" | "verified";
};
export type Occurrence = {
  id: string;
  offeringId: string;
  label: string;
  date: string;
  time: string;
  location: string;
  capacity: number;
  reserved: number;
  cancelled?: boolean;
};
export type CommunityOffering = {
  id: string;
  alias: string;
  title: string;
  summary: string;
  status: OfferingStatus;
  timing: string;
  participation: Participation;
  registration: RegistrationPolicy;
  completion: CompletionPolicy;
  recognition: RecognitionPolicy;
  minimum: number;
  audience: string;
  access: string;
  proposed?: boolean;
};
export type Interest = {
  id: string;
  personId: string;
  offeringId: string;
  consent: boolean;
  availability: string;
  language: string;
};
export type TopicRequest = {
  id: string;
  topic: string;
  goal: string;
  contactConsent: boolean;
  draftOfferingId?: string;
};
export type Registration = {
  id: string;
  personId: string;
  offeringId: string;
  occurrenceIds: string[];
  channel: "web" | "phone" | "in-person" | "partner" | "walk-in";
  status: "confirmed" | "waitlisted" | "cancelled";
  companionId?: string;
};
export type Attendance = {
  id: string;
  personId: string;
  occurrenceId: string;
  status: "attended" | "absent" | "makeup";
  correction?: string;
  originalOccurrenceId?: string;
};
export type SupportRequest = {
  id: string;
  personId: string;
  offeringId: string;
  category: string;
  detail: string;
  status: "new" | "acknowledged" | "in-progress" | "arranged" | "unavailable" | "closed" | "cancelled";
  contact: "email" | "phone" | "print";
  owner?: string;
  response?: string;
  updatedAt: string;
};
export type Resource = {
  id: string;
  title: string;
  audience: "learner" | "facilitator";
  version: number;
  status: "draft" | "approved" | "superseded" | "withdrawn";
  reviewer?: string;
  rights: string;
  provenance: string;
  history: string[];
};
export type OutcomeResponse = {
  id: string;
  personId: string;
  stage: "baseline" | "post" | "30-day";
  score?: number;
  status: "responded" | "declined" | "invited" | "void";
};
export type Contribution = {
  id: string;
  personId: string;
  kind: "service" | "downstream-training";
  hours: number;
  reportedReach: number;
  verifiedReach?: number;
  status: "submitted" | "returned" | "verified";
  history: string[];
};
export type CommunityState = {
  people: CommunityPerson[];
  offerings: CommunityOffering[];
  occurrences: Occurrence[];
  interests: Interest[];
  topics: TopicRequest[];
  registrations: Registration[];
  attendance: Attendance[];
  support: SupportRequest[];
  resources: Resource[];
  outcomes: OutcomeResponse[];
  contributions: Contribution[];
  notices: { id: string; personId: string; offeringId: string; text: string; simulated: true }[];
  partnerGrant: { active: boolean; supportRequestId: string; offeringId: string };
  cofacilitatorReady: boolean;
  facilitatorPrepared: boolean;
  reflectionPassed: boolean;
  contributor: {
    personId: string;
    status: "none" | "pending" | "approved" | "accepted" | "declined" | "revoked";
    assignment: string;
    scope: string;
  };
  trainer: {
    personId: string;
    competenceReviewed: boolean;
    recognized: boolean;
    status: "none" | "approved" | "revoked";
    version: number;
    site: string;
  };
  downstreamWorkshop?: {
    id: string;
    trainerId: string;
    sourceOfferingId: string;
    version: number;
    site: string;
    attendance: number;
  };
};

const occurrence = (offeringId: string, count: number, capacity: number, reserved = 0): Occurrence[] =>
  Array.from({ length: count }, (_, index) => ({
    id: offeringId + "-" + String(index + 1).padStart(2, "0"),
    offeringId,
    label: "Session " + (index + 1),
    date: (index < 3 ? "January " + String(12 + index * 7) : "February " + String(2 + (index - 3) * 7)) + ", 2027",
    time: index % 2 ? "6:00–7:30 PM" : "10:00–11:30 AM",
    location: "Hayward Community Learning Center · Room " + ((index % 3) + 1),
    capacity,
    reserved: index === 0 ? reserved : 0,
  }));

export function initialCommunityState(): CommunityState {
  return {
    people: [
      { id: "P01", name: "Evelyn Brooks", contact: "Authorized phone only", channel: "phone", account: "none" },
      { id: "P02", name: "Danielle Mitchell", contact: "p02@example.test", channel: "email", account: "active" },
      { id: "P03", name: "Jordan Lee", contact: "p03@example.test", channel: "email", account: "active" },
      { id: "P04", name: "Casey Rivera", contact: "p04@example.test", channel: "email", account: "active" },
      { id: "P05", name: "Sam Patel", contact: "p05@example.test", channel: "email", account: "active" },
      { id: "P06", name: "Alex Brooks", contact: "Companion · phone", channel: "phone", account: "none" },
      { id: "P07", name: "Riley Thompson", contact: "p07@example.test", channel: "email", account: "active" },
      { id: "P08", name: "Unrelated Site Actor", contact: "Restricted fixture", channel: "none", account: "active" },
    ],
    offerings: [
      {
        id: "diabetes",
        alias: "O01",
        title: "Diabetes Management",
        summary:
          "A free eight-week educational cohort about everyday self-management. No diagnosis, treatment or medical history is collected.",
        status: "open",
        timing: "Illustrative Tuesdays · eight weeks",
        participation: "cohort",
        registration: "whole-class",
        completion: "attendance",
        recognition: "noncredit-certificate",
        minimum: 6,
        audience: "Adults and companions",
        access: "Step-free room, printed materials and phone assistance",
      },
      {
        id: "ai",
        alias: "O02",
        title: "Artificial Intelligence (AI)",
        summary:
          "Choose practical introductory sessions. This four-session schedule is fictional, not an announced SHCU schedule.",
        status: "interest",
        timing: "Anticipated winter · timing unconfirmed",
        participation: "series",
        registration: "interest-only",
        completion: "none",
        recognition: "participation",
        minimum: 0,
        audience: "Adults · no experience needed",
        access: "Language and device support available to request",
      },
      {
        id: "ai-lab",
        alias: "O03",
        title: "AI Practice Lab",
        summary: "A proposed recurring drop-in lab. Return for either practice session without joining a course.",
        status: "open",
        timing: "Two illustrative practice sessions",
        participation: "drop-in",
        registration: "occurrences",
        completion: "none",
        recognition: "none",
        minimum: 0,
        audience: "Adults · bring a question",
        access: "Loaner device and assisted check-in",
      },
      {
        id: "preparedness",
        alias: "O04",
        title: "Emergency Preparedness",
        summary: "Reviewed community preparedness learning. Trainer delivery requires a separate scoped authorization.",
        status: "open",
        timing: "Illustrative weekend workshop",
        participation: "one-time",
        registration: "whole-class",
        completion: "competency",
        recognition: "noncredit-certificate",
        minimum: 1,
        audience: "Adult community learners",
        access: "Printed checklist and practical demonstration",
      },
      {
        id: "air-health",
        alias: "O05",
        title: "Community Air Health Ambassadors",
        summary:
          "Learning followed by optional supervised community education. No residents’ health or contact details are collected.",
        status: "open",
        timing: "Illustrative workshop plus service",
        participation: "cohort",
        registration: "whole-class",
        completion: "facilitator-review",
        recognition: "participation",
        minimum: 1,
        audience: "Adult community volunteers",
        access: "Accessible instructions and support requests",
      },
      {
        id: "small-business",
        alias: "O06",
        title: "Small Business Classes",
        summary:
          "A free practical workshop with optional resources and next steps. No individualized financial advice.",
        status: "open",
        timing: "Illustrative independent workshop",
        participation: "one-time",
        registration: "whole-class",
        completion: "none",
        recognition: "none",
        minimum: 0,
        audience: "Aspiring and current business owners",
        access: "Print resources and voluntary referral",
      },
      {
        id: "flourishing-intro",
        alias: "O07",
        title: "From Fragmentation to Flourishing — Introduction",
        summary: "Proposed 60–90 minute nonclinical educational introduction using synthetic substitute materials.",
        status: "open",
        timing: "Proposed · 75-minute introduction",
        participation: "one-time",
        registration: "whole-class",
        completion: "none",
        recognition: "none",
        minimum: 0,
        audience: "Adults · optional participation",
        access: "Pass on any question; paper reflection; no recording",
        proposed: true,
      },
      {
        id: "flourishing-series",
        alias: "O08",
        title: "From Fragmentation to Flourishing — Facilitated Series",
        summary:
          "A separate proposed eight-session educational curriculum, approximately 12 illustrative contact hours. No SHCU adoption or author permission is implied.",
        status: "closed",
        timing: "Proposed · eight facilitated sessions",
        participation: "cohort",
        registration: "approval",
        completion: "facilitator-review",
        recognition: "none",
        minimum: 0,
        audience: "Adults · introduction is not a prerequisite",
        access: "Co-facilitated; private reflection stays offline; local referrals require approval",
        proposed: true,
      },
    ],
    occurrences: [
      ...occurrence("diabetes", 8, 12),
      ...occurrence("ai", 4, 4),
      ...occurrence("ai-lab", 2, 4),
      ...occurrence("preparedness", 1, 20),
      ...occurrence("air-health", 1, 16),
      ...occurrence("small-business", 1, 30),
      ...occurrence("flourishing-intro", 1, 18),
      ...occurrence("flourishing-series", 8, 14),
    ].map((item) => (item.id === "ai-01" ? { ...item, capacity: 2, reserved: 2 } : item)),
    interests: [],
    topics: [],
    registrations: [
      {
        id: "REG-P02-D",
        personId: "P02",
        offeringId: "diabetes",
        occurrenceIds: occurrence("diabetes", 8, 12).map((item) => item.id),
        channel: "web",
        status: "confirmed",
      },
      {
        id: "REG-P02-I",
        personId: "P02",
        offeringId: "flourishing-intro",
        occurrenceIds: ["flourishing-intro-01"],
        channel: "web",
        status: "confirmed",
      },
      {
        id: "REG-P02-S",
        personId: "P02",
        offeringId: "flourishing-series",
        occurrenceIds: ["flourishing-series-01"],
        channel: "partner",
        status: "confirmed",
      },
      {
        id: "REG-P07-A",
        personId: "P07",
        offeringId: "air-health",
        occurrenceIds: ["air-health-01"],
        channel: "web",
        status: "confirmed",
      },
      {
        id: "REG-P07-E",
        personId: "P07",
        offeringId: "preparedness",
        occurrenceIds: ["preparedness-01"],
        channel: "web",
        status: "confirmed",
      },
    ],
    attendance: [
      ...Array.from({ length: 5 }, (_, index) => ({
        id: "ATT-P02-" + index,
        personId: "P02",
        occurrenceId: "diabetes-0" + (index + 1),
        status: "attended" as const,
      })),
      { id: "ATT-P02-MISSED", personId: "P02", occurrenceId: "diabetes-06", status: "absent" },
      { id: "ATT-P02-TTM", personId: "P02", occurrenceId: "flourishing-intro-01", status: "attended" },
      { id: "ATT-P07-A", personId: "P07", occurrenceId: "air-health-01", status: "attended" },
      { id: "ATT-P07-E", personId: "P07", occurrenceId: "preparedness-01", status: "attended" },
    ],
    support: [],
    resources: [
      {
        id: "R01",
        title: "Synthetic community learning handout",
        audience: "learner",
        version: 1,
        status: "approved",
        reviewer: "Qualified program reviewer",
        rights: "Synthetic reference asset · local demonstration only",
        provenance: "Original synthetic copy; no proprietary workbook content",
        history: ["Version 1 approved December 13, 2026"],
      },
      {
        id: "R02",
        title: "Synthetic facilitator delivery guide",
        audience: "facilitator",
        version: 1,
        status: "approved",
        reviewer: "Qualified program reviewer",
        rights: "Restricted assigned facilitators; no redistribution",
        provenance: "Synthetic operational outline; no TTM exercises or disclosures",
        history: ["Version 1 approved December 13, 2026"],
      },
      {
        id: "R03",
        title: "Unreviewed translated handout",
        audience: "learner",
        version: 1,
        status: "draft",
        rights: "No distribution permission recorded",
        provenance: "Synthetic translation placeholder",
        history: ["Draft created; translation review pending"],
      },
    ],
    outcomes: [
      { id: "BASE-1", personId: "P01", stage: "baseline", score: 2, status: "responded" },
      { id: "BASE-2", personId: "P02", stage: "baseline", score: 3, status: "responded" },
      { id: "BASE-3", personId: "P03", stage: "baseline", score: 4, status: "responded" },
      { id: "POST-1", personId: "P01", stage: "post", score: 4, status: "responded" },
      { id: "POST-2", personId: "P02", stage: "post", score: 4, status: "responded" },
      { id: "FOLLOW-1", personId: "P01", stage: "30-day", status: "responded" },
      { id: "FOLLOW-2", personId: "P02", stage: "30-day", status: "declined" },
      { id: "FOLLOW-3", personId: "P03", stage: "30-day", status: "invited" },
    ],
    contributions: [],
    notices: [],
    partnerGrant: { active: true, supportRequestId: "S01", offeringId: "ai" },
    cofacilitatorReady: false,
    facilitatorPrepared: false,
    reflectionPassed: false,
    contributor: {
      personId: "P07",
      status: "none",
      assignment: "Technology welcome helper · January practice lab",
      scope: "Assigned AI practice lab only",
    },
    trainer: {
      personId: "P07",
      competenceReviewed: false,
      recognized: false,
      status: "none",
      version: 1,
      site: "Hayward Community Learning Center",
    },
  };
}

export function restoreCommunityState(value: unknown): CommunityState {
  const baseline = initialCommunityState();
  if (!value || typeof value !== "object") return baseline;
  const candidate = value as Partial<CommunityState>;
  const { downstreamWorkshop: _untrustedDownstream, ...candidateWithoutDownstream } = candidate;
  const downstream =
    candidate.downstreamWorkshop &&
    candidate.downstreamWorkshop.id === "WORKSHOP-P07-V1" &&
    candidate.downstreamWorkshop.trainerId === "P07" &&
    candidate.downstreamWorkshop.sourceOfferingId === "preparedness" &&
    candidate.downstreamWorkshop.version === 1 &&
    candidate.downstreamWorkshop.site === baseline.trainer.site &&
    candidate.downstreamWorkshop.attendance === 6
      ? { ...candidate.downstreamWorkshop }
      : undefined;
  const array = <K extends keyof CommunityState>(key: K) =>
    Array.isArray(candidate[key]) ? candidate[key] : baseline[key];
  const offerings = array("offerings")
    .filter((item) => baseline.offerings.some((seed) => seed.id === item.id))
    .map((item) => ({ ...baseline.offerings.find((seed) => seed.id === item.id)!, ...item }));
  const occurrences = array("occurrences").filter((item) => baseline.occurrences.some((seed) => seed.id === item.id));
  return {
    ...baseline,
    ...candidateWithoutDownstream,
    ...(downstream ? { downstreamWorkshop: downstream } : {}),
    cofacilitatorReady: candidate.cofacilitatorReady === true,
    facilitatorPrepared: candidate.facilitatorPrepared === true,
    reflectionPassed: candidate.reflectionPassed === true,
    people: baseline.people,
    offerings: offerings.length === baseline.offerings.length ? offerings : baseline.offerings,
    occurrences: occurrences.length === baseline.occurrences.length ? occurrences : baseline.occurrences,
    interests: array("interests"),
    topics: array("topics"),
    registrations: array("registrations"),
    attendance: array("attendance"),
    support: array("support"),
    resources: array("resources"),
    outcomes: array("outcomes"),
    contributions: array("contributions"),
    notices: array("notices"),
    partnerGrant: { ...baseline.partnerGrant, ...candidate.partnerGrant },
    contributor: { ...baseline.contributor, ...candidate.contributor },
    trainer: { ...baseline.trainer, ...candidate.trainer },
  };
}

export type CommunityInput = {
  personId?: string;
  offeringId?: string;
  occurrenceId?: string;
  category?: string;
  detail?: string;
  status?: string;
  score?: number;
  stage?: "baseline" | "post" | "30-day";
  hours?: number;
  reach?: number;
  topic?: string;
  companion?: boolean;
  version?: number;
  site?: string;
  channel?: Registration["channel"];
};

type Contract = CommandContract<CommunityState, CommunityInput, void>;
const mapped: SdkBinding = {
  status: "partial",
  operationId: "enrollInClass",
  method: "POST",
  path: "/api/v1/class-enrollments",
  gap: "Guest/assisted and occurrence-selection semantics require canonical API reconciliation; local registration is synthetic.",
};
const gap = (text: string): SdkBinding => ({ status: "gap", gap: text });
function contract(
  id: string,
  summary: string,
  sdk: SdkBinding,
  validate: Contract["validate"],
  apply: Contract["apply"],
  satisfied?: Contract["satisfied"],
): Contract {
  return {
    id: id
      .replace(/^community\./, "community-education.")
      .replaceAll(".", "-")
      .replace("community-education-", "community-education."),
    kind: "command",
    summary,
    roles: ["learner", "registrar", "site-administrator", "facilitator"],
    sdk,
    effects: ["registration", "registrar", "learner", "intelligence"],
    validate,
    apply,
    satisfied,
  };
}
const offering = (state: CommunityState, input: CommunityInput) =>
  state.offerings.find((item) => item.id === input.offeringId);
const person = (state: CommunityState, input: CommunityInput) =>
  state.people.find((item) => item.id === input.personId);
const currentAttendance = (state: CommunityState, input: CommunityInput) =>
  state.attendance.find((item) => item.personId === input.personId && item.occurrenceId === input.occurrenceId);

export const communityContracts = {
  interest: contract(
    "community.interest.capture",
    "Capture consented offering updates without registration.",
    {
      status: "partial",
      operationId: "captureWebsiteInterest",
      method: "POST",
      path: "/api/v1/public/website-forms/{formId}/versions/{versionId}/submissions",
      gap: "Consent withdrawal and person/offering deduplication semantics require behavioral verification.",
    },
    (state, input) =>
      !person(state, input) || !offering(state, input)
        ? invalidInput("Choose a valid fictional person and offering.")
        : null,
    (state, input) => ({
      ...state,
      interests: [
        ...state.interests,
        {
          id: "INT-" + input.personId + "-" + input.offeringId,
          personId: input.personId!,
          offeringId: input.offeringId!,
          consent: true,
          availability: "Weekday evenings",
          language: "English",
        },
      ],
    }),
    (state, input) =>
      state.interests.some(
        (item) => item.personId === input.personId && item.offeringId === input.offeringId && item.consent,
      )
        ? "This update request is already active; no duplicate was created."
        : null,
  ),
  withdrawInterest: contract(
    "community.interest.withdraw",
    "Withdraw purpose-specific update consent.",
    gap("No verified consent-withdrawal command for website interest."),
    (state, input) =>
      !state.interests.some((item) => item.personId === input.personId && item.offeringId === input.offeringId)
        ? precondition("No active update request exists.")
        : null,
    (state, input) => ({
      ...state,
      interests: state.interests.map((item) =>
        item.personId === input.personId && item.offeringId === input.offeringId ? { ...item, consent: false } : item,
      ),
    }),
  ),
  topic: contract(
    "community.topic.suggest",
    "Suggest an unmet learning topic.",
    gap("No canonical topic-demand and draft-origin command identified."),
    (_state, input) => (!input.topic?.trim() ? invalidInput("Describe the topic you want to learn.") : null),
    (state, input) => ({
      ...state,
      topics: [
        ...state.topics,
        {
          id: "TOPIC-" + (state.topics.length + 1),
          topic: input.topic!.trim(),
          goal: input.detail?.trim() || "Not provided",
          contactConsent: false,
        },
      ],
    }),
    (state, input) =>
      state.topics.some((item) => item.topic.trim().toLowerCase() === input.topic?.trim().toLowerCase())
        ? "This topic is already in private demand planning; no duplicate was created."
        : null,
  ),
  schedule: contract(
    "community.offering.schedule",
    "Publish a fictional schedule while registration remains closed.",
    gap("Schedule publication and registration opening need a single canonical lifecycle mapping."),
    (state, input) =>
      offering(state, input)?.status !== "interest"
        ? precondition("Only a coming-soon offering can receive this opening handoff.")
        : null,
    (state, input) => ({
      ...state,
      offerings: state.offerings.map((item) =>
        item.id === input.offeringId
          ? {
              ...item,
              status: "closed",
              timing: "Illustrative January 2027 · schedule confirmed for demo",
              registration: "occurrences",
            }
          : item,
      ),
    }),
  ),
  open: contract(
    "community.offering.open",
    "Open registration and record consented simulated notices.",
    gap("Consented opening campaign handoff requires behavioral reconciliation."),
    (state, input) =>
      offering(state, input)?.status !== "closed"
        ? precondition("Publish the schedule before opening registration.")
        : null,
    (state, input) => ({
      ...state,
      offerings: state.offerings.map((item) => (item.id === input.offeringId ? { ...item, status: "open" } : item)),
      notices: [
        ...state.notices,
        ...state.interests
          .filter((item) => item.offeringId === input.offeringId && item.consent)
          .map((item) => ({
            id: "NOTICE-" + item.id,
            personId: item.personId,
            offeringId: item.offeringId!,
            text: "Registration is open. Choose whether to register; no seat was reserved.",
            simulated: true as const,
          })),
      ],
    }),
  ),
  register: contract(
    "community.registration.confirm",
    "Confirm one registration against occurrence capacity.",
    mapped,
    (state, input) => {
      const item = offering(state, input);
      const who = person(state, input);
      const occ = state.occurrences.find((entry) => entry.id === input.occurrenceId);
      if (!item || !who) return invalidInput("Choose a valid participant and offering.");
      if (item.status !== "open") return precondition("Registration is not open.");
      if ((item.participation === "series" || item.participation === "drop-in") && !occ)
        return invalidInput("Choose an occurrence for this selectable offering.");
      if (occ && occ.offeringId !== item.id) return invalidInput("The occurrence belongs to a different offering.");
      if (occ && occ.reserved >= occ.capacity)
        return precondition("This occurrence is full. Choose another session or join the waitlist.");
      if (input.companion && occ && occ.capacity - occ.reserved < 2)
        return precondition(
          "Two seats are needed but only " + (occ.capacity - occ.reserved) + " remains. No seats were booked.",
        );
      return null;
    },
    (state, input) => {
      const ids = input.occurrenceId
        ? [input.occurrenceId]
        : state.occurrences.filter((item) => item.offeringId === input.offeringId).map((item) => item.id);
      return {
        ...state,
        registrations: [
          ...state.registrations,
          {
            id: "REG-" + input.personId + "-" + input.offeringId + "-" + (input.occurrenceId ?? "ALL"),
            personId: input.personId!,
            offeringId: input.offeringId!,
            occurrenceIds: ids,
            channel: input.channel ?? "web",
            status: "confirmed",
            companionId: input.companion ? "P06" : undefined,
          },
        ],
        occurrences: state.occurrences.map((item) =>
          ids.includes(item.id) ? { ...item, reserved: item.reserved + (input.companion ? 2 : 1) } : item,
        ),
      };
    },
    (state, input) =>
      state.registrations.some(
        (item) =>
          item.personId === input.personId &&
          item.offeringId === input.offeringId &&
          item.status === "confirmed" &&
          (!input.occurrenceId || item.occurrenceIds.includes(input.occurrenceId)),
      )
        ? "This registration already exists; no additional seat was used."
        : null,
  ),
  checkIn: contract(
    "community.attendance.check-in",
    "Record or replay manual occurrence check-in.",
    {
      status: "partial",
      operationId: "recordSessionAttendance",
      method: "POST",
      path: "/api/v1/session-participants/{participantId}/attendance",
      gap: "Assisted check-in idempotency and correction evidence need behavioral verification.",
    },
    (state, input) =>
      !currentAttendance(state, input) &&
      !state.registrations.some(
        (item) =>
          item.personId === input.personId &&
          item.occurrenceIds.includes(input.occurrenceId!) &&
          item.status === "confirmed",
      )
        ? precondition("Confirm a registration for this occurrence before check-in.")
        : null,
    (state, input) =>
      currentAttendance(state, input)
        ? {
            ...state,
            attendance: state.attendance.map((item) =>
              item === currentAttendance(state, input)
                ? {
                    ...item,
                    status: "attended",
                    correction: "Corrected by authorized staff; previous " + item.status + " retained in history",
                  }
                : item,
            ),
          }
        : {
            ...state,
            attendance: [
              ...state.attendance,
              {
                id: "ATT-" + input.personId + "-" + input.occurrenceId,
                personId: input.personId!,
                occurrenceId: input.occurrenceId!,
                status: "attended",
              },
            ],
          },
    (state, input) =>
      currentAttendance(state, input)?.status === "attended"
        ? "Already checked in; duplicate attempt changed nothing."
        : null,
  ),
  support: contract(
    "community.support.request",
    "Create a private practical-support request.",
    gap("No reconciled minimal pre-registration support-request command."),
    (_state, input) =>
      !input.personId || !input.offeringId || !input.category
        ? invalidInput("Choose a person, offering and support category.")
        : null,
    (state, input) => ({
      ...state,
      support: [
        ...state.support,
        {
          id:
            input.personId === "P05" && !state.support.some((item) => item.id === "S01")
              ? "S01"
              : "S-" + (state.support.length + 1),
          personId: input.personId!,
          offeringId: input.offeringId!,
          category: input.category!,
          detail: input.detail?.trim() || "No optional explanation provided",
          status: "new",
          contact: input.channel === "phone" || input.personId === "P01" ? "phone" : "email",
          updatedAt: "2026-12-13T11:00:00-08:00",
        },
      ],
    }),
  ),
  supportStatus: contract(
    "community.support.status",
    "Respond to, arrange, close or cancel a support request.",
    gap("Support assignment, response and scoped delegation commands are not reconciled."),
    (state, input) => {
      if (!state.support.some((item) => item.id === input.occurrenceId))
        return invalidInput("Choose an existing support request.");
      if (
        !["acknowledged", "in-progress", "arranged", "unavailable", "closed", "cancelled"].includes(input.status ?? "")
      )
        return invalidInput("Choose a valid support status.");
      if (!input.detail?.trim() && input.status === "arranged")
        return invalidInput("Record the practical arrangement before confirming it.");
      return null;
    },
    (state, input) => ({
      ...state,
      support: state.support.map((item) =>
        item.id === input.occurrenceId
          ? {
              ...item,
              status: (input.status ?? "acknowledged") as SupportRequest["status"],
              response: input.detail || item.response,
              owner: "Community support coordinator",
              updatedAt: "2026-12-13T11:15:00-08:00",
            }
          : item,
      ),
    }),
  ),
  partner: contract(
    "community.partner.revoke",
    "Revoke prospective scoped partner delegation.",
    gap("No scoped partner delegation/revocation lifecycle bound to this reference projection."),
    () => null,
    (state) => ({ ...state, partnerGrant: { ...state.partnerGrant, active: false } }),
  ),
  makeup: contract(
    "community.attendance.makeup",
    "Record distinct authorized makeup evidence.",
    gap(
      "Makeup equivalence preserving original and replacement occurrence IDs is not represented by a verified command.",
    ),
    (state, input) =>
      currentAttendance(state, input)?.status !== "absent"
        ? precondition("A missed original occurrence is required before makeup evidence.")
        : null,
    (state, input) => ({
      ...state,
      attendance: [
        ...state.attendance,
        {
          id: "MAKEUP-" + input.personId + "-" + input.occurrenceId,
          personId: input.personId!,
          occurrenceId: "diabetes-07",
          originalOccurrenceId: input.occurrenceId,
          status: "makeup",
        },
      ],
    }),
  ),
  reschedule: contract(
    "community.occurrence.reschedule",
    "Change one occurrence and notify only its registered learners.",
    gap("No verified occurrence reschedule plus scoped-notification command; local schedule change is synthetic."),
    (state, input) =>
      !state.occurrences.some((item) => item.id === input.occurrenceId)
        ? invalidInput("Choose a valid occurrence.")
        : null,
    (state, input) => ({
      ...state,
      occurrences: state.occurrences.map((item) =>
        item.id === input.occurrenceId
          ? { ...item, location: "Hayward Community Learning Center · Accessible Room 4", time: "6:30–8:00 PM" }
          : item,
      ),
      notices: [
        ...state.notices,
        ...state.registrations
          .filter((item) => item.occurrenceIds.includes(input.occurrenceId!) && item.status === "confirmed")
          .map((item) => ({
            id: "CHANGE-" + item.id + "-" + input.occurrenceId,
            personId: item.personId,
            offeringId: item.offeringId,
            text: "Session moved to Accessible Room 4 at 6:30 PM. Your other sessions are unchanged.",
            simulated: true as const,
          })),
      ],
    }),
  ),
  policy: contract(
    "community.policy.save",
    "Save independent noncredit policy axes as a draft.",
    {
      status: "partial",
      operationId: "publishCompletionPolicy",
      method: "POST",
      path: "/api/v1/completion-policies",
      gap: "Four independent participation/registration/completion/recognition axes are not one canonical policy command.",
    },
    (_state, input) =>
      input.category === "cohort" && input.status === "occurrences"
        ? invalidInput("A fixed cohort uses whole-class registration; choose a valid combination.")
        : null,
    (state, input) => ({
      ...state,
      offerings: state.offerings.map((item) =>
        item.id === input.offeringId
          ? {
              ...item,
              participation: (input.category ?? item.participation) as Participation,
              registration: (input.status ?? item.registration) as RegistrationPolicy,
            }
          : item,
      ),
    }),
  ),
  readiness: contract(
    "community.delivery.ready",
    "Resolve synthetic co-facilitator and preparation readiness.",
    gap("Facilitator readiness/assignment and version-pinned delivery-kit contracts need reconciliation."),
    () => null,
    (state) => ({ ...state, cofacilitatorReady: true, facilitatorPrepared: true }),
  ),
  resourceRevision: contract(
    "community.resource.revise",
    "Approve a corrected version and withdraw prior distribution.",
    gap(
      "Version correction, rights withdrawal, pinned history and governed adoption are not one verified resource command.",
    ),
    (_state, input) => (!input.detail?.trim() ? invalidInput("Record a correction or withdrawal reason.") : null),
    (state, input) => ({
      ...state,
      resources: state.resources.map((item) =>
        item.id === "R01"
          ? {
              ...item,
              version: item.version + 1,
              status: "approved",
              history: [
                ...item.history,
                "Version " + (item.version + 1) + " approved; previous version withdrawn: " + input.detail,
              ],
            }
          : item,
      ),
    }),
  ),
  outcome: contract(
    "community.outcome.respond",
    "Record or decline optional nonacademic follow-up.",
    gap("Longitudinal matched-pair and consent semantics require reconciliation with questionnaire contracts."),
    (state, input) => {
      if (!person(state, input) || !input.stage) return invalidInput("Choose a valid person and response stage.");
      if (
        input.stage !== "30-day" &&
        input.status !== "declined" &&
        (!Number.isInteger(input.score) || input.score! < 1 || input.score! > 5)
      )
        return invalidInput("Choose a confidence response from 1 to 5, or decline.");
      if (input.stage === "30-day" && input.status === "responded" && typeof input.score !== "number")
        return invalidInput("Record the optional follow-up response or decline.");
      return null;
    },
    (state, input) => ({
      ...state,
      outcomes: [
        ...state.outcomes.filter((item) => !(item.personId === input.personId && item.stage === input.stage)),
        {
          id: "OUT-" + input.personId + "-" + input.stage,
          personId: input.personId!,
          stage: input.stage ?? "post",
          score: input.status === "declined" ? undefined : input.score,
          status: input.status === "declined" ? "declined" : "responded",
        },
      ],
    }),
  ),
  voidOutcome: contract(
    "community.outcome.void",
    "Void an eligible response without deleting evidence.",
    gap("Response correction/void semantics require questionnaire contract verification."),
    (state, input) =>
      !state.outcomes.some(
        (item) => item.personId === input.personId && item.stage === input.stage && item.status === "responded",
      )
        ? precondition("No responded outcome is eligible to void; existing evidence was not changed.")
        : null,
    (state, input) => ({
      ...state,
      outcomes: state.outcomes.map((item) =>
        item.personId === input.personId && item.stage === input.stage && item.status === "responded"
          ? { ...item, status: "void" }
          : item,
      ),
    }),
  ),
  contributor: contract(
    "community.contributor.transition",
    "Move one identity through contributor interest, approval and assignment.",
    gap("Scoped volunteer review, assignment acceptance and prospective revocation require canonical grant mapping."),
    (state, input) => {
      const current = state.contributor.status;
      const allowed =
        (input.status === "pending" && ["none", "declined", "revoked"].includes(current)) ||
        (input.status === "approved" && current === "pending") ||
        (input.status === "accepted" && current === "approved") ||
        (input.status === "declined" && ["approved", "accepted"].includes(current)) ||
        (input.status === "revoked" && current !== "none" && current !== "revoked");
      return allowed ? null : precondition("This contributor transition is not allowed from the current state.");
    },
    (state, input) => ({
      ...state,
      contributor: {
        ...state.contributor,
        status: (input.status ?? "pending") as CommunityState["contributor"]["status"],
      },
    }),
  ),
  trainer: contract(
    "community.trainer.authorize",
    "Review competence and separately authorize scoped delivery.",
    gap(
      "Competence recognition is distinct from revocable trainer/content/site authorization; no verified lifecycle command.",
    ),
    (state, input) => {
      const allowed =
        (input.status === "review" && !state.trainer.competenceReviewed) ||
        (input.status === "approved" && state.trainer.competenceReviewed && state.trainer.status === "none") ||
        (input.status === "revoked" && state.trainer.status === "approved");
      return allowed
        ? null
        : precondition("Review recognition before authorization, and revoke only current authorization.");
    },
    (state, input) => ({
      ...state,
      trainer:
        input.status === "review"
          ? { ...state.trainer, competenceReviewed: true, recognized: true }
          : { ...state.trainer, status: (input.status ?? "approved") as CommunityState["trainer"]["status"] },
    }),
  ),
  contribution: contract(
    "community.contribution.submit",
    "Submit minimal synthetic community-service evidence.",
    gap(
      "Service evidence, correction history, supervisor verification and reported/verified reach are not reconciled.",
    ),
    (_state, input) =>
      !input.hours || input.hours <= 0 || typeof input.reach !== "number" || input.reach < 0
        ? invalidInput("Enter positive hours and a non-negative aggregate reach.")
        : null,
    (state, input) => ({
      ...state,
      contributions: [
        ...state.contributions.filter((item) => item.personId !== input.personId || item.status === "verified"),
        {
          id: "SERVICE-" + input.personId,
          personId: input.personId!,
          kind: "service",
          hours: input.hours!,
          reportedReach: input.reach!,
          status: "submitted",
          history: [
            ...(state.contributions.find((item) => item.personId === input.personId)?.history ?? []),
            "Submitted " + input.hours + " hours / " + input.reach + " reported residents",
          ],
        },
      ],
    }),
  ),
  reviewContribution: contract(
    "community.contribution.review",
    "Return or verify service evidence with a preserved history.",
    gap("Supervisor return/correction/verification commands are not reconciled."),
    () => null,
    (state, input) => ({
      ...state,
      contributions: state.contributions.map((item) =>
        item.personId === input.personId
          ? {
              ...item,
              status: input.status === "returned" ? "returned" : "verified",
              verifiedReach: input.status === "returned" ? undefined : Math.min(item.reportedReach, 6),
              history: [
                ...item.history,
                input.status === "returned"
                  ? "Returned: clarify session duration; original evidence retained"
                  : "Supervisor verified 1.5 hours and 6 evidence-supported residents; remaining reach stays self-reported",
              ],
            }
          : item,
      ),
    }),
  ),
  waitlist: contract(
    "community.occurrence.waitlist",
    "Join an occurrence-specific waitlist without consuming a seat.",
    {
      status: "partial",
      operationId: "joinClassWaitlist",
      method: "POST",
      path: "/api/v1/waitlist-entries",
      gap: "Occurrence-scoped queue semantics require canonical behavioral reconciliation.",
    },
    (state, input) => {
      const occ = state.occurrences.find((item) => item.id === input.occurrenceId);
      const item = offering(state, input);
      if (!person(state, input)) return invalidInput("Choose a valid fictional person.");
      if (!occ || !item || occ.offeringId !== input.offeringId) return invalidInput("Choose a valid occurrence.");
      if (item.status !== "open") return precondition("Registration is not open.");
      if (occ.reserved < occ.capacity) return precondition("A seat is available; confirm registration instead.");
      return null;
    },
    (state, input) => ({
      ...state,
      registrations: [
        ...state.registrations,
        {
          id: "WAIT-" + input.personId + "-" + input.occurrenceId,
          personId: input.personId!,
          offeringId: input.offeringId!,
          occurrenceIds: [input.occurrenceId!],
          channel: input.channel ?? "web",
          status: "waitlisted",
        },
      ],
    }),
    (state, input) =>
      state.registrations.some(
        (item) =>
          item.personId === input.personId &&
          item.occurrenceIds.includes(input.occurrenceId!) &&
          ["confirmed", "waitlisted"].includes(item.status),
      )
        ? "This person already has a registration or queue entry for the occurrence."
        : null,
  ),
  withdrawWaitlist: contract(
    "community.occurrence.waitlist-withdraw",
    "Withdraw a queue entry so it cannot be promoted.",
    gap("No canonical operation withdraws an occurrence waitlist entry."),
    (state, input) =>
      !state.registrations.some(
        (item) =>
          item.personId === input.personId &&
          item.occurrenceIds.includes(input.occurrenceId!) &&
          item.status === "waitlisted",
      )
        ? precondition("No active occurrence waitlist entry exists.")
        : null,
    (state, input) => ({
      ...state,
      registrations: state.registrations.map((item) =>
        item.personId === input.personId &&
        item.occurrenceIds.includes(input.occurrenceId!) &&
        item.status === "waitlisted"
          ? { ...item, status: "cancelled" }
          : item,
      ),
    }),
  ),
  cancelRegistration: contract(
    "community.registration.cancel",
    "Cancel one occurrence registration and release its participant and companion capacity.",
    {
      status: "partial",
      operationId: "withdrawClassEnrollment",
      method: "POST",
      path: "/api/v1/class-enrollments/{classEnrollmentId}/withdrawal",
      gap: "Occurrence-only withdrawal and companion-seat release need canonical behavioral reconciliation.",
    },
    (state, input) => {
      const registration = state.registrations.find(
        (item) =>
          item.personId === input.personId &&
          item.occurrenceIds.length === 1 &&
          item.occurrenceIds[0] === input.occurrenceId &&
          item.status === "confirmed",
      );
      return !registration
        ? precondition(
            "No confirmed single-occurrence registration can be cancelled. Use cohort withdrawal or transfer for a series commitment.",
          )
        : null;
    },
    (state, input) => {
      const registration = state.registrations.find(
        (item) =>
          item.personId === input.personId &&
          item.occurrenceIds.length === 1 &&
          item.occurrenceIds[0] === input.occurrenceId &&
          item.status === "confirmed",
      )!;
      const seats = registration.companionId ? 2 : 1;
      return {
        ...state,
        registrations: state.registrations.map((item) =>
          item.id === registration.id ? { ...item, status: "cancelled" } : item,
        ),
        occurrences: state.occurrences.map((item) =>
          item.id === input.occurrenceId ? { ...item, reserved: Math.max(0, item.reserved - seats) } : item,
        ),
      };
    },
  ),
  promoteWaitlist: contract(
    "community.occurrence.waitlist-promote",
    "Promote the earliest active queue entry into available capacity.",
    gap("Automatic occurrence waitlist promotion and scoped offer/notice behavior need reconciliation."),
    (state, input) => {
      const occ = state.occurrences.find((item) => item.id === input.occurrenceId);
      const next = state.registrations.find(
        (item) => item.occurrenceIds.includes(input.occurrenceId!) && item.status === "waitlisted",
      );
      if (!occ || occ.reserved >= occ.capacity) return precondition("No occurrence seat is available for promotion.");
      if (!next) return precondition("No active queue entry is eligible; withdrawn entries are never promoted.");
      return null;
    },
    (state, input) => {
      const next = state.registrations.find(
        (item) => item.occurrenceIds.includes(input.occurrenceId!) && item.status === "waitlisted",
      )!;
      return {
        ...state,
        registrations: state.registrations.map((item) =>
          item.id === next.id ? { ...item, status: "confirmed" } : item,
        ),
        occurrences: state.occurrences.map((item) =>
          item.id === input.occurrenceId ? { ...item, reserved: item.reserved + 1 } : item,
        ),
        notices: [
          ...state.notices,
          {
            id: "PROMOTE-" + next.id,
            personId: next.personId,
            offeringId: next.offeringId,
            text: "Your occurrence waitlist entry was promoted. Registration is confirmed in this simulation.",
            simulated: true,
          },
        ],
      };
    },
  ),
  draftTopic: contract(
    "community.topic.create-draft",
    "Link unmet demand to a private draft offering setup.",
    gap("Topic-to-draft origin and existing program creation handoff need canonical reconciliation."),
    () => null,
    (state) => ({
      ...state,
      topics: state.topics.map((item, index) =>
        index === 0 ? { ...item, draftOfferingId: "draft-community-offering-1" } : item,
      ),
    }),
  ),
  reflection: contract(
    "community.ttm.pass-reflection",
    "Record only the choice to pass, never a private reflection narrative.",
    gap("Optional offline reflection choice does not require or have a verified persistence contract."),
    () => null,
    (state) => ({ ...state, reflectionPassed: true }),
  ),
  downstream: contract(
    "community.trainer.create-downstream",
    "Create a scoped downstream workshop from the authorized version and site.",
    gap("Trainer-scoped downstream Class creation and separate reach evidence need canonical reconciliation."),
    (state, input) => {
      if (state.trainer.status !== "approved")
        return precondition("Current scoped trainer authorization is required; recognition alone is insufficient.");
      if (
        (input.offeringId !== undefined && input.offeringId !== "preparedness") ||
        (input.version !== undefined && input.version !== state.trainer.version) ||
        (input.site !== undefined && input.site !== state.trainer.site)
      )
        return precondition("Workshop source, version and site must match the current approved scope.");
      return null;
    },
    (state) => ({
      ...state,
      downstreamWorkshop: {
        id: "WORKSHOP-P07-V1",
        trainerId: "P07",
        sourceOfferingId: "preparedness",
        version: 1,
        site: state.trainer.site,
        attendance: 6,
      },
    }),
    (state) =>
      state.downstreamWorkshop ? "The authorized downstream workshop already exists; no duplicate was created." : null,
  ),
  claim: contract(
    "community.identity.claim",
    "Review then verify a fictional account-history binding.",
    gap(
      "Safe guest identity claim, ambiguity review and verified binding semantics are not available in the inspected contracts.",
    ),
    (state, input) => {
      const claimant = person(state, input);
      if (!claimant || claimant.id === "P08") return invalidInput("Choose an eligible fictional participant.");
      if (!["none", "pending"].includes(claimant.account))
        return precondition("This history is already bound; no duplicate identity or claim was created.");
      return null;
    },
    (state, input) => ({
      ...state,
      people: state.people.map((item) =>
        item.id === input.personId ? { ...item, account: item.account === "pending" ? "verified" : "pending" } : item,
      ),
    }),
  ),
} satisfies Record<string, Contract>;

export type CommunityCommand = keyof typeof communityContracts;
export function runCommunityCommand(
  state: CommunityState,
  command: CommunityCommand,
  input: CommunityInput,
): CommandResult<CommunityState> {
  return executeCommand(communityContracts[command], state, input, undefined);
}
export const communityContractRegistry: readonly RegisteredContract[] = Object.values(communityContracts);

export function outcomeSummary(state: CommunityState) {
  const baseline = state.outcomes.filter((item) => item.stage === "baseline" && item.status === "responded");
  const pairs = baseline.flatMap((before) => {
    const after = state.outcomes.find(
      (item) => item.personId === before.personId && item.stage === "post" && item.status === "responded",
    );
    return after && typeof before.score === "number" && typeof after.score === "number"
      ? [after.score - before.score]
      : [];
  });
  const invited = state.outcomes.filter((item) => item.stage === "30-day" && item.status !== "void");
  return {
    baseline: baseline.length,
    paired: pairs.length,
    meanChange: pairs.length ? pairs.reduce((sum, value) => sum + value, 0) / pairs.length : null,
    followupInvited: invited.length,
    followupResponded: invited.filter((item) => item.status === "responded").length,
  };
}

export function completionFor(state: CommunityState, personId: string, offeringId: string) {
  const item = state.offerings.find((entry) => entry.id === offeringId);
  if (!item || item.completion === "none") return "Not applicable";
  const attended = state.attendance.filter(
    (entry) =>
      entry.personId === personId &&
      (entry.status === "attended" || entry.status === "makeup") &&
      state.occurrences.some((occ) => occ.id === entry.occurrenceId && occ.offeringId === offeringId),
  ).length;
  if (item.minimum === 0 && attended === 0) return "No series completion recorded";
  return attended >= item.minimum
    ? "Eligible for configured review"
    : attended + " eligible attendances · " + item.minimum + " required";
}
