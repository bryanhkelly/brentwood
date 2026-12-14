import { invalidInput, precondition, type CommandContract, type RegisteredContract } from "./interaction-contract.ts";
import {
  networkDeliveryReady,
  networkOffering,
  type NetworkAttendance,
  type NetworkDistribution,
} from "./ecosystem-state.ts";
import type { ClassInstruction } from "./class-instruction-state.ts";

const sessionId = "local-session";
const localAssessment = { title: "Local assessment", maxPoints: 5, passing: 0 };

/**
 * Distributed Class lifecycle: national curriculum release, regional distribution, local adoption,
 * immutable Class pinning, site and facilitator readiness, registration and Class evidence.
 */

type CurriculumVersions = Parameters<typeof networkOffering>[1];

export type DistributionContext = {
  /** Currently published national curriculum version, if any. */
  publishedVersion: number | null;
  versions: CurriculumVersions;
  /** Staff eligible to facilitate the selected local delivery site. */
  facilitators?: readonly { id: string; name: string }[];
  /** Registry sites available to the local organization. */
  sites?: readonly { id: string; organizationId: string; status: string }[];
  /** Current registrations, which capacity can never go below. */
  registrationCount?: number;
};

export type EvidenceContext = {
  distribution: NetworkDistribution;
  versions: CurriculumVersions;
  /** Learners registered for the Class, with the pinned activities each has completed. */
  roster: readonly { id: string; name: string; completed: readonly string[] }[];
  /** Active facilitators; omitted only in isolated structural command tests. */
  facilitators?: readonly { id: string; name: string }[];
  /** Current registry state prevents new evidence after a site is archived. */
  sites?: readonly { id: string; organizationId: string; status: string }[];
};
type EvidenceInput<Value> = { learnerId: string; value: Value };

type DistributionCommand<Input = void> = CommandContract<NetworkDistribution, Input, DistributionContext>;
/** Per-learner evidence in the distributed Class's own Class records. */
type EvidenceCommand<Value> = CommandContract<ClassInstruction, EvidenceInput<Value>, EvidenceContext>;

const label = (version: number | null) => "version " + version;

const releaseToRegion: DistributionCommand = {
  id: "distributed-class.release-to-region",
  kind: "command",
  summary: "Release the published national curriculum version to the regional jurisdiction.",
  roles: ["network-administrator"],
  sdk: {
    status: "partial",
    operationId: "deployOffering",
    method: "POST",
    path: "/api/v1/deployments",
    gap: "No network distribution operation scopes a curriculum version release to a regional jurisdiction; deployOffering creates an operational deployment instead.",
  },
  effects: ["curriculum", "deployment", "intelligence"],
  satisfied: (state, _input, { publishedVersion }) =>
    publishedVersion !== null && state.regionalVersion !== null && publishedVersion <= state.regionalVersion
      ? "The region already has " + label(state.regionalVersion) + "."
      : null,
  validate: (_state, _input, { publishedVersion, versions }) =>
    publishedVersion === null || !versions.some((version) => version.id === publishedVersion)
      ? precondition("Publish a national curriculum version before releasing it to the region.")
      : null,
  apply: (state, _input, { publishedVersion }) => ({ ...state, regionalVersion: publishedVersion }),
};

const adoptLocally: DistributionCommand = {
  id: "distributed-class.adopt-locally",
  kind: "command",
  summary: "Adopt the regional curriculum release for local delivery.",
  roles: ["site-administrator"],
  sdk: {
    status: "gap",
    gap: "No operation records a local organization adopting a regionally released curriculum version; adoptCurriculum is Class-scoped.",
  },
  effects: ["deployment", "site-operations"],
  satisfied: (state) =>
    state.regionalVersion !== null && state.regionalVersion === state.localVersion
      ? "Local delivery already uses " + label(state.localVersion) + "."
      : null,
  validate: (state) =>
    state.regionalVersion === null
      ? precondition("The region must release a curriculum version before local adoption.")
      : null,
  apply: (state) => ({ ...state, localVersion: state.regionalVersion }),
};

