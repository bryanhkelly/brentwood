import assert from "node:assert/strict";
import test from "node:test";
import ts from "typescript";
import { checkInternalConsolidationPractices } from "../scripts/internal-consolidation.mjs";

function inspect(code, file = "src/components/fixture.tsx") {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const violations = [];
  checkInternalConsolidationPractices(source, file, (...args) => violations.push(args));
  return violations;
}

test("canonical listbox navigation and layering are allowed together", () => {
  assert.deepEqual(
    inspect(`function Field() {
      const nav = useListboxNavigation(items, id, open);
      syncListboxLayer({ open, anchor, popup, onClose: close });
      return <ul role="listbox" />;
    }`),
    [],
  );
});

test("a text-entry listbox cannot reimplement its layer lifecycle", () => {
  const violations = inspect(`function Field() {
    const nav = useListboxNavigation(items, id, open);
    trackFloating(anchor, popup, place);
    onOutsideInteraction(document, nodes, close);
    return <ul role="listbox" />;
  }`);
  assert.equal(violations.length, 2);
  assert.equal(violations[0][2], "Text-entry listboxes must compose canonical syncListboxLayer");
  assert.equal(violations[1][2], "Competing listbox positioning or outside-dismissal implementation");
});

test("anchored overlays without listbox navigation retain their existing foundations", () => {
  assert.deepEqual(inspect(`trackFloating(anchor, popup, place); onOutsideInteraction(document, nodes, close);`), []);
});

test("both localization contracts delegate to the shared merge algorithm", () => {
  assert.deepEqual(
    inspect(`function mergeCoreStrings(overrides) { return mergeStringOverrides(core, overrides); }
      function mergeStrings(overrides) { return mergeStringOverrides(all, overrides); }`),
    [],
  );
});

test("cataloged capabilities allow owners and reject competing function and arrow implementations", () => {
  assert.deepEqual(
    inspect(
      `export function mergeStringOverrides(defaults, overrides) { return { ...defaults, ...overrides }; }`,
      "src/components/ui/core-context.ts",
    ),
    [],
  );
  assert.deepEqual(
    inspect(
      `export const syncListboxLayer = () => { showLayer(popup); };
       export function useListboxNavigation() { return null; }`,
      "src/components/ui/listbox.ts",
    ),
    [],
  );
  const violations =
    inspect(`function mergeStringOverrides(defaults, overrides) { return { ...defaults, ...overrides }; }
    const syncListboxLayer = () => { showLayer(popup); };`);
  assert.equal(violations.length, 2);
  assert.deepEqual(new Set(violations.map(([, name]) => name)), new Set(["mergeStringOverrides", "syncListboxLayer"]));
});

test("competing localization merge implementations are rejected", () => {
  const violations = inspect(`function mergeStrings(overrides) {
    const merged = { ...defaults };
    for (const [key, value] of Object.entries(overrides)) merged[key] = value;
    return merged;
  }`);
  assert.equal(violations.length, 1);
  assert.equal(violations[0][2], "Localization overrides must delegate to mergeStringOverrides");
});
