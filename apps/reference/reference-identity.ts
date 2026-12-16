import type { Persona } from "./persona.ts";
import { staffRoleWorkspaces } from "./persona.ts";
import { seededPilotStaffHiddenFromSwitcher, seededStaffForPersona } from "./seeded-staff.ts";

/** Personas backed by a seeded community-center grant when no explicit acting staff is selected. */
const pilotGrantPersonas = new Set<Persona>(["siteHome", "registrar", "facilitation"]);

export function pilotGrantStaffIdForPersona(persona: Persona | undefined): string | null {
  if (!persona || !pilotGrantPersonas.has(persona)) return null;
  return seededStaffForPersona(persona) ?? null;
}

/**
 * Grant used for `institutionAuthority` and site-capability checks. Explicit `staff:*` switcher selections win;
 * otherwise the active route's persona, then the stored persona, may imply a seeded pilot grant.
 */
export function resolveGrantStaffId({
  explicitActingStaff,
  routePersona,
  storedPersona,
}: {
  explicitActingStaff: string | null;
  routePersona: Persona | undefined;
  storedPersona: Persona;
}): string | null {
  if (explicitActingStaff) return explicitActingStaff;
  if (routePersona !== undefined) return pilotGrantStaffIdForPersona(routePersona);
  return pilotGrantStaffIdForPersona(storedPersona);
}

export function communitySiteLeaderGrantId(
  grantStaffId: string | null,
  invitations: readonly { id: string; role: string }[],
) {
  if (!grantStaffId) return false;
  return invitations.find((item) => item.id === grantStaffId)?.role === "Site leader";
}

/** Value for ProductContextSwitcher when the duplicate seeded grant row is hidden from the option list. */
export function contextSwitcherValue({
  actingRecord,
  learnerRecordId,
  activeRole,
}: {
  actingRecord: { id: string; role: string } | undefined;
  learnerRecordId: string | null;
  activeRole: Persona;
}) {
  if (actingRecord) {
    if (seededPilotStaffHiddenFromSwitcher.has(actingRecord.id)) {
      return staffRoleWorkspaces[actingRecord.role] ?? "staff:" + actingRecord.id;
    }
    return "staff:" + actingRecord.id;
  }
  if (learnerRecordId) return "learner:" + learnerRecordId;
  return activeRole;
}
