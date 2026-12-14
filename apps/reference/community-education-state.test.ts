import assert from "node:assert/strict";
import test from "node:test";
import {
  communityContractRegistry,
  completionFor,
  initialCommunityState,
  outcomeSummary,
  restoreCommunityState,
  runCommunityCommand,
  type CommunityInput,
  type CommunityState,
} from "./community-education-state.ts";

function apply(state: CommunityState, command: Parameters<typeof runCommunityCommand>[1], input: CommunityInput) {
  const result = runCommunityCommand(state, command, input);
  assert.equal(result.status, "applied", result.status === "rejected" ? result.error.message : command);
  return result.state;
}

test("A-01/A-02/A-03 consented deduplicated demand never auto-enrolls", () => {
  let state = initialCommunityState();
  state = apply(state, "interest", { personId: "P03", offeringId: "ai" });
  state = apply(state, "interest", { personId: "P04", offeringId: "ai" });
  assert.equal(runCommunityCommand(state, "interest", { personId: "P03", offeringId: "ai" }).status, "unchanged");
  assert.equal(state.interests.length, 2);
  assert.equal(state.registrations.filter((item) => item.offeringId === "ai").length, 0);
  state = apply(state, "withdrawInterest", { personId: "P04", offeringId: "ai" });
  state = apply(state, "schedule", { offeringId: "ai" });
  assert.equal(state.offerings.find((item) => item.id === "ai")?.status, "closed");
  assert.equal(state.notices.length, 0);
  state = apply(state, "open", { offeringId: "ai" });
  assert.deepEqual(
    state.notices.map((item) => item.personId),
    ["P03"],
  );
  state = apply(state, "register", { personId: "P03", offeringId: "ai", occurrenceId: "ai-02" });
  assert.equal(state.registrations.filter((item) => item.offeringId === "ai").length, 1);
  assert.equal(state.interests.filter((item) => item.offeringId === "ai").length, 2);
});

test("A-04 topic demand is not a published offering", () => {
  const state = apply(initialCommunityState(), "topic", {
    topic: "Neighborhood repair",
    detail: "Fix a household item",
  });
  assert.equal(state.topics.length, 1);
  assert.equal(state.topics[0]?.draftOfferingId, undefined);
  assert.equal(runCommunityCommand(state, "topic", { topic: " " }).status, "rejected");
  const duplicate = runCommunityCommand(state, "topic", { topic: " neighborhood repair " });
  assert.equal(duplicate.status, "unchanged");
  assert.equal(state.topics.length, 1);
});

test("B-01/B-02 phone registration, print-ready roster and replay-safe check-in", () => {
  let state = initialCommunityState();
  state = apply(state, "register", { personId: "P01", offeringId: "diabetes", channel: "phone" });
  const registration = state.registrations.find((item) => item.personId === "P01" && item.offeringId === "diabetes");
  assert.equal(registration?.channel, "phone");
  assert.equal(state.people.find((item) => item.id === "P01")?.contact, "Authorized phone only");
  state = apply(state, "checkIn", { personId: "P01", occurrenceId: "diabetes-01" });
  assert.equal(
    runCommunityCommand(state, "checkIn", { personId: "P01", occurrenceId: "diabetes-01" }).status,
    "unchanged",
  );
  assert.equal(state.attendance.filter((item) => item.personId === "P01").length, 1);
});

test("B-03 capacity recheck and companion consume exactly two seats", () => {
  let state = initialCommunityState();
  state = {
    ...state,
    offerings: state.offerings.map((item) => (item.id === "ai" ? { ...item, status: "open" as const } : item)),
  };
  state = apply(state, "register", {
    personId: "P03",
    offeringId: "ai",
    occurrenceId: "ai-02",
    companion: true,
    companionId: "P06",
    channel: "walk-in",
  });
  assert.equal(state.occurrences.find((item) => item.id === "ai-02")?.reserved, 2);
  state = apply(state, "cancelRegistration", { personId: "P03", occurrenceId: "ai-02" });
  assert.equal(state.occurrences.find((item) => item.id === "ai-02")?.reserved, 0);
  state = {
    ...state,
    occurrences: state.occurrences.map((item) => (item.id === "ai-03" ? { ...item, reserved: 3 } : item)),
  };
  const rejected = runCommunityCommand(state, "register", {
    personId: "P04",
    offeringId: "ai",
    occurrenceId: "ai-03",
    companion: true,
    companionId: "P06",
  });
  assert.equal(rejected.status, "rejected");
  assert.equal(state.registrations.filter((item) => item.personId === "P04").length, 0);
  assert.equal(
    runCommunityCommand(state, "register", { personId: "P04", offeringId: "ai", occurrenceId: "ai-01" }).status,
    "rejected",
  );
});

