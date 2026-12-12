import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";
import { checkOverlayOwners, checkOverlayPractices } from "../scripts/overlay-boundaries.mjs";

function findings(content, file = "src/components/workspace/example.tsx") {
  const violations = [];
  checkOverlayPractices(
    ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX),
    file,
    (from, to, reason) => violations.push({ from, to, reason }),
  );
  return violations;
}

test("accepts canonical structured overlays", () => {
  assert.deepEqual(
    findings(`import { Modal } from "../ui/modal";
export const Example = () => <Modal open title="Review" description="Check the record" footer={<button>Done</button>} />;
`),
    [],
  );
  assert.deepEqual(findings(`<dialog aria-label="Example" />`, "src/components/ui/modal-frame.tsx"), []);
});

test("rejects obsolete Modal props and presentation overrides", () => {
  const violations = findings(`<Modal open label="Review" className="max-w-none" labelledBy="custom" />`);
  assert.deepEqual(violations.map((violation) => violation.to).sort(), [
    "Modal className",
    "Modal label",
    "Modal labelledBy",
  ]);
});

test("rejects removed ContextTray and internal ModalFrame consumers", () => {
  const violations = findings(`import { ContextTray } from "./context-tray";
import { ModalFrame } from "../ui/modal";
export const Example = () => <ContextTray title="Edit" />;`);
  assert.equal(violations.length, 3);
  assert.match(violations.map((violation) => violation.reason).join("\n"), /removed/);
});

test("rejects competing native dialog and popover implementations", () => {
  const violations = findings(`export const Example = () => <><dialog open /><div popover="auto" /></>;`);
  assert.deepEqual(
    violations.map((violation) => violation.to),
    ["dialog", "popover"],
  );
});

test("requires all canonical overlay and dock owners to remain connected", () => {
  const violations = [];
  checkOverlayOwners(
    (file) => readFileSync(file, "utf8"),
    (...violation) => violations.push(violation),
  );
  assert.deepEqual(violations, []);
  const missing = [];
  checkOverlayOwners(
    () => "",
    (...violation) => missing.push(violation),
  );
  assert.equal(missing.length, 7);
});
