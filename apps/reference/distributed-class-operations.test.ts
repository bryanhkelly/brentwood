import test from "node:test";
import assert from "node:assert/strict";
import {
  completeDemoLesson,
  ecosystemOfferings,
  enrollDemo,
  initialNetworkClassEvidence,
  initialNetworkDistribution,
  networkDeliveryReady,
  networkOffering,
  restoreNetworkClassEvidence,
  restoreNetworkDistribution,
  type EcosystemState,
  type NetworkClassEvidence,
  type NetworkDistribution,
} from "./ecosystem-state.ts";
import { distributedClassContracts, distributedClassOperations as ops } from "./distributed-class-operations.ts";
import {
  commandAvailability,
  describeCommandResult,
  executeCommand,
  type CommandResult,
} from "./interaction-contract.ts";

const versionsFor = (ids: readonly number[]) => ids.map((id) => ({ id, items: [] }));
const applied = <S>(result: CommandResult<S>) => {
  assert.equal(result.status, "applied", result.status === "rejected" ? result.error.message : undefined);
  return result.state;
};

test("regional distribution reports each transition and preserves the local Class pin after a later release", () => {
  const v1 = { publishedVersion: 1, versions: versionsFor([1]) };
  const v2 = { publishedVersion: 2, versions: versionsFor([1, 2]) };
  const seed = initialNetworkDistribution;
  const blocked = executeCommand(ops.adoptLocally, seed, undefined, v1);
  assert.equal(blocked.status, "rejected");
  assert.equal(blocked.state, seed);
  assert.equal(blocked.status === "rejected" && blocked.error.code, "precondition-failed");
  assert.equal(
    executeCommand(ops.releaseToRegion, seed, undefined, { publishedVersion: null, versions: [] }).status,
    "rejected",
  );
  const regional = applied(executeCommand(ops.releaseToRegion, seed, undefined, v1));
  assert.equal(executeCommand(ops.releaseToRegion, regional, undefined, v1).status, "unchanged");
  const local = applied(executeCommand(ops.adoptLocally, regional, undefined, v1));
  const pinned = applied(executeCommand(ops.pinClassCurriculum, local, undefined, v1));
  const newer = applied(executeCommand(ops.releaseToRegion, pinned, undefined, v2));
  const adopted = applied(executeCommand(ops.adoptLocally, newer, undefined, v2));
  assert.deepEqual(adopted, {
    regionalVersion: 2,
    localVersion: 2,
    classVersion: 1,
    siteReady: false,
    facilitatorId: null,
    registrationOpen: false,
  });
  const replay = executeCommand(ops.pinClassCurriculum, adopted, undefined, v2);
  assert.equal(replay.status, "unchanged");
  assert.equal(replay.state, adopted);
  assert.deepEqual(restoreNetworkDistribution(adopted, [1, 2]), adopted);
});