const pinClassCurriculum: DistributionCommand = {
  id: "distributed-class.pin-curriculum",
  kind: "command",
  summary: "Pin the locally adopted curriculum version to the Class. Later releases do not change a pinned Class.",
  roles: ["site-administrator"],
  sdk: {
    status: "mapped",
    operationId: "adoptCurriculum",
    method: "POST",
    path: "/api/v1/classes/{classId}/curriculum-adoptions",
  },
  effects: ["deployment", "facilitation", "learner"],
  satisfied: (state) =>
    state.classVersion !== null
      ? "The Class remains pinned to " + label(state.classVersion) + ". Later releases do not change it."
      : null,
  validate: (state) =>
    state.localVersion === null ? precondition("Adopt a curriculum version locally before pinning the Class.") : null,
  apply: (state) => ({ ...state, classVersion: state.localVersion }),
};

const assignFacilitator: DistributionCommand<{ facilitatorId: string }> = {
  id: "distributed-class.assign-facilitator",
  kind: "command",
  summary: "Assign or replace the Class facilitator with an eligible active staff member.",
  roles: ["site-administrator"],
  sdk: {
    status: "mapped",
    operationId: "assignClassStaff",
    method: "POST",
    path: "/api/v1/classes/{classId}/staff-assignments",
  },
  effects: ["deployment", "facilitation", "calendar"],
  satisfied: (state, { facilitatorId }, { facilitators = [] }) =>
    state.facilitatorId === facilitatorId
      ? (facilitators.find((person) => person.id === facilitatorId)?.name ?? "This facilitator") +
        " is already assigned."
      : null,
  validate: (state, { facilitatorId }, { facilitators = [{ id: "jordan", name: "Jordan Williams" }] }) => {
    if (state.classVersion === null) return precondition("Pin the Class curriculum before assigning a facilitator.");
    if (!facilitators.some((person) => person.id === facilitatorId))
      return precondition("Choose an active Instructor or Room facilitator for this Class.");
    return null;
  },
  apply: (state, { facilitatorId }) => ({ ...state, facilitatorId }),
};

const confirmSiteReadiness: DistributionCommand<{ siteId: string; capacity: number }> = {
  id: "distributed-class.confirm-site",
  kind: "command",
  summary: "Confirm an active registry site and capacity for local Class delivery.",
  roles: ["site-administrator"],
  sdk: {
    status: "partial",
    operationId: "getLaunchReadiness",
    method: "GET",
    path: "/api/v1/organizations/{organizationId}/operations/{operationId}/sites/{siteId}/launches/{launchId}/readiness",
    gap: "Readiness is readable but no command confirms a Class delivery site and capacity; confirmation is simulated.",
  },
  effects: ["deployment", "site-operations"],
  satisfied: (state, { siteId, capacity }) =>
    state.siteReady && state.siteId === siteId && state.capacity === capacity
      ? "The delivery site and capacity are already confirmed."
      : null,
  validate: (state, { siteId, capacity }, { sites, registrationCount = 0 }) => {
    if (state.classVersion === null)
      return precondition("Pin the Class curriculum before confirming its delivery site.");
    const site = sites?.find((row) => row.id === siteId);
    if (sites && (!site || site.organizationId !== "local-congregation" || site.status !== "active"))
      return precondition("Choose an active site belonging to the local organization.");
    if (!Number.isSafeInteger(capacity) || capacity < 1 || capacity > 10000)
      return invalidInput("Choose a whole-number Class capacity from 1 to 10,000.");
    if (capacity < registrationCount)
      return precondition("Capacity cannot be lower than the current " + registrationCount + " registrations.");
    return null;
  },
  apply: (state, { siteId, capacity }) => ({
    ...state,
    siteId,
    capacity,
    siteReady: true,
    registrationOpen: state.siteId === siteId ? state.registrationOpen : false,
  }),
};

const setRegistration: DistributionCommand<{ open: boolean }> = {
  id: "distributed-class.set-registration",
  kind: "command",
  summary: "Open or close local registration. Closing keeps existing learners' access and evidence.",
  roles: ["site-administrator", "registrar"],
  sdk: {
    status: "mapped",
    operationId: "setClassRegistration",
    method: "POST",
    path: "/api/v1/classes/{classId}/registration",
  },
  effects: ["discovery", "registration", "registrar", "intelligence"],
  satisfied: (state, { open }) =>
    state.registrationOpen === open ? "Registration is already " + (open ? "open." : "closed.") : null,
  validate: (state, { open }, { facilitators, sites }) =>
    open && !networkDeliveryReady(state, facilitators)
      ? precondition(
          "Pin the curriculum, confirm the delivery site and assign the facilitator before opening registration.",
        )
      : open && sites && !sites.some((site) => site.id === state.siteId && site.status === "active")
        ? precondition("Reopen the delivery site or confirm another active site before opening registration.")
        : null,
  apply: (state, { open }) => ({ ...state, registrationOpen: open }),
};

