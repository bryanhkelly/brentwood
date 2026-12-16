import test from "node:test";
import assert from "node:assert/strict";
import { demoOfferings } from "./ecosystem-state.ts";
import {
  restorePersonalEnrollmentHistory,
  transferDestinations,
  transferPersonalEnrollment,
  withdrawPersonalEnrollment,
} from "./enrollment-change-state.ts";
import { initialState, restoreState } from "./state.ts";
import { executeCommand } from "./interaction-contract.ts";
import { personalEnrollmentOperations } from "./personal-enrollment-operations.ts";

const placements = { "demo-community": ["Healthy habits"], "demo-finance": [] };

test("withdrawal ends the placement and keeps completed activity history", () => {
  const change = withdrawPersonalEnrollment(placements, [], "demo-community");
  assert.deepEqual(change.placements, { "demo-finance": [] });
  assert.deepEqual(change.history, [
    { offeringId: "demo-community", kind: "withdrawn", completed: ["Healthy habits"] },
  ]);
  const again = withdrawPersonalEnrollment(change.placements, change.history, "demo-community");
  assert.equal(again.placements, change.placements);
  assert.equal(again.history, change.history);
});

test("transfer moves to an open direct Class without copying progress", () => {
  const destinations = transferDestinations(placements, "demo-community", demoOfferings).map((item) => item.id);
  assert.equal(destinations.includes("demo-community"), false);
  assert.equal(destinations.includes("demo-finance"), false);
  assert.equal(destinations.includes("demo-secondary"), false);
  assert.ok(destinations.includes("demo-ira-rollovers"));
  const change = transferPersonalEnrollment(placements, [], "demo-community", "demo-ira-rollovers", demoOfferings);
  assert.deepEqual(change.placements, { "demo-finance": [], "demo-ira-rollovers": [] });
  assert.deepEqual(change.history, [
    {
      offeringId: "demo-community",
      kind: "transferred",
      toOfferingId: "demo-ira-rollovers",
      completed: ["Healthy habits"],
    },
  ]);
  for (const target of ["demo-finance", "demo-secondary", "unknown"]) {
    const blocked = transferPersonalEnrollment(placements, [], "demo-community", target, demoOfferings);
    assert.equal(blocked.placements, placements, target);
  }
  const closed = demoOfferings.map((item) => ({ ...item, registrationOpen: false }));
  assert.equal(
    transferPersonalEnrollment(placements, [], "demo-community", "demo-ira-rollovers", closed).placements,
    placements,
  );
});

test("enrollment history restores defensively and persists with the learner state", () => {
  const history = transferPersonalEnrollment(
    placements,
    [],
    "demo-community",
    "demo-ira-rollovers",
    demoOfferings,
  ).history;
  assert.deepEqual(
    restorePersonalEnrollmentHistory(
      {
        adult: [...history, { offeringId: "unknown", kind: "withdrawn", completed: [] }],
        "bad owner": history,
        olderAdult: [{ offeringId: "demo-community", kind: "deleted", completed: [] }],
      },
      demoOfferings,
    ),
    { adult: history },
  );
  assert.deepEqual(
    restorePersonalEnrollmentHistory(
      { adult: [{ offeringId: "demo-community", kind: "withdrawn", completed: ["Healthy habits", "Invented"] }] },
      demoOfferings,
    ).adult?.[0]?.completed,
    ["Healthy habits"],
  );
  const state = { ...initialState(), personalEnrollmentHistory: { adult: history } };
  assert.deepEqual(restoreState(JSON.stringify(state)).personalEnrollmentHistory, { adult: history });
});

test("personal withdrawal command preserves history and reports replay without a second mutation", () => {
  const state = { ...initialState(), personalLearning: { adult: placements } };
  const input = { owner: "adult", offeringId: "demo-community" };
  const context = { offerings: demoOfferings };
  const result = executeCommand(personalEnrollmentOperations.withdraw, state, input, context);
  assert.equal(result.status, "applied");
  assert.deepEqual(result.state.personalLearning.adult, { "demo-finance": [] });
  assert.deepEqual(result.state.personalEnrollmentHistory.adult, [
    { offeringId: "demo-community", kind: "withdrawn", completed: ["Healthy habits"] },
  ]);
  const replay = executeCommand(personalEnrollmentOperations.withdraw, result.state, input, context);
  assert.equal(replay.status, "unchanged");
  assert.equal(replay.state, result.state);
  assert.deepEqual(state.personalLearning.adult, placements);
});

test("personal transfer command rejects full and invalid targets without changing the source enrollment", () => {
  const state = {
    ...initialState(),
    personalLearning: { adult: placements, olderAdult: { "demo-ira-rollovers": [] } },
  };
  const input = { owner: "adult", offeringId: "demo-community", toOfferingId: "demo-ira-rollovers" };
  const full = demoOfferings.map((item) => (item.id === input.toOfferingId ? { ...item, capacity: 1 } : item));
  const blocked = executeCommand(personalEnrollmentOperations.transfer, state, input, { offerings: full });
  assert.equal(blocked.status, "rejected");
  assert.equal(blocked.state, state);
  const invalid = executeCommand(
    personalEnrollmentOperations.transfer,
    state,
    { ...input, toOfferingId: "unknown" },
    { offerings: demoOfferings },
  );
  assert.equal(invalid.status, "rejected");
  assert.equal(invalid.state, state);
  const available = full.map((item) => (item.id === input.toOfferingId ? { ...item, capacity: 10 } : item));
  const result = executeCommand(personalEnrollmentOperations.transfer, state, input, { offerings: available });
  assert.equal(result.status, "applied");
  assert.deepEqual(result.state.personalLearning.adult, { "demo-finance": [], "demo-ira-rollovers": [] });
  assert.deepEqual(result.state.personalLearning.olderAdult, state.personalLearning.olderAdult);
  const replay = executeCommand(personalEnrollmentOperations.transfer, result.state, input, { offerings: available });
  assert.equal(replay.status, "unchanged");
  assert.equal(replay.state, result.state);
});

test("completed personal Class enrollments cannot be changed through the command boundary", () => {
  const offering = demoOfferings.find((item) => item.id === "demo-community")!;
  const state = { ...initialState(), personalLearning: { adult: { [offering.id]: [...offering.lessons] } } };
  const input = { owner: "adult", offeringId: offering.id };
  const context = { offerings: demoOfferings };
  for (const result of [
    executeCommand(personalEnrollmentOperations.withdraw, state, input, context),
    executeCommand(
      personalEnrollmentOperations.transfer,
      state,
      { ...input, toOfferingId: "demo-ira-rollovers" },
      context,
    ),
  ]) {
    assert.equal(result.status, "rejected");
    assert.equal(result.state, state);
  }
});
