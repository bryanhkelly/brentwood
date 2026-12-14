import assert from "node:assert/strict";
import test from "node:test";
import {
  createLearnerAccount,
  learnerAccountDraft,
  learnerAccountErrors,
  restoreLearnerAccounts,
  updateLearnerAccount,
} from "./learner-account-state.ts";

test("learner records are created with validation, organization ownership and sequential restoration", () => {
  assert.deepEqual(learnerAccountErrors([], { firstName: " ", lastName: "", email: "nope" }), {
    firstName: "Enter a first name.",
    lastName: "Enter a last name.",
    email: "Enter an email address such as name@example.org.",
  });
  const one = createLearnerAccount([], { firstName: "Rosa", lastName: "Alvarez", email: "Rosa@Example.org " });
  assert.deepEqual(one, [
    { id: "learner-1", name: "Rosa Alvarez", email: "rosa@example.org", organizationId: "community" },
  ]);
  assert.equal(createLearnerAccount(one, { firstName: "R", lastName: "A", email: "rosa@example.org" }), one);
  const two = createLearnerAccount(
    one,
    { firstName: "Tomás", lastName: "de la Cruz", email: "tomas@example.org" },
    "org-1",
  );
  assert.equal(two.at(-1)?.organizationId, "org-1");
  const assisted = createLearnerAccount(two, { firstName: "Rosa", lastName: "Delgado", email: "" }, "org-2");
  assert.deepEqual(assisted.at(-1), {
    id: "learner-3",
    name: "Rosa Delgado",
    email: "",
    organizationId: "org-2",
  });
  const anotherAssisted = createLearnerAccount(assisted, { firstName: "Sam", lastName: "Lee", email: " " }, "org-2");
  assert.equal(anotherAssisted.at(-1)?.id, "learner-4", "blank emails are not duplicate digital identities");
  assert.deepEqual(
    restoreLearnerAccounts(JSON.parse(JSON.stringify(anotherAssisted)), ["community", "org-1", "org-2"]),
    anotherAssisted,
  );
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
  assert.deepEqual(renamed[1], {
    id: "learner-2",
    name: "Tomás Cruz",
    email: "tomas@example.org",
    organizationId: "community",
  });
  assert.equal(updateLearnerAccount(two, "learner-2", { ...draft, email: "rosa@example.org" }), two);
  assert.equal(updateLearnerAccount(two, "learner-2", { ...draft, firstName: "" }), two);
  assert.equal(updateLearnerAccount(two, "learner-9", draft), two);
  assert.deepEqual(restoreLearnerAccounts(JSON.parse(JSON.stringify(renamed))), renamed);
});

test("legacy ownership migrates only from an explicit single-owner mapping", () => {
  const legacy = [
    { id: "learner-1", name: "Known Owner", email: "" },
    { id: "learner-2", name: "Unknown Owner", email: "" },
  ];
  const restored = restoreLearnerAccounts(legacy, ["community", "org-1"], { "learner-1": "org-1" });
  assert.equal(restored[0]?.organizationId, "org-1");
  assert.equal(restored[1]?.organizationId, null);
  assert.deepEqual(
    restoreLearnerAccounts(
      [{ id: "learner-1", name: "Orphaned Owner", email: "", organizationId: "missing" }],
      ["org-1"],
    ),
    [],
  );
});
