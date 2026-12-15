import assert from "node:assert/strict";
import test from "node:test";
import {
  communitySiteLeaderGrantId,
  contextSwitcherValue,
  pilotGrantStaffIdForPersona,
  resolveGrantStaffId,
} from "./reference-identity.ts";

test("pilot grant staff ids apply only to siteHome, registrar and facilitation", () => {
  assert.equal(pilotGrantStaffIdForPersona("siteHome"), "staff-9001");
  assert.equal(pilotGrantStaffIdForPersona("registrar"), "staff-9002");
  assert.equal(pilotGrantStaffIdForPersona("facilitation"), "staff-9004");
  assert.equal(pilotGrantStaffIdForPersona("teaching"), null);
  assert.equal(pilotGrantStaffIdForPersona("family"), null);
});

test("resolveGrantStaffId prefers explicit acting staff over route and stored persona", () => {
  assert.equal(
    resolveGrantStaffId({
      explicitActingStaff: "staff-1",
      routePersona: "family",
      storedPersona: "siteHome",
    }),
    "staff-1",
  );
});

test("resolveGrantStaffId uses route persona before stored persona for implicit grants", () => {
  assert.equal(
    resolveGrantStaffId({
      explicitActingStaff: null,
      routePersona: "family",
      storedPersona: "siteHome",
    }),
    null,
  );
  assert.equal(
    resolveGrantStaffId({
      explicitActingStaff: null,
      routePersona: "siteHome",
      storedPersona: "dashboard",
    }),
    "staff-9001",
  );
  assert.equal(
    resolveGrantStaffId({
      explicitActingStaff: null,
      routePersona: undefined,
      storedPersona: "registrar",
    }),
    "staff-9002",
  );
});

test("contextSwitcherValue maps hidden pilot staff to persona workspace ids", () => {
  assert.equal(
    contextSwitcherValue({
      actingRecord: { id: "staff-9001", role: "Site leader" },
      learnerRecordId: null,
      activeRole: "siteHome",
    }),
    "siteHome",
  );
  assert.equal(
    contextSwitcherValue({
      actingRecord: { id: "staff-1", role: "Site leader" },
      learnerRecordId: null,
      activeRole: "siteHome",
    }),
    "staff:staff-1",
  );
  assert.equal(
    contextSwitcherValue({
      actingRecord: undefined,
      learnerRecordId: "learner-1",
      activeRole: "adult",
    }),
    "learner:learner-1",
  );
});

test("communitySiteLeaderGrantId recognizes seeded site leader grants", () => {
  const invitations = [
    { id: "staff-9001", role: "Site leader" },
    { id: "staff-9002", role: "Registrar" },
  ];
  assert.equal(communitySiteLeaderGrantId("staff-9001", invitations), true);
  assert.equal(communitySiteLeaderGrantId("staff-9002", invitations), false);
  assert.equal(communitySiteLeaderGrantId(null, invitations), false);
});
