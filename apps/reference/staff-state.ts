// Fictional site staff invitations. No email is sent, no account is created and no access is granted.
import { seededPracticeSites } from "./educator-state.ts";

/** Site-bound roles retained from CAN OS local staff onboarding. */
export const staffInvitationRoles = [
  "Instructor",
  "Registrar",
  "Specialist",
  "Counselor",
  "Room facilitator",
  "Site staff",
  "Site leader",
  "Paraeducator",
  "Safeguarding responder",
  "Safeguarding lead",
  "Website editor",
] as const;
export type StaffInvitationRole = (typeof staffInvitationRoles)[number];
export type StaffInvitationStatus = "invited" | "accepted" | "active" | "inactive" | "withdrawn";

/** Closed records keep their history but no longer hold the person's place at the site. */
const closedStatuses: readonly StaffInvitationStatus[] = ["inactive", "withdrawn"];

export type StaffInvitation = {
  id: string;
  name: string;
  email: string;
  role: StaffInvitationRole;
  /** A site id from the institution registry. */
  site: string;
  status: StaffInvitationStatus;
};

export type StaffInvitationDraft = Pick<StaffInvitation, "name" | "email" | "role" | "site">;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const statuses: readonly StaffInvitationStatus[] = ["invited", "accepted", "active", "inactive", "withdrawn"];

/** Field errors for a staff invitation, keyed by field. Empty when the draft is valid. `sites` are the active site ids. */
export function staffInvitationErrors(
  invitations: readonly StaffInvitation[],
  draft: StaffInvitationDraft,
  sites: readonly string[] = seededPracticeSites,
) {
  const errors: Partial<Record<keyof StaffInvitationDraft, string>> = {};
  if (!draft.name.trim()) errors.name = "Enter the staff member's name.";
  else if (draft.name.trim().length > 80) errors.name = "Use 80 characters or fewer.";
  const email = draft.email.trim().toLowerCase();
  if (!emailPattern.test(email)) errors.email = "Enter an email address such as name@example.org.";
  else if (
    invitations.some(
      (item) => item.email === email && item.site === draft.site && !closedStatuses.includes(item.status),
    )
  )
    errors.email = "This person already has an invitation or access at this site.";
  if (!staffInvitationRoles.includes(draft.role)) errors.role = "Choose a role.";
  if (!sites.includes(draft.site)) errors.site = "Choose a site.";
  return errors;
}

export function inviteStaff(
  invitations: StaffInvitation[],
  draft: StaffInvitationDraft,
  sites: readonly string[] = seededPracticeSites,
): StaffInvitation[] {
  if (Object.keys(staffInvitationErrors(invitations, draft, sites)).length) return invitations;
  const next = Math.max(0, ...invitations.map((item) => Number(item.id.slice("staff-".length)) || 0)) + 1;
  return [
    ...invitations,
    {
      id: "staff-" + next,
      name: draft.name.trim(),
      email: draft.email.trim().toLowerCase(),
      role: draft.role,
      site: draft.site,
      status: "invited",
    },
  ];
}

const transitions: Record<StaffInvitationStatus, readonly StaffInvitationStatus[]> = {
  invited: ["accepted", "withdrawn"],
  accepted: ["active"],
  active: ["inactive"],
  inactive: ["active"],
  withdrawn: [],
};

/** Moves an invitation along its lifecycle; invalid transitions leave the records unchanged. */
export function transitionStaff(
  invitations: StaffInvitation[],
  id: string,
  status: StaffInvitationStatus,
): StaffInvitation[] {
  const current = invitations.find((item) => item.id === id);
  if (!current || !transitions[current.status].includes(status)) return invitations;
  return invitations.map((item) => (item.id === id ? { ...item, status } : item));
}

/** Active instructional staff who may facilitate a Class at an organization's sites. */
export function activeFacilitators(
  invitations: readonly StaffInvitation[],
  sites: readonly { id: string; organizationId: string; status?: string }[],
  organizationId: string,
) {
  const siteIds = new Set(
    sites.filter((site) => site.organizationId === organizationId && site.status !== "archived").map((site) => site.id),
  );
  return invitations.filter(
    (person) =>
      person.status === "active" &&
      siteIds.has(person.site) &&
      (person.role === "Instructor" || person.role === "Room facilitator"),
  );
}

export function restoreStaffInvitations(
  raw: unknown,
  sites: readonly string[] = seededPracticeSites,
): StaffInvitation[] {
  if (!Array.isArray(raw)) return [];
  const restored: StaffInvitation[] = [];
  for (const item of raw.slice(0, 200)) {
    if (!item || typeof item !== "object") continue;
    const value = item as Partial<StaffInvitation>;
    if (
      typeof value.id !== "string" ||
      !/^staff-[1-9]\d*$/.test(value.id) ||
      restored.some((existing) => existing.id === value.id) ||
      !statuses.includes(value.status as StaffInvitationStatus)
    )
      continue;
    const draft = {
      name: String(value.name ?? ""),
      email: String(value.email ?? ""),
      role: value.role as StaffInvitationRole,
      site: String(value.site ?? ""),
    };
    const status = value.status as StaffInvitationStatus;
    // Closed records are history; only open records must be unique for an email at a site.
    if (Object.keys(staffInvitationErrors(closedStatuses.includes(status) ? [] : restored, draft, sites)).length)
      continue;
    restored.push({ ...draft, id: value.id, email: draft.email.trim().toLowerCase(), status });
  }
  return restored;
}

export function staffStatusLabel(status: StaffInvitationStatus) {
  return {
    invited: { label: "Invitation sent", tone: "attention" as const },
    accepted: { label: "Accepted · awaiting activation", tone: "info" as const },
    active: { label: "Active", tone: "success" as const },
    inactive: { label: "Access inactive", tone: "neutral" as const },
    withdrawn: { label: "Invitation withdrawn", tone: "neutral" as const },
  }[status];
}
