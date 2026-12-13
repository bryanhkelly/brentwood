import test from "node:test";
import assert from "node:assert/strict";
import { bestParticipationStreak, participationStreak } from "./participation-streak.ts";
import {
  approveAcademicAdmission,
  assignNetworkFacilitator,
  confirmNetworkReadiness,
  distributeCurriculum,
  initialNetworkClassEvidence,
  initialNetworkDistribution,
  ecosystemOfferings,
  networkDeliveryReady,
  networkOffering,
  recordNetworkClassEvidence,
  restoreNetworkClassEvidence,
  restoreNetworkDistribution,
  setNetworkRegistration,
  approveAfterSchool,
  completeDemoLesson,
  consentAfterSchool,
  demoCompletionCount,
  demoEnrollmentCount,
  demoOfferings,
  learningRecommendationReason,
  nextLearningAfterClass,
  personalLearningRecommendations,
  publicLearningOffering,
  publicInstitution,
  publicInstitutionHref,
  publicLearningSite,
  publicLearningSiteHref,
  personalCredentialProjection,
  restoreSavedLearning,
  restoreLearningShares,
  sendLearningShare,
  receivedLearningShares,
  toggleSavedLearning,
  enrollDemo,
  restoreAcademicAdmissions,
  restoreEcosystem,
  submitAcademicAdmission,
} from "./ecosystem-state.ts";

test("free registration is replay safe and restores independent offering activity", () => {
  const initial = enrollDemo({}, "demo-leadership");
  assert.equal(enrollDemo(initial, "demo-leadership"), initial);
  assert.equal(enrollDemo(initial, "demo-after-school"), initial);
  assert.equal(enrollDemo(initial, "demo-secondary"), initial);
  assert.equal(completeDemoLesson(initial, "demo-ai", "Introduction to AI"), initial);
  const leadership = demoOfferings.find((offering) => offering.id === "demo-leadership")!;
  const complete = leadership.lessons.reduce(
    (state, lesson) => completeDemoLesson(state, leadership.id, lesson),
    initial,
  );
  const restored = restoreEcosystem(JSON.parse(JSON.stringify(complete)));
  assert.deepEqual(restored, complete);
  assert.equal(demoEnrollmentCount(restored, demoOfferings), 1);
  assert.equal(demoCompletionCount(restored, demoOfferings), 1);
  assert.deepEqual(restoreEcosystem({ "demo-after-school": [], "demo-leadership": ["invalid"] }), {
    "demo-leadership": [],
  });
});

test("after-school placement requires guardian consent and preserves approved learning on restore", () => {
  const seed = {};
  assert.equal(approveAfterSchool("not-started", seed).ecosystem, seed);
  const status = consentAfterSchool("not-started");
  assert.equal(status, "consented");
  const approved = approveAfterSchool(status, seed);
  assert.equal(approved.status, "approved");
  const completed = completeDemoLesson(approved.ecosystem, "demo-after-school", "Orientation");
  assert.deepEqual(restoreEcosystem(completed), {});
  assert.deepEqual(restoreEcosystem(completed, true), completed);
  assert.equal(approveAfterSchool("approved", completed).ecosystem, completed);
});

test("institutional admission requires submission and approval scoped to its offering", () => {
  const seed = {};
  assert.equal(approveAcademicAdmission(seed, seed, "demo-secondary").ecosystem, seed);
  const submitted = submitAcademicAdmission(seed, "demo-ministry");
  assert.equal(submitAcademicAdmission(submitted, "demo-ministry"), submitted);
  const approved = approveAcademicAdmission(submitted, seed, "demo-ministry");
  assert.equal(approved.admissions["demo-ministry"], "approved");
  assert.deepEqual(restoreEcosystem(approved.ecosystem, false, submitted), {});
  assert.deepEqual(restoreEcosystem(approved.ecosystem, false, approved.admissions), approved.ecosystem);
  assert.deepEqual(
    restoreAcademicAdmissions({ ...approved.admissions, "demo-finance": "approved" }),
    approved.admissions,
  );
  assert.equal(
    approveAcademicAdmission(approved.admissions, approved.ecosystem, "demo-secondary").ecosystem,
    approved.ecosystem,
  );
});

