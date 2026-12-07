import { personalCredentialProjection } from "./ecosystem-state.ts";
import type { Persona } from "./persona.ts";
import { credentialProjection, type PilotState } from "./state.ts";

type CredentialRecord = Omit<ReturnType<typeof credentialProjection>[number], "motif"> & {
  motif: "finance" | "technology" | "community" | "learning";
  issuer?: string;
  issuerHref?: string;
  openAllowed: true;
};

/** The wallet, record detail and search must use exactly the same owner-scoped projection. */
export function visibleCredentialRecords(state: PilotState, persona: Persona): CredentialRecord[] {
  const rows = persona === "dashboard" || persona === "family"
    ? credentialProjection(state)
    : personalCredentialProjection(persona, state.personalLearning[persona] ?? {});
  return rows.map((row) => ({ ...row, openAllowed: true }));
}

/** Pilot conversations belong to the pilot learner and instructor only. */
export function pilotMessageActor(persona: Persona): "learner" | "instructor" | undefined {
  return persona === "dashboard" ? "learner" : persona === "teaching" ? "instructor" : undefined;
}
