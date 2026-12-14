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
  /** Explicit local learner-workspace binding; never inferred from a name or contact detail. */
  ownerId?: string;
  unrelated?: boolean;
};

const validCommunityOwnerId = (value: unknown): value is string =>
  typeof value === "string" && /^(adult|olderAdult|learner-[1-9]\d*)$/.test(value);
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
  offeringId: string;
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
  verifiedHours?: number;
  verifiedReach?: number;
  status: "submitted" | "returned" | "verified";
  history: string[];
};
export type Contributor = {
  personId: string;
  status: "none" | "pending" | "approved" | "accepted" | "declined" | "revoked";
  assignment: string;
  scope: string;
};
export type Trainer = {
  personId: string;
  sourceOfferingId: string;
  competenceReviewed: boolean;
  recognized: boolean;
  status: "none" | "approved" | "revoked";
  version: number;
  site: string;
};
export type DownstreamWorkshop = {
  id: string;
  trainerId: string;
  sourceOfferingId: string;
  version: number;
  site: string;
  attendancePersonIds: string[];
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
  deliveryReadiness: { offeringId: string; cofacilitatorReady: boolean; facilitatorPrepared: boolean }[];
  reflectionPasses: { id: string; personId: string; offeringId: string }[];
  contributors: Contributor[];
  trainers: Trainer[];
  downstreamWorkshops: DownstreamWorkshop[];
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
      {
        id: "P01",
        name: "Evelyn Brooks",
        contact: "Authorized phone only",
        channel: "phone",
        account: "none",
        ownerId: "olderAdult",
      },
      {
        id: "P02",
        name: "Danielle Mitchell",
        contact: "p02@example.test",
        channel: "email",
        account: "active",
        ownerId: "adult",
      },
      { id: "P03", name: "Jordan Lee", contact: "p03@example.test", channel: "email", account: "active" },
      { id: "P04", name: "Casey Rivera", contact: "p04@example.test", channel: "email", account: "active" },
      { id: "P05", name: "Sam Patel", contact: "p05@example.test", channel: "email", account: "active" },
      { id: "P06", name: "Alex Brooks", contact: "Companion · phone", channel: "phone", account: "none" },
      { id: "P07", name: "Riley Thompson", contact: "p07@example.test", channel: "email", account: "active" },
      {
        id: "P08",
        name: "Unrelated Site Actor",
        contact: "Restricted fixture",
        channel: "none",
        account: "active",
        unrelated: true,
      },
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
      { id: "BASE-1", personId: "P01", offeringId: "diabetes", stage: "baseline", score: 2, status: "responded" },
      { id: "BASE-2", personId: "P02", offeringId: "diabetes", stage: "baseline", score: 3, status: "responded" },
      { id: "BASE-3", personId: "P03", offeringId: "diabetes", stage: "baseline", score: 4, status: "responded" },
      { id: "POST-1", personId: "P01", offeringId: "diabetes", stage: "post", score: 4, status: "responded" },
      { id: "POST-2", personId: "P02", offeringId: "diabetes", stage: "post", score: 4, status: "responded" },
      { id: "FOLLOW-1", personId: "P01", offeringId: "diabetes", stage: "30-day", status: "responded" },
      { id: "FOLLOW-2", personId: "P02", offeringId: "diabetes", stage: "30-day", status: "declined" },
      { id: "FOLLOW-3", personId: "P03", offeringId: "diabetes", stage: "30-day", status: "invited" },
      {
        id: "FOLLOW-TTM",
        personId: "P02",
        offeringId: "flourishing-intro",
        stage: "30-day",
        status: "declined",
      },
    ],
    contributions: [],
    notices: [],
    partnerGrant: { active: true, supportRequestId: "S01", offeringId: "ai" },
    deliveryReadiness: [],
    reflectionPasses: [],
    contributors: [],
    trainers: [],
    downstreamWorkshops: [],
  };
}

