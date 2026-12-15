import { precondition, type CommandContract, type RegisteredContract } from "./interaction-contract.ts";
import { demoOfferings, type DemoOffering, type EcosystemState } from "./ecosystem-state.ts";
import {
  pilotLearnerCandidates,
  pilotRegistered,
  pilotSeatStatus,
  siteProjection,
  type PilotSeatRequest,
  type PilotState,
} from "./state.ts";
import { classLearners, programClass } from "./class-instruction-state.ts";
import { programRegistrationCount, referenceOfferings } from "./reference-offerings.ts";

/**
 * Enrollment: direct registration, the pilot applicant's seat hold, waitlist and placement,
 * institutional admission applications and guardian-consented after-school placement.
 * Capacity, holds and registration availability are read from the shared site projection.
 */

type Source = { source: "public" | "registrar" };
type PilotRegistrationInput = Source & { learnerId: string };
type PilotLearnerInput = { learnerId: string };
type PilotCommand<Input> = CommandContract<PilotState, Input, void>;

function pilotLearner(state: PilotState, learnerId: string) {
  return pilotLearnerCandidates(state).find((person) => person.id === learnerId);
}

function learnerName(state: PilotState, learnerId: string) {
  return pilotLearner(state, learnerId)?.label ?? "This learner";
}

function validPilotLearner(state: PilotState, learnerId: string) {
  const account = state.learnerAccounts.find((learner) => learner.id === learnerId);
  return pilotLearner(state, learnerId) && (!account || account.organizationId === "community")
    ? null
    : precondition("This learner is not available for pilot registration.");
}

function setPilotSeatRequest(state: PilotState, learnerId: string, status: PilotSeatRequest["status"]): PilotState {
  const current = state.pilotSeatRequests.filter((request) => request.learnerId !== learnerId);
  return { ...state, pilotSeatRequests: [...current, { learnerId, status }] };
}

const registerPilotLearner: PilotCommand<PilotRegistrationInput> = {
  id: "pilot-enrollment.register",
  kind: "command",
  summary:
    "Confirm a learner's pilot placement. A held seat is claimed; otherwise a seat must be available and public registration open.",
  roles: ["learner", "registrar"],
  sdk: { status: "mapped", operationId: "enrollInClass", method: "POST", path: "/api/v1/class-enrollments" },
  effects: ["registration", "registrar", "facilitation", "calendar", "learner", "intelligence"],
  satisfied: (state, { learnerId }) =>
    pilotRegistered(state, learnerId) ? learnerName(state, learnerId) + " is already registered." : null,
  validate: (state, { source, learnerId }) => {
    const invalid = validPilotLearner(state, learnerId);
    if (invalid) return invalid;
    const projection = siteProjection(state);
    if (pilotSeatStatus(state, learnerId) === "waitlisted")
      return precondition(
        learnerName(state, learnerId) +
          " is on the waitlist. Promote the entry to a seat hold before confirming placement.",
      );
    if (pilotSeatStatus(state, learnerId) === "held") return null;
    if (source === "public" && !projection.registrationOpen)
      return precondition("Registration is closed for this Class.");
    if (projection.available === 0) return precondition("The Class is full. Hold a seat or join the waitlist.");
    return null;
  },
  apply: (state, { learnerId }) => ({
    ...state,
    personalLearning: {
      ...state.personalLearning,
      [learnerId]: { ...state.personalLearning[learnerId], digital: [] },
    },
    pilotSeatRequests: state.pilotSeatRequests.filter((request) => request.learnerId !== learnerId),
  }),
};

function seatRequestBlocked(state: PilotState, source: Source["source"], learnerId: string) {
  const invalid = validPilotLearner(state, learnerId);
  if (invalid) return invalid;
  if (pilotRegistered(state, learnerId)) return precondition(learnerName(state, learnerId) + " is already registered.");
  if (source === "public" && !siteProjection(state).registrationOpen)
    return precondition("Registration is closed for this Class.");
  return null;
}