test("B-04/B-05 claim is pending before verified and correction preserves absence evidence", () => {
  let state = initialCommunityState();
  state = apply(state, "claim", { personId: "P01" });
  assert.equal(state.people.find((item) => item.id === "P01")?.account, "pending");
  state = apply(state, "claim", { personId: "P01" });
  assert.equal(state.people.find((item) => item.id === "P01")?.account, "verified");
  assert.equal(state.people.length, 8);
  state = apply(state, "checkIn", { personId: "P02", occurrenceId: "diabetes-06" });
  const corrected = state.attendance.find((item) => item.personId === "P02" && item.occurrenceId === "diabetes-06");
  assert.equal(corrected?.status, "attended");
  assert.match(corrected?.correction ?? "", /previous absent/);
  assert.ok(state.registrations.some((item) => item.personId === "P02" && item.offeringId === "diabetes"));
});

test("C-01 independent policy rejects invalid fixed-cohort occurrence combination", () => {
  const state = initialCommunityState();
  const result = runCommunityCommand(state, "policy", {
    offeringId: "diabetes",
    participation: "cohort",
    registration: "occurrences",
    completion: "attendance",
    recognition: "noncredit-certificate",
    minimum: 6,
  });
  assert.equal(result.status, "rejected");
  const next = apply(state, "policy", {
    offeringId: "ai",
    participation: "series",
    registration: "occurrences",
    completion: "none",
    recognition: "participation",
    minimum: 0,
  });
  assert.equal(next.offerings.find((item) => item.id === "ai")?.completion, "none");
  assert.equal(next.offerings.find((item) => item.id === "ai")?.recognition, "participation");
});

test("C-02 occurrence availability and duplicate selection are isolated", () => {
  let state = initialCommunityState();
  state = {
    ...state,
    offerings: state.offerings.map((item) => (item.id === "ai" ? { ...item, status: "closed" as const } : item)),
  };
  state = apply(state, "open", { offeringId: "ai" });
  state = apply(state, "register", { personId: "P03", offeringId: "ai", occurrenceId: "ai-02" });
  assert.equal(
    runCommunityCommand(state, "register", { personId: "P03", offeringId: "ai", occurrenceId: "ai-02" }).status,
    "unchanged",
  );
  assert.equal(state.occurrences.find((item) => item.id === "ai-02")?.reserved, 1);
  assert.equal(state.occurrences.find((item) => item.id === "ai-01")?.reserved, 2);
});

test("C-04 makeup remains separate and completes six eligible attendances", () => {
  let state = initialCommunityState();
  assert.match(completionFor(state, "P02", "diabetes"), /5 eligible/);
  state = apply(state, "makeup", {
    personId: "P02",
    occurrenceId: "diabetes-06",
    replacementOccurrenceId: "diabetes-07",
  });
  assert.equal(
    state.attendance.find((item) => item.personId === "P02" && item.occurrenceId === "diabetes-06")?.status,
    "absent",
  );
  assert.equal(state.attendance.find((item) => item.originalOccurrenceId === "diabetes-06")?.status, "makeup");
  assert.match(completionFor(state, "P02", "diabetes"), /Eligible/);
});

test("C-05 reschedule affects only selected occurrence and registered participants", () => {
  const state = apply(initialCommunityState(), "reschedule", {
    occurrenceId: "diabetes-06",
    time: "6:30–8:00 PM",
    location: "Hayward Community Learning Center · Accessible Room 4",
  });
  assert.match(state.occurrences.find((item) => item.id === "diabetes-06")?.location ?? "", /Room 4/);
  assert.deepEqual([...new Set(state.notices.map((item) => item.personId))], ["P02"]);
  assert.notEqual(state.occurrences.find((item) => item.id === "diabetes-07")?.time, "6:30–8:00 PM");
});

