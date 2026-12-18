import assert from "node:assert/strict";
import test from "node:test";
import { packageRenders, referencePageCoverageFailures, routedPageIds } from "./reference-page-coverage.mjs";

const page = { id: "personal.calendar", productionExport: "PersonalCalendarPage" };

test("finds package page exports rendered under an alias", () => {
  const text = `import { PersonalCalendarPage as View, type X } from "@becomuna/brentwood";\nexport const A = () => <View />;`;
  assert.deepEqual([...packageRenders("a.tsx", text)], ["PersonalCalendarPage"]);
  assert.deepEqual(
    [...packageRenders("b.tsx", `import type { PersonalCalendarPage } from "@becomuna/brentwood";`)],
    [],
  );
});

test("reads route catalog ids", () => {
  assert.deepEqual(
    [...routedPageIds(`a: { path: "/me/calendar", catalogId: "personal.calendar" }`)],
    ["personal.calendar"],
  );
});

test("requires each production page to be routed and rendered", () => {
  const base = { pages: [page], rendered: new Set(), routed: new Set(), exemptions: {} };
  assert.match(referencePageCoverageFailures(base)[0], /never renders PersonalCalendarPage or declares a route/);
  assert.deepEqual(referencePageCoverageFailures({ ...base, exemptions: { "personal.calendar": "Pending." } }), []);
  const covered = { ...base, rendered: new Set(["PersonalCalendarPage"]), routed: new Set(["personal.calendar"]) };
  assert.deepEqual(referencePageCoverageFailures(covered), []);
  assert.match(
    referencePageCoverageFailures({ ...covered, exemptions: { "personal.calendar": "x" } })[0],
    /remove its exemption/,
  );
  assert.match(
    referencePageCoverageFailures({ ...base, exemptions: { nope: "x", "personal.calendar": "" } }).join(),
    /names no catalog page.*needs a reason|needs a reason.*names no catalog page/s,
  );
});
