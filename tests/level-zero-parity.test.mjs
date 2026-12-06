import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { compareLevelZero } from "../scripts/level-zero-parity.mjs";

const baseline = JSON.parse(readFileSync(new URL("../docs/level-0/can-os-routes.json", import.meta.url), "utf8"));

test("Level 0 pins the complete legacy source route inventory", () => {
  assert.equal(baseline.revision, "e8a513cded5e3140551f92e2ef464444b49f3324");
  assert.equal(baseline.routeFiles.length, 196);
  assert.equal(new Set(baseline.routeFiles.map((route) => route.path)).size, 196);
  for (const route of baseline.routeFiles) {
    assert.match(route.path, /^src\/routes\//);
    assert.match(route.sha, /^[a-f0-9]{40}$/);
  }
});

test("mapping coverage does not imply experience acceptance", () => {
  const catalog = {
    pages: [{ id: "account", acceptance: "not-verified" }],
    legacyRoutes: baseline.routeFiles.map(({ path }) => ({
      path,
      disposition: "mapped-candidate",
      pageIds: ["account"],
    })),
  };
  const report = compareLevelZero(baseline, catalog);
  assert.equal(report.mapped, 196);
  assert.equal(report.unresolved.length, 196);
  assert.equal(report.acceptedPages, 0);
  assert.deepEqual(report.missing, []);
  catalog.legacyRoutes.pop();
  catalog.legacyRoutes.push({ path: "unexpected", pageIds: ["missing"] });
  catalog.legacyRoutes.push(catalog.legacyRoutes[0]);
  const invalid = compareLevelZero(baseline, catalog);
  assert.equal(invalid.missing.length, 1);
  assert.deepEqual(invalid.unexpected, ["unexpected"]);
  assert.equal(invalid.duplicates.length, 1);
  assert.equal(invalid.unknownPageIds.length, 1);
});

test("canonical catalog reconciles every pinned source route", () => {
  const catalog = JSON.parse(readFileSync(new URL("../docs/product/page-catalog.json", import.meta.url), "utf8"));
  const report = compareLevelZero(baseline, catalog);
  assert.equal(report.mapped, 196);
  assert.deepEqual(report.missing, []);
  assert.deepEqual(report.unexpected, []);
  assert.deepEqual(report.duplicates, []);
  assert.deepEqual(report.unknownPageIds, []);
  const registration = catalog.legacyRoutes.find((route) => route.path === "src/routes/access.register.tsx");
  assert.deepEqual(registration.pageIds, ["shared.account"]);
});
