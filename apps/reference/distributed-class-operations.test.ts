import test from "node:test";
import assert from "node:assert/strict";
import {
  completeDemoLesson,
  ecosystemOfferings,
  initialNetworkDistribution,
  networkDeliveryReady,
  networkOffering,
  restoreNetworkClassEvidence,
  restoreNetworkDistribution,
  demoOfferings,
  type DemoOffering,
  type EcosystemState,
  type NetworkDistribution,
} from "./ecosystem-state.ts";
import { distributedClassOperations as ops } from "./distributed-class-operations.ts";
import {
  commandAvailability,
  describeCommandResult,
  executeCommand,
  type CommandResult,
} from "./interaction-contract.ts";
import { enrollmentOperations } from "./enrollment-operations.ts";

// Contract-backed direct registration. Rejected and unchanged results return the original placements.
const enrollDemo = (
  placements: EcosystemState,
  offeringId: string,
  offerings: readonly DemoOffering[] = demoOfferings,
) => executeCommand(enrollmentOperations.registerDirect, placements, { offeringId }, { offerings }).state;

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
    siteId: null,
    capacity: null,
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
  const ctx = {
    publishedVersion: 1,
    versions,
    facilitators: [
      { id: "jordan", name: "Jordan Williams" },
      { id: "staff-3", name: "Kai Fernandez" },
    ],
    sites: [{ id: "site-1", organizationId: "local-congregation", status: "active" }],
  };
  const jordan = { facilitatorId: "jordan" };
  const siteInput = { siteId: "site-1", capacity: 7 };
  const run = <I>(
    contract: Parameters<typeof executeCommand<NetworkDistribution, I, typeof ctx>>[0],
    state: NetworkDistribution,
    input: I,
  ) => executeCommand(contract, state, input, ctx);
  const local = { ...initialNetworkDistribution, regionalVersion: 1, localVersion: 1 };
  const pinned = { ...local, classVersion: 1 };
  for (const [contract, input] of [
    [ops.confirmSiteReadiness, siteInput],
    [ops.assignFacilitator, jordan],
  ] as const) {
    const result = run(contract as never, local, input as never);
    assert.equal(result.status, "rejected");
    assert.equal(result.state, local);
    assert.equal(commandAvailability(contract as never, local, input as never, ctx).available, false);
  }
  const ineligible = run(ops.assignFacilitator, { ...local, classVersion: 1 }, { facilitatorId: "staff-9" });
  assert.equal(
    ineligible.status === "rejected" && ineligible.error.message,
    "Choose an active Instructor or Room facilitator for this Class.",
  );
  const confirmed = applied(run(ops.confirmSiteReadiness, pinned, siteInput));
  const assigned = applied(run(ops.assignFacilitator, pinned, jordan));
  assert.deepEqual(confirmed, { ...pinned, ...siteInput, siteReady: true });
  assert.deepEqual(assigned, { ...pinned, facilitatorId: "jordan" });
  for (const partial of [pinned, confirmed, assigned]) {
    assert.equal(networkDeliveryReady(partial), false);
    assert.equal(networkOffering(partial, versions)?.registrationOpen, false);
    assert.deepEqual(enrollDemo({}, "network-local", ecosystemOfferings(partial, versions)), {});
    assert.deepEqual(restoreNetworkDistribution(partial, [1]), partial);
    assert.deepEqual(restoreNetworkDistribution({ ...partial, registrationOpen: true }, [1]), partial);
    assert.equal(run(ops.setRegistration, partial, { open: true }).status, "rejected");
  }
  const ready = applied(run(ops.assignFacilitator, confirmed, jordan));
  assert.deepEqual(applied(run(ops.confirmSiteReadiness, assigned, siteInput)), ready);
  assert.equal(networkDeliveryReady(ready), true);
  assert.equal(run(ops.confirmSiteReadiness, ready, siteInput).status, "unchanged");
  assert.equal(run(ops.assignFacilitator, ready, jordan).status, "unchanged");
  // Another eligible facilitator can take over; delivery stays ready and the assignment persists.
  const substituted = applied(run(ops.assignFacilitator, ready, { facilitatorId: "staff-3" }));
  assert.equal(substituted.facilitatorId, "staff-3");
  assert.equal(networkDeliveryReady(substituted), true);
  assert.deepEqual(restoreNetworkDistribution(substituted, [1], ["jordan", "staff-3"]), substituted);
  assert.equal(networkOffering(ready, versions)?.registrationOpen, false);
  assert.equal(
    networkOffering(ready, versions, undefined, { organization: "Local Congregation", site: "Learning Hall" })?.title,
    "AI & Digital Skills · Learning Hall",
  );
  assert.equal(networkOffering(ready, versions)?.capacity, 7);
  assert.equal(
    executeCommand(
      ops.confirmSiteReadiness,
      ready,
      { siteId: "site-9", capacity: 7 },
      { ...ctx, sites: [{ id: "site-9", organizationId: "another-organization", status: "active" }] },
    ).status,
    "rejected",
  );
  assert.equal(
    executeCommand(ops.confirmSiteReadiness, ready, { siteId: "site-1", capacity: 0 }, ctx).status,
    "rejected",
  );
  assert.equal(
    executeCommand(
      ops.confirmSiteReadiness,
      ready,
      { siteId: "site-1", capacity: 1 },
      {
        ...ctx,
        registrationCount: 2,
      },
    ).status,
    "rejected",
  );
  assert.equal(run(ops.setRegistration, ready, { open: false }).status, "unchanged");
  const openResult = run(ops.setRegistration, ready, { open: true });
  const opened = applied(openResult);
  assert.deepEqual(opened, { ...ready, registrationOpen: true });
  const moved = applied(
    executeCommand(
      ops.confirmSiteReadiness,
      opened,
      { siteId: "site-2", capacity: 9 },
      {
        ...ctx,
        sites: [...ctx.sites, { id: "site-2", organizationId: "local-congregation", status: "active" }],
      },
    ),
  );
  assert.equal(moved.siteId, "site-2");
  assert.equal(moved.capacity, 9);
  assert.equal(moved.registrationOpen, false, "moving delivery closes registration until readiness is reconfirmed");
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

  // Evidence is per registered learner in the Class's own records.
  const noRecords = { attendance: {}, completions: {} };
  const alex = (ecosystem: EcosystemState) =>
    ecosystem["network-local"] ? [{ id: "dashboard", name: "Alex Morgan", completed: ecosystem["network-local"] }] : [];
  const evidence = (
    distribution: NetworkDistribution,
    roster: { id: string; name: string; completed: readonly string[] }[],
    contract: typeof ops.recordAttendance | typeof ops.recordAssessment,
    state: Parameters<typeof ops.recordAttendance.apply>[0],
    input: never,
  ) => executeCommand(contract, state, input, { distribution, versions, roster });
  const unregistered = evidence(opened, [], ops.recordAttendance, noRecords, {
    learnerId: "dashboard",
    value: "present",
  } as never);
  assert.equal(unregistered.status, "rejected");
  assert.equal(
    unregistered.status === "rejected" && unregistered.error.message,
    "Register the learner before recording Class evidence.",
  );
  const enrolled = enrollDemo({}, "network-local", ecosystemOfferings(opened, versions));
  const closed = applied(run(ops.setRegistration, opened, { open: false }));
  assert.deepEqual(closed, ready);
  assert.deepEqual(enrollDemo({}, "network-local", ecosystemOfferings(closed, versions)), {});
  const danielle = { id: "adult", name: "Danielle Mitchell", completed: [] as string[] };
  const roster = [...alex(enrolled), danielle];
  const invalid = evidence(closed, roster, ops.recordAttendance, noRecords, {
    learnerId: "dashboard",
    value: "asleep",
  } as never);
  assert.equal(invalid.status === "rejected" && invalid.error.code, "invalid-input");
  const attended = applied(
    evidence(closed, roster, ops.recordAttendance, noRecords, { learnerId: "dashboard", value: "present" } as never),
  );
  assert.deepEqual(attended.attendance, { "local-session": { dashboard: "present" } });
  const both = applied(
    evidence(closed, roster, ops.recordAttendance, attended, { learnerId: "adult", value: "absent" } as never),
  );
  assert.deepEqual(both.attendance, { "local-session": { dashboard: "present", adult: "absent" } });
  const early = evidence(closed, roster, ops.recordAssessment, both, { learnerId: "dashboard", value: 4 } as never);
  assert.equal(early.status, "rejected");
  assert.equal(early.state, both);
  const completed = completeDemoLesson(
    completeDemoLesson(enrolled, "network-local", "First lesson", ecosystemOfferings(closed, versions)),
    "network-local",
    "Second lesson",
    ecosystemOfferings(closed, versions),
  );
  const completedRoster = [...alex(completed), danielle];
  const scored = applied(
    evidence(closed, completedRoster, ops.recordAssessment, both, { learnerId: "dashboard", value: 4 } as never),
  );
  assert.deepEqual(scored.scores, { dashboard: 4 });
  assert.equal(
    evidence(closed, completedRoster, ops.recordAssessment, scored, { learnerId: "adult", value: 3 } as never).status,
    "rejected",
    "Danielle has not completed the pinned activities",
  );
  const outOfRange = evidence(closed, completedRoster, ops.recordAssessment, scored, {
    learnerId: "dashboard",
    value: 6,
  } as never);
  assert.equal(outOfRange.status === "rejected" && outOfRange.error.code, "invalid-input");
  const cleared = applied(
    evidence(closed, completedRoster, ops.recordAttendance, scored, { learnerId: "dashboard", value: null } as never),
  );
  assert.deepEqual(cleared.attendance, { "local-session": { adult: "absent" } }, "the other learner is unaffected");
  assert.equal(cleared.scores, undefined, "clearing attendance clears that learner's score");
  // The pre-migration single-learner restore is kept for migrating older saves.
  const legacy = { attendance: "present" as const, assessmentScore: 4 };
  assert.deepEqual(restoreNetworkClassEvidence(legacy, closed, versions, completed), legacy);
  assert.deepEqual(restoreNetworkClassEvidence(legacy, closed, versions, enrolled), {
    attendance: "present",
    assessmentScore: null,
  });
  assert.deepEqual(restoreNetworkDistribution({ ...opened, facilitatorId: "unknown" }, [1]), {
    ...ready,
    facilitatorId: null,
  });
  const reassigned = applied(
    executeCommand(
      ops.assignFacilitator,
      ready,
      { facilitatorId: "staff-2" },
      { ...ctx, facilitators: [{ id: "staff-2", name: "Morgan Facilitator" }] },
    ),
  );
  assert.equal(reassigned.facilitatorId, "staff-2");
  assert.equal(networkDeliveryReady(reassigned), true);
  assert.equal(restoreNetworkDistribution(reassigned, [1], ["staff-2"]).facilitatorId, "staff-2");
  assert.equal(restoreNetworkDistribution(reassigned, [1], ["jordan"]).registrationOpen, false);
  const reopened = applied(
    executeCommand(
      ops.setRegistration,
      reassigned,
      { open: true },
      { ...ctx, facilitators: [{ id: "staff-2", name: "Morgan Facilitator" }] },
    ),
  );
  const deactivated = { ...ctx, facilitators: [{ id: "jordan", name: "Jordan Williams" }] };
  assert.equal(networkDeliveryReady(reopened, deactivated.facilitators), false);
  assert.equal(networkOffering(reopened, versions, deactivated.facilitators)?.registrationOpen, false);
  const closedAfterDeactivation = applied(executeCommand(ops.setRegistration, reopened, { open: false }, deactivated));
  const restoredDeactivated = restoreNetworkDistribution(
    closedAfterDeactivation,
    [1],
    ["jordan", "staff-2"],
    ["jordan"],
  );
  assert.equal(restoredDeactivated.facilitatorId, "staff-2", "inactive assignment history survives restoration");
  assert.equal(restoredDeactivated.registrationOpen, false);
  assert.equal(
    restoreNetworkDistribution(reopened, [1], ["jordan", "staff-2"], ["jordan"]).registrationOpen,
    false,
    "a stale open flag cannot bypass current facilitator status",
  );
  const reopenBlocked = executeCommand(ops.setRegistration, closedAfterDeactivation, { open: true }, deactivated);
  assert.equal(reopenBlocked.status, "rejected");
  assert.equal(reopenBlocked.state, closedAfterDeactivation);
  const deactivatedEvidence = executeCommand(
    ops.recordAttendance,
    scored,
    { learnerId: "dashboard", value: "absent" },
    { distribution: reopened, versions, roster: completedRoster, facilitators: deactivated.facilitators },
  );
  assert.equal(deactivatedEvidence.status, "rejected");
  assert.equal(deactivatedEvidence.state, scored, "deactivation preserves existing evidence");
  const unavailable = executeCommand(ops.assignFacilitator, ready, { facilitatorId: "staff-2" }, ctx);
  assert.equal(unavailable.status, "rejected");
  assert.equal(unavailable.state, ready);
});
