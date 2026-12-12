import assert from "node:assert/strict";
import test from "node:test";
import ts from "typescript";
import { checkDiscoveryPractices } from "../scripts/discovery-boundaries.mjs";

function inspect(code, file = "apps/reference/learning-discovery.tsx") {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const violations = [];
  checkDiscoveryPractices(source, file, (...args) => violations.push(args));
  return violations;
}

test("canonical discovery delegation and intentional editorial navigation are allowed", () => {
  assert.deepEqual(
    inspect(
      `function LearningDiscovery() {
        return <DiscoveryCollection title="Discover"><EntityCard title="Class" /></DiscoveryCollection>;
      }
      const feature = <EditorialFeature items={items} />;`,
    ),
    [],
  );
});

test("retired editorial contracts are rejected", () => {
  const found = inspect(
    `const item: DashboardBannerItem = value; const view = <RotatingDashboardBanner items={items} />;`,
  );
  assert.equal(found.length, 2);
  assert.match(found[0][2], /EditorialFeature/);
});

test("duplicate discovery presentation and automatic discovery rotation are rejected", () => {
  const found = inspect(
    `function LearningDiscovery() { return <Panel title="Discover">{cards}</Panel>; }
     const feature = <EditorialFeature autoAdvance items={items} />;`,
  );
  assert.equal(found.length, 2);
  assert.match(found[0][2], /DiscoveryCollection/);
  assert.match(found[1][2], /never automatic rotation/);
});
