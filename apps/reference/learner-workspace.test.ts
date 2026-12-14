import assert from "node:assert/strict";
import test from "node:test";
import { restoreCalendarEvents, respondToCalendarEvent } from "./calendar-state.ts";
import { changeEvent } from "./event-state.ts";
import { restoreLearningShares, sendLearningShare, toggleSavedLearning } from "./ecosystem-state.ts";
import { createLearnerAccount } from "./learner-account-state.ts";
import { learnerNoteKey, restoreLearnerNotes, saveLearnerNote } from "./learner-notes-state.ts";
import { initialState, offeringCompletionKey, restoreOfferingCompletions, restoreState } from "./state.ts";

function twoLearners() {
  const accounts = createLearnerAccount(
    createLearnerAccount([], { firstName: "Riley", lastName: "Morgan", email: "riley@example.test" }),
    { firstName: "Avery", lastName: "Lee", email: "avery@example.test" },
  );
  return { ...initialState(), learnerAccounts: accounts };
}

test("created learners keep their own calendar, invitations, event places, shares, saved learning and notes", () => {
  const seed = twoLearners();
  const [event] = restoreCalendarEvents(
    [
      {
        id: "personal-1",
        owner: "learner-1",
        title: "Budget study session",
        date: "2026-12-10",
        start: "18:00",
        end: "19:00",
        invitees: ["learner-2", "adult"],
      },
    ],
    ["learner-1", "learner-2"],
  );
  assert.deepEqual(event?.invitees, ["adult", "learner-2"]);
  assert.deepEqual(restoreCalendarEvents([{ ...event, owner: "learner-9" }], ["learner-1", "learner-2"]), []);
  const accepted = respondToCalendarEvent(event!, "learner-2", "accepted");
  assert.equal(accepted.responses?.["learner-2"], "accepted");

  const site = seed.communityEvents.find((row) => row.id === "site-1")!;
  const registered = changeEvent(seed.communityEvents, "learner-1", { kind: "register", id: site.id });
  assert.equal(registered.error, undefined);
  assert.ok(registered.rows.find((row) => row.id === "site-1")?.registrations.some((r) => r.person === "learner-1"));
  assert.match(
    changeEvent(seed.communityEvents, "learner-1", {
      kind: "create",
      id: "event-learner",
      draft: { title: "x" } as never,
    }).error ?? "",
    /valid event details/,
    "created learners do not organize community events",
  );

  const shares = sendLearningShare(
    [],
    "learner-1",
    "learner-2",
    "demo-social-security",
    "learning-share-a",
    "2026-12-10T00:00:00Z",
  );
  assert.equal(shares.length, 1);
  assert.deepEqual(restoreLearningShares(shares), shares);
  const saved = toggleSavedLearning({}, "learner-2", "demo-social-security");
  assert.deepEqual(saved, { "learner-2": ["demo-social-security"] });
  const notes = saveLearnerNote({}, "learner-1", learnerNoteKey("demo-ira-rollovers", "rollovers"), "Ask about fees");
  assert.deepEqual(restoreLearnerNotes(JSON.parse(JSON.stringify(notes))), notes);

  const state = {
    ...seed,
    calendarEvents: [accepted],
    communityEvents: registered.rows,
    learningShares: shares,
    savedLearning: saved,
    learnerNotes: notes,
  };
  const restored = restoreState(JSON.stringify(state));
  assert.deepEqual(restored.calendarEvents, state.calendarEvents);
  assert.ok(
    restored.communityEvents.find((row) => row.id === "site-1")?.registrations.some((r) => r.person === "learner-1"),
  );
  assert.deepEqual(restored.learningShares, shares);
  assert.deepEqual(restored.savedLearning?.["learner-2"], ["demo-social-security"]);
  assert.deepEqual(restored.learnerNotes, notes);
  // Without the learner records, nothing addressed to them survives.
  const orphaned = restoreState(JSON.stringify({ ...state, learnerAccounts: [] }));
  assert.deepEqual(orphaned.calendarEvents, []);
  assert.equal(
    orphaned.communityEvents.find((row) => row.id === "site-1")?.registrations.some((r) => r.person === "learner-1"),
    false,
  );
});

test("reviewed offering completions are kept per registered learner", () => {
  const offerings = [{ id: "network-local", lessons: ["a"] }] as unknown as Parameters<
    typeof restoreOfferingCompletions
  >[1];
  const snapshot = { decisions: [], awards: [] };
  const restored = restoreOfferingCompletions(
    {
      "network-local": snapshot,
      "network-local:learner-1": snapshot,
      "network-local:learner-2": snapshot,
    },
    offerings,
    { "network-local": [] },
    { "learner-1": { "network-local": [] } },
  );
  assert.deepEqual(Object.keys(restored), ["dashboard:network-local", "learner-1:network-local"]);
  assert.equal(offeringCompletionKey("dashboard", "network-local"), "dashboard:network-local");
  assert.equal(offeringCompletionKey("learner-1", "network-local"), "learner-1:network-local");
});