const holdSeat: PilotCommand<PilotRegistrationInput> = {
  id: "pilot-enrollment.hold-seat",
  kind: "command",
  summary: "Hold an available seat for a pilot learner. A registrar may promote a waitlist entry to a hold.",
  roles: ["learner", "registrar"],
  sdk: { status: "mapped", operationId: "holdClassSeat", method: "POST", path: "/api/v1/seat-reservations" },
  effects: ["registration", "registrar", "intelligence"],
  satisfied: (state, { learnerId }) =>
    pilotSeatStatus(state, learnerId) === "held"
      ? "A seat is already held for " + learnerName(state, learnerId) + "."
      : null,
  validate: (state, { source, learnerId }) =>
    seatRequestBlocked(state, source, learnerId) ??
    (source === "public" && pilotSeatStatus(state, learnerId) === "waitlisted"
      ? precondition("The registrar promotes waitlist entries when a seat becomes available.")
      : !siteProjection(state).available
        ? precondition("No seats are available. Join the waitlist instead.")
        : null),
  apply: (state, { learnerId }) => setPilotSeatRequest(state, learnerId, "held"),
};

const joinWaitlist: PilotCommand<PilotRegistrationInput> = {
  id: "pilot-enrollment.join-waitlist",
  kind: "command",
  summary: "Add a pilot learner to the waitlist when the Class is full.",
  roles: ["learner", "registrar"],
  sdk: { status: "mapped", operationId: "joinClassWaitlist", method: "POST", path: "/api/v1/waitlist-entries" },
  effects: ["registration", "registrar", "intelligence"],
  satisfied: (state, { learnerId }) =>
    pilotSeatStatus(state, learnerId) === "waitlisted"
      ? learnerName(state, learnerId) + " is already on the waitlist."
      : null,
  validate: (state, { source, learnerId }) =>
    seatRequestBlocked(state, source, learnerId) ??
    (pilotSeatStatus(state, learnerId) === "held"
      ? precondition("A seat is already held for " + learnerName(state, learnerId) + ".")
      : siteProjection(state).available
        ? precondition("Seats are available. Hold a seat instead.")
        : null),
  apply: (state, { learnerId }) => setPilotSeatRequest(state, learnerId, "waitlisted"),
};

const releaseSeat: PilotCommand<PilotLearnerInput> = {
  id: "pilot-enrollment.release-seat",
  kind: "command",
  summary: "Release a pilot learner's seat hold, returning the seat to availability.",
  roles: ["learner", "registrar"],
  sdk: {
    status: "mapped",
    operationId: "releaseClassSeat",
    method: "POST",
    path: "/api/v1/seat-reservations/{reservationId}/release",
  },
  effects: ["registration", "registrar", "intelligence"],
  satisfied: (state, { learnerId }) =>
    pilotSeatStatus(state, learnerId) !== "held" && !pilotRegistered(state, learnerId) ? "No seat is held." : null,
  validate: (state, { learnerId }) =>
    pilotRegistered(state, learnerId)
      ? precondition(learnerName(state, learnerId) + " is already registered.")
      : validPilotLearner(state, learnerId),
  apply: (state, { learnerId }) => setPilotSeatRequest(state, learnerId, "released"),
};

const leaveWaitlist: PilotCommand<PilotLearnerInput> = {
  id: "pilot-enrollment.leave-waitlist",
  kind: "command",
  summary: "Remove a pilot learner from the waitlist.",
  roles: ["learner", "registrar"],
  sdk: {
    status: "gap",
    gap: "No operation withdraws a waitlist entry; releaseClassSeat applies to seat reservations.",
  },
  effects: ["registration", "registrar"],
  satisfied: (state, { learnerId }) =>
    pilotSeatStatus(state, learnerId) !== "waitlisted" && !pilotRegistered(state, learnerId)
      ? learnerName(state, learnerId) + " is not on the waitlist."
      : null,
  validate: (state, { learnerId }) =>
    pilotRegistered(state, learnerId)
      ? precondition(learnerName(state, learnerId) + " is already registered.")
      : validPilotLearner(state, learnerId),
  apply: (state, { learnerId }) => setPilotSeatRequest(state, learnerId, "released"),
};

