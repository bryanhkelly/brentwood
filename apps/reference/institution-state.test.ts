import assert from "node:assert/strict";
import test from "node:test";
import {
  activeSites,
  authorizeSite,
  createOrganization,
  currentSiteAuthorization,
  createSite,
  initialRegistry,
  organizationErrors,
  institutionAuthority,
  restoreInstitutions,
  revokeSiteAuthorization,
  setOrganizationStatus,
  setSiteStatus,
  siteErrors,
  updateOrganization,
  updateSite,
} from "./institution-state.ts";

const org = { name: "Harbor Learning Collective", kind: "Nonprofit learning organization" };
const site = (organizationId: string, name: string) => ({
  organizationId,
  name,
  kind: "Community venue",
  timezone: "America/Chicago",
});

test("organizations and sites are created independently with validation", () => {
  const seed = initialRegistry();
  assert.deepEqual(organizationErrors(seed, { name: " ", kind: "Unknown" }), {
    name: "Enter the organization name.",
    kind: "Choose an organization type.",
  });
  assert.equal(
    organizationErrors(seed, { ...org, name: "community learning network" }).name,
    "An organization with this name already exists.",
  );
  const one = createOrganization(seed, org, "siteHome");
  const two = createOrganization(one, { ...org, name: "Ridge Academy", kind: "School or academy" }, "siteHome");
  assert.deepEqual(
    two.organizations.slice(-2).map((row) => [row.id, row.name]),
    [
      ["org-1", "Harbor Learning Collective"],
      ["org-2", "Ridge Academy"],
    ],
  );
  assert.equal(createOrganization(two, org, "siteHome"), two, "duplicate organization is rejected");

  const first = createSite(two, site("org-1", "Harbor Main"));
  const second = createSite(first, site("org-1", "Harbor Annex"));
  const other = createSite(second, site("org-2", "Harbor Main"));
  assert.deepEqual(
    activeSites(other, "org-1").map((row) => row.name),
    ["Harbor Main", "Harbor Annex"],
  );
  assert.deepEqual(
    activeSites(other, "org-2").map((row) => row.id),
    ["site-3"],
  );
  assert.equal(createSite(other, site("org-1", "harbor main")), other, "duplicate site name within an organization");
  assert.equal(siteErrors(other, site("missing", "X")).organizationId, "Choose an active organization.");
  assert.equal(siteErrors(other, { ...site("org-1", "Y"), timezone: "Mars" }).timezone, "Choose a time zone.");
  assert.equal(activeSites(other, "community").length, 2, "seeded sites are unaffected");
});

test("sites archive only when not in use, reopen, and persist", () => {
  const created = createSite(createOrganization(initialRegistry(), org, "siteHome"), site("org-1", "Harbor Main"));
  assert.equal(setSiteStatus(created, "site-1", "archived", true), created);
  const archived = setSiteStatus(created, "site-1", "archived");
  assert.equal(archived.sites.at(-1)?.status, "archived");
  assert.equal(activeSites(archived, "org-1").length, 0);
  assert.deepEqual(restoreInstitutions(JSON.parse(JSON.stringify(archived))), archived);
  const reopened = setSiteStatus(archived, "site-1", "active");
  assert.equal(reopened.sites.at(-1)?.status, "active");
  const seededArchive = setSiteStatus(reopened, "east-bay", "archived");
  assert.equal(restoreInstitutions(JSON.parse(JSON.stringify(seededArchive))).sites[1]?.status, "archived");
});

test("restore drops malformed, orphaned and out-of-sequence records", () => {
  const restored = restoreInstitutions({
    organizations: [
      {
        id: "org-1",
        name: "Harbor Learning Collective",
        kind: "Nonprofit learning organization",
        administrator: "siteHome",
      },
      { id: "org-9", name: "Skipped", kind: "School or academy" },
      { id: "evil", name: "Injected", kind: "School or academy" },
    ],
    sites: [
      { id: "site-1", organizationId: "org-1", name: "Harbor Main", kind: "Campus", timezone: "America/Denver" },
      { id: "site-2", organizationId: "org-404", name: "Orphan", kind: "Campus", timezone: "America/Denver" },
    ],
  });
  assert.deepEqual(
    restored.organizations.slice(-1).map((row) => row.id),
    ["org-1"],
  );
  assert.deepEqual(
    restored.sites.map((row) => row.id),
    ["center", "east-bay", "site-1"],
  );
  assert.deepEqual(restoreInstitutions(null), initialRegistry());
});

