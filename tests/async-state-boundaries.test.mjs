import assert from "node:assert/strict";
import test from "node:test";
import ts from "typescript";
import { checkAsyncStateProps } from "../scripts/async-state-boundaries.mjs";

function inspect(code, file = "apps/reference/fixture.tsx") {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const violations = [];
  checkAsyncStateProps(source, file, (...args) => violations.push(args));
  return violations;
}

test("canonical async-state contracts and retained content are allowed", () => {
  assert.deepEqual(
    inspect(`<>
      <QueryState state={{ kind: "loading", skeleton: "list" }} />
      <QueryState state={{ kind: "ready", retained: { kind: "stale", detail: "Last confirmed response." } }}>
        <p>Retained content</p>
      </QueryState>
      <DirectoryTable state={{ kind: "ready", isEmpty: true }} />
      <EmptyState kind="first-use" presentation="page" />
      <Skeleton kind="record" label="Loading record…" />
    </>`),
    [],
  );
});

test("removed QueryState props are rejected directly and through nested spreads", () => {
  const violations = inspect(
    'const old = { restricted: "Denied" }; const props = { ...old, ["isEmpty"]: true }; <QueryState loading error="Failed" retained={retained} {...props} />;',
  );
  assert.equal(violations.length, 5);
  assert.deepEqual(
    new Set(violations.map(([, , reason]) => reason.split(": ").at(-1))),
    new Set(["restricted", "loading", "error", "isEmpty", "retained"]),
  );
});

test("removed DirectoryTable props are rejected through aliases and namespaces", () => {
  const violations = inspect(
    'import { DirectoryTable as Records } from "@becomuna/brentwood"; import * as BW from "@becomuna/brentwood"; const Alias = Records; <Alias loading />; <BW.DirectoryTable restricted error="Failed" />;',
  );
  assert.equal(violations.length, 3);
});

test("EmptyState and Skeleton presentation overrides cannot return through spreads", () => {
  const violations = inspect(
    'const base = { className: "border" }; const props = { ...base }; <EmptyState {...(true ? props : {})} />; <Skeleton className="p-4" />;',
  );
  assert.equal(violations.length, 2);
});

test("one-off pulse placeholders are rejected outside the canonical Skeleton", () => {
  const violations = inspect('const rows = "animate-pulse bg-muted"; <div className="animate-pulse" />;');
  assert.equal(violations.length, 2);
  assert.ok(violations.every(([, name]) => name === "Skeleton"));
});

test("the canonical Skeleton owns reduced-motion pulse treatment", () => {
  assert.deepEqual(
    inspect('const line = "animate-pulse motion-reduce:animate-none";', "src/components/ui/skeleton.tsx"),
    [],
  );
});