export function restoreCommunityState(value: unknown): CommunityState {
  const baseline = initialCommunityState();
  if (!value || typeof value !== "object") return baseline;
  const candidate = value as Partial<CommunityState>;
  const array = <K extends keyof CommunityState>(key: K) =>
    Array.isArray(candidate[key]) ? candidate[key] : baseline[key];
  const validOffering = (item: CommunityOffering) =>
    item &&
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    ["interest", "closed", "open", "cancelled", "completed"].includes(item.status);
  const offerings = [
    ...baseline.offerings.map((seed) => ({
      ...seed,
      ...array("offerings").find((item) => item?.id === seed.id && validOffering({ ...seed, ...item })),
    })),
    ...array("offerings").filter(
      (item) => !baseline.offerings.some((seed) => seed.id === item?.id) && validOffering(item),
    ),
  ];
  const occurrences = [
    ...baseline.occurrences.map((seed) => ({ ...seed, ...array("occurrences").find((item) => item?.id === seed.id) })),
    ...array("occurrences").filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.offeringId === "string" &&
        !baseline.occurrences.some((seed) => seed.id === item.id),
    ),
  ];
  const savedPeople = array("people");
  const seededPeople = baseline.people.map((seed) => {
    const restored = { ...seed, ...savedPeople.find((item) => item?.id === seed.id) };
    // Seeded workspace bindings are stable identities, not editable contact-based claims.
    if (seed.ownerId) restored.ownerId = seed.ownerId;
    else delete restored.ownerId;
    return restored;
  });
  const dynamicPeople = savedPeople
    .filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        !baseline.people.some((seed) => seed.id === item.id),
    )
    .map((item) => {
      const restored = { ...item };
      if (item.ownerId !== undefined && !validCommunityOwnerId(item.ownerId)) delete restored.ownerId;
      return restored;
    });
  const reservedOwnerIds = new Set(baseline.people.flatMap((item) => (item.ownerId ? [item.ownerId] : [])));
  const dynamicOwnerCounts = new Map<string, number>();
  for (const item of dynamicPeople) {
    if (item.ownerId) dynamicOwnerCounts.set(item.ownerId, (dynamicOwnerCounts.get(item.ownerId) ?? 0) + 1);
  }
  const people = [
    ...seededPeople,
    ...dynamicPeople.map((item) => {
      if (!item.ownerId || (!reservedOwnerIds.has(item.ownerId) && dynamicOwnerCounts.get(item.ownerId) === 1)) {
        return item;
      }
      // Ambiguous or reserved ownership is withheld; staff history remains available without a learner binding.
      const unbound = { ...item };
      delete unbound.ownerId;
      return unbound;
    }),
  ];
  const downstreamWorkshops = array("downstreamWorkshops").filter(
    (item) =>
      item &&
      typeof item.id === "string" &&
      typeof item.trainerId === "string" &&
      typeof item.sourceOfferingId === "string" &&
      typeof item.site === "string" &&
      Array.isArray(item.attendancePersonIds),
  );
  return {
    ...baseline,
    people,
    offerings,
    occurrences,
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
    deliveryReadiness: array("deliveryReadiness"),
    reflectionPasses: array("reflectionPasses"),
    contributors: array("contributors"),
    trainers: array("trainers"),
    downstreamWorkshops,
  };
}

