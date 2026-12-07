import type { EngagementStatus, PlatformGrant } from "../../components/workspace/operational-administration-pages";

export type EngagementRecord = {
  provider: string;
  service: string;
  slot: string;
  agreedSlot: string;
  status: EngagementStatus;
};
export type AccountStatus = "pending" | "active" | "disabled";
export type GrantRegistry = {
  grants: PlatformGrant[];
  history: string[];
  accounts?: Record<string, AccountStatus>;
  bindings?: string[];
};

export const scopeOrganizations: Record<string, string> = {
  "North site": "Community Learning Network",
  "Central learning center": "Community Learning Network",
  "Family authority": "Community Learning Network",
  "Community Learning Network": "Community Learning Network",
  "Partner Learning Network": "Partner Learning Network",
};

export function accountStatus(registry: GrantRegistry, personId: string): AccountStatus {
  return (
    registry.accounts?.[personId] ??
    (initialGrants.some((row) => row.personId === personId && row.state === "Active") ? "active" : "pending")
  );
}

export function effectiveGrants(registry: GrantRegistry, personId: string) {
  return accountStatus(registry, personId) === "active"
    ? registry.grants.filter((grant) => grant.personId === personId && grant.state === "Active")
    : [];
}

function recordEvent(registry: GrantRegistry, patch: Partial<GrantRegistry>, event: string): GrantRegistry {
  return { ...registry, ...patch, history: [event, ...registry.history].slice(0, 100) };
}
export const serviceSlots = ["December 12, 2026 · 10:00 AM Pacific", "December 15, 2026 · 1:00 PM Pacific"] as const;
export const grantRoles = [
  "Teacher",
  "Registrar",
  "Room facilitator",
  "Site leader",
  "Learner",
  "Guardian",
  "Partner administrator",
  "Organization administrator",
] as const;
export const grantScopes = [
  "North site",
  "Central learning center",
  "Community Learning Network",
  "Partner Learning Network",
] as const;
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
  )
    return baseline;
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

function validScope(role: string, scope: string) {
  if (!grantRoles.some((value) => value === role) || !grantScopes.some((value) => value === scope)) return false;
  const organizationScope = scopeOrganizations[scope] === scope;
  if (role === "Site leader" || role === "Room facilitator") return !organizationScope;
  if (role === "Organization administrator" || role === "Partner administrator") return organizationScope;
  return true;
}

export function changeGrant(
  registry: GrantRegistry,
  id: string,
  role: string,
  scope: string,
  revoke = false,
  actorOrganization = "Community Learning Network",
): GrantRegistry {
  const person = initialGrants.find((grant) => grant.personId === id);
  if (!person || scopeOrganizations[scope] !== actorOrganization) return registry;
  const existing = registry.grants.find(
    (grant) => grant.personId === id && grant.role === role && grant.scope === scope && grant.state !== "Revoked",
  );
  if (revoke) return existing ? revokeAssignment(registry, existing.id, actorOrganization) : registry;
  if (!validScope(role, scope) || existing || accountStatus(registry, id) === "disabled") return registry;
  const assignment: PlatformGrant = {
    ...person,
    id: "assignment-" + (registry.grants.length + 1),
    role,
    scope,
    state: "Pending",
  };
  return recordEvent(
    registry,
    { grants: [...registry.grants, assignment] },
    role + " invitation created for " + person.name + " · " + scope + ".",
  );
}

export function bindDemoIdentity(registry: GrantRegistry, personId: string, email: string, actorOrganization: string) {
  const person = initialGrants.find((grant) => grant.personId === personId);
  if (
    !person ||
    accountStatus(registry, personId) !== "pending" ||
    email.trim().toLowerCase() !== person.email.toLowerCase() ||
    registry.bindings?.includes(personId) ||
    !registry.grants.some(
      (grant) =>
        grant.personId === personId &&
        grant.state === "Pending" &&
        scopeOrganizations[grant.scope] === actorOrganization,
    )
  )
    return registry;
  return recordEvent(
    registry,
    { bindings: [...(registry.bindings ?? []), personId] },
    "Simulated verified identity bound for " + person.name + ".",
  );
}

