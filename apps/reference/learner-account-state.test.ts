import assert from "node:assert/strict";
import test from "node:test";
import { createLearnerAccount, learnerAccountErrors, restoreLearnerAccounts } from "./learner-account-state.ts";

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