const attendanceValues: readonly NetworkAttendance[] = ["present", "late", "absent", "excused"];

function evidencePrerequisite(
  { distribution, versions, roster, facilitators, sites }: EvidenceContext,
  learnerId: string,
) {
  if (!networkDeliveryReady(distribution, facilitators) || !networkOffering(distribution, versions, facilitators))
    return precondition("Prepare the Class before recording evidence.");
  if (sites && !sites.some((site) => site.id === distribution.siteId && site.status === "active"))
    return precondition("Reopen the delivery site or confirm another active site before recording evidence.");
  if (!roster.some((learner) => learner.id === learnerId))
    return precondition("Register the learner before recording Class evidence.");
  return null;
}

const recordAttendance: EvidenceCommand<NetworkAttendance | null> = {
  id: "distributed-class.record-attendance",
  kind: "command",
  summary: "Record or clear a registered learner's session attendance. Clearing attendance clears their score.",
  roles: ["facilitator"],
  sdk: {
    status: "mapped",
    operationId: "recordSessionAttendance",
    method: "POST",
    path: "/api/v1/session-participants/{participantId}/attendance",
  },
  effects: ["facilitation", "registrar", "academic-records", "intelligence"],
  satisfied: (state, { learnerId, value }) =>
    (state.attendance[sessionId]?.[learnerId] ?? null) === value ? "Attendance is already recorded." : null,
  validate: (_state, { learnerId, value }, context) =>
    evidencePrerequisite(context, learnerId) ??
    (value !== null && !attendanceValues.includes(value) ? invalidInput("Choose a recorded attendance status.") : null),
  apply: (state, { learnerId, value }) => {
    const session = { ...state.attendance[sessionId] };
    const scores = { ...state.scores };
    if (value === null) {
      delete session[learnerId];
      delete scores[learnerId];
    } else session[learnerId] = value;
    return {
      ...state,
      attendance: { ...state.attendance, [sessionId]: session },
      ...(Object.keys(scores).length
        ? { assessment: localAssessment, scores }
        : { assessment: undefined, scores: undefined }),
    };
  },
};

const recordAssessment: EvidenceCommand<number | null> = {
  id: "distributed-class.record-assessment",
  kind: "command",
  summary: "Record or clear a registered learner's 0–5 point assessment score.",
  roles: ["facilitator"],
  sdk: {
    status: "partial",
    operationId: "scoreAssessmentResponse",
    method: "POST",
    path: "/api/v1/assessment-responses/{responseId}/scores",
    gap: "The SDK scores individual responses within an administered attempt; a direct facilitator-entered Class assessment total has no operation.",
  },
  effects: ["facilitation", "academic-records", "intelligence"],
  satisfied: (state, { learnerId, value }) =>
    (state.scores?.[learnerId] ?? null) === value ? "The score is already recorded." : null,
  validate: (state, { learnerId, value }, context) => {
    const blocked = evidencePrerequisite(context, learnerId);
    if (blocked || value === null) return blocked;
    const learner = context.roster.find((row) => row.id === learnerId)!;
    const lessons = networkOffering(context.distribution, context.versions)?.lessons ?? [];
    if (state.attendance[sessionId]?.[learnerId] === undefined)
      return precondition("Record session attendance before the assessment.");
    if (!lessons.length || !lessons.every((lesson) => learner.completed.includes(lesson)))
      return precondition(learner.name + " must complete every pinned activity before the assessment is scored.");
    if (!Number.isInteger(value) || value < 0 || value > 5)
      return invalidInput("Choose a whole-number score from 0 to 5.");
    return null;
  },
  apply: (state, { learnerId, value }) => {
    const scores = { ...state.scores };
    if (value === null) delete scores[learnerId];
    else scores[learnerId] = value;
    return Object.keys(scores).length
      ? { ...state, assessment: localAssessment, scores }
      : { ...state, assessment: undefined, scores: undefined };
  },
};

export const distributedClassOperations = {
  releaseToRegion,
  adoptLocally,
  pinClassCurriculum,
  assignFacilitator,
  confirmSiteReadiness,
  setRegistration,
  recordAttendance,
  recordAssessment,
} as const;

export const distributedClassContracts: readonly RegisteredContract[] = Object.values(
  distributedClassOperations,
) as readonly RegisteredContract[];