export function acceptAssignment(registry: GrantRegistry, assignmentId: string, actingPersonId: string) {
  const grant = registry.grants.find((row) => row.id === assignmentId);
  if (!grant || grant.personId !== actingPersonId || grant.state !== "Pending") return registry;
  const status = accountStatus(registry, actingPersonId);
  if (status === "disabled" || (status === "pending" && !registry.bindings?.includes(actingPersonId))) return registry;
  return recordEvent(
    registry,
    {
      grants: registry.grants.map((row) => (row.id === grant.id ? { ...row, state: "Active" } : row)),
      accounts: { ...registry.accounts, [actingPersonId]: "active" },
    },
    grant.name + " accepted " + grant.role + " · " + grant.scope + ".",
  );
}

export function revokeAssignment(registry: GrantRegistry, assignmentId: string, actorOrganization: string) {
  const grant = registry.grants.find((row) => row.id === assignmentId);
  if (!grant || grant.state === "Revoked" || scopeOrganizations[grant.scope] !== actorOrganization) return registry;
  return recordEvent(
    registry,
    { grants: registry.grants.map((row) => (row.id === grant.id ? { ...row, state: "Revoked" } : row)) },
    "Assignment revoked: " + grant.name + " · " + grant.role + " · " + grant.scope + ".",
  );
}

export function suspendOrganizationAccess(registry: GrantRegistry, personId: string, actorOrganization: string) {
  const covered = registry.grants.filter(
    (row) =>
      row.personId === personId && row.state !== "Revoked" && scopeOrganizations[row.scope] === actorOrganization,
  );
  if (!covered.length) return registry;
  return recordEvent(
    registry,
    {
      grants: registry.grants.map((row) =>
        covered.some((grant) => grant.id === row.id) ? { ...row, state: "Revoked" } : row,
      ),
    },
    "Organization access suspended for " + personId + " · " + actorOrganization + ". New assignments are required.",
  );
}

export function setDemoGlobalAccountStatus(
  registry: GrantRegistry,
  personId: string,
  status: "active" | "disabled",
  platformAuthority: boolean,
) {
  if (
    !platformAuthority ||
    !initialGrants.some((row) => row.personId === personId) ||
    accountStatus(registry, personId) === "pending" ||
    accountStatus(registry, personId) === status
  )
    return registry;
  return recordEvent(
    registry,
    { accounts: { ...registry.accounts, [personId]: status } },
    "Global account " + status + ": " + personId + ".",
  );
}

export function restoreRegistry(raw: unknown): GrantRegistry {
  const baseline = initialRegistry();
  if (!raw || typeof raw !== "object") return baseline;
  const value = raw as Partial<GrantRegistry>;
  const stored = Array.isArray(value.grants) ? value.grants : [];
  baseline.grants = baseline.grants.map((seed) => {
    const row = stored.find((grant) => grant?.id === seed.id && grant.personId === seed.personId);
    return row &&
      ["Active", "Pending", "Revoked"].includes(row.state) &&
      (row.role === seed.role ||
        validScope(row.role, row.scope) ||
        ["Site coordinator", "Curriculum provider"].includes(row.role)) &&
      (row.scope === seed.scope || grantScopes.some((scope) => scope === row.scope))
      ? { ...seed, role: row.role, scope: row.scope, state: row.state }
      : seed;
  });
  for (const row of stored) {
    const person = initialGrants.find((grant) => grant.personId === row?.personId);
    if (
      !person ||
      !/^assignment-\d+$/.test(row.id) ||
      baseline.grants.some((grant) => grant.id === row.id) ||
      !validScope(row.role, row.scope) ||
      !["Active", "Pending", "Revoked"].includes(row.state)
    )
      continue;
    if (
      row.state !== "Revoked" &&
      baseline.grants.some(
        (grant) =>
          grant.personId === row.personId &&
          grant.role === row.role &&
          grant.scope === row.scope &&
          grant.state !== "Revoked",
      )
    )
      continue;
    baseline.grants.push({ ...person, id: row.id, role: row.role, scope: row.scope, state: row.state });
  }
  if (Array.isArray(value.history)) {
    baseline.history = value.history
      .filter((entry) => typeof entry === "string")
      .slice(0, 100)
      .map((entry) => entry.slice(0, 300));
  }
  if (Array.isArray(value.bindings)) {
    baseline.bindings = [...new Set(value.bindings.filter((id) => initialGrants.some((row) => row.personId === id)))];
  }
  if (value.accounts && typeof value.accounts === "object") {
    baseline.accounts = Object.fromEntries(
      Object.entries(value.accounts).filter(
        ([id, status]) =>
          initialGrants.some((row) => row.personId === id) && ["pending", "active", "disabled"].includes(status),
      ),
    );
  }
  return baseline;
}
