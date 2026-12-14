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
export type OrganizationRecord = { id: string; name: string; kind: string; status: RecordStatus };
export type SiteRecord = {
  id: string;
  organizationId: string;
  name: string;
  kind: string;
  timezone: string;
  status: RecordStatus;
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
      { id: seededOrganizationId, name: "Community Learning Network", kind: organizationKinds[0], status: "active" },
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

/** Creates an organization; invalid or duplicate drafts leave the registry unchanged. */
export function createOrganization(registry: InstitutionRegistry, draft: OrganizationDraft): InstitutionRegistry {
  if (Object.keys(organizationErrors(registry, draft)).length) return registry;
  return {
    ...registry,
    organizations: [
      ...registry.organizations,
      { id: nextId("org-", registry.organizations), name: draft.name.trim(), kind: draft.kind, status: "active" },
    ],
  };
}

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
    if (saved?.status === "archived") registry = setSiteStatus(registry, row.id, "archived");
  }
  for (const row of Array.isArray(value.organizations) ? value.organizations : []) {
    if (!row || typeof row.id !== "string" || !/^org-[1-9]\d*$/.test(row.id)) continue;
    const next = createOrganization(registry, { name: String(row.name ?? ""), kind: String(row.kind ?? "") });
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
    registry = row.status === "archived" ? setSiteStatus(next, row.id, "archived") : next;
  }
  for (const id of archivedOrganizations) registry = setOrganizationStatus(registry, id, "archived");
  return registry;
}
