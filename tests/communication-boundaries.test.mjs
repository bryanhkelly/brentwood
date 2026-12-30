import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8").replaceAll("\r\n", "\n");

function missingCanonicalReuse(source, required) {
  return required.filter((token) => !source.includes(token));
}

function serviceBoundaryViolations(sourceText, file = "fixture.tsx") {
  const source = ts.createSourceFile(file, sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const violations = [];
  const forbiddenGlobals = new Set([
    "fetch",
    "WebSocket",
    "XMLHttpRequest",
    "EventSource",
    "sendBeacon",
    "localStorage",
    "sessionStorage",
    "indexedDB",
    "caches",
  ]);
  const forbiddenImport = /(?:^|\/)(?:api|auth|services?|storage|transport)(?:\/|$)/;
  function visit(node) {
    if (ts.isIdentifier(node) && forbiddenGlobals.has(node.text)) violations.push(node.text);
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier) &&
      forbiddenImport.test(node.moduleSpecifier.text)
    ) {
      violations.push(node.moduleSpecifier.text);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return violations;
}

test("canonical communication surfaces reuse the existing composition owners", () => {
  const fields =
    read("src/components/workspace/communication-fields.tsx") +
    read("src/components/workspace/communication-composer-content.tsx");
  const pages = read("src/components/workspace/communications-pages.tsx");
  const stories = read("src/components/workspace/communication-fields.stories.tsx");
  assert.deepEqual(
    missingCanonicalReuse(fields, ["<FormattedTextField", "<RichContentViewer", "AttachmentCollection"]),
    [],
  );
  assert.deepEqual(
    missingCanonicalReuse(pages, ["<MasterDetailWorkspace", "<ConversationThread", "<MessageComposer"]),
    [],
  );
  assert.deepEqual(missingCanonicalReuse(stories, ["<FileUploader"]), []);
});

test("canonical reuse checks reject a competing rich renderer or split pane", () => {
  assert.deepEqual(missingCanonicalReuse("<MessageComposer /><ConversationThread />", ["<MasterDetailWorkspace"]), [
    "<MasterDetailWorkspace",
  ]);
  assert.deepEqual(missingCanonicalReuse("<div>{message.content}</div>", ["<RichContentViewer"]), [
    "<RichContentViewer",
  ]);
});

test("library communication components have no transport, persistence, authorization or service imports", () => {
  const files = [
    "src/components/workspace/communication-fields.tsx",
    "src/components/workspace/communication-fields-content.tsx",
    "src/components/workspace/communication-composer-content.tsx",
    "src/components/workspace/communications-pages.tsx",
    "src/components/workspace/formatted-message.ts",
    "src/components/workspace/formatted-text-dom.ts",
    "src/components/workspace/formatted-text-editor.tsx",
    "src/components/workspace/formatted-text-field.tsx",
    "src/components/workspace/rich-content-model.ts",
    "src/components/workspace/rich-content.tsx",
  ];
  for (const file of files) assert.deepEqual(serviceBoundaryViolations(read(file), file), [], file);
});

test("service boundary checks reject network, browser storage and service modules", () => {
  const violations = serviceBoundaryViolations(`
    import { send } from "./services/messages";
    fetch("/messages");
    localStorage.setItem("draft", "example");
    new WebSocket("wss://example.invalid");
  `);
  assert.deepEqual(violations, ["./services/messages", "fetch", "localStorage", "WebSocket"]);
});

function hasLabeledComposer(sourceText, label) {
  const source = ts.createSourceFile("reference.tsx", sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let found = false;
  function visit(node) {
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      ts.isIdentifier(node.tagName) &&
      node.tagName.text === "MessageComposer"
    ) {
      found ||= node.attributes.properties.some(
        (attribute) =>
          ts.isJsxAttribute(attribute) &&
          ts.isIdentifier(attribute.name) &&
          attribute.name.text === "label" &&
          attribute.initializer &&
          ts.isStringLiteral(attribute.initializer) &&
          attribute.initializer.text === label,
      );
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return found;
}

test("composer boundary is independent of formatting and rejects competing elements", () => {
  assert.ok(hasLabeledComposer('<MessageComposer label="New conversation" />', "New conversation"));
  assert.ok(hasLabeledComposer('<MessageComposer\n  label="New conversation" />', "New conversation"));
  assert.ok(!hasLabeledComposer('<OtherComposer label="New conversation" />', "New conversation"));
  assert.ok(!hasLabeledComposer('<MessageComposer label="Reply" />', "New conversation"));
});

test("reference composition uses canonical drawers, composers and formatted discussions", () => {
  const shared = read("apps/reference/shared.tsx").replaceAll("\r\n", "\n");
  const discussions = read("apps/reference/class-discussion-threads.tsx");
  assert.ok(shared.includes("<Drawer"));
  assert.ok(hasLabeledComposer(shared, "New conversation"));
  assert.ok(!shared.includes("<ActionDialog"));
  assert.ok(!shared.includes("value={newDraft.body}"));
  assert.ok(discussions.includes("<DiscussionPanel"));
  assert.match(discussions, /composition[=:]\s*"formatted"/);
});
