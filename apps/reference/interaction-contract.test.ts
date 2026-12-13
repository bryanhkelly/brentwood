import test from "node:test";
import assert from "node:assert/strict";
import { distributedClassContracts } from "./distributed-class-operations.ts";
import { programClassContracts } from "./program-class-operations.ts";
import type { RegisteredContract } from "./interaction-contract.ts";

const families: Record<string, readonly RegisteredContract[]> = {
  "distributed-class": distributedClassContracts,
  "program-class": programClassContracts,
};

test("every reference contract has a unique identity, roles, effects and an exact SDK binding or gap", () => {
  const all = Object.values(families).flat();
  const ids = all.map((contract) => contract.id);
  assert.equal(new Set(ids).size, ids.length, "contract identities must be unique");
  for (const contract of all) {
    assert.match(contract.id, /^[a-z]+(-[a-z]+)*\.[a-z]+(-[a-z]+)*$/);
    assert.ok(contract.kind === "command" || contract.kind === "query", contract.id);
    assert.ok(contract.summary.length > 0, contract.id);
    assert.ok(contract.roles.length > 0, contract.id);
    assert.ok(contract.kind === "query" || contract.effects.length > 0, contract.id);
    if (contract.sdk.status === "gap") assert.ok(contract.sdk.gap.length > 0, contract.id);
    else {
      assert.match(contract.sdk.operationId, /^[a-z][A-Za-z]+$/, contract.id);
      assert.match(contract.sdk.path, /^\/api\/v1\//, contract.id);
      if (contract.sdk.status === "partial") assert.ok(contract.sdk.gap.length > 0, contract.id);
    }
  }
});

test("reference contracts map to operations present in the reconciled Becomuna OpenAPI document", () => {
  // Operation identities verified against Becomuna main at `sdkReconciliationRevision`.
  const reconciled = new Set([
    "adoptCurriculum",
    "assignClassStaff",
    "deployOffering",
    "getLaunchReadiness",
    "publishOffering",
    "recordSessionAttendance",
    "scoreAssessmentResponse",
    "setClassRegistration",
  ]);
  for (const contract of Object.values(families).flat())
    if (contract.sdk.status !== "gap")
      assert.ok(reconciled.has(contract.sdk.operationId), contract.id + " → " + contract.sdk.operationId);
});