test("organizations are corrected and archived only when their sites are closed", () => {
  const seed = initialRegistry();
  const two = createOrganization(
    createOrganization(seed, org, "siteHome"),
    { name: "Ridge Academy", kind: "School or academy" },
    "siteHome",
  );
  const withSite = createSite(two, site("org-1", "Harbor Main"));
  assert.equal(
    organizationErrors(withSite, { ...org, name: "ridge academy" }, "org-1").name,
    "An organization with this name already exists.",
  );
  assert.deepEqual(organizationErrors(withSite, org, "org-1"), {}, "an organization keeps its own name");
  assert.equal(updateOrganization(withSite, "org-1", { ...org, name: "Ridge Academy" }), withSite);
  assert.equal(updateOrganization(withSite, "org-1", { ...org, name: "" }), withSite);
  assert.equal(updateOrganization(withSite, "community", { ...org, name: "Renamed" }), withSite, "seeded stays");
  const renamed = updateOrganization(withSite, "org-1", {
    name: " Harbor Learning Cooperative ",
    kind: "School or academy",
  });
  assert.deepEqual(
    renamed.organizations.find((row) => row.id === "org-1"),
    {
      id: "org-1",
      name: "Harbor Learning Cooperative",
      kind: "School or academy",
      status: "active",
      administrator: "siteHome",
    },
  );
  assert.equal(renamed.organizations.find((row) => row.id === "org-2")?.name, "Ridge Academy", "others unchanged");

  assert.equal(setOrganizationStatus(renamed, "org-1", "archived"), renamed, "an active site blocks archive");
  const closed = setSiteStatus(renamed, "site-1", "archived");
  const archived = setOrganizationStatus(closed, "org-1", "archived");
  assert.equal(archived.organizations.find((row) => row.id === "org-1")?.status, "archived");
  assert.equal(setSiteStatus(archived, "site-1", "active"), archived, "sites stay closed in an archived organization");
  assert.equal(createSite(archived, site("org-1", "Harbor Annex")), archived);
  assert.equal(updateOrganization(archived, "org-1", org), archived, "archived records are not corrected");
  assert.deepEqual(restoreInstitutions(JSON.parse(JSON.stringify(archived))), archived);
  const reopened = setOrganizationStatus(archived, "org-1", "active");
  assert.equal(reopened.organizations.find((row) => row.id === "org-1")?.status, "active");
  assert.equal(reopened.sites.find((row) => row.id === "site-1")?.status, "archived", "sites reopen separately");
});

test("sites are renamed within their organization and survive restore", () => {
  const base = createSite(
    createSite(createOrganization(initialRegistry(), org, "siteHome"), site("org-1", "Harbor Main")),
    site("org-1", "Harbor Annex"),
  );
  assert.equal(
    siteErrors(base, { ...site("org-1", "harbor annex") }, "site-1").name,
    "This organization already has a site with this name.",
  );
  assert.equal(updateSite(base, "site-1", { name: "Harbor Annex", kind: "Campus" }), base);
  assert.equal(updateSite(base, "center", { name: "Renamed", kind: "Campus" }), base, "the center is named by launch");
  const renamed = updateSite(base, "site-1", { name: "Harbor Waterfront Campus", kind: "Campus" });
  assert.deepEqual(
    renamed.sites.filter((row) => row.organizationId === "org-1").map((row) => [row.name, row.kind, row.timezone]),
    [
      ["Harbor Waterfront Campus", "Campus", "America/Chicago"],
      ["Harbor Annex", "Community venue", "America/Chicago"],
    ],
  );
  // A seeded site renamed and archived, whose former name a created site then took, restores intact.
  const seeded = setSiteStatus(
    updateSite(renamed, "east-bay", { name: "Bayside Partner Center", kind: "Campus" }),
    "east-bay",
    "archived",
  );
  const reused = createSite(seeded, { ...site("community", "East Bay Learning Center") });
  assert.equal(reused.sites.at(-1)?.id, "site-3");
  assert.deepEqual(restoreInstitutions(JSON.parse(JSON.stringify(reused))), reused);
  assert.equal(
    updateSite(seeded, "east-bay", { name: "Again", kind: "Campus" }),
    seeded,
    "archived sites are not renamed",
  );
});

