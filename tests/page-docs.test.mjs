import test from "node:test";
import assert from "node:assert/strict";
import { validate } from "../scripts/check-page-docs.mjs";

const catalog = () => ({
  pages: [
    {
      id: "learner.class",
      section: "07 Product pages/Learner/Class",
      generation: "engineered",
      surface: { kind: "page" },
      legacySources: [],
      routes: [],
    },
  ],
  routes: [],
  legacyRoutes: [],
});
const state = () => ({ work: [{ id: "P", status: "queued", spec: "work/P.md", dependsOn: [] }] });

test("valid catalog and queued work", () => assert.deepEqual(validate(catalog(), state()), []));
test("reject duplicate page IDs and sections", () => {
  const c = catalog();
  c.pages.push({ ...c.pages[0] });
  assert.ok(validate(c, state()).some((error) => error.startsWith("Duplicate page:")));
});
test("reject unmapped route and invalid legacy reference", () => {
  const c = catalog();
  c.routes.push({ source: "main", path: "/x", component: "Page", disposition: "unmapped-review" });
  c.legacyRoutes.push({ path: "legacy", disposition: "mapped-candidate", pageIds: ["missing"] });
  const errors = validate(c, state());
  assert.ok(errors.some((error) => error.startsWith("Unassigned application route")));
  assert.ok(errors.some((error) => error.startsWith("Invalid legacy mapping")));
});
test("reject ownership gaps and dependency cycles", () => {
  const s = state();
  s.work[0].status = "in-progress";
  s.work[0].dependsOn = ["P"];
  const errors = validate(catalog(), s);
  assert.ok(errors.some((error) => error.startsWith("Missing owner")));
  assert.ok(errors.some((error) => error.startsWith("Work dependency cycle")));
});

test("require a complete surface classification and valid contextual parent", () => {
  const c = catalog();
  delete c.pages[0].surface;
  assert.ok(validate(c, state()).some((error) => error.startsWith("Missing or invalid surface classification:")));
  c.pages[0].surface = { kind: "contextual", parentPageId: "missing" };
  assert.ok(validate(c, state()).some((error) => error.startsWith("Invalid contextual parent:")));
});

test("consolidation assignments require valid unique intake entries and briefs", () => {
  const s = state();
  s.initiative = "v1-design-system-consolidation";
  assert.ok(validate(catalog(), s).some((error) => error.startsWith("Invalid or missing intake entry")));
  s.work[0].intake = "intake/p/README.md";
  assert.deepEqual(validate(catalog(), s), []);
  const missing = validate(catalog(), s, (path) => !path.endsWith("EXECUTION-BRIEF.md"));
  assert.ok(missing.some((error) => error.startsWith("Missing intake brief")));
  s.work.push({ id: "Q", status: "queued", spec: "work/Q.md", dependsOn: [], intake: s.work[0].intake });
  assert.ok(validate(catalog(), s).some((error) => error.startsWith("Duplicate intake entry")));
  s.work[1].intake = "intake/../README.md";
  assert.ok(validate(catalog(), s).some((error) => error.startsWith("Invalid or missing intake entry")));
});

test("page source adoption evidence must be revision-pinned and explicit", () => {
  const c = catalog();
  c.sources = { becomunaPageCompositions: "a".repeat(40) };
  assert.ok(validate(c, state()).some((error) => error.startsWith("Invalid source adoption evidence:")));
  c.pages[0].sourceAdoption = { status: "canonical-export-match", becomunaPageFiles: ["learner-class-page.tsx"] };
  assert.deepEqual(validate(c, state()), []);
  c.pages[0].sourceAdoption.becomunaPageFiles = [];
  assert.ok(validate(c, state()).some((error) => error.startsWith("Invalid source adoption evidence:")));
  c.pages[0].sourceAdoption.status = "no-exact-export-match";
  assert.ok(validate(c, state()).some((error) => error.startsWith("Missing or invalid semantic source disposition:")));
  c.pages[0].sourceAdoption.semanticDisposition = {
    kind: "contextual",
    relatedPageFiles: ["calendar-page.tsx"],
    reason: "Owned by the calendar.",
  };
  assert.deepEqual(validate(c, state()), []);
  c.pages[0].sourceAdoption.semanticDisposition.relatedPageFiles = ["../calendar.tsx"];
  assert.ok(validate(c, state()).some((error) => error.startsWith("Missing or invalid semantic source disposition:")));
});