test("regional distribution preserves the local class curriculum pin after a later release", () => {
  const seed = initialNetworkDistribution;
  assert.equal(distributeCurriculum(seed, "adopt", 1, [1]), seed);
  const regional = distributeCurriculum(seed, "release", 1, [1]);
  const local = distributeCurriculum(regional, "adopt", 1, [1]);
  const pinned = distributeCurriculum(local, "pin", 1, [1]);
  const newer = distributeCurriculum(pinned, "release", 2, [1, 2]);
  const adopted = distributeCurriculum(newer, "adopt", 2, [1, 2]);
  assert.deepEqual(adopted, {
    regionalVersion: 2,
    localVersion: 2,
    classVersion: 1,
    siteReady: false,
    facilitatorId: null,
    registrationOpen: false,
  });
  assert.equal(distributeCurriculum(adopted, "pin", 2, [1, 2]), adopted);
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
  const local = { ...initialNetworkDistribution, regionalVersion: 1, localVersion: 1 };
  const pinned = { ...local, classVersion: 1 };
  assert.equal(confirmNetworkReadiness(local), local);
  assert.equal(assignNetworkFacilitator(local), local);
  const confirmed = confirmNetworkReadiness(pinned);
  const assigned = assignNetworkFacilitator(pinned);
  assert.deepEqual(confirmed, { ...pinned, siteReady: true });
  assert.deepEqual(assigned, { ...pinned, facilitatorId: "jordan" });
  for (const partial of [pinned, confirmed, assigned]) {
    assert.equal(networkDeliveryReady(partial), false);
    assert.equal(networkOffering(partial, versions)?.registrationOpen, false);
    assert.deepEqual(enrollDemo({}, "network-local", ecosystemOfferings(partial, versions)), {});
    assert.deepEqual(restoreNetworkDistribution(partial, [1]), partial);
    assert.deepEqual(restoreNetworkDistribution({ ...partial, registrationOpen: true }, [1]), partial);
  }
  const ready = assignNetworkFacilitator(confirmed);
  assert.deepEqual(confirmNetworkReadiness(assigned), ready);
  assert.equal(networkDeliveryReady(ready), true);
  assert.equal(confirmNetworkReadiness(ready), ready);
  assert.equal(assignNetworkFacilitator(ready), ready);
  assert.equal(networkOffering(ready, versions)?.registrationOpen, false);
  assert.equal(setNetworkRegistration(pinned, true), pinned);
  assert.equal(setNetworkRegistration(ready, false), ready);
  const opened = setNetworkRegistration(ready, true);
  assert.deepEqual(opened, { ...ready, registrationOpen: true });
  assert.equal(setNetworkRegistration(opened, true), opened);
  assert.equal(networkOffering(opened, versions)?.registrationOpen, true);
  assert.deepEqual(enrollDemo({}, "network-local", ecosystemOfferings(ready, versions)), {});
  assert.equal(
    recordNetworkClassEvidence(initialNetworkClassEvidence, opened, versions, {}, "attendance", "present"),
    initialNetworkClassEvidence,
  );
  const enrolled = enrollDemo({}, "network-local", ecosystemOfferings(opened, versions));
  const closed = setNetworkRegistration(opened, false);
  assert.deepEqual(closed, ready);
  assert.equal(setNetworkRegistration(closed, false), closed);
  assert.deepEqual(enrollDemo({}, "network-local", ecosystemOfferings(closed, versions)), {});
  const attended = recordNetworkClassEvidence(
    initialNetworkClassEvidence,
    closed,
    versions,
    enrolled,
    "attendance",
    "present",
  );
  assert.deepEqual(attended, { attendance: "present", assessmentScore: null });
  assert.equal(recordNetworkClassEvidence(attended, closed, versions, enrolled, "assessment", 4), attended);
  const completed = completeDemoLesson(
    completeDemoLesson(enrolled, "network-local", "First lesson", ecosystemOfferings(closed, versions)),
    "network-local",
    "Second lesson",
    ecosystemOfferings(closed, versions),
  );
  const scored = recordNetworkClassEvidence(attended, closed, versions, completed, "assessment", 4);
  assert.deepEqual(scored, { attendance: "present", assessmentScore: 4 });
  assert.equal(recordNetworkClassEvidence(scored, closed, versions, completed, "assessment", 6), scored);
  assert.deepEqual(restoreNetworkClassEvidence(scored, closed, versions, completed), scored);
  assert.deepEqual(restoreNetworkClassEvidence(scored, closed, versions, enrolled), {
    attendance: "present",
    assessmentScore: null,
  });
  assert.deepEqual(recordNetworkClassEvidence(scored, closed, versions, completed, "attendance", null), {
    attendance: null,
    assessmentScore: null,
  });
  assert.deepEqual(restoreNetworkDistribution({ ...opened, facilitatorId: "unknown" }, [1]), {
    ...ready,
    facilitatorId: null,
  });
});

