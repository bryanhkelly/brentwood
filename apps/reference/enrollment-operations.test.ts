import test from "node:test";
import assert from "node:assert/strict";
import { completeDemoLesson, demoOfferings, restoreAcademicAdmissions, restoreEcosystem } from "./ecosystem-state.ts";
import { enrollmentOperations as ops } from "./enrollment-operations.ts";
import { commandAvailability, executeCommand, type CommandResult } from "./interaction-contract.ts";
import { initialState, restoreState, siteProjection, type PilotState } from "./state.ts";

const run = <I>(contract: Parameters<typeof executeCommand<PilotState, I, void>>[0], state: PilotState, input: I) =>
  executeCommand(contract, state, input, undefined);
const applied = <S>(result: CommandResult<S>) => {
  assert.equal(result.status, "applied", result.status === "rejected" ? result.error.message : undefined);
  return result.state;
};
const rejection = <S>(result: CommandResult<S>) =>
  result.status === "rejected" ? result.error.message : result.status;

test("direct registration is replay safe and rejects admission-managed or closed Classes", () => {
  const context = { offerings: demoOfferings };
  const register = (placements: Record<string, string[]>, offeringId: string) =>
    executeCommand(ops.registerDirect, placements, { offeringId }, context);
  const first = register({}, "demo-leadership");
  const initial = applied(first);
  assert.deepEqual(initial, { "demo-leadership": [] });
  assert.equal(register(initial, "demo-leadership").status, "unchanged");
  assert.equal(rejection(register(initial, "demo-after-school")), "This Class uses an admission or guardian journey.");
  assert.equal(rejection(register(initial, "demo-secondary")), "This Class uses an admission or guardian journey.");
  assert.equal(rejection(register(initial, "unknown")), "This Class is not available.");
  const closed = executeCommand(
    ops.registerDirect,
    {},
    { offeringId: "demo-leadership" },
    { offerings: demoOfferings.map((offering) => ({ ...offering, registrationOpen: false })) },
  );
  assert.equal(rejection(closed), "Registration is closed for this Class.");
});

test("after-school placement requires guardian consent and preserves approved learning on restore", () => {
  const seed = initialState();
  const early = run(ops.approvePlacement, seed, undefined);
  assert.equal(rejection(early), "Guardian consent must be recorded before the placement can be approved.");
  assert.equal(early.state, seed);
  assert.equal(commandAvailability(ops.approvePlacement, seed, undefined, undefined).available, false);
  const consented = applied(run(ops.recordGuardianConsent, seed, undefined));
  assert.equal(consented.afterSchoolAdmission, "consented");
  assert.equal(run(ops.recordGuardianConsent, consented, undefined).status, "unchanged");
  const approved = applied(run(ops.approvePlacement, consented, undefined));
  assert.equal(approved.afterSchoolAdmission, "approved");
  const completed = completeDemoLesson(approved.ecosystem, "demo-after-school", "Orientation");
  assert.deepEqual(restoreEcosystem(completed), restoreEcosystem(approved.ecosystem));
  assert.deepEqual(restoreEcosystem(completed, true)["demo-after-school"], ["Orientation"]);
  const replay = run(ops.approvePlacement, { ...approved, ecosystem: completed }, undefined);
  assert.equal(replay.status, "unchanged");
});

test("institutional admission requires submission and approval scoped to its offering", () => {
  const seed = initialState();
  assert.equal(
    rejection(run(ops.approveAdmission, seed, { offeringId: "demo-secondary" })),
    "Only a submitted application can be approved.",
  );
  assert.equal(
    rejection(run(ops.submitAdmission, seed, { offeringId: "demo-leadership" })),
    "This offering does not accept admission applications.",
  );
  const submitted = applied(run(ops.submitAdmission, seed, { offeringId: "demo-ministry" }));
  assert.equal(run(ops.submitAdmission, submitted, { offeringId: "demo-ministry" }).status, "unchanged");
  const approvedResult = run(ops.approveAdmission, submitted, { offeringId: "demo-ministry" });
  const approved = applied(approvedResult);
  assert.ok(approvedResult.status === "applied" && approvedResult.effects.includes("academic-records"));
  assert.equal(approved.academicAdmissions["demo-ministry"], "approved");
  assert.deepEqual(approved.ecosystem["demo-ministry"], []);
  assert.equal(
    Object.hasOwn(restoreEcosystem(approved.ecosystem, false, submitted.academicAdmissions), "demo-ministry"),
    false,
  );
  assert.deepEqual(
    restoreAcademicAdmissions({ ...approved.academicAdmissions, "demo-finance": "approved" }),
    approved.academicAdmissions,
  );
  const other = run(ops.approveAdmission, approved, { offeringId: "demo-secondary" });
  assert.equal(other.status, "rejected");
  assert.equal(other.state, approved);
});

