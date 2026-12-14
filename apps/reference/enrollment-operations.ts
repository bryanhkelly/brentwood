import { precondition, type CommandContract, type RegisteredContract } from "./interaction-contract.ts";
import { demoOfferings, type DemoOffering, type EcosystemState } from "./ecosystem-state.ts";
import { siteProjection, type PilotState } from "./state.ts";
import { classLearners, programClass } from "./class-instruction-state.ts";
import { programRegistrationCount, referenceOfferings } from "./reference-offerings.ts";

/**
 * Enrollment: direct registration, the pilot applicant's seat hold, waitlist and placement,
 * institutional admission applications and guardian-consented after-school placement.
 * Capacity, holds and registration availability are read from the shared site projection.
 */

type Source = { source: "public" | "registrar" };
type PilotCommand<Input> = CommandContract<PilotState, Input, void>;
const learner = "Morgan Chen";

const registeredAlready = (state: PilotState) => (state.applicantEnrolled ? learner + " is already registered." : null);

const registerApplicant: PilotCommand<Source> = {
  id: "pilot-enrollment.register",
  kind: "command",
  summary:
    "Confirm the pilot applicant's placement. A held seat is claimed; otherwise a seat must be available and public registration open.",
  roles: ["learner", "registrar"],
  sdk: { status: "mapped", operationId: "enrollInClass", method: "POST", path: "/api/v1/class-enrollments" },
  effects: ["registration", "registrar", "facilitation", "calendar", "learner", "intelligence"],
  satisfied: registeredAlready,
  validate: (state, { source }) => {
    const projection = siteProjection(state);
    if (state.applicantSeat === "waitlisted")
      return precondition(
        learner + " is on the waitlist. Promote the entry to a seat hold before confirming placement.",
      );
    if (state.applicantSeat === "held") return null;
    if (source === "public" && !projection.registrationOpen)
      return precondition("Registration is closed for this Class.");
    if (projection.available === 0) return precondition("The Class is full. Hold a seat or join the waitlist.");
    return null;
  },
  apply: (state) => {
    const next = { ...state, applicantEnrolled: true };
    delete next.applicantSeat;
    return next;
  },
};

function seatRequestBlocked(state: PilotState, source: Source["source"]) {
  if (state.applicantEnrolled) return precondition(learner + " is already registered.");
  if (source === "public" && !siteProjection(state).registrationOpen)
    return precondition("Registration is closed for this Class.");
  return null;
}

const holdSeat: PilotCommand<Source> = {
  id: "pilot-enrollment.hold-seat",
  kind: "command",
  summary: "Hold an available seat for the pilot applicant. A registrar may promote a waitlist entry to a hold.",
  roles: ["learner", "registrar"],
  sdk: { status: "mapped", operationId: "holdClassSeat", method: "POST", path: "/api/v1/seat-reservations" },
  effects: ["registration", "registrar", "intelligence"],
  satisfied: (state) => (state.applicantSeat === "held" ? "A seat is already held for " + learner + "." : null),
  validate: (state, { source }) =>
    seatRequestBlocked(state, source) ??
    (source === "public" && state.applicantSeat === "waitlisted"
      ? precondition("The registrar promotes waitlist entries when a seat becomes available.")
      : !siteProjection(state).available
        ? precondition("No seats are available. Join the waitlist instead.")
        : null),
  apply: (state) => ({ ...state, applicantSeat: "held" }),
};

const joinWaitlist: PilotCommand<Source> = {
  id: "pilot-enrollment.join-waitlist",
  kind: "command",
  summary: "Add the pilot applicant to the waitlist when the Class is full.",
  roles: ["learner", "registrar"],
  sdk: { status: "mapped", operationId: "joinClassWaitlist", method: "POST", path: "/api/v1/waitlist-entries" },
  effects: ["registration", "registrar", "intelligence"],
  satisfied: (state) => (state.applicantSeat === "waitlisted" ? learner + " is already on the waitlist." : null),
  validate: (state, { source }) =>
    seatRequestBlocked(state, source) ??
    (state.applicantSeat === "held"
      ? precondition("A seat is already held for " + learner + ".")
      : siteProjection(state).available
        ? precondition("Seats are available. Hold a seat instead.")
        : null),
  apply: (state) => ({ ...state, applicantSeat: "waitlisted" }),
};

const releaseSeat: PilotCommand<void> = {
  id: "pilot-enrollment.release-seat",
  kind: "command",
  summary: "Release the pilot applicant's seat hold, returning the seat to availability.",
  roles: ["learner", "registrar"],
  sdk: {
    status: "mapped",
    operationId: "releaseClassSeat",
    method: "POST",
    path: "/api/v1/seat-reservations/{reservationId}/release",
  },
  effects: ["registration", "registrar", "intelligence"],
  satisfied: (state) => (state.applicantSeat !== "held" && !state.applicantEnrolled ? "No seat is held." : null),
  validate: (state) => (state.applicantEnrolled ? precondition(learner + " is already registered.") : null),
  apply: (state) => ({ ...state, applicantSeat: "released" }),
};

const leaveWaitlist: PilotCommand<void> = {
  id: "pilot-enrollment.leave-waitlist",
  kind: "command",
  summary: "Remove the pilot applicant from the waitlist.",
  roles: ["learner", "registrar"],
  sdk: {
    status: "gap",
    gap: "No operation withdraws a waitlist entry; releaseClassSeat applies to seat reservations.",
  },
  effects: ["registration", "registrar"],
  satisfied: (state) =>
    state.applicantSeat !== "waitlisted" && !state.applicantEnrolled ? learner + " is not on the waitlist." : null,
  validate: (state) => (state.applicantEnrolled ? precondition(learner + " is already registered.") : null),
  apply: (state) => ({ ...state, applicantSeat: "released" }),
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
    const learner = [...classLearners, ...state.learnerDirectory].find((record) => record.id === learnerId);
    if (!found || !learner) return precondition("This Class or learner is not available.");
    if ("organizationId" in learner && learner.organizationId !== found.planned.organizationId)
      return precondition(
        "This learner belongs to a different organization. Use the learner's public registration journey.",
      );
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
  registerApplicant,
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