test("authority derives from establishing actors and active Site leader grants", () => {
  const harbor = createSite(createOrganization(initialRegistry(), org, "siteHome"), site("org-1", "Harbor Main"));
  const registry = createSite(
    createOrganization(harbor, { ...org, name: "Ridge Academy" }, "platform"),
    site("org-2", "Ridge Hall"),
  );
  const grants = [
    { id: "staff-1", email: "lena@harbor.example.org", role: "Site leader", site: "site-1", status: "active" },
    { id: "staff-2", email: "lena@harbor.example.org", role: "Instructor", site: "site-2", status: "active" },
    { id: "staff-3", email: "omar@harbor.example.org", role: "Instructor", site: "site-1", status: "active" },
    { id: "staff-4", email: "ines@harbor.example.org", role: "Site leader", site: "site-1", status: "inactive" },
  ];
  const scope = (actor: Parameters<typeof institutionAuthority>[2]) => {
    const authority = institutionAuthority(registry, grants, actor);
    return registry.organizations.filter((row) => authority.manages(row.id)).map((row) => row.id);
  };
  assert.deepEqual(
    scope({ persona: "siteHome" }),
    ["community", "org-1"],
    "the seeded leader keeps what it established",
  );
  assert.deepEqual(scope({ persona: "registrar" }), []);
  assert.equal(scope({ persona: "platform" }).length, registry.organizations.length);
  assert.deepEqual(scope({ persona: "siteHome", staffId: "staff-1" }), ["org-1"], "a Site leader grant");
  assert.deepEqual(scope({ persona: "siteHome", staffId: "staff-2" }), ["org-1"], "the same person's other record");
  assert.deepEqual(scope({ persona: "siteHome", staffId: "staff-3" }), [], "an Instructor grant manages nothing");
  assert.deepEqual(scope({ persona: "siteHome", staffId: "staff-4" }), [], "inactive access holds no grants");
  assert.equal(
    institutionAuthority(registry, grants, { persona: "siteHome", staffId: "staff-1" }).managesSite("site-3"),
    false,
  );
  assert.equal(
    institutionAuthority(registry, grants, { persona: "siteHome", staffId: "staff-1" }).canCreateOrganization,
    true,
  );
  assert.equal(
    institutionAuthority(registry, grants, { persona: "siteHome", staffId: "staff-3" }).canCreateOrganization,
    false,
  );
  assert.equal(institutionAuthority(registry, grants, { persona: "registrar" }).canCreateOrganization, false);

  const founded = createOrganization(registry, { ...org, name: "Lena Studio" }, "staff-1");
  assert.equal(founded.organizations.at(-1)?.administrator, "staff-1");
  assert.equal(institutionAuthority(founded, grants, { persona: "siteHome" }).manages("org-3"), false);
  assert.equal(
    institutionAuthority(founded, grants, { persona: "siteHome", staffId: "staff-1" }).manages("org-3"),
    true,
  );
  const revoked = grants.map((row) => (row.id === "staff-1" ? { ...row, status: "inactive" } : row));
  assert.equal(
    institutionAuthority(founded, revoked, { persona: "siteHome", staffId: "staff-1" }).manages("org-3"),
    false,
  );
  assert.equal(
    createOrganization(registry, { ...org, name: "Bad" }, "<script>"),
    registry,
    "unknown actor keys are refused",
  );
  assert.deepEqual(restoreInstitutions(JSON.parse(JSON.stringify(founded))), founded);
});

