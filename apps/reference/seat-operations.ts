import {
  acceptSeatOffer,
  classRoster,
  classSeatOffers,
  classWaitlist,
  declineSeatOffer,
  joinClassWaitlist,
  leaveClassWaitlist,
  programClass,
} from "./class-instruction-state.ts";
import { precondition, type CommandContract, type RegisteredContract } from "./interaction-contract.ts";
import type { PilotState } from "./state.ts";

type Input = { classId: string; learnerId: string };
type SeatCommand = CommandContract<PilotState, Input, void>;

const registered = (state: PilotState, input: Input) =>
  classRoster(state, input.classId).some((learner) => learner.id === input.learnerId);
const waiting = (state: PilotState, input: Input) => classWaitlist(state, input.classId).includes(input.learnerId);
const offered = (state: PilotState, input: Input) => classSeatOffers(state, input.classId).includes(input.learnerId);

const join: SeatCommand = {
  id: "class-waitlist.join",
  kind: "command",
  summary: "Join the ordered waitlist of a full published Class.",
  roles: ["learner"],
  sdk: {
    status: "partial",
    operationId: "joinClassWaitlist",
    method: "POST",
    path: "/api/v1/waitlist-entries",
    gap: "Reference learner and Class identifiers require production mapping.",
  },
  effects: ["registration", "registrar", "intelligence"],
  satisfied: (state, input) => (waiting(state, input) ? "You are already on the waitlist." : null),
  validate: (state, input) =>
    joinClassWaitlist(state, input.classId, input.learnerId) === state
      ? precondition("This learner cannot join the waitlist. Check registration, capacity and existing placement.")
      : null,
  apply: (state, input) => joinClassWaitlist(state, input.classId, input.learnerId),
};

const leave: SeatCommand = {
  id: "class-waitlist.leave",
  kind: "command",
  summary: "Remove the learner from the Class waitlist without changing held seats.",
  roles: ["learner"],
  sdk: { status: "gap", gap: "The pinned OpenAPI has no operation for withdrawing an individual waitlist entry." },
  effects: ["registration", "registrar", "intelligence"],
  satisfied: (state, input) => (!waiting(state, input) && !offered(state, input) ? "No waitlist entry remains." : null),
  validate: (state, input) =>
    offered(state, input) ? precondition("Decline the held seat instead of leaving the waitlist.") : null,
  apply: (state, input) => leaveClassWaitlist(state, input.classId, input.learnerId),
};

const accept: SeatCommand = {
  id: "class-seat.accept",
  kind: "command",
  summary: "Claim the learner's held seat and confirm registration.",
  roles: ["learner"],
  sdk: {
    status: "partial",
    operationId: "claimClassSeat",
    method: "POST",
    path: "/api/v1/seat-reservations/{reservationId}/claim",
    gap: "Reference offers are stored by learner and Class rather than reservation identifier.",
  },
  effects: ["registration", "registrar", "learner", "facilitation", "calendar", "intelligence"],
  satisfied: (state, input) =>
    registered(state, input) && !offered(state, input) ? "Registration is already confirmed." : null,
  validate: (state, input) =>
    offered(state, input) && programClass(state, input.classId)?.record.published
      ? null
      : precondition("No available seat offer exists for this learner."),
  apply: (state, input) => acceptSeatOffer(state, input.classId, input.learnerId),
};

const decline: SeatCommand = {
  id: "class-seat.decline",
  kind: "command",
  summary: "Release a held seat and offer it to the next waitlisted learner.",
  roles: ["learner"],
  sdk: {
    status: "partial",
    operationId: "releaseClassSeat",
    method: "POST",
    path: "/api/v1/seat-reservations/{reservationId}/release",
    gap: "Reference reservation identifiers and downstream waitlist promotion are simulated locally.",
  },
  effects: ["registration", "registrar", "intelligence"],
  satisfied: (state, input) => (!offered(state, input) ? "No seat offer remains." : null),
  validate: () => null,
  apply: (state, input) => declineSeatOffer(state, input.classId, input.learnerId),
};

export const seatOperations = { join, leave, accept, decline } as const;
export const seatContracts: readonly RegisteredContract[] = Object.values(seatOperations);
