import assert from "node:assert/strict";
import test from "node:test";
import {
  createLearnerAccount,
  learnerAccountDraft,
  learnerAccountErrors,
  mergeLearnerAccounts,
  restoreLearnerAccounts,
  updateLearnerAccount,
} from "./learner-account-state.ts";

test("learner records are created with validation and restored in sequence", () => {
  assert.deepEqual(learnerAccountErrors([], { firstName: " ", lastName: "", email: "nope" }), {
    firstName: "Enter a first name.",
    lastName: "Enter a last name.",
    email: "Enter an email address such as name@example.org.",
  });
  const one = createLearnerAccount([], { firstName: "Rosa", lastName: "Alvarez", email: "Rosa@Example.org " });
  assert.deepEqual(one, [{ id: "learner-1", name: "Rosa Alvarez", email: "rosa@example.org" }]);
  assert.equal(createLearnerAccount(one, { firstName: "R", lastName: "A", email: "rosa@example.org" }), one);
  const two = createLearnerAccount(one, { firstName: "Tomás", lastName: "de la Cruz", email: "tomas@example.org" });
  assert.equal(two.at(-1)?.id, "learner-2");
  assert.deepEqual(restoreLearnerAccounts(JSON.parse(JSON.stringify(two))), two);
  assert.deepEqual(restoreLearnerAccounts([{ id: "learner-5", name: "Out Of", email: "o@example.org" }]), []);
});

test("learner records are corrected in place with the same rules", () => {
  const two = createLearnerAccount(
    createLearnerAccount([], { firstName: "Rosa", lastName: "Alvarez", email: "rosa@example.org" }),
    { firstName: "Tomás", lastName: "de la Cruz", email: "tomas@example.org" },
  );
  const draft = learnerAccountDraft(two[1]!);
  assert.deepEqual(draft, { firstName: "Tomás", lastName: "de la Cruz", email: "tomas@example.org" });
  // Keeping its own email is allowed; taking another learner's is not.
  const renamed = updateLearnerAccount(two, "learner-2", { ...draft, lastName: "Cruz", email: "Tomas@Example.org" });
  assert.deepEqual(renamed[1], { id: "learner-2", name: "Tomás Cruz", email: "tomas@example.org" });
  assert.equal(updateLearnerAccount(two, "learner-2", { ...draft, email: "rosa@example.org" }), two);
  assert.equal(updateLearnerAccount(two, "learner-2", { ...draft, firstName: "" }), two);
  assert.equal(updateLearnerAccount(two, "learner-9", draft), two);
  assert.deepEqual(restoreLearnerAccounts(JSON.parse(JSON.stringify(renamed))), renamed);
});

test("a duplicate learner record merges into the kept record and its id is retired", () => {
  let accounts = createLearnerAccount([], { firstName: "Rosa", lastName: "Alvarez", email: "rosa@example.org" });
  accounts = createLearnerAccount(accounts, { firstName: "Rosa", lastName: "Alvarez", email: "ralvarez@example.org" });
  accounts = createLearnerAccount(accounts, { firstName: "Omar", lastName: "Haddad", email: "omar@example.org" });
  assert.equal(mergeLearnerAccounts(accounts, "learner-1", "learner-1"), accounts);
  assert.equal(mergeLearnerAccounts(accounts, "learner-1", "learner-9"), accounts);
  const merged = mergeLearnerAccounts(accounts, "learner-1", "learner-2");
  assert.deepEqual(merged, [
    {
      id: "learner-1",
      name: "Rosa Alvarez",
      email: "rosa@example.org",
      mergedFrom: [{ id: "learner-2", name: "Rosa Alvarez", email: "ralvarez@example.org" }],
    },
    { id: "learner-3", name: "Omar Haddad", email: "omar@example.org" },
  ]);
  // The retired id is never issued again, and the retired email is free for a new record.
  const next = createLearnerAccount(merged, { firstName: "Ana", lastName: "Silva", email: "ralvarez@example.org" });
  assert.equal(next.at(-1)?.id, "learner-4");
  assert.deepEqual(restoreLearnerAccounts(JSON.parse(JSON.stringify(next))), next);
  // A later merge carries the duplicate's own history along.
  const chained = mergeLearnerAccounts(next, "learner-3", "learner-1");
  assert.deepEqual(
    chained.find((row) => row.id === "learner-3")?.mergedFrom?.map((row) => row.id),
    ["learner-1", "learner-2"],
  );
  assert.deepEqual(restoreLearnerAccounts(JSON.parse(JSON.stringify(chained))), chained);
  // Restore refuses a row reusing a retired id.
  assert.deepEqual(
    restoreLearnerAccounts([...JSON.parse(JSON.stringify(merged)), { id: "learner-2", name: "X Y", email: "x@y.org" }]),
    merged,
  );
});