test("C-06 drop-in participation has no completion or award", () => {
  let state = initialCommunityState();
  for (const occurrenceId of ["ai-lab-01", "ai-lab-02"]) {
    state = apply(state, "register", { personId: "P07", offeringId: "ai-lab", occurrenceId });
    state = apply(state, "checkIn", { personId: "P07", occurrenceId });
  }
  assert.equal(
    state.attendance.filter((item) => item.personId === "P07" && item.occurrenceId.startsWith("ai-lab")).length,
    2,
  );
  assert.equal(completionFor(state, "P07", "ai-lab"), "Not applicable");
  assert.equal(state.people.length, 8);
});

test("D authorization stays separate from reviewed recognition and revocable history", () => {
  let state = initialCommunityState();
  assert.equal(state.trainers.length, 0);
  state = apply(state, "trainer", { personId: "P07", offeringId: "preparedness", status: "review" });
  assert.equal(state.trainers[0]?.recognized, true);
  assert.equal(state.trainers[0]?.status, "none");
  state = apply(state, "trainer", { personId: "P07", offeringId: "preparedness", status: "approved" });
  assert.equal(state.trainers[0]?.site, "Hayward Community Learning Center");
  state = apply(state, "trainer", { personId: "P07", offeringId: "preparedness", status: "revoked" });
  assert.equal(state.trainers[0]?.status, "revoked");
  assert.equal(state.trainers[0]?.recognized, true);
  assert.ok(state.attendance.some((item) => item.personId === "P07" && item.occurrenceId === "preparedness-01"));
});

test("E service correction retains self-report and verifies only supported reach", () => {
  let state = initialCommunityState();
  state = apply(state, "contribution", { personId: "P07", hours: 2, reach: 10 });
  const contributionId = state.contributions[0]!.id;
  const repeatedReturn = runCommunityCommand(state, "reviewContribution", {
    contributionId,
    status: "returned",
    detail: "Clarify session duration",
  });
  assert.equal(repeatedReturn.status, "applied");
  assert.equal(
    runCommunityCommand(repeatedReturn.state, "reviewContribution", {
      contributionId,
      status: "returned",
      detail: "Duplicate correction request",
    }).status,
    "rejected",
  );
  assert.equal(repeatedReturn.state.contributions[0]?.history.length, 2);
  assert.equal(state.contributions[0]?.verifiedReach, undefined);
  state = apply(state, "reviewContribution", {
    contributionId,
    status: "returned",
    detail: "Clarify session duration",
  });
  state = apply(state, "contribution", { personId: "P07", contributionId, hours: 1.5, reach: 8 });
  state = apply(state, "reviewContribution", {
    contributionId,
    status: "verified",
    verifiedHours: 1.5,
    verifiedReach: 6,
  });
  assert.equal(state.contributions[0]?.hours, 1.5);
  assert.equal(state.contributions[0]?.reportedReach, 8);
  assert.equal(state.contributions[0]?.verifiedHours, 1.5);
  assert.equal(state.contributions[0]?.verifiedReach, 6);
  assert.equal(state.contributions[0]?.history.length, 4);
});

test("F-01/F-02 matched pairs and response rates use explicit denominators", () => {
  const summary = outcomeSummary(initialCommunityState(), "diabetes");
  assert.deepEqual(summary, { baseline: 3, paired: 2, meanChange: 1.5, followupInvited: 3, followupResponded: 1 });
});

test("F-03 optional feedback has no completion dependency", () => {
  const state = initialCommunityState();
  assert.equal(completionFor(state, "P02", "small-business"), "Not applicable");
  const next = apply(state, "outcome", {
    personId: "P02",
    offeringId: "diabetes",
    stage: "30-day",
    status: "declined",
  });
  assert.equal(next.outcomes.find((item) => item.personId === "P02" && item.stage === "30-day")?.status, "declined");
  assert.equal(completionFor(next, "P02", "small-business"), "Not applicable");
});

test("F-04 void recomputes aggregate without deleting evidence", () => {
  const state = apply(initialCommunityState(), "voidOutcome", {
    personId: "P01",
    offeringId: "diabetes",
    stage: "post",
  });
  assert.equal(state.outcomes.find((item) => item.id === "POST-1")?.status, "void");
  assert.equal(outcomeSummary(state, "diabetes").paired, 1);
  assert.equal(outcomeSummary(state, "diabetes").meanChange, 1);
});