test("local class uses only its pinned version and restores its own enrollment and progress", () => {
  const versions = [
    { id: 1, items: [{ id: "a", title: "First lesson", body: "Original content" }] },
    { id: 2, items: [{ id: "a", title: "Revised lesson", body: "Updated content" }] },
  ];
  const pinned = {
    regionalVersion: 2,
    localVersion: 2,
    classVersion: 1,
    siteReady: true,
    facilitatorId: "jordan" as const,
    registrationOpen: true,
  };
  const offerings = ecosystemOfferings(pinned, versions);
  const enrolled = enrollDemo({}, "network-local", offerings);
  const completed = completeDemoLesson(enrolled, "network-local", "First lesson", offerings);
  assert.deepEqual(completed, { "network-local": ["First lesson"] });
  assert.deepEqual(restoreEcosystem(completed, false, {}, offerings), completed);
  assert.deepEqual(restoreEcosystem(completed), {});
  assert.equal(completeDemoLesson(completed, "network-local", "Revised lesson", offerings), completed);
});

test("adult discovery explains related classes and excludes existing placements", () => {
  const placements = { "demo-finance": ["Budgeting", "Saving", "Credit", "Financial goals"] };
  const recommended = personalLearningRecommendations(placements);
  assert.equal(
    recommended.some((offering) => offering.id === "demo-finance"),
    false,
  );
  assert.equal(recommended[0]?.id, "demo-ira-rollovers");
  assert.equal(learningRecommendationReason(recommended[0]!, placements), "Because you completed Financial Wellness");
  assert.equal(publicLearningOffering("demo-secondary"), undefined);
  assert.equal(publicLearningOffering("demo-after-school"), undefined);
  assert.ok(publicLearningOffering("demo-ira-rollovers"));
});

test("saved learning is independent per learner and rejects restricted offerings", () => {
  const saved = toggleSavedLearning({}, "adult", "demo-ira-rollovers");
  assert.deepEqual(saved, { adult: ["demo-ira-rollovers"] });
  assert.equal(toggleSavedLearning(saved, "adult", "demo-secondary"), saved);
  assert.deepEqual(restoreSavedLearning({ ...saved, olderAdult: ["demo-secondary", "demo-online-safety"] }), {
    adult: ["demo-ira-rollovers"],
    olderAdult: ["demo-online-safety"],
  });
  assert.deepEqual(toggleSavedLearning(saved, "adult", "demo-ira-rollovers"), { adult: [] });
});

test("internal recommendations only contain public class metadata and are recipient-scoped", () => {
  const date = "2026-12-07T18:00:00Z";
  const shares = sendLearningShare([], "adult", "olderAdult", "demo-ira-rollovers", "learning-share-1", date);
  assert.equal(shares.length, 1);
  assert.deepEqual(receivedLearningShares(shares, "adult"), []);
  assert.equal(receivedLearningShares(shares, "olderAdult")[0]?.offeringId, "demo-ira-rollovers");
  assert.deepEqual(restoreLearningShares(shares), shares);
  assert.deepEqual(sendLearningShare(shares, "adult", "adult", "demo-finance", "learning-share-2", date), shares);
  assert.deepEqual(
    sendLearningShare(shares, "adult", "olderAdult", "demo-secondary", "learning-share-2", date),
    shares,
  );
  assert.deepEqual(sendLearningShare(shares, "adult", "olderAdult", "demo-finance", "learning-share-1", date), shares);
});

