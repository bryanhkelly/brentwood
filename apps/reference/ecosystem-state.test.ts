import test from "node:test";
import assert from "node:assert/strict";
import {
  approveAcademicAdmission,
  approveAfterSchool,
  completeDemoLesson,
  consentAfterSchool,
  demoCompletionCount,
  demoEnrollmentCount,
  demoOfferings,
  enrollDemo,
  restoreAcademicAdmissions,
  restoreEcosystem,
  submitAcademicAdmission,
} from "./ecosystem-state.ts";

test("free registration is replay safe and restores independent offering activity", () => {
  const initial = enrollDemo({}, "demo-leadership");
  assert.equal(enrollDemo(initial, "demo-leadership"), initial);
  assert.equal(enrollDemo(initial, "demo-after-school"), initial);
  assert.equal(enrollDemo(initial, "demo-secondary"), initial);
  assert.equal(completeDemoLesson(initial, "demo-ai", "Introduction to AI"), initial);
  const leadership = demoOfferings.find((offering) => offering.id === "demo-leadership")!;
  const complete = leadership.lessons.reduce(
    (state, lesson) => completeDemoLesson(state, leadership.id, lesson),
    initial,
  );
  const restored = restoreEcosystem(JSON.parse(JSON.stringify(complete)));
  assert.deepEqual(restored, complete);
  assert.equal(demoEnrollmentCount(restored, demoOfferings), 1);
  assert.equal(demoCompletionCount(restored, demoOfferings), 1);
  assert.deepEqual(restoreEcosystem({ "demo-after-school": [], "demo-leadership": ["invalid"] }), {
    "demo-leadership": [],
  });
});

test("after-school placement requires guardian consent and preserves approved learning on restore", () => {
  const seed = {};
  assert.equal(approveAfterSchool("not-started", seed).ecosystem, seed);
  const status = consentAfterSchool("not-started");
  assert.equal(status, "consented");
  const approved = approveAfterSchool(status, seed);
  assert.equal(approved.status, "approved");
  const completed = completeDemoLesson(approved.ecosystem, "demo-after-school", "Orientation");
  assert.deepEqual(restoreEcosystem(completed), {});
  assert.deepEqual(restoreEcosystem(completed, true), completed);
  assert.equal(approveAfterSchool("approved", completed).ecosystem, completed);
});

test("institutional admission requires submission and approval scoped to its offering", () => {
  const seed = {};
  assert.equal(approveAcademicAdmission(seed, seed, "demo-secondary").ecosystem, seed);
  const submitted = submitAcademicAdmission(seed, "demo-ministry");
  assert.equal(submitAcademicAdmission(submitted, "demo-ministry"), submitted);
  const approved = approveAcademicAdmission(submitted, seed, "demo-ministry");
  assert.equal(approved.admissions["demo-ministry"], "approved");
  assert.deepEqual(restoreEcosystem(approved.ecosystem, false, submitted), {});
  assert.deepEqual(restoreEcosystem(approved.ecosystem, false, approved.admissions), approved.ecosystem);
  assert.deepEqual(restoreAcademicAdmissions({ ...approved.admissions, "demo-finance": "approved" }), approved.admissions);
  assert.equal(
    approveAcademicAdmission(approved.admissions, approved.ecosystem, "demo-secondary").ecosystem,
    approved.ecosystem,
  );
});