test("G contributor approval, acceptance and revocation retain one identity", () => {
  let state = initialCommunityState();
  for (const status of ["pending", "approved", "accepted", "revoked"])
    state = apply(state, "contributor", { personId: "P07", status });
  assert.equal(state.contributors[0]?.personId, "P07");
  assert.equal(state.contributors[0]?.status, "revoked");
  assert.ok(state.registrations.some((item) => item.personId === "P07" && item.offeringId === "air-health"));
});

test("H support lifecycle is independent from registration and delegation is revocable", () => {
  let state = initialCommunityState();
  state = apply(state, "support", {
    personId: "P05",
    offeringId: "ai",
    category: "language",
    detail: "Large-type handout",
  });
  assert.equal(state.support[0]?.id, "S01");
  assert.equal(state.registrations.filter((item) => item.personId === "P05").length, 0);
  state = apply(state, "supportStatus", {
    supportId: "S01",
    status: "arranged",
    detail: "Large-type copy confirmed",
  });
  state = apply(state, "register", { personId: "P05", offeringId: "diabetes" });
  state = apply(state, "supportStatus", { supportId: "S01", status: "cancelled" });
  assert.equal(state.support[0]?.status, "cancelled");
  assert.ok(state.registrations.some((item) => item.personId === "P05"));
  state = apply(state, "partner", {});
  assert.equal(state.partnerGrant.active, false);
});

test("H-04 assisted non-digital help needs no account or invented email", () => {
  const state = apply(initialCommunityState(), "support", {
    personId: "P01",
    offeringId: "diabetes",
    category: "digital access",
    channel: "phone",
  });
  assert.equal(state.support[0]?.contact, "phone");
  assert.equal(state.people.find((item) => item.id === "P01")?.account, "none");
  assert.equal(state.support[0]?.detail, "No optional explanation provided");
});

test("I content correction, readiness and TTM boundaries persist", () => {
  let state = initialCommunityState();
  assert.equal(state.deliveryReadiness.length, 0);
  state = apply(state, "readiness", { offeringId: "flourishing-intro" });
  assert.equal(state.deliveryReadiness[0]?.cofacilitatorReady && state.deliveryReadiness[0]?.facilitatorPrepared, true);
  state = apply(state, "resourceRevision", { resourceId: "R01", detail: "Corrected synthetic access guidance" });
  assert.equal(state.resources.find((item) => item.id === "R01")?.version, 2);
  assert.equal(state.resources.find((item) => item.id === "R01")?.history.length, 2);
  assert.equal(state.resources.find((item) => item.id === "R02")?.audience, "facilitator");
  assert.ok(state.attendance.some((item) => item.personId === "P02" && item.occurrenceId === "flourishing-intro-01"));
  assert.equal(completionFor(state, "P02", "flourishing-series"), "No series completion recorded");
});

test("C-03 occurrence waitlist holds no seat, withdraws safely and promotes only eligible demand", () => {
  let state = initialCommunityState();
  state = {
    ...state,
    offerings: state.offerings.map((item) => (item.id === "ai" ? { ...item, status: "open" as const } : item)),
  };
  state = apply(state, "waitlist", { personId: "P04", offeringId: "ai", occurrenceId: "ai-01" });
  assert.equal(state.occurrences.find((item) => item.id === "ai-01")?.reserved, 2);
  assert.equal(
    runCommunityCommand(state, "waitlist", { personId: "P04", offeringId: "ai", occurrenceId: "ai-01" }).status,
    "unchanged",
  );
  state = apply(state, "withdrawWaitlist", { personId: "P04", occurrenceId: "ai-01" });
  state = {
    ...state,
    occurrences: state.occurrences.map((item) => (item.id === "ai-01" ? { ...item, reserved: 1 } : item)),
  };
  assert.equal(runCommunityCommand(state, "promoteWaitlist", { occurrenceId: "ai-01" }).status, "rejected");

  state = {
    ...state,
    occurrences: state.occurrences.map((item) => (item.id === "ai-01" ? { ...item, reserved: 2 } : item)),
  };
  state = apply(state, "waitlist", { personId: "P05", offeringId: "ai", occurrenceId: "ai-01" });
  state = {
    ...state,
    occurrences: state.occurrences.map((item) => (item.id === "ai-01" ? { ...item, reserved: 1 } : item)),
  };
  const notices = state.notices.length;
  state = apply(state, "promoteWaitlist", { occurrenceId: "ai-01" });
  assert.equal(state.occurrences.find((item) => item.id === "ai-01")?.reserved, 2);
  assert.equal(
    state.registrations.find((item) => item.personId === "P05" && item.occurrenceIds.includes("ai-01"))?.status,
    "confirmed",
  );
  assert.equal(
    state.registrations.find((item) => item.personId === "P04" && item.occurrenceIds.includes("ai-01"))?.status,
    "cancelled",
  );
  assert.equal(state.notices.length, notices + 1);
});

