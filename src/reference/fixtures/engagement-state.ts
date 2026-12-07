import type { EngagementStatus, PlatformGrant } from "../../components/workspace/operational-administration-pages";

export type EngagementRecord = {
  provider: string;
  service: string;
  slot: string;
  agreedSlot: string;
  status: EngagementStatus;
};
export type GrantRegistry = { grants: PlatformGrant[]; history: string[] };
export const serviceSlots = [
  "December 12, 2026 · 10:00 AM Pacific",
  "December 15, 2026 · 1:00 PM Pacific",
] as const;
export const grantRoles = ["Site coordinator", "Registrar", "Curriculum provider"] as const;
export const grantScopes = ["North site", "Central learning center"] as const;
const initialGrants: PlatformGrant[] = [
    {
      id: "jordan",
      personId: "jordan",
      name: "Jordan Ellis",
      email: "jordan@example.com",
      role: "Site leader",
      scope: "North site",
      state: "Active",
    },
    {
      id: "alex",
      personId: "alex",
      name: "Alex Morgan",
      email: "alex@example.com",
      role: "Instructor",
      scope: "North site",
      state: "Active",
    },
    {
      id: "sam",
      personId: "sam",
      name: "Sam Rivera",
      email: "sam@example.com",
      role: "Guardian",
      scope: "Family authority",
      state: "Pending",
    },
    {
      id: "riley",
      personId: "riley",
      name: "Riley Chen",
      email: "riley@example.com",
      role: "Registrar",
      scope: "Central learning center",
      state: "Active",
    },
    {
      id: "avery",
      personId: "avery",
      name: "Avery Chen",
      email: "avery@example.com",
      role: "Instructor",
      scope: "North site",
      state: "Active",
    },
  ];

export function initialEngagement(): EngagementRecord {
  return { provider: "avery", service: "curriculum", slot: serviceSlots[0], agreedSlot: "", status: "none" };
}

export function initialRegistry(): GrantRegistry {
  return {
    grants: initialGrants.map((grant) => ({ ...grant })),
    history: ["November 30, 2026 · Jordan Ellis retained Site leader for North site."],
  };
}

const transitions: Record<EngagementStatus, readonly EngagementStatus[]> = {
  none: ["requested"],
  requested: ["accepted", "cancelled"],
  accepted: ["scheduled", "cancelled"],
  scheduled: ["delivered", "cancelled"],
  delivered: ["reviewed"],
  reviewed: ["settled"],
  settled: [],
  cancelled: ["requested"],
};

export function advanceEngagement(record: EngagementRecord, status: EngagementStatus): EngagementRecord {
  if (!transitions[record.status].includes(status)) return record;
  return {
    ...record,
    status,
    agreedSlot: status === "requested" ? "" : status === "scheduled" ? record.slot : record.agreedSlot,
  };
}

export function restoreEngagement(raw: unknown): EngagementRecord {
  const baseline = initialEngagement();
  if (!raw || typeof raw !== "object") return baseline;
  const value = raw as Partial<EngagementRecord>;
  if (
    !value.status ||
    !Object.hasOwn(transitions, value.status) ||
    !["avery", "northbridge"].includes(value.provider ?? "") ||
    !["curriculum", "training"].includes(value.service ?? "") ||
    !serviceSlots.some((slot) => slot === value.slot)
  ) return baseline;
  const agreed = serviceSlots.find((slot) => slot === value.agreedSlot) ?? "";
  if (["scheduled", "delivered", "reviewed", "settled"].includes(value.status) && !agreed) return baseline;
  return {
    provider: value.provider!,
    service: value.service!,
    slot: value.slot!,
    agreedSlot: agreed,
    status: value.status,
  };
}

export function changeGrant(
  registry: GrantRegistry,
  id: string,
  role: string,
  scope: string,
  revoke = false,
): GrantRegistry {
  const existing = registry.grants.find((grant) => grant.personId === id);
  if (!existing) return registry;
  if (revoke ? existing.state === "Revoked" : !grantRoles.some((value) => value === role) || !grantScopes.some((value) => value === scope)) return registry;
  if (!revoke && existing.state === "Active" && existing.role === role && existing.scope === scope) return registry;
  const next: PlatformGrant = revoke ? { ...existing, state: "Revoked" } : { ...existing, role, scope, state: "Active" };
  const event = revoke
    ? "Access revoked for " + existing.name + "."
    : role + " granted to " + existing.name + " for " + scope + ".";
  return {
    grants: registry.grants.map((grant) => grant.personId === id ? next : grant),
    history: [event, ...registry.history],
  };
}

export function restoreRegistry(raw: unknown): GrantRegistry {
  const baseline = initialRegistry();
  if (!raw || typeof raw !== "object") return baseline;
  const value = raw as Partial<GrantRegistry>;
  const grants = value.grants;
  if (Array.isArray(grants)) {
    baseline.grants = baseline.grants.map((seed) => {
      const stored = grants.find((grant) => grant?.id === seed.id && grant.personId === seed.personId);
      if (
        !stored ||
        !["Active", "Pending", "Revoked"].includes(stored.state) ||
        !(stored.role === seed.role || grantRoles.some((role) => role === stored.role)) ||
        !(stored.scope === seed.scope || grantScopes.some((scope) => scope === stored.scope))
      ) return seed;
      return { ...seed, role: stored.role, scope: stored.scope, state: stored.state };
    });
  }
  if (Array.isArray(value.history)) {
    baseline.history = value.history.filter((entry) => typeof entry === "string").slice(0, 100).map((entry) => entry.slice(0, 300));
  }
  return baseline;
}