test("pilot public registration cannot bypass launch readiness; registrar placement is explicit", () => {
  const seed = initialState();
  const blocked = run(ops.registerApplicant, seed, { source: "public" });
  assert.equal(rejection(blocked), "Registration is closed for this Class.");
  assert.equal(blocked.state, seed);
  const placed = applied(run(ops.registerApplicant, seed, { source: "registrar" }));
  assert.equal(placed.applicantEnrolled, true);
  assert.equal(run(ops.registerApplicant, placed, { source: "registrar" }).status, "unchanged");
  const opened = { ...seed, launch: { ...seed.launch, enrollment: true } };
  assert.equal(applied(run(ops.registerApplicant, opened, { source: "public" })).applicantEnrolled, true);
});

test("seat holds and waitlist entries are distinct from placement and gate each other", () => {
  const seed = initialState();
  const registrar = { source: "registrar" } as const;
  assert.equal(rejection(run(ops.joinWaitlist, seed, registrar)), "Seats are available. Hold a seat instead.");
  const held = applied(run(ops.holdSeat, seed, registrar));
  assert.equal(held.applicantSeat, "held");
  assert.equal(held.applicantEnrolled, false);
  assert.equal(siteProjection(held).held, 1);
  assert.equal(siteProjection(held).available, siteProjection(seed).available - 1);
  assert.equal(run(ops.holdSeat, held, registrar).status, "unchanged");
  assert.equal(restoreState(JSON.stringify(held)).applicantSeat, "held");
  const claimed = applied(run(ops.registerApplicant, held, registrar));
  assert.equal(claimed.applicantEnrolled, true);
  assert.equal(siteProjection(claimed).held, 0);
  assert.equal(rejection(run(ops.releaseSeat, claimed, undefined)), "Morgan Chen is already registered.");
  const released = applied(run(ops.releaseSeat, held, undefined));
  assert.equal(released.applicantSeat, "released");
  assert.equal(siteProjection(released).available, siteProjection(seed).available);
  assert.equal(run(ops.releaseSeat, released, undefined).status, "unchanged");

  const full = {
    ...seed,
    deploymentPlan: {
      delivery: "digital" as const,
      capacity: siteProjection(seed).enrolled,
      facultyId: "teacher" as const,
      notes: "",
    },
  };
  assert.equal(rejection(run(ops.holdSeat, full, registrar)), "No seats are available. Join the waitlist instead.");
  assert.equal(
    rejection(run(ops.registerApplicant, full, registrar)),
    "The Class is full. Hold a seat or join the waitlist.",
  );
  const waiting = applied(run(ops.joinWaitlist, full, registrar));
  assert.equal(waiting.applicantSeat, "waitlisted");
  assert.equal(
    rejection(run(ops.registerApplicant, waiting, registrar)),
    "Morgan Chen is on the waitlist. Promote the entry to a seat hold before confirming placement.",
  );
  assert.equal(run(ops.joinWaitlist, waiting, registrar).status, "unchanged");
  const reopened = {
    ...waiting,
    deploymentPlan: { ...full.deploymentPlan, capacity: full.deploymentPlan.capacity + 1 },
  };
  const publicOpen = { ...reopened, launch: { ...reopened.launch, enrollment: true } };
  assert.equal(
    rejection(run(ops.holdSeat, publicOpen, { source: "public" })),
    "The registrar promotes waitlist entries when a seat becomes available.",
  );
  const promoted = applied(run(ops.holdSeat, reopened, registrar));
  assert.equal(promoted.applicantSeat, "held");
  assert.equal(applied(run(ops.registerApplicant, promoted, registrar)).applicantEnrolled, true);
  const left = applied(run(ops.leaveWaitlist, waiting, undefined));
  assert.equal(left.applicantSeat, "released");
  assert.equal(run(ops.leaveWaitlist, left, undefined).status, "unchanged");
});
