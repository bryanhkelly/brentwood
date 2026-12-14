import assert from "node:assert/strict";
import test from "node:test";
import {
  activeSites,
  createOrganization,
  createSite,
  initialRegistry,
  organizationErrors,
  restoreInstitutions,
  setSiteStatus,
  siteErrors,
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
  const one = createOrganization(seed, org);
  const two = createOrganization(one, { ...org, name: "Ridge Academy", kind: "School or academy" });
  assert.deepEqual(
    two.organizations.slice(-2).map((row) => [row.id, row.name]),
    [
      ["org-1", "Harbor Learning Collective"],
      ["org-2", "Ridge Academy"],
    ],
  );
  assert.equal(createOrganization(two, org), two, "duplicate organization is rejected");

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
  const created = createSite(createOrganization(initialRegistry(), org), site("org-1", "Harbor Main"));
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
      { id: "org-1", name: "Harbor Learning Collective", kind: "Nonprofit learning organization" },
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
