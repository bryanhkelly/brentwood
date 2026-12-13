import assert from "node:assert/strict";
import test from "node:test";
import { decideFieldTrip, fieldTripConsentLabel, restoreFieldTripConsent } from "./field-trip-state.ts";

test("field trip consent opens only after approval and records each guardian decision", () => {
  const proposed = { tripApproved: false, tripConsent: null } as const;
  assert.equal(fieldTripConsentLabel(proposed), "Not requested");
  assert.equal(decideFieldTrip(proposed, "signed"), proposed);
  const approved = { tripApproved: true, tripConsent: null } as const;
  assert.equal(fieldTripConsentLabel(approved), "Awaiting guardian · Alex Morgan");
  const signed = decideFieldTrip(approved, "signed");
  assert.equal(fieldTripConsentLabel(signed), "Signed · Alex Morgan");
  assert.equal(decideFieldTrip(signed, "signed"), signed);
  const withdrawn = decideFieldTrip(signed, "declined");
  assert.equal(fieldTripConsentLabel(withdrawn), "Declined · Alex Morgan is not authorized to board");
});

test("field trip consent restores only known decisions", () => {
  assert.equal(restoreFieldTripConsent("signed"), "signed");
  assert.equal(restoreFieldTripConsent("declined"), "declined");
  assert.equal(restoreFieldTripConsent("maybe"), null);
  assert.equal(restoreFieldTripConsent(undefined), null);
});
