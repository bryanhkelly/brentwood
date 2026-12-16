import test from "node:test";
import assert from "node:assert/strict";
import {
  cancelGuardianChange,
  completeGuardianChange,
  guardianChangeErrors,
  guardianRegistrationStatus,
  openGuardianChange,
  requestGuardianChange,
  restoreGuardianChanges,
} from "./guardian-change-state.ts";
import { initialState, restoreState } from "./state.ts";

const approved = () => ({
  ...initialState(),
  afterSchoolAdmission: "approved" as const,
  ecosystem: { ...initialState().ecosystem, "demo-after-school": ["Orientation"] },
});
const withdrawal = {
  kind: "withdrawal",
  reason: "Schedule conflict",
  lastDay: "2027-01-15",
  destination: "",
  recordsRelease: false,
} as const;
const transfer = {
  ...withdrawal,
  kind: "transfer",
  destination: "Northside Youth Center",
  recordsRelease: true,
} as const;

test("guardian change requests validate reason, date and transfer authorization", () => {
  assert.deepEqual(guardianChangeErrors({ ...withdrawal, reason: " ", lastDay: "2027-02-30" }), {
    reason: "Explain the reason for this change.",
    lastDay: "Enter the intended last day.",
  });
  assert.deepEqual(guardianChangeErrors({ ...transfer, destination: "", recordsRelease: false }), {
    destination: "Enter the receiving school or program.",
    recordsRelease: "Authorize the records release to request a transfer.",
  });
  assert.deepEqual(guardianChangeErrors(transfer), {});
  const seed = initialState();
  assert.equal(requestGuardianChange(seed, withdrawal), seed);
});

test("a submitted request can be cancelled; the registrar completion ends the placement and keeps history", () => {
  const state = approved();
  const requested = requestGuardianChange(state, { ...withdrawal, destination: "ignored", recordsRelease: true });
  assert.deepEqual(openGuardianChange(requested.guardianEnrollmentChanges), { ...withdrawal, status: "submitted" });
  assert.equal(requestGuardianChange(requested, transfer), requested);
  assert.deepEqual(cancelGuardianChange(requested).guardianEnrollmentChanges, []);
  const completed = completeGuardianChange(requested);
  assert.equal(Object.hasOwn(completed.ecosystem, "demo-after-school"), false);
  assert.equal(completed.afterSchoolAdmission, "not-started");
  assert.deepEqual(completed.guardianEnrollmentChanges, [
    { ...withdrawal, status: "completed", completed: ["Orientation"] },
  ]);
  assert.equal(completeGuardianChange(completed), completed);
  assert.equal(cancelGuardianChange(completed), completed);
  const reapproved = {
    ...completed,
    afterSchoolAdmission: "approved" as const,
    ecosystem: { ...completed.ecosystem, "demo-after-school": [] },
  };
  const second = completeGuardianChange(requestGuardianChange(reapproved, transfer));
  assert.deepEqual(
    second.guardianEnrollmentChanges.map((change) => [change.kind, change.status]),
    [
      ["withdrawal", "completed"],
      ["transfer", "completed"],
    ],
  );
});

test("guardian change history restores defensively and persists", () => {
  const completed = completeGuardianChange(requestGuardianChange(approved(), transfer));
  assert.deepEqual(
    restoreState(JSON.stringify(completed)).guardianEnrollmentChanges,
    completed.guardianEnrollmentChanges,
  );
  const submitted = requestGuardianChange(approved(), withdrawal);
  assert.deepEqual(
    restoreState(JSON.stringify(submitted)).guardianEnrollmentChanges,
    submitted.guardianEnrollmentChanges,
  );
  assert.deepEqual(
    restoreGuardianChanges(
      [
        { ...withdrawal, status: "submitted" },
        { ...transfer, recordsRelease: false, status: "completed" },
        { ...withdrawal, status: "completed", completed: ["Orientation", "Invented"] },
      ],
      "not-started",
      ["Orientation"],
    ),
    [{ ...withdrawal, status: "completed", completed: ["Orientation"] }],
  );
});

test("guardian registration status follows consent, review, enrollment, change requests and completed exits", () => {
  const label = (state: Parameters<typeof guardianRegistrationStatus>[0]) => guardianRegistrationStatus(state);
  assert.equal(label(initialState()), "Guardian consent needed");
  assert.equal(label({ ...initialState(), afterSchoolAdmission: "consented" }), "Awaiting registrar review");
  assert.equal(label(approved()), "Enrolled");
  const requested = requestGuardianChange(approved(), transfer);
  assert.equal(label(requested), "Transfer requested");
  assert.equal(label(completeGuardianChange(requested)), "Transferred · new registration required");
  assert.equal(
    label(completeGuardianChange(requestGuardianChange(approved(), withdrawal))),
    "Withdrawn · new registration required",
  );
});