test("learner goals personalize discovery without replacing completion-based evidence", () => {
  const goals = ["Digital confidence"];
  const suggested = personalLearningRecommendations({}, goals);
  assert.ok(suggested[0]);
  assert.equal(learningRecommendationReason(suggested[0]!, {}, goals), "Matches your goal: Digital confidence");
  const completed = { "demo-finance": ["Budgeting", "Saving", "Credit", "Financial goals"] };
  const ranked = personalLearningRecommendations(completed, goals);
  assert.equal(ranked[0]?.id, "demo-ira-rollovers");
  assert.deepEqual(
    nextLearningAfterClass("demo-finance", completed, goals).map((offering) => offering.id),
    ["demo-ira-rollovers", "demo-social-security"],
  );
  assert.equal(learningRecommendationReason(ranked[0]!, completed, goals), "Because you completed Financial Wellness");
  const enrolled = enrollDemo(completed, "demo-ira-rollovers");
  assert.deepEqual(
    nextLearningAfterClass("demo-finance", enrolled).map((offering) => offering.id),
    ["demo-social-security"],
  );
});

test("interests and hobbies recommend only matching available classes", () => {
  const finance = personalLearningRecommendations({}, [], { interests: ["Personal finance"] });
  assert.equal(finance[0]?.id, "demo-ira-rollovers");
  assert.equal(
    learningRecommendationReason(finance[0]!, {}, [], { interests: ["Personal finance"] }),
    "Matches your interest: Personal finance",
  );
  const volunteering = personalLearningRecommendations({}, [], { hobbies: ["Volunteering"] });
  assert.equal(volunteering[0]?.id, "demo-community");
  assert.equal(
    learningRecommendationReason(volunteering[0]!, {}, [], { hobbies: ["Volunteering"] }),
    "Related to your hobby: Volunteering",
  );
  assert.equal(learningRecommendationReason(finance[0]!, {}, [], { hobbies: ["Gardening"] }), undefined);
});

test("public QR encoding matches a reference version 6-L byte-mode matrix", async () => {
  const { createHash } = await import("node:crypto");
  const { publicLinkQrMatrix, publicLinkQrImage } = await import("./public-link-qr.ts");
  const url = "https://example.test/#/community/classes/demo-ira-rollovers";
  const matrix = publicLinkQrMatrix(url)!;
  assert.equal(matrix.length, 41);
  assert.equal(
    createHash("sha256").update(matrix.flat().map(Number).join("")).digest("hex"),
    "3deb9a0550985975c55fe7e765bedca23d8f0e34faee55698615ffa9ddaec20c",
  );
  assert.ok(publicLinkQrImage(url)?.startsWith("data:image/svg+xml,"));
  assert.equal(publicLinkQrMatrix("x".repeat(135)), undefined);
});

test("curated collections and event discovery preserve public visibility and enrollment boundaries", async () => {
  const { collectionOfferings, collectionProgress, discoverCommunityEvents } = await import("./community-discovery.ts");
  const { initialEvents } = await import("./event-state.ts");
  const { emptyParticipantProfile } = await import("./participant-intelligence.ts");
  assert.deepEqual(
    collectionOfferings("financial-confidence").map((item) => item.id),
    ["demo-finance", "demo-ira-rollovers", "demo-social-security"],
  );
  assert.deepEqual(collectionProgress("financial-confidence", {}), { total: 3, completed: 0 });
  assert.deepEqual(collectionOfferings("unknown"), []);
  const event = initialEvents()[0]!;
  const events = [
    { ...event, title: "Digital technology workshop" },
    { ...event, id: "event-draft", status: "draft" as const },
    { ...event, id: "event-private", audience: "community" as const },
  ];
  const found = discoverCommunityEvents(events, "adult", "2026-12-06", {
    ...emptyParticipantProfile(),
    interests: ["Technology & AI"],
  });
  assert.equal(found.length, 1);
  assert.equal(found[0]?.reason, "Matches your interest or hobby: Technology & AI");
  assert.equal(discoverCommunityEvents(events, "adult", "2027-01-01").length, 0);
});

test("public institution drill-through resolves only published demo offerings", () => {
  const shcu = publicInstitution("shcu");
  assert.ok(shcu);
  assert.equal(shcu.name, "South Hayward Community University");
  assert.ok(shcu.offerings.some((offering) => offering.id === "demo-shcu-digital"));
  assert.ok(shcu.offerings.every((offering) => offering.admission === "direct" && offering.organization === shcu.name));
  assert.equal(publicInstitutionHref(shcu.name), "#/community/institutions/shcu");
  assert.equal(publicInstitution("unknown"), undefined);
  assert.equal(publicInstitution("secondary-academy"), undefined);
  assert.equal(publicInstitutionHref("Unknown"), undefined);
});

