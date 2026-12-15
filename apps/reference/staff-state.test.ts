import test from "node:test";
import assert from "node:assert/strict";
import { inviteStaff, restoreStaffInvitations, staffInvitationErrors, transitionStaff } from "./staff-state.ts";
import { mergeSeededStaff } from "./seeded-staff.ts";
import { initialState, invitedStaffProjection, restoreState } from "./state.ts";

const draft = { name: " Priya Raman ", email: "Priya.Raman@example.org", role: "Registrar", site: "east-bay" } as const;

test("created staff ids ignore seeded pilot grants in the 9000 range", () => {
  const invited = inviteStaff(mergeSeededStaff([]), draft);
  assert.equal(invited.at(-1)?.id, "staff-1");
});

test("staff invitations validate identity and prevent duplicate access at one site", () => {
  assert.deepEqual(staffInvitationErrors([], { ...draft, name: " ", email: "nope" }), {
    name: "Enter the staff member's name.",
    email: "Enter an email address such as name@example.org.",
  });
  const invited = inviteStaff([], draft);
  assert.deepEqual(invited, [
    {
      id: "staff-1",
      name: "Priya Raman",
      email: "priya.raman@example.org",
      role: "Registrar",
      site: "east-bay",
      status: "invited",
    },
  ]);
  assert.equal(inviteStaff(invited, draft), invited);
  assert.equal(
    staffInvitationErrors(invited, draft).email,
    "This person already has an invitation or access at this site.",
  );
  assert.equal(inviteStaff(invited, { ...draft, site: "center" }).at(-1)?.id, "staff-2");
});

test("staff access follows invited, accepted, active and inactive without skipping acceptance", () => {
  const invited = inviteStaff([], draft);
  assert.equal(transitionStaff(invited, "staff-1", "active"), invited);
  const accepted = transitionStaff(invited, "staff-1", "accepted");
  const active = transitionStaff(accepted, "staff-1", "active");
  const inactive = transitionStaff(active, "staff-1", "inactive");
  assert.equal(transitionStaff(inactive, "staff-1", "accepted"), inactive);
  assert.equal(transitionStaff(inactive, "staff-1", "active")[0]?.status, "active");
  assert.equal(staffInvitationErrors(inactive, draft).email, undefined);
});

test("staff records persist, reject malformed entries and project only active staff as active", () => {
  const accepted = transitionStaff(inviteStaff([], draft), "staff-1", "accepted");
  const state = { ...initialState(), staffInvitations: transitionStaff(accepted, "staff-1", "active") };
  assert.deepEqual(restoreState(JSON.stringify(state)).staffInvitations, mergeSeededStaff(state.staffInvitations));
  assert.deepEqual(
    restoreStaffInvitations([
      ...state.staffInvitations,
      { ...state.staffInvitations[0], id: "staff-1" },
      { id: "staff-9", name: "", email: "x@example.org", role: "Registrar", site: "east-bay", status: "invited" },
      { id: "other", name: "A", email: "a@example.org", role: "Registrar", site: "center", status: "invited" },
      { id: "staff-8", name: "A", email: "a@example.org", role: "Principal", site: "center", status: "invited" },
      { id: "staff-7", name: "A", email: "a@example.org", role: "Registrar", site: "moon", status: "invited" },
    ]),
    state.staffInvitations,
  );
  const [projected] = invitedStaffProjection(state);
  assert.equal(projected?.active, true);
  assert.equal(projected?.status.label, "Active");
  assert.equal(invitedStaffProjection({ staffInvitations: accepted })[0]?.active, false);
});

test("a pending invitation can be withdrawn, kept as history and corrected with a new invitation", () => {
  const invited = inviteStaff([], draft);
  const withdrawn = transitionStaff(invited, "staff-1", "withdrawn");
  assert.equal(withdrawn[0]?.status, "withdrawn");
  for (const status of ["accepted", "active", "inactive", "invited"] as const)
    assert.equal(transitionStaff(withdrawn, "staff-1", status), withdrawn);
  const accepted = transitionStaff(invited, "staff-1", "accepted");
  assert.equal(transitionStaff(accepted, "staff-1", "withdrawn"), accepted);
  assert.equal(staffInvitationErrors(withdrawn, draft).email, undefined);
  const corrected = inviteStaff(withdrawn, { ...draft, role: "Instructor" });
  assert.deepEqual(
    corrected.map((item) => [item.id, item.role, item.status]),
    [
      ["staff-1", "Registrar", "withdrawn"],
      ["staff-2", "Instructor", "invited"],
    ],
  );
  assert.deepEqual(restoreStaffInvitations(corrected), corrected);
  assert.deepEqual(restoreStaffInvitations([...corrected].reverse()), [...corrected].reverse());
  assert.equal(invitedStaffProjection({ staffInvitations: corrected })[0]?.status.label, "Invitation withdrawn");
});
