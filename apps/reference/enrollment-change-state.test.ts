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
