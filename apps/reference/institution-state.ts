// Browser-local organization and site records. Seeds establish the fictional starting network; every
// organization and site, seeded or created, uses the same records, commands, validation and routes.
import { demoOrganizations } from "./ecosystem-state.ts";

export const organizationKinds = [
  "Community education network",
  "Community college or university",
  "School or academy",
  "Faith-based education network",
  "Nonprofit learning organization",
] as const;
export const siteKinds = ["Learning center", "Partner learning center", "Campus", "Community venue", "Online"] as const;
export const siteTimezones = ["America/Los_Angeles", "America/Denver", "America/Chicago", "America/New_York"] as const;

export type RecordStatus = "active" | "archived";
export type OrganizationRecord = {
  id: string;
  name: string;
  kind: string;
  status: RecordStatus;
  /**
   * The actor granted organization administration when the record was established: a workspace persona or a
   * created staff id. Seeded network organizations have none and are administered by the platform.
   */
  administrator?: string;
};
export type SiteRecord = {
  id: string;
  organizationId: string;
  name: string;
  kind: string;
  timezone: string;
  status: RecordStatus;
  /**
   * Operating authorizations, oldest first; only the last can be current. A site other than the Community
   * Learning Center (whose opening follows its Launch Studio authorization) opens registration only while
   * one is current.
   */
  authorizations?: SiteAuthorization[];
};
export type SiteAuthorization = {
  id: number;
  /** The actor who authorized the opening. */
  actorKey: string;
  reason: string;
  revoked?: { actorKey: string; reason: string };
};
export type InstitutionRegistry = { organizations: OrganizationRecord[]; sites: SiteRecord[] };
export type OrganizationDraft = { name: string; kind: string };
export type SiteDraft = { organizationId: string; name: string; kind: string; timezone: string };
/** Correctable site details. The time zone stays fixed because published Class schedules are pinned to it. */
export type SiteEdit = { name: string; kind: string };

/** The seeded community organization keeps its established route; created records use generic routes. */
export const seededOrganizationId = "community";