test("C-03 cancelling a confirmed registration releases exactly one seat for promotion", () => {
  let state = initialCommunityState();
  state = {
    ...state,
    offerings: state.offerings.map((item) => (item.id === "ai" ? { ...item, status: "open" as const } : item)),
  };
  state = apply(state, "register", { personId: "P03", offeringId: "ai", occurrenceId: "ai-02" });
  state = apply(state, "register", { personId: "P04", offeringId: "ai", occurrenceId: "ai-02" });
  state = apply(state, "register", { personId: "P05", offeringId: "ai", occurrenceId: "ai-02" });
  state = apply(state, "register", { personId: "P06", offeringId: "ai", occurrenceId: "ai-02" });
  state = apply(state, "waitlist", { personId: "P08", offeringId: "ai", occurrenceId: "ai-02" });
  state = apply(state, "cancelRegistration", { personId: "P03", occurrenceId: "ai-02" });
  assert.equal(state.occurrences.find((item) => item.id === "ai-02")?.reserved, 3);
  state = apply(state, "promoteWaitlist", { occurrenceId: "ai-02" });
  assert.equal(state.occurrences.find((item) => item.id === "ai-02")?.reserved, 4);
  assert.equal(state.registrations.find((item) => item.personId === "P08")?.status, "confirmed");
  assert.equal(state.notices.filter((item) => item.id.startsWith("PROMOTE-")).length, 1);
});

test("A-04 topic setup creates a private draft origin without publishing or duplicating demand", () => {
  let state = initialCommunityState();
  state = apply(state, "topic", { topic: "Neighborhood repair", detail: "Fix a household item" });
  state = apply(state, "draftTopic", { topicId: state.topics[0]!.id });
  assert.equal(state.topics.length, 1);
  assert.equal(state.topics[0]?.draftOfferingId, "draft-community-offering-1");
  assert.equal(state.offerings.length, 8);
  assert.equal(
    state.offerings.some((item) => item.id === "draft-community-offering-1"),
    false,
  );
});

test("I-03 private reflection stores only the pass choice", () => {
  const state = apply(initialCommunityState(), "reflection", {
    personId: "P02",
    offeringId: "flourishing-intro",
  });
  assert.equal(state.reflectionPasses.length, 1);
  assert.equal(
    Object.keys(state).some((key) => /reflection/i.test(key) && key !== "reflectionPasses"),
    false,
  );
  assert.equal(JSON.stringify(state).includes("reflection narrative"), false);
});