test("distributed Class readiness gates registration and evidence follows attendance and activity prerequisites", () => {
  const versions = [
    {
      id: 1,
      items: [
        { id: "a", title: "First lesson", body: "Original content" },
        { id: "b", title: "Second lesson", body: "Practice content" },
      ],
    },
  ];
  const ctx = { publishedVersion: 1, versions };
  const run = <I>(
    contract: Parameters<typeof executeCommand<NetworkDistribution, I, typeof ctx>>[0],
    state: NetworkDistribution,
    input: I,
  ) => executeCommand(contract, state, input, ctx);
  const local = { ...initialNetworkDistribution, regionalVersion: 1, localVersion: 1 };
  const pinned = { ...local, classVersion: 1 };
  for (const contract of [ops.confirmSiteReadiness, ops.assignFacilitator]) {
    const result = run(contract, local, undefined);
    assert.equal(result.status, "rejected");
    assert.equal(result.state, local);
    assert.equal(commandAvailability(contract, local, undefined, ctx).available, false);
  }
  const confirmed = applied(run(ops.confirmSiteReadiness, pinned, undefined));
  const assigned = applied(run(ops.assignFacilitator, pinned, undefined));
  assert.deepEqual(confirmed, { ...pinned, siteReady: true });
  assert.deepEqual(assigned, { ...pinned, facilitatorId: "jordan" });
  for (const partial of [pinned, confirmed, assigned]) {
    assert.equal(networkDeliveryReady(partial), false);
    assert.equal(networkOffering(partial, versions)?.registrationOpen, false);
    assert.deepEqual(enrollDemo({}, "network-local", ecosystemOfferings(partial, versions)), {});
    assert.deepEqual(restoreNetworkDistribution(partial, [1]), partial);
    assert.deepEqual(restoreNetworkDistribution({ ...partial, registrationOpen: true }, [1]), partial);
    assert.equal(run(ops.setRegistration, partial, { open: true }).status, "rejected");
  }
  const ready = applied(run(ops.assignFacilitator, confirmed, undefined));
  assert.deepEqual(applied(run(ops.confirmSiteReadiness, assigned, undefined)), ready);
  assert.equal(networkDeliveryReady(ready), true);
  assert.equal(run(ops.confirmSiteReadiness, ready, undefined).status, "unchanged");
  assert.equal(run(ops.assignFacilitator, ready, undefined).status, "unchanged");
  assert.equal(networkOffering(ready, versions)?.registrationOpen, false);
  assert.equal(run(ops.setRegistration, ready, { open: false }).status, "unchanged");
  const openResult = run(ops.setRegistration, ready, { open: true });
  const opened = applied(openResult);
  assert.deepEqual(opened, { ...ready, registrationOpen: true });
  assert.deepEqual(openResult.status === "applied" && openResult.effects, [
    "discovery",
    "registration",
    "registrar",
    "intelligence",
  ]);
  assert.equal(
    describeCommandResult(openResult, "Local registration opened."),
    "Local registration opened. Updated discovery, registration, registrar and intelligence.",
  );
  assert.equal(run(ops.setRegistration, opened, { open: true }).status, "unchanged");
  assert.equal(networkOffering(opened, versions)?.registrationOpen, true);
  assert.deepEqual(enrollDemo({}, "network-local", ecosystemOfferings(ready, versions)), {});

  const evidence = (
    distribution: NetworkDistribution,
    ecosystem: EcosystemState,
    contract: typeof ops.recordAttendance | typeof ops.recordAssessment,
    state: NetworkClassEvidence,
    value: never,
  ) => executeCommand(contract, state, value, { distribution, versions, ecosystem });
  const unregistered = evidence(opened, {}, ops.recordAttendance, initialNetworkClassEvidence, "present" as never);
  assert.equal(unregistered.status, "rejected");
  assert.equal(
    unregistered.status === "rejected" && unregistered.error.message,
    "Register Alex Morgan before recording Class evidence.",
  );
  const enrolled = enrollDemo({}, "network-local", ecosystemOfferings(opened, versions));
  const closed = applied(run(ops.setRegistration, opened, { open: false }));
  assert.deepEqual(closed, ready);
  assert.deepEqual(enrollDemo({}, "network-local", ecosystemOfferings(closed, versions)), {});
  const invalid = evidence(closed, enrolled, ops.recordAttendance, initialNetworkClassEvidence, "asleep" as never);
  assert.equal(invalid.status === "rejected" && invalid.error.code, "invalid-input");
  const attended = applied(
    evidence(closed, enrolled, ops.recordAttendance, initialNetworkClassEvidence, "present" as never),
  );
  assert.deepEqual(attended, { attendance: "present", assessmentScore: null });
  const early = evidence(closed, enrolled, ops.recordAssessment, attended, 4 as never);
  assert.equal(early.status, "rejected");
  assert.equal(early.state, attended);
  const completed = completeDemoLesson(
    completeDemoLesson(enrolled, "network-local", "First lesson", ecosystemOfferings(closed, versions)),
    "network-local",
    "Second lesson",
    ecosystemOfferings(closed, versions),
  );
  const scored = applied(evidence(closed, completed, ops.recordAssessment, attended, 4 as never));
  assert.deepEqual(scored, { attendance: "present", assessmentScore: 4 });
  const outOfRange = evidence(closed, completed, ops.recordAssessment, scored, 6 as never);
  assert.equal(outOfRange.status === "rejected" && outOfRange.error.code, "invalid-input");
  assert.deepEqual(restoreNetworkClassEvidence(scored, closed, versions, completed), scored);
  assert.deepEqual(restoreNetworkClassEvidence(scored, closed, versions, enrolled), {
    attendance: "present",
    assessmentScore: null,
  });
  assert.deepEqual(applied(evidence(closed, completed, ops.recordAttendance, scored, null as never)), {
    attendance: null,
    assessmentScore: null,
  });
  assert.deepEqual(restoreNetworkDistribution({ ...opened, facilitatorId: "unknown" }, [1]), {
    ...ready,
    facilitatorId: null,
  });
});

test("every distributed Class contract declares roles, effects and an exact SDK binding or gap", () => {
  const ids = distributedClassContracts.map((contract) => contract.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const contract of distributedClassContracts) {
    assert.match(contract.id, /^distributed-class\.[a-z-]+$/);
    assert.equal(contract.kind, "command");
    assert.ok(contract.summary.length > 0, contract.id);
    assert.ok(contract.roles.length > 0, contract.id);
    assert.ok(contract.effects.length > 0, contract.id);
    if (contract.sdk.status === "gap") assert.ok(contract.sdk.gap.length > 0, contract.id);
    else {
      assert.match(contract.sdk.operationId, /^[a-z][A-Za-z]+$/, contract.id);
      assert.match(contract.sdk.path, /^\/api\/v1\//, contract.id);
      if (contract.sdk.status === "partial") assert.ok(contract.sdk.gap.length > 0, contract.id);
    }
  }
});
