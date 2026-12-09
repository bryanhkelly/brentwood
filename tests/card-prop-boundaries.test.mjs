import assert from "node:assert/strict";
import test from "node:test";
import ts from "typescript";
import { checkCardProps } from "../scripts/card-prop-boundaries.mjs";

function inspect(code) {
  const source = ts.createSourceFile("fixture.tsx", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const violations = [];
  checkCardProps(source, "fixture.tsx", (file, name, reason) => violations.push({ file, name, reason }));
  return violations;
}

test("canonical semantic card props are allowed", () => {
  assert.deepEqual(
    inspect(
      'import { PersonCard as Person } from "@becomuna/brentwood"; const props = { name: "Jordan" }; <Person {...props} size="lg" />;',
    ),
    [],
  );
});

test("direct and aliased presentation overrides are rejected", () => {
  const violations = inspect(
    'import { EntityCard as Entry } from "@becomuna/brentwood"; const Alias = Entry; <Alias className="custom" />; <EntityCard density="compact" />;',
  );
  assert.equal(violations.length, 2);
});

test("namespace and chained aliases are rejected", () => {
  assert.equal(
    inspect(
      'import * as BW from "@becomuna/brentwood"; const A = B; const B = BW.PersonCard; <A style={{}} />; <BW.CardCollection presentation="custom" />;',
    ).length,
    2,
  );
});

test("nested and conditional spread props cannot hide obsolete contracts", () => {
  const violations = inspect(
    'const base = { ["coverPresentation"]: "old" }; const props = { ...base, title: "Record" }; <EntityCard {...(true ? props : { density: "compact" })} />;',
  );
  assert.equal(violations.length, 2);
  assert.ok(violations.some(({ reason }) => reason.endsWith("coverPresentation")));
  assert.ok(violations.some(({ reason }) => reason.endsWith("density")));
});

test("removed renderLink is rejected and unresolved spreads are reported for review", () => {
  const source = ts.createSourceFile(
    "fixture.tsx",
    "<EntityCard renderLink={makeLink} {...externalProps} />;",
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const violations = [];
  const candidates = [];
  checkCardProps(
    source,
    "fixture.tsx",
    (...args) => violations.push(args),
    (candidate) => candidates.push(candidate),
  );
  assert.equal(violations.length, 1);
  assert.equal(candidates.length, 1);
  assert.equal(candidates[0].line, 1);
});

test("raw collection geometry and specialized card overrides are rejected", () => {
  const violations = inspect(
    '<div data-card-collection="md" />; <SelectionCard className="custom" />; <DashboardMediaTile style={{}} />;',
  );
  assert.equal(violations.length, 3);
  assert.ok(violations.some(({ reason }) => reason.includes("geometry belongs to CardCollection")));
});
