import test from "node:test";
import assert from "node:assert/strict";
import { learnerNoteKey, restoreLearnerNotes, saveLearnerNote } from "./learner-notes-state.ts";
import { initialState, restoreState } from "./state.ts";

test("learner notes are private per workspace, cleared when emptied and restored defensively", () => {
  const key = learnerNoteKey("demo-community", "community-resources");
  const saved = saveLearnerNote({}, "adult", key, "Call the clinic about flu shots");
  assert.deepEqual(saved, { adult: { "demo-community:community-resources": "Call the clinic about flu shots" } });
  assert.equal(saveLearnerNote(saved, "adult", key, "Call the clinic about flu shots"), saved);
  assert.equal(saved.olderAdult, undefined);
  assert.deepEqual(saveLearnerNote(saved, "adult", key, "  "), { adult: {} });
  assert.equal(saveLearnerNote({}, "adult", key, "x".repeat(5000)).adult?.[key]?.length, 4000);
  assert.deepEqual(
    restoreLearnerNotes({
      ...saved,
      "bad owner": { [key]: "x" },
      olderAdult: { "Not A Key": "x", [key]: 4, "demo-finance:workshop": "Budget worksheet" },
    }),
    { ...saved, olderAdult: { "demo-finance:workshop": "Budget worksheet" } },
  );
  const state = { ...initialState(), learnerNotes: saved };
  assert.deepEqual(restoreState(JSON.stringify(state)).learnerNotes, saved);
});