test("public site relationship is explicit and does not conflate provider with host", () => {
  const offering = publicLearningOffering("demo-shcu-digital")!;
  assert.equal(publicLearningSiteHref(offering), "#/community/sites/shcu-reference-site");
  assert.equal(publicLearningSiteHref({ ...offering, organization: "Community University" }), undefined);
  const site = publicLearningSite("shcu-reference-site");
  assert.equal(site?.institution.id, "shcu");
  assert.deepEqual(
    site?.offerings.map((item) => item.id),
    ["demo-shcu-digital"],
  );
  assert.equal(publicLearningSite("unknown"), undefined);
});

test("historical credential retains its explicit issuer and only the owner's authorized award", () => {
  const finance = demoOfferings.find((item) => item.id === "demo-finance")!;
  const placements = { [finance.id]: [...finance.lessons] };
  const credentials = personalCredentialProjection("adult", placements);
  assert.equal(credentials.length, 2);
  assert.equal(credentials.find((item) => item.id === "danielle-budgeting-badge")?.kind, "digital_badge");
  assert.equal(credentials.find((item) => item.id === "danielle-finance-certificate")?.kind, "completion_certificate");
  assert.ok(credentials.every((item) => item.motif === "finance"));
  assert.ok(credentials.every((item) => item.issuer === "Community Learning Network"));
  assert.ok(credentials.every((item) => item.issuerHref === "#/community/institutions/community-learning-network"));
  assert.deepEqual(personalCredentialProjection("olderAdult", placements), []);
});

test("public institution relationships expose only explicitly published and scoped data", async () => {
  const { publicCommunityProfile, publicFaculty, publicProgram, publicOfferingRelationships } =
    await import("./public-community.ts");
  const { initialEvents } = await import("./event-state.ts");
  const events = initialEvents();
  const shcu = publicCommunityProfile("shcu", undefined, events)!;
  assert.equal(shcu.faculty.length, 1);
  assert.equal(shcu.programs.length, 1);
  assert.equal(shcu.events.length, 0);
  assert.equal(publicFaculty("shcu-maya-thompson")?.offerings[0]?.id, "demo-shcu-digital");
  assert.equal(publicProgram("shcu-digital-confidence")?.institution.id, "shcu");
  assert.equal(publicOfferingRelationships("demo-finance").faculty[0]?.id, "cln-jordan-reed");
  assert.equal(publicOfferingRelationships("demo-social-security").faculty[0]?.id, "cln-jordan-reed");
  assert.equal(publicFaculty("cln-jordan-reed")?.offerings.length, 3);
  assert.equal(publicOfferingRelationships("demo-secondary").faculty.length, 0);
  assert.equal(publicCommunityProfile("shcu", "community-learning-center", events), undefined);
  const center = publicCommunityProfile("community-learning-network", "community-learning-center", events)!;
  assert.equal(center.events.length, 1);
  assert.equal("registrations" in center.events[0]!, false);
  assert.equal("followup" in center.events[0]!, false);
  assert.equal(
    publicCommunityProfile(
      "community-learning-network",
      undefined,
      events.map((event) => ({ ...event, status: "draft" as const })),
    )?.events.length,
    0,
  );
});

test("public class discovery includes educator and program relationships without private records", async () => {
  const { publicOfferingSearchText, relatedPublicOfferings } = await import("./public-community.ts");
  const shcu = demoOfferings.find((item) => item.id === "demo-shcu-digital")!;
  assert.ok(publicOfferingSearchText(shcu).includes("maya thompson"));
  assert.ok(publicOfferingSearchText(shcu).includes("digital confidence"));
  assert.ok(publicOfferingSearchText(shcu).includes("practical application"));
  const related = relatedPublicOfferings("demo-finance").map((item) => item.id);
  assert.deepEqual(related, ["demo-ira-rollovers", "demo-social-security"]);
  assert.deepEqual(relatedPublicOfferings("demo-secondary"), []);
  assert.deepEqual(relatedPublicOfferings("unknown"), []);
  assert.ok(!relatedPublicOfferings("demo-shcu-digital").some((item) => item.id === shcu.id));
});

