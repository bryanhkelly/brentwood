import assert from "node:assert/strict";
import test from "node:test";
import {
  createLearnerAccount,
  learnerAccountDraft,
  learnerAccountErrors,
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
