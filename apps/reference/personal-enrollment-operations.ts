import { offerWaitlistSeats } from "./class-instruction-state.ts";
import type { DemoOffering } from "./ecosystem-state.ts";
import {
  transferDestinations,
  transferPersonalEnrollment,
  withdrawPersonalEnrollment,
} from "./enrollment-change-state.ts";
import { precondition, type CommandContract, type RegisteredContract } from "./interaction-contract.ts";
import { programSeatsTaken } from "./reference-offerings.ts";
import type { PilotState } from "./state.ts";

type EnrollmentInput = { owner: string; offeringId: string };
type TransferInput = EnrollmentInput & { toOfferingId: string };
type Context = { offerings: readonly DemoOffering[] };
type EnrollmentCommand<Input> = CommandContract<PilotState, Input, Context>;

function activePlacementError(state: PilotState, { owner, offeringId }: EnrollmentInput, context: Context) {
  const offering = context.offerings.find((item) => item.id === offeringId);
  const completed = state.personalLearning[owner]?.[offeringId];
  if (!offering || !completed) return precondition("No active enrollment in this Class.");
  if (offering.lessons.every((lesson) => completed.includes(lesson)))
    return precondition("Completed Classes cannot be withdrawn or transferred.");
  return null;
}

function applyChange(
  state: PilotState,
  { owner, offeringId }: EnrollmentInput,
  change: ReturnType<typeof withdrawPersonalEnrollment>,
) {
  return offerWaitlistSeats(
    {
      ...state,
      personalLearning: { ...state.personalLearning, [owner]: change.placements },
      personalEnrollmentHistory: { ...state.personalEnrollmentHistory, [owner]: change.history },
    },
    offeringId,
  );
}

const withdraw: EnrollmentCommand<EnrollmentInput> = {
  id: "personal-enrollment.withdraw",
  kind: "command",
  summary: "End a personal Class enrollment, retain completed activity history and offer the released seat.",
  roles: ["learner"],
  sdk: {
    status: "partial",
    operationId: "withdrawClassEnrollment",
    method: "POST",
    path: "/api/v1/class-enrollments/{classEnrollmentId}/withdrawal",
    gap: "The reference uses workspace and Class identifiers and simulates history and waitlist promotion locally.",
  },
  effects: ["learner", "registration", "registrar", "calendar", "intelligence"],
  satisfied: (state, { owner, offeringId }) =>
    !Object.hasOwn(state.personalLearning[owner] ?? {}, offeringId) &&
    state.personalEnrollmentHistory[owner]?.some(
      (entry) => entry.offeringId === offeringId && entry.kind === "withdrawn",
    )
      ? "The enrollment was already withdrawn."
      : null,
  validate: activePlacementError,
  apply: (state, input) =>
    applyChange(
      state,
      input,
      withdrawPersonalEnrollment(
        state.personalLearning[input.owner] ?? {},
        state.personalEnrollmentHistory[input.owner] ?? [],
        input.offeringId,
      ),
    ),
};

const transfer: EnrollmentCommand<TransferInput> = {
  id: "personal-enrollment.transfer",
  kind: "command",
  summary: "Move an active personal enrollment to an available direct-registration Class without copying progress.",
  roles: ["learner"],
  sdk: {
    status: "partial",
    operationId: "transferClassEnrollment",
    method: "POST",
    path: "/api/v1/class-enrollments/{classEnrollmentId}/transfer",
    gap: "Reference workspace and Class identifiers, capacity, history and waitlist promotion are simulated locally.",
  },
  effects: ["learner", "registration", "registrar", "calendar", "intelligence"],
  satisfied: (state, { owner, offeringId, toOfferingId }) =>
    !Object.hasOwn(state.personalLearning[owner] ?? {}, offeringId) &&
    Object.hasOwn(state.personalLearning[owner] ?? {}, toOfferingId) &&
    state.personalEnrollmentHistory[owner]?.some(
      (entry) => entry.offeringId === offeringId && entry.kind === "transferred" && entry.toOfferingId === toOfferingId,
    )
      ? "The enrollment was already transferred."
      : null,
  validate: (state, input, context) => {
    const blocked = activePlacementError(state, input, context);
    if (blocked) return blocked;
    const target = transferDestinations(
      state.personalLearning[input.owner] ?? {},
      input.offeringId,
      context.offerings,
    ).find((offering) => offering.id === input.toOfferingId);
    if (!target) return precondition("Choose an open Class you are not already registered for.");
    if (programSeatsTaken(state, target.id) >= target.capacity)
      return precondition("The destination Class is full. Choose another Class.");
    return null;
  },
  apply: (state, input, { offerings }) =>
    applyChange(
      state,
      input,
      transferPersonalEnrollment(
        state.personalLearning[input.owner] ?? {},
        state.personalEnrollmentHistory[input.owner] ?? [],
        input.offeringId,
        input.toOfferingId,
        offerings,
      ),
    ),
};

export const personalEnrollmentOperations = { withdraw, transfer } as const;
export const personalEnrollmentContracts: readonly RegisteredContract[] = Object.values(personalEnrollmentOperations);