export type CommunityInput = {
  personId?: string;
  companionId?: string;
  offeringId?: string;
  occurrenceId?: string;
  replacementOccurrenceId?: string;
  supportId?: string;
  resourceId?: string;
  topicId?: string;
  contributionId?: string;
  workshopId?: string;
  category?: string;
  detail?: string;
  status?: string;
  score?: number;
  stage?: "baseline" | "post" | "30-day";
  hours?: number;
  reach?: number;
  verifiedHours?: number;
  verifiedReach?: number;
  topic?: string;
  companion?: boolean;
  version?: number;
  site?: string;
  time?: string;
  location?: string;
  participation?: Participation;
  registration?: RegistrationPolicy;
  completion?: CompletionPolicy;
  recognition?: RecognitionPolicy;
  minimum?: number;
  name?: string;
  contact?: string;
  contactChannel?: CommunityPerson["channel"];
  ownerId?: string;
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
const nextId = (prefix: string, ids: string[]) => {
  let index = ids.length + 1;
  while (ids.includes(prefix + index)) index += 1;
  return prefix + index;
};
const registrationOccurrenceIds = (state: CommunityState, input: CommunityInput) =>
  input.occurrenceId
    ? [input.occurrenceId]
    : state.occurrences.filter((item) => item.offeringId === input.offeringId).map((item) => item.id);

export const communityContracts = {
  participant: contract(
    "community.participant.create",
    "Create a distinct consenting minimal participant, optionally bound explicitly to the current learner workspace.",
    gap(
      "Minimal staff-assisted participant creation, explicit account binding and duplicate review require canonical reconciliation.",
    ),
    (state, input) => {
      if (!input.name?.trim() || !input.contactChannel)
        return invalidInput("Enter a fictional name and contact channel.");
      if (input.contactChannel !== "none" && !input.contact?.trim())
        return invalidInput("Enter the authorized contact detail, or choose no digital contact.");
      if (input.ownerId !== undefined && !validCommunityOwnerId(input.ownerId))
        return invalidInput("Choose a valid local learner identity for this participant binding.");
      if (input.ownerId && state.people.some((item) => item.ownerId === input.ownerId))
        return precondition("This learner already has a bound participant profile.");
      return null;
    },
    (state, input) => ({
      ...state,
      people: [
        ...state.people,
        {
          id: nextId(
            "P-",
            state.people.map((item) => item.id),
          ),
          name: input.name!.trim(),
          contact: input.contact?.trim() || "No digital contact · authorized staff channel only",
          channel: input.contactChannel!,
          account: input.ownerId ? "active" : "none",
          ...(input.ownerId ? { ownerId: input.ownerId } : {}),
        },
      ],
    }),
    (state, input) => {
      if (input.ownerId !== undefined) {
        return validCommunityOwnerId(input.ownerId) && state.people.some((item) => item.ownerId === input.ownerId)
          ? "This learner already has a bound participant profile; no duplicate identity was created."
          : null;
      }
      return state.people.some(
        (item) =>
          !item.unrelated &&
          item.name.trim().toLowerCase() === input.name?.trim().toLowerCase() &&
          item.channel === input.contactChannel &&
          (item.contact.trim().toLowerCase() === (input.contact?.trim() || "").toLowerCase() ||
            input.contactChannel === "none"),
      )
        ? "A matching participant already exists. Review that identity instead of creating a duplicate."
        : null;
    },
  ),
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
      !person(state, input) || person(state, input)!.unrelated || !offering(state, input)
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
      const companion = state.people.find((entry) => entry.id === input.companionId);
      const ids = registrationOccurrenceIds(state, input);
      const occurrences = ids.map((id) => state.occurrences.find((entry) => entry.id === id));
      if (!item || !who || who.unrelated) return invalidInput("Choose a valid participant and offering.");
      if (item.status !== "open") return precondition("Registration is not open.");
      if ((item.participation === "series" || item.participation === "drop-in") && !input.occurrenceId)
        return invalidInput("Choose an occurrence for this selectable offering.");
      if (!ids.length || occurrences.some((occ) => !occ || occ.offeringId !== item.id))
        return invalidInput("Choose occurrences that belong to this offering.");
      if (occurrences.some((occ) => occ!.cancelled))
        return precondition("A cancelled occurrence cannot accept registration. Choose an available alternative.");
      const seats = input.companion ? 2 : 1;
      const constrained = occurrences.find((occ) => occ!.capacity - occ!.reserved < seats);
      if (constrained) {
        const available = constrained!.capacity - constrained!.reserved;
        return precondition(
          input.companion
            ? "Two seats are needed but only " + available + " remains. No seats were booked."
            : "This occurrence is full. Choose another session or join the waitlist.",
        );
      }
      if (input.companion && (!companion || companion.unrelated || companion.id === who.id))
        return invalidInput("Choose a distinct companion identity for the second seat.");
      return null;
    },
    (state, input) => {
      const ids = registrationOccurrenceIds(state, input);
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
            ...(input.companion ? { companionId: input.companionId } : {}),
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
    (state, input) => {
      const who = person(state, input);
      if (!who || who.unrelated || !offering(state, input) || !input.category)
        return invalidInput("Choose a person, offering and support category.");
      return null;
    },
    (state, input) => {
      let sequence = state.support.length + 1;
      let id = "S" + String(sequence).padStart(2, "0");
      while (state.support.some((item) => item.id === id)) {
        sequence += 1;
        id = "S" + String(sequence).padStart(2, "0");
      }
      const who = person(state, input)!;
      return {
        ...state,
        support: [
          ...state.support,
          {
            id,
            personId: input.personId!,
            offeringId: input.offeringId!,
            category: input.category!,
            detail: input.detail?.trim() || "No optional explanation provided",
            status: "new",
            contact:
              input.channel === "phone" || who.channel === "phone"
                ? "phone"
                : who.channel === "none"
                  ? "print"
                  : "email",
            updatedAt: "2026-12-13T11:00:00-08:00",
          },
        ],
      };
    },
  ),
  supportStatus: contract(
    "community.support.status",
    "Respond to, arrange, close or cancel a support request.",
    gap("Support assignment, response and scoped delegation commands are not reconciled."),
    (state, input) => {
      if (!state.support.some((item) => item.id === input.supportId))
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
        item.id === input.supportId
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
    (state, input) => {
      const original = currentAttendance(state, input);
      const replacement = state.occurrences.find((item) => item.id === input.replacementOccurrenceId);
      const source = state.occurrences.find((item) => item.id === input.occurrenceId);
      if (original?.status !== "absent")
        return precondition("A missed original occurrence is required before makeup evidence.");
      if (
        !replacement ||
        !source ||
        replacement.id === source.id ||
        replacement.offeringId !== source.offeringId ||
        replacement.cancelled
      )
        return invalidInput("Choose a different available replacement occurrence from the same offering.");
      return null;
    },
    (state, input) => ({
      ...state,
      attendance: [
        ...state.attendance,
        {
          id: "MAKEUP-" + input.personId + "-" + input.occurrenceId + "-" + input.replacementOccurrenceId,
          personId: input.personId!,
          occurrenceId: input.replacementOccurrenceId!,
          originalOccurrenceId: input.occurrenceId,
          status: "makeup",
        },
      ],
    }),
    (state, input) =>
      state.attendance.some(
        (item) =>
          item.personId === input.personId &&
          item.originalOccurrenceId === input.occurrenceId &&
          item.occurrenceId === input.replacementOccurrenceId,
      )
        ? "This makeup is already recorded; no duplicate evidence was created."
        : null,
  ),
  reschedule: contract(
    "community.occurrence.reschedule",
    "Change one occurrence and notify only its registered learners.",
    gap("No verified occurrence reschedule plus scoped-notification command; local schedule change is synthetic."),
    (state, input) => {
      if (!state.occurrences.some((item) => item.id === input.occurrenceId))
        return invalidInput("Choose a valid occurrence.");
      if (!input.time?.trim() || !input.location?.trim()) return invalidInput("Enter the new time and location.");
      return null;
    },
    (state, input) => ({
      ...state,
      occurrences: state.occurrences.map((item) =>
        item.id === input.occurrenceId ? { ...item, location: input.location!.trim(), time: input.time!.trim() } : item,
      ),
      notices: [
        ...state.notices,
        ...state.registrations
          .filter((item) => item.occurrenceIds.includes(input.occurrenceId!) && item.status === "confirmed")
          .map((item) => ({
            id: "CHANGE-" + item.id + "-" + input.occurrenceId,
            personId: item.personId,
            offeringId: item.offeringId,
            text:
              "Session moved to " +
              input.location!.trim() +
              " at " +
              input.time!.trim() +
              ". Your other sessions are unchanged.",
            simulated: true as const,
          })),
      ],
    }),
    (state, input) =>
      state.occurrences.some(
        (item) =>
          item.id === input.occurrenceId &&
          item.time === input.time?.trim() &&
          item.location === input.location?.trim(),
      )
        ? "This schedule change is already recorded; no duplicate notice was created."
        : null,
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
    (state, input) => {
      if (!offering(state, input)) return invalidInput("Choose an existing offering.");
      if (!input.participation || !input.registration || !input.completion || !input.recognition)
        return invalidInput("Choose all four independent policy axes.");
      if (!Number.isInteger(input.minimum) || input.minimum! < 0)
        return invalidInput("Enter a non-negative whole-number completion minimum.");
      if (input.participation === "cohort" && input.registration === "occurrences")
        return invalidInput("A fixed cohort uses whole-class registration; choose a valid combination.");
      return null;
    },
    (state, input) => ({
      ...state,
      offerings: state.offerings.map((item) =>
        item.id === input.offeringId
          ? {
              ...item,
              participation: input.participation!,
              registration: input.registration!,
              completion: input.completion!,
              recognition: input.recognition!,
              minimum: input.minimum!,
            }
          : item,
      ),
    }),
  ),
  readiness: contract(
    "community.delivery.ready",
    "Resolve synthetic co-facilitator and preparation readiness.",
    gap("Facilitator readiness/assignment and version-pinned delivery-kit contracts need reconciliation."),
    (state, input) => (!offering(state, input) ? invalidInput("Choose an existing offering.") : null),
    (state, input) => ({
      ...state,
      deliveryReadiness: [
        ...state.deliveryReadiness.filter((item) => item.offeringId !== input.offeringId),
        { offeringId: input.offeringId!, cofacilitatorReady: true, facilitatorPrepared: true },
      ],
    }),
    (state, input) =>
      state.deliveryReadiness.some(
        (item) => item.offeringId === input.offeringId && item.cofacilitatorReady && item.facilitatorPrepared,
      )
        ? "This offering's assignment and preparation checklist is already complete."
        : null,
  ),
  resourceRevision: contract(
    "community.resource.revise",
    "Approve a corrected version and withdraw prior distribution.",
    gap(
      "Version correction, rights withdrawal, pinned history and governed adoption are not one verified resource command.",
    ),
    (state, input) => {
      if (!state.resources.some((item) => item.id === input.resourceId))
        return invalidInput("Choose an existing resource.");
      if (!input.detail?.trim()) return invalidInput("Record a correction or withdrawal reason.");
      return null;
    },
    (state, input) => ({
      ...state,
      resources: state.resources.map((item) =>
        item.id === input.resourceId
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
      const who = person(state, input);
      if (!who || who.unrelated || !offering(state, input) || !input.stage)
        return invalidInput("Choose a valid person, offering and response stage.");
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
        ...state.outcomes.filter(
          (item) =>
            !(item.personId === input.personId && item.offeringId === input.offeringId && item.stage === input.stage),
        ),
        {
          id: "OUT-" + input.personId + "-" + input.offeringId + "-" + input.stage,
          personId: input.personId!,
          offeringId: input.offeringId!,
          stage: input.stage!,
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
        (item) =>
          item.personId === input.personId &&
          item.offeringId === input.offeringId &&
          item.stage === input.stage &&
          item.status === "responded",
      )
        ? precondition("No responded outcome is eligible to void; existing evidence was not changed.")
        : null,
    (state, input) => ({
      ...state,
      outcomes: state.outcomes.map((item) =>
        item.personId === input.personId &&
        item.offeringId === input.offeringId &&
        item.stage === input.stage &&
        item.status === "responded"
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
      const who = person(state, input);
      if (!who || who.unrelated) return invalidInput("Choose an eligible fictional participant.");
      const current = state.contributors.find((item) => item.personId === input.personId)?.status ?? "none";
      const allowed =
        (input.status === "pending" && ["none", "declined", "revoked"].includes(current)) ||
        (input.status === "approved" && current === "pending") ||
        (input.status === "accepted" && current === "approved") ||
        (input.status === "declined" && ["approved", "accepted"].includes(current)) ||
        (input.status === "revoked" && current !== "none" && current !== "revoked");
      return allowed ? null : precondition("This contributor transition is not allowed from the current state.");
    },
    (state, input) => {
      const current = state.contributors.find((item) => item.personId === input.personId) ?? {
        personId: input.personId!,
        status: "none" as const,
        assignment: "Technology welcome helper · January practice lab",
        scope: "Assigned AI practice lab only",
      };
      const next = { ...current, status: (input.status ?? "pending") as Contributor["status"] };
      return {
        ...state,
        contributors: [...state.contributors.filter((item) => item.personId !== input.personId), next],
      };
    },
  ),
  trainer: contract(
    "community.trainer.authorize",
    "Review competence and separately authorize scoped delivery.",
    gap(
      "Competence recognition is distinct from revocable trainer/content/site authorization; no verified lifecycle command.",
    ),
    (state, input) => {
      const who = person(state, input);
      if (!who || who.unrelated) return invalidInput("Choose an eligible fictional participant.");
      const sourceOfferingId = input.offeringId ?? "preparedness";
      const current = state.trainers.find(
        (item) => item.personId === input.personId && item.sourceOfferingId === sourceOfferingId,
      );
      if (
        input.status === "review" &&
        !state.attendance.some(
          (entry) =>
            entry.personId === input.personId &&
            entry.status === "attended" &&
            state.occurrences.some((occ) => occ.id === entry.occurrenceId && occ.offeringId === sourceOfferingId),
        )
      )
        return precondition("Verified source-offering attendance is required before competence review.");
      const allowed =
        (input.status === "review" && !current?.competenceReviewed) ||
        (input.status === "approved" && current?.competenceReviewed && current.status === "none") ||
        (input.status === "revoked" && current?.status === "approved");
      return allowed
        ? null
        : precondition("Review recognition before authorization, and revoke only current authorization.");
    },
    (state, input) => {
      const sourceOfferingId = input.offeringId ?? "preparedness";
      const current = state.trainers.find(
        (item) => item.personId === input.personId && item.sourceOfferingId === sourceOfferingId,
      ) ?? {
        personId: input.personId!,
        sourceOfferingId,
        competenceReviewed: false,
        recognized: false,
        status: "none" as const,
        version: input.version ?? 1,
        site: input.site ?? "Hayward Community Learning Center",
      };
      const next =
        input.status === "review"
          ? { ...current, competenceReviewed: true, recognized: true }
          : { ...current, status: (input.status ?? "approved") as Trainer["status"] };
      return {
        ...state,
        trainers: [
          ...state.trainers.filter(
            (item) => !(item.personId === input.personId && item.sourceOfferingId === sourceOfferingId),
          ),
          next,
        ],
      };
    },
  ),
  contribution: contract(
    "community.contribution.submit",
    "Submit minimal synthetic community-service evidence.",
    gap(
      "Service evidence, correction history, supervisor verification and reported/verified reach are not reconciled.",
    ),
    (state, input) => {
      const who = person(state, input);
      if (!who || who.unrelated) return invalidInput("Choose an eligible fictional participant.");
      if (!input.hours || input.hours <= 0 || !Number.isInteger(input.reach) || input.reach! < 0)
        return invalidInput("Enter positive hours and a non-negative whole-number aggregate reach.");
      const current = state.contributions.find((item) => item.id === input.contributionId);
      if (input.contributionId && (!current || current.personId !== input.personId || current.status !== "returned"))
        return precondition("Only the selected returned evidence can be corrected through this action.");
      return null;
    },
    (state, input) => {
      const current = state.contributions.find((item) => item.id === input.contributionId);
      const next: Contribution = {
        id:
          current?.id ??
          nextId(
            "SERVICE-" + input.personId + "-",
            state.contributions.map((item) => item.id),
          ),
        personId: input.personId!,
        kind: "service",
        hours: input.hours!,
        reportedReach: input.reach!,
        status: "submitted",
        history: [
          ...(current?.history ?? []),
          (current ? "Corrected submission " : "Submitted ") +
            input.hours +
            " hours / " +
            input.reach +
            " reported residents",
        ],
      };
      return {
        ...state,
        contributions: [...state.contributions.filter((item) => item.id !== next.id), next],
      };
    },
  ),
  reviewContribution: contract(
    "community.contribution.review",
    "Return or verify service evidence with a preserved history.",
    gap("Supervisor return/correction/verification commands are not reconciled."),
    (state, input) => {
      const current = state.contributions.find((item) => item.id === input.contributionId);
      if (
        !current ||
        !["submitted", "returned"].includes(current.status) ||
        !["returned", "verified"].includes(input.status ?? "")
      )
        return precondition("Choose submitted or returned evidence and a valid review transition.");
      if (input.status === "returned" && current.status !== "submitted")
        return precondition("Returned evidence must be corrected and resubmitted before another review.");
      if (input.status === "returned" && !input.detail?.trim())
        return invalidInput("Record a correction reason before returning evidence.");
      if (
        input.status === "verified" &&
        (!input.verifiedHours ||
          input.verifiedHours <= 0 ||
          input.verifiedHours > current.hours ||
          !Number.isInteger(input.verifiedReach) ||
          input.verifiedReach! < 0 ||
          input.verifiedReach! > current.reportedReach)
      )
        return invalidInput("Verify supported hours and reach no greater than the submitted evidence.");
      return null;
    },
    (state, input) => ({
      ...state,
      contributions: state.contributions.map((item) =>
        item.id === input.contributionId
          ? {
              ...item,
              status: input.status === "returned" ? "returned" : "verified",
              verifiedHours: input.status === "returned" ? undefined : input.verifiedHours,
              verifiedReach: input.status === "returned" ? undefined : input.verifiedReach,
              history: [
                ...item.history,
                input.status === "returned"
                  ? "Returned: " + input.detail!.trim()
                  : "Supervisor verified " +
                    input.verifiedHours +
                    " hours and " +
                    input.verifiedReach +
                    " evidence-supported residents; remaining reach stays self-reported",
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
    (state, input) => {
      const topic = state.topics.find((item) => item.id === input.topicId);
      if (!topic) return invalidInput("Choose an existing topic request.");
      if (topic.draftOfferingId) return precondition("This topic is already linked to a private draft.");
      return null;
    },
    (state, input) => {
      const draftOfferingId = nextId(
        "draft-community-offering-",
        state.topics.flatMap((item) => item.draftOfferingId ?? []),
      );
      return {
        ...state,
        topics: state.topics.map((item) => (item.id === input.topicId ? { ...item, draftOfferingId } : item)),
      };
    },
  ),
  reflection: contract(
    "community.ttm.pass-reflection",
    "Record only the choice to pass, never a private reflection narrative.",
    gap("Optional offline reflection choice does not require or have a verified persistence contract."),
    (state, input) => {
      const who = person(state, input);
      if (!who || who.unrelated || !offering(state, input)) return invalidInput("Choose a participant and offering.");
      return null;
    },
    (state, input) => ({
      ...state,
      reflectionPasses: [
        ...state.reflectionPasses,
        {
          id: "REFLECTION-" + input.personId + "-" + input.offeringId,
          personId: input.personId!,
          offeringId: input.offeringId!,
        },
      ],
    }),
    (state, input) =>
      state.reflectionPasses.some((item) => item.personId === input.personId && item.offeringId === input.offeringId)
        ? "This participant's choice to pass is already recorded; no narrative was stored."
        : null,
  ),
  downstream: contract(
    "community.trainer.create-downstream",
    "Create a scoped downstream workshop from the authorized version and site.",
    gap("Trainer-scoped downstream Class creation and separate reach evidence need canonical reconciliation."),
    (state, input) => {
      const trainer = state.trainers.find(
        (item) => item.personId === input.personId && item.sourceOfferingId === input.offeringId,
      );
      if (trainer?.status !== "approved")
        return precondition("Current scoped trainer authorization is required; recognition alone is insufficient.");
      if (!input.workshopId?.trim() || input.version !== trainer.version || input.site !== trainer.site)
        return precondition("Workshop identity, source, version and site must match the current approved scope.");
      return null;
    },
    (state, input) => ({
      ...state,
      downstreamWorkshops: [
        ...state.downstreamWorkshops,
        {
          id: input.workshopId!.trim(),
          trainerId: input.personId!,
          sourceOfferingId: input.offeringId!,
          version: input.version!,
          site: input.site!,
          attendancePersonIds: [],
        },
      ],
    }),
    (state, input) =>
      state.downstreamWorkshops.some((item) => item.id === input.workshopId?.trim())
        ? "This downstream workshop identity already exists; no duplicate was created."
        : null,
  ),
  downstreamAttendance: contract(
    "community.trainer.record-downstream-attendance",
    "Record distinct verified downstream participation without changing source training.",
    gap("Downstream occurrence attendance requires canonical Class/session participant reconciliation."),
    (state, input) => {
      const who = person(state, input);
      if (!who || who.unrelated) return invalidInput("Choose an eligible downstream participant.");
      const workshop = state.downstreamWorkshops.find((item) => item.id === input.workshopId);
      if (!workshop) return invalidInput("Choose an existing downstream workshop.");
      const trainer = state.trainers.find(
        (item) => item.personId === workshop.trainerId && item.sourceOfferingId === workshop.sourceOfferingId,
      );
      if (trainer?.status !== "approved" || trainer.version !== workshop.version || trainer.site !== workshop.site)
        return precondition("Current trainer authorization matching this workshop scope is required.");
      return null;
    },
    (state, input) => ({
      ...state,
      downstreamWorkshops: state.downstreamWorkshops.map((item) =>
        item.id === input.workshopId
          ? { ...item, attendancePersonIds: [...item.attendancePersonIds, input.personId!] }
          : item,
      ),
    }),
    (state, input) =>
      state.downstreamWorkshops.some(
        (item) => item.id === input.workshopId && item.attendancePersonIds.includes(input.personId!),
      )
        ? "This downstream participation is already recorded; no duplicate was created."
        : null,
  ),
  claim: contract(
    "community.identity.claim",
    "Review then verify a fictional account-history binding.",
    gap(
      "Safe guest identity claim, ambiguity review and verified binding semantics are not available in the inspected contracts.",
    ),
    (state, input) => {
      const claimant = person(state, input);
      if (!claimant || claimant.unrelated) return invalidInput("Choose an eligible fictional participant.");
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

export function outcomeSummary(state: CommunityState, offeringId: string) {
  const scoped = state.outcomes.filter((item) => item.offeringId === offeringId);
  const baseline = scoped.filter((item) => item.stage === "baseline" && item.status === "responded");
  const pairs = baseline.flatMap((before) => {
    const after = scoped.find(
      (item) => item.personId === before.personId && item.stage === "post" && item.status === "responded",
    );
    return after && typeof before.score === "number" && typeof after.score === "number"
      ? [after.score - before.score]
      : [];
  });
  const invited = scoped.filter((item) => item.stage === "30-day" && item.status !== "void");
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