test("institution follows are independent, owner-scoped and a nonexclusive recommendation signal", async () => {
  const {
    updateInstitutionFollow,
    restoreInstitutionFollows,
    personalLearningRecommendations,
    learningRecommendationReason,
    publicLearningOffering,
  } = await import("./ecosystem-state.ts");
  const { followedAnnouncements, publicCommunitySearch } = await import("./public-community.ts");
  const following = updateInstitutionFollow({}, "adult", "shcu", "follow");
  assert.deepEqual(following.adult, [{ id: "shcu", announcements: false }]);
  assert.equal(followedAnnouncements(following.adult!).length, 0);
  const enabled = updateInstitutionFollow(following, "adult", "shcu", "enable-announcements");
  assert.equal(followedAnnouncements(enabled.adult!).length, 1);
  assert.equal(followedAnnouncements(enabled.olderAdult ?? []).length, 0);
  assert.equal(updateInstitutionFollow(enabled, "adult", "secondary-academy", "follow"), enabled);
  const ranked = personalLearningRecommendations({}, [], { followedInstitutionIds: ["shcu"] });
  assert.equal(ranked[0]?.id, "demo-shcu-digital");
  assert.ok(ranked.some((item) => item.organization !== "South Hayward Community University"));
  assert.match(
    learningRecommendationReason(publicLearningOffering("demo-shcu-digital")!, {}, [], {
      followedInstitutionIds: ["shcu"],
    }) ?? "",
    /institution you follow/,
  );
  assert.deepEqual(restoreInstitutionFollows({ ...enabled, unknown: enabled.adult }), enabled);
  assert.deepEqual(updateInstitutionFollow(enabled, "adult", "shcu", "unfollow").adult, []);
  assert.ok(publicCommunitySearch().some((item) => item.path === "/community/institutions/shcu"));
  assert.ok(!publicCommunitySearch().some((item) => item.path.includes("demo-secondary")));
});

test("participation streaks work across scheduled after-school, Saturday and summer sessions", () => {
  assert.equal(participationStreak(["present", "late", "not-scheduled", "present"]), 3);
  assert.equal(participationStreak(["present", "cancelled", "present", "excused", "present"]), 3);
  assert.equal(participationStreak(["present", "absent", "present", "present"]), 2);
  assert.equal(participationStreak(["present", "late", undefined]), 2);
  assert.equal(participationStreak(["present", undefined, "present"]), 1);
  assert.equal(participationStreak(["present", "absent"]), 0);
  assert.equal(participationStreak([undefined, "cancelled"]), null);
  assert.equal(participationStreak(undefined), null);
});

test("personal best remains distinct from current participation streak", () => {
  const history = ["present", "late", "cancelled", "present", "absent", "present"];
  assert.equal(participationStreak(history), 1);
  assert.equal(bestParticipationStreak(history), 3);
  assert.equal(bestParticipationStreak(["present", undefined, "present"]), 1);
  assert.equal(bestParticipationStreak(["absent"]), 0);
  assert.equal(bestParticipationStreak(undefined), null);
});

test("public program discovery reconciles faculty, class and institution relationships", async () => {
  const { publicProgram, publicOfferingRelationships, publicCommunitySearch, relatedPublicOfferings } =
    await import("./public-community.ts");
  const finance = publicProgram("cln-financial-wellness")!;
  assert.deepEqual(finance.offerings.map((item) => item.id).sort(), [
    "demo-finance",
    "demo-ira-rollovers",
    "demo-social-security",
  ]);
  assert.deepEqual(
    finance.faculty.map((item) => item.id),
    ["cln-jordan-reed"],
  );
  for (const item of finance.offerings) {
    assert.ok(publicOfferingRelationships(item.id).programs.some((program) => program.id === finance.id));
  }
  assert.ok(relatedPublicOfferings("demo-ira-rollovers").some((item) => item.id === "demo-social-security"));
  const search = publicCommunitySearch();
  const program = search.find((item) => item.path === "/community/programs/cln-financial-wellness");
  assert.ok(program?.keywords.includes("Jordan Reed"));
  assert.ok(
    search.find((item) => item.path === "/community/classes/demo-ira-rollovers")?.keywords.includes("jordan reed"),
  );
  assert.equal(publicOfferingRelationships("demo-secondary").programs.length, 0);
});
