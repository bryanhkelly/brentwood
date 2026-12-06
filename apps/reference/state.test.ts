import assert from "node:assert/strict";
import { test } from "node:test";
import { classPath, resolveRoute } from "./routes.ts";
import { completeActivity, initialState, progress, restoreState, saveNote } from "./state.ts";

test("one state drives learner home, learning collection and Class progress", () => {
  const seed = initialState();
  const next = completeActivity(seed, "practice");
  assert.deepEqual(progress(seed), { value: 1, max: 4 });
  assert.deepEqual(progress(next), { value: 2, max: 4 });
  assert.equal(completeActivity(next, "practice"), next);
  assert.equal(completeActivity(next, "unknown"), next);
  assert.deepEqual(restoreState(JSON.stringify(next)), next);
});

test("notes survive reload, invalid data resets or is discarded", () => {
  const saved = saveNote(initialState(), "practice", "Check evidence.");
  assert.deepEqual(restoreState(JSON.stringify(saved)), saved);
  assert.deepEqual(restoreState("broken"), initialState());
  assert.deepEqual(restoreState('{"completed":["intro","intro","unknown"],"notes":{"intro":"ok","unknown":"no"}}'), {
    completed: ["intro"],
    notes: { intro: "ok" },
  });
});

test("catalog destinations resolve; malformed and unknown routes do not", () => {
  assert.deepEqual(resolveRoute("/"), { kind: "dashboard" });
  assert.deepEqual(resolveRoute("/learning"), { kind: "learning" });
  assert.deepEqual(resolveRoute(classPath("digital")), { kind: "class", classId: "digital" });
  assert.deepEqual(resolveRoute("/learning/classes/%"), { kind: "missing" });
  assert.deepEqual(resolveRoute("/unknown"), { kind: "missing" });
});