test("sites open under a recorded authorization that can be revoked and granted again", () => {
  const base = createSite(createOrganization(initialRegistry(), org, "siteHome"), site("org-1", "Harbor Main"));
  assert.equal(currentSiteAuthorization(base, "site-1"), undefined);
  assert.equal(currentSiteAuthorization(base, "east-bay")?.reason, "Partner site operating review completed.");
  assert.equal(authorizeSite(base, "site-1", "Ready", "siteHome", "No instructor"), base, "readiness blocks");
  assert.equal(authorizeSite(base, "site-1", "  ", "siteHome", null), base, "a reason is required");
  assert.equal(authorizeSite(base, "center", "Ready", "siteHome", null), base, "the center opens through its launch");
  assert.equal(authorizeSite(base, "site-1", "Ready", "<x>", null), base);
  const open = authorizeSite(base, "site-1", " Instructor active and rooms confirmed ", "siteHome", null);
  assert.deepEqual(currentSiteAuthorization(open, "site-1"), {
    id: 1,
    actorKey: "siteHome",
    reason: "Instructor active and rooms confirmed",
  });
  assert.equal(authorizeSite(open, "site-1", "Again", "siteHome", null), open, "already authorized");
  assert.equal(revokeSiteAuthorization(open, "site-1", "", "staff-2"), open);
  const revoked = revokeSiteAuthorization(open, "site-1", "Fire inspection pending", "staff-2");
  assert.equal(currentSiteAuthorization(revoked, "site-1"), undefined);
  assert.deepEqual(revoked.sites.at(-1)?.authorizations?.[0]?.revoked, {
    actorKey: "staff-2",
    reason: "Fire inspection pending",
  });
  const again = authorizeSite(revoked, "site-1", "Inspection passed", "siteHome", null);
  assert.deepEqual(
    again.sites.at(-1)?.authorizations?.map((row) => [row.id, Boolean(row.revoked)]),
    [
      [1, true],
      [2, false],
    ],
  );
  assert.deepEqual(restoreInstitutions(JSON.parse(JSON.stringify(again))), again);
  const seededRevoked = revokeSiteAuthorization(again, "east-bay", "Partnership paused", "siteHome");
  assert.deepEqual(restoreInstitutions(JSON.parse(JSON.stringify(seededRevoked))), seededRevoked);
  // A history whose earlier entry is not revoked, or with a gap in ids, is not restored.
  const broken = JSON.parse(JSON.stringify(again));
  broken.sites.at(-1).authorizations[0].revoked = undefined;
  assert.equal(restoreInstitutions(broken).sites.at(-1)?.authorizations, undefined);
});

test("site capabilities derive from each grant's role and site", () => {
  const harbor = createSite(
    createSite(createOrganization(initialRegistry(), org, "siteHome"), site("org-1", "Harbor Main")),
    site("org-1", "Harbor Annex"),
  );
  const grants = [
    { id: "staff-1", email: "noor@harbor.example.org", role: "Registrar", site: "site-1", status: "active" },
    { id: "staff-2", email: "priya@harbor.example.org", role: "Instructor", site: "site-1", status: "active" },
    { id: "staff-3", email: "lena@harbor.example.org", role: "Site leader", site: "site-2", status: "active" },
    { id: "staff-4", email: "ola@harbor.example.org", role: "Registrar", site: "site-2", status: "inactive" },
  ];
  const can = (actor: Parameters<typeof institutionAuthority>[2], siteId: string) =>
    (["administer", "register", "instruct"] as const).filter((capability) =>
      institutionAuthority(harbor, grants, actor).can(siteId, capability),
    );
  assert.deepEqual(can({ persona: "registrar", staffId: "staff-1" }, "site-1"), ["register"]);
  assert.deepEqual(can({ persona: "registrar", staffId: "staff-1" }, "site-2"), [], "only at the grant's site");
  assert.deepEqual(can({ persona: "teaching", staffId: "staff-2" }, "site-1"), ["instruct"]);
  assert.deepEqual(
    can({ persona: "siteHome", staffId: "staff-3" }, "site-1"),
    ["administer", "register"],
    "a Site leader administers every site of the organization",
  );
  assert.deepEqual(can({ persona: "registrar", staffId: "staff-4" }, "site-2"), [], "inactive access holds nothing");
  // Seeded personas hold the community's seeded grants; the seeded site leader also administers what it founded.
  assert.deepEqual(can({ persona: "registrar" }, "east-bay"), ["register"]);
  assert.deepEqual(can({ persona: "registrar" }, "site-1"), []);
  assert.deepEqual(can({ persona: "teaching" }, "center"), ["instruct"]);
  assert.deepEqual(can({ persona: "teaching" }, "site-1"), []);
  assert.deepEqual(can({ persona: "siteHome" }, "site-1"), ["administer", "register"]);
  assert.deepEqual(can({ persona: "platform" }, "site-2"), ["administer", "register"]);
  assert.deepEqual(can({ persona: "registrar", staffId: "staff-1" }, "missing"), []);
});
