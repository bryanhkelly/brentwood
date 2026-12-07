import test from "node:test";
import assert from "node:assert/strict";
import {
  completeDemoLesson,
  demoCompletionCount,
  demoEnrollmentCount,
  demoOfferings,
  enrollDemo,
  restoreEcosystem,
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
