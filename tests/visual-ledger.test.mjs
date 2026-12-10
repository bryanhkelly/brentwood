import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { validateVisualLedger } from "../scripts/visual-ledger.mjs";

const approval = {
  baselineRun: 48591067665,
  views: ["product-shell-*"],
  reason: "Account wraps to its own row at 390px",
  approvedBy: "owner",
  revision: "6b6c4b2a",
};
const quarantine = {
  views: ["operational-reporting-390.png"],
  owner: "intelligence workstream",
  reason: "Nondeterministic label wrapping",
  evidence: "Reproduced in 8 local captures",
  approvedBy: "owner",
};

test("the committed visual approval ledger is valid", () => {
  const ledger = JSON.parse(readFileSync("scripts/baselines/approved-visual-changes.json", "utf8"));
  assert.deepEqual(validateVisualLedger(ledger), []);
});

test("a complete approval and quarantine pass", () => {
  assert.deepEqual(validateVisualLedger({ approvals: [approval], knownUnstable: [quarantine] }), []);
});

test("approvals need an exact revision, a reviewer and specific views", () => {
  const problems = validateVisualLedger({
    approvals: [{ ...approval, revision: "pending", approvedBy: "", views: ["*"] }],
  });
  assert.equal(problems.length, 3, problems.join("\n"));
  assert.match(problems.join("\n"), /exact commit SHA/);
  assert.match(problems.join("\n"), /approvedBy is required/);
  assert.match(problems.join("\n"), /not everything/);
});

test("quarantines name exact screenshots and carry owner evidence", () => {
  const problems = validateVisualLedger({
    approvals: [],
    knownUnstable: [{ ...quarantine, views: ["operational-reporting-*"], evidence: "" }],
  });
  assert.match(problems.join("\n"), /exact screenshot name/);
  assert.match(problems.join("\n"), /evidence is required/);
});