export function initialRegistry(): InstitutionRegistry {
  return {
    organizations: [
      {
        id: seededOrganizationId,
        name: "Community Learning Network",
        kind: organizationKinds[0],
        status: "active",
        administrator: "siteHome",
      },
      ...demoOrganizations.map((item) => ({
        id: item.id,
        name: item.name,
        kind: item.kind,
        status: "active" as const,
      })),
    ],
    sites: [
      {
        id: "center",
        organizationId: seededOrganizationId,
        name: "Community Learning Center",
        kind: "Learning center",
        timezone: "America/Los_Angeles",
        status: "active",
      },
      {
        id: "east-bay",
        organizationId: seededOrganizationId,
        name: "East Bay Learning Center",
        kind: "Partner learning center",
        timezone: "America/Los_Angeles",
        status: "active",
        // Starting condition: the seeded partner site is already authorized to operate.
        authorizations: [{ id: 1, actorKey: "siteHome", reason: "Partner site operating review completed." }],
      },
    ],
  };
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
function nextId(prefix: string, rows: readonly { id: string }[]) {
  return prefix + (Math.max(0, ...rows.map((row) => Number(row.id.slice(prefix.length)) || 0)) + 1);
}

/** Validates a new organization, or a correction to `editingId`, which may keep its own name. */
export function organizationErrors(registry: InstitutionRegistry, draft: OrganizationDraft, editingId?: string) {
  const errors: Partial<Record<keyof OrganizationDraft, string>> = {};
  const name = draft.name.trim();
  if (!name) errors.name = "Enter the organization name.";
  else if (name.length > 120) errors.name = "Use 120 characters or fewer.";
  else if (registry.organizations.some((row) => row.id !== editingId && same(row.name, name)))
    errors.name = "An organization with this name already exists.";
  if (!organizationKinds.some((kind) => kind === draft.kind)) errors.kind = "Choose an organization type.";
  return errors;
}

/** Validates a new site, or a correction to `editingId`, which may keep its own name. */
export function siteErrors(registry: InstitutionRegistry, draft: SiteDraft, editingId?: string) {
  const errors: Partial<Record<keyof SiteDraft, string>> = {};
  const organization = registry.organizations.find((row) => row.id === draft.organizationId);
  if (!organization || organization.status !== "active") errors.organizationId = "Choose an active organization.";
  const name = draft.name.trim();
  if (!name) errors.name = "Enter the site name.";
  else if (name.length > 120) errors.name = "Use 120 characters or fewer.";
  else if (
    registry.sites.some(
      (row) => row.id !== editingId && row.organizationId === draft.organizationId && same(row.name, name),
    )
  )
    errors.name = "This organization already has a site with this name.";
  if (!siteKinds.some((kind) => kind === draft.kind)) errors.kind = "Choose a site type.";
  if (!siteTimezones.some((zone) => zone === draft.timezone)) errors.timezone = "Choose a time zone.";
  return errors;
}

/**
 * Creates an organization and grants its administration to the establishing actor (`actorKey`); invalid or
 * duplicate drafts leave the registry unchanged.
 */
export function createOrganization(
  registry: InstitutionRegistry,
  draft: OrganizationDraft,
  actorKey: string,
): InstitutionRegistry {
  if (Object.keys(organizationErrors(registry, draft)).length || !actorKeyPattern.test(actorKey)) return registry;
  return {
    ...registry,
    organizations: [
      ...registry.organizations,
      {
        id: nextId("org-", registry.organizations),
        name: draft.name.trim(),
        kind: draft.kind,
        status: "active",
        administrator: actorKey,
      },
    ],
  };
}

/** A workspace persona name or a created staff id. */
const actorKeyPattern = /^(?:[a-zA-Z]+|staff-[1-9]\d*)$/;

/** Who is acting: the selected workspace persona and, when one is selected, the created staff member. */
export type Actor = { persona: string; staffId?: string };
/** The site-scoped role grants that simulated authority derives from (staff invitations). */
export type SiteGrant = { id: string; email: string; role: string; site: string; status: string };

/**
 * Simulated effective authority over organizations, derived from records rather than personas: the platform
 * administrator manages every organization; otherwise an actor manages an organization it established, or one
 * where the person holds an active Site leader grant. A staff actor whose own access is not active holds no
 * grants. This is reference simulation, not production authorization.
 */
export function institutionAuthority(registry: InstitutionRegistry, grants: readonly SiteGrant[], actor: Actor) {
  const own = actor.staffId ? grants.find((row) => row.id === actor.staffId) : undefined;
  const active =
    own?.status === "active" ? grants.filter((row) => row.email === own.email && row.status === "active") : [];
  const led = new Set(
    active.filter((row) => row.role === "Site leader").map((row) => findSite(registry, row.site)?.organizationId),
  );
  const key = actor.staffId ?? actor.persona;
  const platform = !actor.staffId && actor.persona === "platform";
  // A staff actor without active access of their own holds no authority, including as an establishing actor.
  const suspended = !!actor.staffId && own?.status !== "active";
  const manages = (organizationId: string) =>
    !suspended &&
    registry.organizations.some(
      (row) => row.id === organizationId && (platform || led.has(row.id) || row.administrator === key),
    );
  /**
   * What the actor may do at one site. Organization administrators administer and register at their sites;
   * otherwise each active grant at the site confers its role's capabilities. The seeded registrar and
   * instructor personas hold the community's seeded grants.
   */
  const can = (siteId: string, capability: SiteCapability) => {
    const site = findSite(registry, siteId);
    if (!site || suspended) return false;
    if (capability !== "instruct" && manages(site.organizationId)) return true;
    if (actor.staffId)
      return active.some(
        (row) => row.site === siteId && (roleCapabilities[row.role] ?? []).some((item) => item === capability),
      );
    if (actor.persona === "registrar") return capability === "register" && site.organizationId === seededOrganizationId;
    if (actor.persona === "teaching" || actor.persona === "facilitation")
      return capability === "instruct" && site.id === "center";
    return false;
  };
  return {
    actorKey: key,
    manages,
    can,
    managesSite: (siteId: string) => manages(findSite(registry, siteId)?.organizationId ?? ""),
    /** Site leaders and platform administrators may establish organizations. */
    canCreateOrganization: actor.staffId ? led.size > 0 : actor.persona === "siteHome" || platform,
  };
}
export type InstitutionAuthority = ReturnType<typeof institutionAuthority>;

/** Operational capabilities at a site, derived from role grants. */
export type SiteCapability = "administer" | "register" | "instruct";
const roleCapabilities: Partial<Record<string, readonly SiteCapability[]>> = {
  "Site leader": ["administer", "register"],
  Registrar: ["register"],
  Instructor: ["instruct"],
  "Room facilitator": ["instruct"],
};

/** Adds a site to an active organization; invalid or duplicate drafts leave the registry unchanged. */
export function createSite(registry: InstitutionRegistry, draft: SiteDraft): InstitutionRegistry {
  if (Object.keys(siteErrors(registry, draft)).length) return registry;
  return {
    ...registry,
    sites: [
      ...registry.sites,
      {
        id: nextId("site-", registry.sites),
        organizationId: draft.organizationId,
        name: draft.name.trim(),
        kind: draft.kind,
        timezone: draft.timezone,
        status: "active",
      },
    ],
  };
}

/** Whether an organization record can be corrected or archived here. Seeded network organizations keep
 * their fixture names because seeded offerings and reporting refer to them; the Community Learning
 * Network's name is set through Launch Studio and Settings. */
export function organizationEditable(id: string) {
  return /^org-[1-9]\d*$/.test(id);
}

/** Corrects an active created organization's name and type; invalid drafts leave the registry unchanged. */
export function updateOrganization(
  registry: InstitutionRegistry,
  id: string,
  draft: OrganizationDraft,
): InstitutionRegistry {
  const current = findOrganization(registry, id);
  if (!current || current.status !== "active" || !organizationEditable(id)) return registry;
  if (Object.keys(organizationErrors(registry, draft, id)).length) return registry;
  const next = { ...current, name: draft.name.trim(), kind: draft.kind };
  if (next.name === current.name && next.kind === current.kind) return registry;
  return { ...registry, organizations: registry.organizations.map((row) => (row.id === id ? next : row)) };
}

/**
 * Archives or reopens a created organization. An organization with an active site cannot be archived:
 * archive its sites first. Sites keep their own status, so reopening does not reopen them.
 */
export function setOrganizationStatus(registry: InstitutionRegistry, id: string, status: RecordStatus) {
  const current = findOrganization(registry, id);
  if (!current || current.status === status || !organizationEditable(id)) return registry;
  if (status === "archived" && activeSites(registry, id).length) return registry;
  return {
    ...registry,
    organizations: registry.organizations.map((row) => (row.id === id ? { ...row, status } : row)),
  };
}

/** Whether a site's name and type can be corrected here; the Community Learning Center is named by its launch. */
export function siteEditable(id: string) {
  return id !== "center";
}

/** Renames or retypes an active site within its organization; invalid drafts leave the registry unchanged. */
export function updateSite(registry: InstitutionRegistry, id: string, edit: SiteEdit): InstitutionRegistry {
  const current = findSite(registry, id);
  if (!current || current.status !== "active" || !siteEditable(id)) return registry;
  if (Object.keys(siteErrors(registry, { ...current, ...edit }, id)).length) return registry;
  const next = { ...current, name: edit.name.trim(), kind: edit.kind };
  if (next.name === current.name && next.kind === current.kind) return registry;
  return { ...registry, sites: registry.sites.map((row) => (row.id === id ? next : row)) };
}

/**
 * Archives or reopens a site. A site that still has active staff or open learning (`inUse`) cannot be
 * archived; its history is retained either way.
 */
export function setSiteStatus(
  registry: InstitutionRegistry,
  id: string,
  status: RecordStatus,
  inUse = false,
): InstitutionRegistry {
  const site = registry.sites.find((row) => row.id === id);
  const organization = registry.organizations.find((row) => row.id === site?.organizationId);
  if (!site || site.status === status) return registry;
  if (status === "archived" && inUse) return registry;
  if (status === "active" && organization?.status !== "active") return registry;
  return { ...registry, sites: registry.sites.map((row) => (row.id === id ? { ...row, status } : row)) };
}

/** Field error for an opening authorization or revocation reason; empty when valid. */
export function openingReasonError(reason: string) {
  const text = reason.trim();
  return !text ? "Enter the reason for this decision." : text.length > 500 ? "Use 500 characters or fewer." : "";
}

/** The site's current operating authorization, if any. The Community Learning Center has none here. */
export function currentSiteAuthorization(registry: InstitutionRegistry, siteId: string) {
  const last = findSite(registry, siteId)?.authorizations?.at(-1);
  return last && !last.revoked ? last : undefined;
}

/**
 * Authorizes an active site other than the Community Learning Center to open. `blocker` is the caller's
 * readiness check (for example, no active Instructor); a blocked, already authorized or unexplained
 * authorization leaves the registry unchanged.
 */
export function authorizeSite(
  registry: InstitutionRegistry,
  siteId: string,
  reason: string,
  actorKey: string,
  blocker: string | null,
): InstitutionRegistry {
  const site = findSite(registry, siteId);
  if (!site || site.id === "center" || site.status !== "active" || blocker) return registry;
  if (currentSiteAuthorization(registry, siteId) || openingReasonError(reason) || !actorKeyPattern.test(actorKey))
    return registry;
  const history = site.authorizations ?? [];
  const authorization = { id: history.length + 1, actorKey, reason: reason.trim() };
  return {
    ...registry,
    sites: registry.sites.map((row) =>
      row.id === siteId ? { ...row, authorizations: [...history, authorization] } : row,
    ),
  };
}

/** Revokes a site's current operating authorization with a reason; its history is kept. */
export function revokeSiteAuthorization(
  registry: InstitutionRegistry,
  siteId: string,
  reason: string,
  actorKey: string,
): InstitutionRegistry {
  const current = currentSiteAuthorization(registry, siteId);
  if (!current || openingReasonError(reason) || !actorKeyPattern.test(actorKey)) return registry;
  return {
    ...registry,
    sites: registry.sites.map((row) =>
      row.id === siteId
        ? {
            ...row,
            authorizations: row.authorizations!.map((item) =>
              item.id === current.id ? { ...item, revoked: { actorKey, reason: reason.trim() } } : item,
            ),
          }
        : row,
    ),
  };
}

/** Restores an authorization history: sequential ids, valid actors and reasons, every entry but the last revoked. */
function restoreAuthorizations(raw: unknown): SiteAuthorization[] | undefined {
  if (!Array.isArray(raw) || !raw.length) return undefined;
  const rows: SiteAuthorization[] = [];
  for (const [index, row] of raw.entries()) {
    if (!row || row.id !== index + 1 || !actorKeyPattern.test(String(row.actorKey))) return undefined;
    if (typeof row.reason !== "string" || openingReasonError(row.reason)) return undefined;
    const revoked =
      row.revoked && actorKeyPattern.test(String(row.revoked.actorKey)) && typeof row.revoked.reason === "string"
        ? openingReasonError(row.revoked.reason)
          ? undefined
          : { actorKey: String(row.revoked.actorKey), reason: row.revoked.reason.trim() }
        : undefined;
    if (row.revoked && !revoked) return undefined;
    if (!revoked && index < raw.length - 1) return undefined;
    rows.push({
      id: row.id,
      actorKey: String(row.actorKey),
      reason: row.reason.trim(),
      ...(revoked ? { revoked } : {}),
    });
  }
  return rows;
}

/** Resolves a Class host site id (absent means the Community Learning Center) to its display names. */
export function siteLocator(registry: InstitutionRegistry, centerName: string) {
  return (siteId = "center") => {
    const site = registry.sites.find((row) => row.id === siteId);
    const organization = registry.organizations.find((row) => row.id === site?.organizationId);
    return {
      site: siteId === "center" ? centerName : (site?.name ?? "Unknown site"),
      organization: organization?.name ?? "Unknown organization",
      timezone: site?.timezone ?? "America/Los_Angeles",
    };
  };
}

export function activeSites(registry: InstitutionRegistry, organizationId?: string) {
  return registry.sites.filter(
    (row) => row.status === "active" && (organizationId === undefined || row.organizationId === organizationId),
  );
}

export function findSite(registry: InstitutionRegistry, id: string) {
  return registry.sites.find((row) => row.id === id);
}

export function findOrganization(registry: InstitutionRegistry, id: string) {
  return registry.organizations.find((row) => row.id === id);
}

/** Restores created records after the seeds; malformed, duplicate or orphaned rows are dropped. */
export function restoreInstitutions(raw: unknown): InstitutionRegistry {
  const seed = initialRegistry();
  if (!raw || typeof raw !== "object") return seed;
  const value = raw as Partial<InstitutionRegistry>;
  let registry = seed;
  const savedSites = Array.isArray(value.sites) ? value.sites : [];
  // Seeded site corrections apply before created records, which were validated against the corrected names.
  for (const row of seed.sites) {
    const saved = savedSites.find((item) => item && item.id === row.id);
    if (saved)
      registry = updateSite(registry, row.id, { name: String(saved.name ?? ""), kind: String(saved.kind ?? "") });
    // A saved authorization history replaces the seeded one; an invalid one keeps the seed.
    const authorizations = row.id === "center" ? undefined : restoreAuthorizations(saved?.authorizations);
    if (authorizations)
      registry = {
        ...registry,
        sites: registry.sites.map((item) => (item.id === row.id ? { ...item, authorizations } : item)),
      };
    if (saved?.status === "archived") registry = setSiteStatus(registry, row.id, "archived");
  }
  for (const row of Array.isArray(value.organizations) ? value.organizations : []) {
    if (!row || typeof row.id !== "string" || !/^org-[1-9]\d*$/.test(row.id)) continue;
    const next = createOrganization(
      registry,
      { name: String(row.name ?? ""), kind: String(row.kind ?? "") },
      String(row.administrator ?? ""),
    );
    if (next === registry || next.organizations.at(-1)?.id !== row.id) continue;
    registry = next;
  }
  const archivedOrganizations = new Set<string>();
  for (const row of Array.isArray(value.organizations) ? value.organizations : [])
    if (row && row.status === "archived" && typeof row.id === "string") archivedOrganizations.add(row.id);
  for (const row of Array.isArray(value.sites) ? value.sites : []) {
    if (!row || typeof row.id !== "string" || !/^site-[1-9]\d*$/.test(row.id)) continue;
    const next = createSite(registry, {
      organizationId: String(row.organizationId ?? ""),
      name: String(row.name ?? ""),
      kind: String(row.kind ?? ""),
      timezone: String(row.timezone ?? ""),
    });
    if (next === registry || next.sites.at(-1)?.id !== row.id) continue;
    const authorizations = restoreAuthorizations(row.authorizations);
    const withHistory = authorizations
      ? { ...next, sites: next.sites.map((item) => (item.id === row.id ? { ...item, authorizations } : item)) }
      : next;
    registry = row.status === "archived" ? setSiteStatus(withHistory, row.id, "archived") : withHistory;
  }
  for (const id of archivedOrganizations) registry = setOrganizationStatus(registry, id, "archived");
  return registry;
}
