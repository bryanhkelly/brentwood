import assert from "node:assert/strict";
import test from "node:test";
import ts from "typescript";
import { checkHeaderProps } from "../scripts/header-prop-boundaries.mjs";

function inspect(code, file = "fixture.tsx") {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const violations = [];
  checkHeaderProps(source, file, (...args) => violations.push(args));
  return violations;
}

test("semantic header and legitimate card props remain allowed", () => {
  assert.deepEqual(
    inspect('<RecordHeader title="Course" coverEditorial="Learn" />; <EntityCard eyebrow="Course" />;'),
    [],
  );
});

test("obsolete header props cannot return through direct or aliased components", () => {
  assert.equal(
    inspect(
      'import { PageHeader as Heading } from "./page-frame"; const Alias = Heading; <Alias eyebrow="Old" />; <RecordHeader eyebrow="Old" />;',
    ).length,
    2,
  );
});

test("consumers cannot independently render private header anatomy", () => {
  assert.equal(inspect('<div data-record-cover="" />; <div data-header-actions="" />;').length, 2);
  assert.deepEqual(inspect('<div data-record-cover="" />;', "src/components/workspace/record-layout.tsx"), []);
});