test("D-02/D-03 downstream delivery requires current scope and survives revocation without duplication", () => {
  let state = initialCommunityState();
  const workshop = {
    personId: "P07",
    offeringId: "preparedness",
    workshopId: "WORKSHOP-P07-V1",
    version: 1,
    site: "Hayward Community Learning Center",
  };
  assert.equal(runCommunityCommand(state, "downstream", workshop).status, "rejected");
  state = apply(state, "trainer", { personId: "P07", offeringId: "preparedness", status: "review" });
  state = apply(state, "trainer", { personId: "P07", offeringId: "preparedness", status: "approved" });
  state = apply(state, "downstream", workshop);
  assert.deepEqual(state.downstreamWorkshops[0], {
    id: "WORKSHOP-P07-V1",
    trainerId: "P07",
    sourceOfferingId: "preparedness",
    version: 1,
    site: "Hayward Community Learning Center",
    attendancePersonIds: [],
  });
  assert.equal(runCommunityCommand(state, "downstream", workshop).status, "unchanged");
  for (const personId of ["P01", "P02", "P03", "P04", "P05", "P06"])
    state = apply(state, "downstreamAttendance", { personId, workshopId: workshop.workshopId });
  assert.equal(state.downstreamWorkshops[0]?.attendancePersonIds.length, 6);
  assert.equal(
    runCommunityCommand(state, "downstreamAttendance", { personId: "P01", workshopId: workshop.workshopId }).status,
    "unchanged",
  );
  const restored = restoreCommunityState(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(restored.downstreamWorkshops, state.downstreamWorkshops);
  state = apply(state, "trainer", { personId: "P07", offeringId: "preparedness", status: "revoked" });
  assert.equal(state.downstreamWorkshops[0]?.attendancePersonIds.length, 6);
  assert.equal(
    runCommunityCommand(state, "downstreamAttendance", { personId: "P08", workshopId: workshop.workshopId }).status,
    "rejected",
  );
  assert.equal(runCommunityCommand(state, "downstream", workshop).status, "unchanged");
});

test("X-02/X-03 invalid scopes and lifecycle transitions reject without mutating records", () => {
  let state = initialCommunityState();
  assert.equal(
    runCommunityCommand(state, "trainer", { personId: "P07", offeringId: "preparedness", status: "approved" }).status,
    "rejected",
  );
  assert.equal(runCommunityCommand(state, "contributor", { personId: "P07", status: "accepted" }).status, "rejected");
  assert.equal(runCommunityCommand(state, "claim", { personId: "P02" }).status, "rejected");
  assert.equal(
    runCommunityCommand(state, "outcome", { personId: "P02", offeringId: "diabetes", stage: "post", score: 9 }).status,
    "rejected",
  );
  assert.equal(
    runCommunityCommand(state, "voidOutcome", { personId: "P04", offeringId: "diabetes", stage: "post" }).status,
    "rejected",
  );
  assert.equal(
    runCommunityCommand(state, "supportStatus", { supportId: "UNKNOWN", status: "closed" }).status,
    "rejected",
  );
  assert.equal(
    runCommunityCommand(state, "waitlist", { personId: "P04", offeringId: "ai", occurrenceId: "ai-01" }).status,
    "rejected",
  );
  state = {
    ...state,
    offerings: state.offerings.map((item) => (item.id === "ai" ? { ...item, status: "open" as const } : item)),
  };
  assert.equal(
    runCommunityCommand(state, "register", { personId: "P03", offeringId: "ai", occurrenceId: "diabetes-01" }).status,
    "rejected",
  );
  state = apply(state, "trainer", { personId: "P07", offeringId: "preparedness", status: "review" });
  state = apply(state, "trainer", { personId: "P07", offeringId: "preparedness", status: "approved" });
  const workshop = {
    personId: "P07",
    offeringId: "preparedness",
    workshopId: "WORKSHOP-P07-V1",
    version: 1,
    site: "Hayward Community Learning Center",
  };
  assert.equal(runCommunityCommand(state, "downstream", { ...workshop, version: 2 }).status, "rejected");
  assert.equal(runCommunityCommand(state, "downstream", { ...workshop, site: "Another site" }).status, "rejected");
  assert.equal(state.downstreamWorkshops.length, 0);
});

test("X persistence restoration preserves valid dynamic community records and rejects malformed workshops", () => {
  let state = apply(initialCommunityState(), "interest", { personId: "P03", offeringId: "ai" });
  state = apply(state, "participant", { name: "New Synthetic Learner", contactChannel: "none" });
  const restored = restoreCommunityState(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(restored, state);
  const invalid = restoreCommunityState({ ...state, offerings: [{ id: "unknown", title: "Private injection" }] });
  assert.equal(invalid.offerings.length, 8);
  const malformed = restoreCommunityState({
    ...state,
    downstreamWorkshops: [{ id: "PRIVATE", attendancePersonIds: "invalid" }],
  });
  assert.deepEqual(malformed.downstreamWorkshops, []);
});

test("Generalized operations create and isolate fresh people, participation, outcomes and evidence", () => {
  let state = initialCommunityState();
  assert.equal(state.people.find((item) => item.id === "P01")?.ownerId, "olderAdult");
  assert.equal(state.people.find((item) => item.id === "P02")?.ownerId, "adult");
  state = apply(state, "participant", {
    name: "Fresh Learner One",
    contactChannel: "none",
    ownerId: "learner-1",
  });
  state = apply(state, "participant", {
    name: "Fresh Learner Two",
    contactChannel: "phone",
    contact: "Authorized fictional phone",
    ownerId: "learner-2",
  });
  const [first, second] = state.people.slice(-2);
  assert.equal(first?.account, "active");
  assert.equal(first?.ownerId, "learner-1");
  assert.equal(second?.channel, "phone");
  assert.equal(second?.ownerId, "learner-2");
  assert.equal(
    state.people.find((item) => item.ownerId === "learner-3"),
    undefined,
  );
  assert.equal(
    runCommunityCommand(state, "participant", { name: " fresh learner one ", contactChannel: "none" }).status,
    "unchanged",
  );
  assert.equal(
    runCommunityCommand(state, "participant", {
      name: "Different Name",
      contactChannel: "none",
      ownerId: "learner-1",
    }).status,
    "unchanged",
  );
  assert.equal(
    runCommunityCommand(state, "participant", {
      name: "Invalid Binding",
      contactChannel: "none",
      ownerId: "P02",
    }).status,
    "rejected",
  );
  for (const [index, who] of [first!, second!].entries()) {
    const occurrenceId = index === 0 ? "ai-lab-01" : "ai-lab-02";
    state = apply(state, "register", { personId: who.id, offeringId: "ai-lab", occurrenceId });
    state = apply(state, "checkIn", { personId: who.id, occurrenceId });
    state = apply(state, "outcome", {
      personId: who.id,
      offeringId: "ai-lab",
      stage: "baseline",
      score: index + 2,
    });
    state = apply(state, "outcome", {
      personId: who.id,
      offeringId: "ai-lab",
      stage: "post",
      score: index + 3,
    });
    state = apply(state, "contribution", { personId: who.id, hours: index + 1, reach: index + 2 });
  }
  assert.equal(state.attendance.filter((item) => item.personId === first!.id).length, 1);
  assert.equal(state.attendance.filter((item) => item.personId === second!.id).length, 1);
  assert.equal(outcomeSummary(state, "ai-lab").paired, 2);
  assert.equal(outcomeSummary(state, "diabetes").paired, 2);
  const secondContribution = state.contributions.find((item) => item.personId === second!.id)!;
  state = apply(state, "reviewContribution", {
    contributionId: secondContribution.id,
    status: "verified",
    verifiedHours: 1,
    verifiedReach: 1,
  });
  assert.equal(state.contributions.find((item) => item.personId === first!.id)?.status, "submitted");
  assert.equal(state.contributions.find((item) => item.personId === second!.id)?.verifiedReach, 1);
  assert.deepEqual(restoreCommunityState(JSON.parse(JSON.stringify(state))), state);
});

test("Community restoration preserves stable seed owners and withholds ambiguous dynamic bindings", () => {
  let state = apply(initialCommunityState(), "participant", {
    name: "Owned Community Learner",
    contactChannel: "none",
    ownerId: "learner-1",
  });
  state = apply(state, "register", {
    personId: state.people.at(-1)!.id,
    offeringId: "ai-lab",
    occurrenceId: "ai-lab-01",
  });
  const changedSeed = restoreCommunityState({
    ...state,
    people: state.people.map((item) => (item.id === "P02" ? { ...item, ownerId: "learner-9" } : item)),
  });
  assert.equal(changedSeed.people.find((item) => item.id === "P02")?.ownerId, "adult");

  const duplicate = {
    id: "P-DUPLICATE",
    name: "Unverified Duplicate",
    contact: "No digital contact",
    channel: "none" as const,
    account: "active" as const,
    ownerId: "learner-1",
  };
  const ambiguous = restoreCommunityState({ ...state, people: [...state.people, duplicate] });
  assert.equal(ambiguous.people.filter((item) => item.ownerId === "learner-1").length, 0);
  assert.equal(ambiguous.people.find((item) => item.id === "P-DUPLICATE")?.name, "Unverified Duplicate");
  assert.equal(ambiguous.registrations.length, state.registrations.length);

  const reserved = restoreCommunityState({ ...state, people: [...state.people, { ...duplicate, ownerId: "adult" }] });
  assert.equal(reserved.people.find((item) => item.id === "P-DUPLICATE")?.ownerId, undefined);
  assert.equal(reserved.people.find((item) => item.id === "P02")?.ownerId, "adult");
});

test("X-06 every community adapter declares SDK mapping or exact gap", () => {
  assert.equal(communityContractRegistry.length, 31);
  for (const contract of communityContractRegistry) {
    assert.ok(contract.id.startsWith("community-education."));
    if (contract.sdk.status === "gap") assert.ok(contract.sdk.gap.length > 25);
    else assert.ok(contract.sdk.operationId && contract.sdk.path.startsWith("/api/v1/"));
  }
});
