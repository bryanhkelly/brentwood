import type { PilotState } from "./state.ts";

/** A guardian's decision for one approved field trip. `null` means no decision has been recorded. */
export type FieldTripConsent = "signed" | "declined" | null;

export const fieldTripLearner = "Alex Morgan";

/** Staff-facing consent status. Trip approval opens the request; it never implies individual permission. */
export function fieldTripConsentLabel(state: Pick<PilotState, "tripApproved" | "tripConsent">) {
  if (!state.tripApproved) return "Not requested";
  if (state.tripConsent === "signed") return "Signed · " + fieldTripLearner;
  if (state.tripConsent === "declined") return "Declined · " + fieldTripLearner + " is not authorized to board";
  return "Awaiting guardian · " + fieldTripLearner;
}

/** Guardians may decide only once the trip is approved; decisions on an unapproved trip are ignored. */
export function decideFieldTrip<T extends Pick<PilotState, "tripApproved" | "tripConsent">>(
  state: T,
  decision: Exclude<FieldTripConsent, null>,
): T {
  if (!state.tripApproved || state.tripConsent === decision) return state;
  return { ...state, tripConsent: decision };
}

export function restoreFieldTripConsent(value: unknown): FieldTripConsent {
  return value === "signed" || value === "declined" ? value : null;
}
