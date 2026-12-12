import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import ts from "typescript";
import { migrateSource } from "../scripts/migrate-brentwood-names.mjs";

function migrate(content) {
  const dir = mkdtempSync(join(tmpdir(), "brentwood-names-"));
  const path = join(dir, "example.tsx");
  try {
    writeFileSync(path, content);
    const program = ts.createProgram([path], { noResolve: true, noLib: true, jsx: ts.JsxEmit.Preserve });
    return migrateSource(program.getSourceFile(path), program.getTypeChecker());
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("migrates actual imported bindings and JSX without rewriting strings or unrelated properties", () => {
  const before = `import { WorkspacePanel, type ActionState } from "@becomuna/brentwood";
const state: ActionState = { kind: "ready" };
const object = { WorkspacePanel };
const label = "WorkspacePanel";
const result = <WorkspacePanel title={label} />;
function unrelated(WorkspacePanel: string) { return WorkspacePanel; }
export { WorkspacePanel };
`;
  const result = migrate(before);
  assert.equal(
    result.content,
    `import { Panel, type SaveState } from "@becomuna/brentwood";
const state: SaveState = { kind: "ready" };
const object = { WorkspacePanel: Panel };
const label = "WorkspacePanel";
const result = <Panel title={label} />;
function unrelated(WorkspacePanel: string) { return WorkspacePanel; }
export { Panel as WorkspacePanel };
`,
  );
  assert.equal(migrate(result.content).edits, 0);
});

test("preserves explicit aliases and avoids local name collisions", () => {
  const before = `import { PersonMark as Identity, WorkspacePanel } from "@becomuna/brentwood";
const Panel = "local";
const result = <WorkspacePanel><Identity name={Panel} /></WorkspacePanel>;
`;
  const result = migrate(before);
  assert.equal(
    result.content,
    before.replace("PersonMark as Identity, WorkspacePanel", "Avatar as Identity, Panel as WorkspacePanel"),
  );
  assert.equal(migrate(result.content).edits, 0);
});

test("migrates namespace and direct re-export names while preserving external export names", () => {
  const before = `import * as bw from "@becomuna/brentwood";
const a = bw.WorkspacePanel;
const b = bw["StatCard"];
type Props = bw.StatCardProps;
export { RecordedTime } from "@becomuna/brentwood";
`;
  const result = migrate(before);
  assert.equal(
    result.content,
    `import * as bw from "@becomuna/brentwood";
const a = bw.Panel;
const b = bw["MetricCard"];
type Props = bw.MetricCardProps;
export { Timestamp as RecordedTime } from "@becomuna/brentwood";
`,
  );
  assert.equal(migrate(result.content).edits, 0);
});