type OfferingInput = { offeringId: string };
const applicationOffering = (id: string) =>
  demoOfferings.find((offering) => offering.id === id && offering.admission === "application");

const submitAdmission: PilotCommand<OfferingInput> = {
  id: "academic-admission.submit",
  kind: "command",
  summary: "Submit an institutional admission application. Submission does not enroll the learner.",
  roles: ["learner"],
  sdk: { status: "mapped", operationId: "submitApplication", method: "POST", path: "/api/v1/applications" },
  effects: ["registration", "registrar"],
  satisfied: (state, { offeringId }) =>
    state.academicAdmissions[offeringId] ? "The application was already submitted." : null,
  validate: (_state, { offeringId }) =>
    applicationOffering(offeringId) ? null : precondition("This offering does not accept admission applications."),
  apply: (state, { offeringId }) => ({
    ...state,
    academicAdmissions: { ...state.academicAdmissions, [offeringId]: "submitted" },
  }),
};

const approveAdmission: PilotCommand<OfferingInput> = {
  id: "academic-admission.approve",
  kind: "command",
  summary: "Approve a submitted admission application and place the learner in the program.",
  roles: ["registrar"],
  sdk: {
    status: "mapped",
    operationId: "decideApplication",
    method: "POST",
    path: "/api/v1/applications/{applicationId}/decisions",
  },
  effects: ["registration", "registrar", "learner", "academic-records", "intelligence"],
  satisfied: (state, { offeringId }) =>
    state.academicAdmissions[offeringId] === "approved" ? "The application is already approved." : null,
  validate: (state, { offeringId }) =>
    !applicationOffering(offeringId)
      ? precondition("This offering does not accept admission applications.")
      : state.academicAdmissions[offeringId] !== "submitted"
        ? precondition("Only a submitted application can be approved.")
        : null,
  apply: (state, { offeringId }) => ({
    ...state,
    academicAdmissions: { ...state.academicAdmissions, [offeringId]: "approved" },
    ecosystem: { ...state.ecosystem, [offeringId]: [] },
  }),
};

const recordGuardianConsent: PilotCommand<void> = {
  id: "after-school.record-guardian-consent",
  kind: "command",
  summary: "Record guardian consent and submit the after-school application for registrar review.",
  roles: ["learner"],
  sdk: {
    status: "mapped",
    operationId: "acceptEnrollmentConsent",
    method: "POST",
    path: "/api/v1/enrollment-consents",
  },
  effects: ["registration", "registrar"],
  satisfied: (state) => (state.afterSchoolAdmission !== "not-started" ? "Guardian consent is already recorded." : null),
  validate: () => null,
  apply: (state) => ({ ...state, afterSchoolAdmission: "consented" }),
};

const approvePlacement: PilotCommand<void> = {
  id: "after-school.approve-placement",
  kind: "command",
  summary: "Approve a guardian-consented after-school placement.",
  roles: ["registrar"],
  sdk: {
    status: "partial",
    operationId: "enrollInClass",
    method: "POST",
    path: "/api/v1/class-enrollments",
    gap: "No decision operation approves a guardian-consented placement; enrollment is created directly after consent.",
  },
  effects: ["registration", "registrar", "learner", "facilitation", "intelligence"],
  satisfied: (state) =>
    state.afterSchoolAdmission === "approved" ? "The after-school placement is already approved." : null,
  validate: (state) =>
    state.afterSchoolAdmission !== "consented"
      ? precondition("Guardian consent must be recorded before the placement can be approved.")
      : null,
  apply: (state) => ({
    ...state,
    afterSchoolAdmission: "approved",
    ecosystem: { ...state.ecosystem, "demo-after-school": [] },
  }),
};

