import type { StaffInvitation } from "./staff-state";

/** Active role grants at the seeded community center. Replaces persona-only authority for operational workspaces. */
export const seededCommunityStaff: readonly StaffInvitation[] = [
  {
    id: "staff-9001",
    name: "Casey Morgan",
    email: "sitehome@example.test",
    role: "Site leader",
    site: "center",
    status: "active",
  },
  {
    id: "staff-9002",
    name: "River Ortiz",
    email: "registrar@example.test",
    role: "Registrar",
    site: "center",
    status: "active",
  },
  {
    id: "staff-9003",
    name: "Jordan Williams",
    email: "teaching@example.test",
    role: "Instructor",
    site: "center",
    status: "active",
  },
  {
    id: "staff-9004",
    name: "Sam Rivera",
    email: "facilitation@example.test",
    role: "Room facilitator",
    site: "center",
    status: "active",
  },
  {
    id: "staff-9005",
    name: "Jamie Chen",
    email: "specialist@example.test",
    role: "Specialist",
    site: "center",
    status: "active",
  },
  {
    id: "staff-9006",
    name: "Morgan Lee",
    email: "counselor@example.test",
    role: "Counselor",
    site: "center",
    status: "active",
  },
];

const personaStaff: Partial<Record<string, string>> = {
  siteHome: "staff-9001",
  registrar: "staff-9002",
  teaching: "staff-9003",
  facilitation: "staff-9004",
};

export function seededStaffForPersona(persona: string) {
  return personaStaff[persona];
}

export function mergeSeededStaff(invitations: readonly StaffInvitation[]) {
  const ids = new Set(invitations.map((row) => row.id));
  return [...invitations, ...seededCommunityStaff.filter((row) => !ids.has(row.id))];
}

/** Seeded grants that already have a matching persona row in the workspace switcher. */
const switcherPersonaRoles = ["Site leader", "Registrar", "Instructor", "Room facilitator"];
export const seededPilotStaffHiddenFromSwitcher = new Set(
  seededCommunityStaff.filter((row) => switcherPersonaRoles.includes(row.role)).map((row) => row.id),
);
