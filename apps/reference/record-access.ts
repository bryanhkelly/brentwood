import { personalCredentialProjection } from "./ecosystem-state.ts";
import type { Persona } from "./persona.ts";
import { credentialProjection, type PilotState } from "./state.ts";

type CredentialRecord = ReturnType<typeof credentialProjection>[number] & {
  issuer?: string;
  issuerHref?: string;
};

/** The wallet, record detail and search must use exactly the same owner-scoped projection. */
export function visibleCredentialRecords(state: PilotState, persona: Persona): CredentialRecord[] {
  if (persona === "dashboard" || persona === "family") return credentialProjection(state);
  return personalCredentialProjection(persona, state.personalLearning[persona] ?? {});
}

/** Pilot conversations belong to the pilot learner and instructor only. */
export function pilotMessageActor(persona: Persona): "learner" | "instructor" | undefined {
  return persona === "dashboard" ? "learner" : persona === "teaching" ? "instructor" : undefined;
}