/** Direct registration against any placement ledger: institutional or a personal workspace. */
const registerDirect: CommandContract<
  EcosystemState,
  OfferingInput,
  { offerings: readonly DemoOffering[]; registeredCount?: (offeringId: string) => number }
> = {
  id: "class-enrollment.register-direct",
  kind: "command",
  summary: "Register for a direct-registration Class while its registration is open.",
  roles: ["learner"],
  sdk: { status: "mapped", operationId: "enrollInClass", method: "POST", path: "/api/v1/class-enrollments" },
  effects: ["registration", "registrar", "learner", "calendar", "intelligence"],
  satisfied: (placements, { offeringId }) =>
    Object.hasOwn(placements, offeringId) ? "Registration is already confirmed for this Class." : null,
  validate: (_placements, { offeringId }, { offerings, registeredCount }) => {
    const offering = offerings.find((item) => item.id === offeringId);
    if (!offering) return precondition("This Class is not available.");
    if (offering.admission !== "direct") return precondition("This Class uses an admission or guardian journey.");
    if (offering.registrationOpen === false) return precondition("Registration is closed for this Class.");
    if (registeredCount && registeredCount(offeringId) >= offering.capacity)
      return precondition("This Class is full. Join the waitlist to be offered a seat.");
    return null;
  },
  apply: (placements, { offeringId }) => ({ ...placements, [offeringId]: [] }),
};

type RegisterLearnerInput = { classId: string; learnerId: string };

/** One capacity-checked registration command for seeded and UI-created people in configured Program Classes. */
const registerLearner: PilotCommand<RegisterLearnerInput> = {
  id: "program-class.register-learner",
  kind: "command",
  summary: "Register a known learner in an open direct-registration Program Class with an available seat.",
  roles: ["learner", "registrar", "site-administrator"],
  sdk: { status: "mapped", operationId: "enrollInClass", method: "POST", path: "/api/v1/class-enrollments" },
  effects: ["registration", "registrar", "learner", "facilitation", "calendar", "intelligence"],
  satisfied: (state, { classId, learnerId }) =>
    learnerId === "dashboard"
      ? Object.hasOwn(state.ecosystem, classId)
        ? "Registration is already confirmed for this Class."
        : null
      : Object.hasOwn(state.personalLearning[learnerId] ?? {}, classId)
        ? "Registration is already confirmed for this Class."
        : null,
  validate: (state, { classId, learnerId }) => {
    const found = programClass(state, classId);
    const learner = [...classLearners, ...state.learnerAccounts].find((record) => record.id === learnerId);
    const account = state.learnerAccounts.find((record) => record.id === learnerId);
    if (!found || !learner) return precondition("This Class or learner is not available.");
    if (account && account.organizationId !== found.planned.organizationId)
      return precondition("This learner belongs to a different organization.");
    if (found.planned.admission !== "Direct registration")
      return precondition("This Class uses an admission or guardian journey.");
    if (programRegistrationCount(state, classId) >= found.record.deployment.capacity)
      return precondition("The Class is full. Registration is closed until a seat becomes available.");
    const offering = referenceOfferings(state).find((record) => record.id === classId);
    if (!offering?.registrationOpen) return precondition("Registration is closed for this Class.");
    return null;
  },
  apply: (state, { classId, learnerId }) =>
    learnerId === "dashboard"
      ? { ...state, ecosystem: { ...state.ecosystem, [classId]: [] } }
      : {
          ...state,
          personalLearning: {
            ...state.personalLearning,
            [learnerId]: { ...state.personalLearning[learnerId], [classId]: [] },
          },
        },
};

export const enrollmentOperations = {
  registerPilotLearner,
  holdSeat,
  joinWaitlist,
  releaseSeat,
  leaveWaitlist,
  submitAdmission,
  approveAdmission,
  recordGuardianConsent,
  approvePlacement,
  registerDirect,
  registerLearner,
} as const;

export const enrollmentContracts: readonly RegisteredContract[] = Object.values(
  enrollmentOperations,
) as readonly RegisteredContract[];
