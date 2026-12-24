import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
import { createReferenceStorage } from "./reference-storage.ts";
import { createReferenceSession } from "./reference-session.ts";

function memoryStorage() {
  const values: Record<string, string> = {};
  return Object.defineProperties(values, {
    getItem: { value: (key: string) => values[key] ?? null },
    setItem: {
      value: (key: string, value: string) => {
        values[key] = value;
      },
    },
    removeItem: {
      value: (key: string) => {
        delete values[key];
      },
    },
  }) as unknown as Pick<Storage, "getItem" | "setItem" | "removeItem">;
}

test("reference storage preserves keys and isolates local and session data", () => {
  const local = memoryStorage();
  const session = memoryStorage();
  const storage = createReferenceStorage(
    () => local,
    () => session,
  );
  const key = "brentwood-reference:example";
  assert.equal(storage.local.getItem(key), null);
  storage.local.setItem(key, "saved");
  storage.session.setItem(key, "session");
  assert.equal(storage.local.getItem(key), "saved");
  assert.equal(storage.session.getItem(key), "session");
  assert.deepEqual(storage.local.keys(), [key]);
  storage.local.removeItem(key);
  assert.equal(storage.local.getItem(key), null);
  assert.equal(storage.session.getItem(key), "session");
});

test("storage access stays lazy and failures reach the owning workflow", () => {
  const blocked = new Error("Storage blocked");
  const storage = createReferenceStorage(
    () => {
      throw blocked;
    },
    () => memoryStorage(),
  );
  assert.throws(() => storage.local.getItem("key"), blocked);
  assert.throws(() => storage.local.setItem("key", "value"), blocked);
  assert.throws(() => storage.local.removeItem("key"), blocked);
  assert.throws(() => storage.local.keys(), blocked);
  assert.equal(storage.session.getItem("key"), null);
});

test("reference application code reaches browser storage only through its private port", () => {
  const root = new URL("./", import.meta.url);
  const violations: string[] = [];
  for (const file of readdirSync(root, { recursive: true }).map(String)) {
    if (file.split(/[\\/]/).some((part) => ["dist", "node_modules", ".wrangler"].includes(part))) continue;
    if (!/\.tsx?$/.test(file) || /\.test\.tsx?$/.test(file) || file === "reference-storage.ts") continue;
    const source = ts.createSourceFile(file, readFileSync(new URL(file, root), "utf8"), ts.ScriptTarget.Latest, true);
    function visit(node: ts.Node) {
      if (ts.isIdentifier(node) && ["localStorage", "sessionStorage"].includes(node.text)) {
        const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
        violations.push(file + ":" + line + " " + node.text);
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
  assert.deepEqual(violations, []);
});

test("synthetic session keeps legacy keys and actor selections", () => {
  const storage = memoryStorage();
  const session = createReferenceSession(storage);
  assert.equal(session.isActive(), false);
  assert.equal(session.readPersona(), null);
  assert.equal(session.id(), null);
  session.start("adult");
  const sessionId = session.id();
  assert.match(sessionId!, /^session-/);
  assert.equal(createReferenceSession(storage).id(), sessionId);
  assert.equal(session.isActive(), true);
  assert.equal(storage.getItem("brentwood-reference:active-session"), "active");
  assert.equal(session.readPersona(), "adult");
  session.writeLearner("learner-1");
  session.writeStaff("staff-2");
  assert.equal(session.readLearner(), "learner-1");
  assert.equal(session.readStaff(), "staff-2");
  session.writeLearner(null);
  session.writeStaff(null);
  assert.equal(session.readLearner(), null);
  assert.equal(session.readStaff(), null);
  session.writePersona("teaching");
  assert.equal(session.readPersona(), "teaching");
  session.writeStaff("staff-2");
  session.selectPersona("siteHome");
  assert.equal(session.readStaff(), null);
  assert.equal(session.readLearner(), null);
  assert.equal(session.readPersona(), "siteHome");
  session.end();
  assert.equal(session.isActive(), false);
  assert.equal(session.readPersona(), null);
  assert.equal(session.id(), null);
  session.start("adult");
  assert.notEqual(session.id(), sessionId);
});

test("activity retains only governed identifiers, isolates workspaces and clears across sessions", async () => {
  const { createReferenceActivityStore } = await import("./reference-activity.ts");
  const storage = memoryStorage();
  const history = createReferenceActivityStore(storage);
  const now = Date.now();
  history.record("dashboard", "session-old", "learning", undefined, now - 91 * 86400000);
  history.record("dashboard", "session-first", "learning", undefined, now - 1000);
  history.record("dashboard", "session-second", "activity", "me.activity.refresh", now);
  history.record("teaching", "session-other", "teaching", undefined, now);
  assert.equal(history.read("dashboard", now).length, 2);
  assert.equal(history.read("dashboard", now)[0]?.actionId, "me.activity.refresh");
  assert.equal(history.read("teaching", now).length, 1);
  assert.throws(() => history.record("dashboard", "session-second", "/files/123"));
  assert.throws(() => history.record("dashboard", "session-second", "files", "Sensitive file name.pdf"));
  assert.throws(() => history.record("dashboard", "session-second", "files", "unregistered.action"));
  assert.equal(history.clear("dashboard"), 2);
  assert.deepEqual(history.read("dashboard"), []);
  assert.equal(history.read("teaching").length, 1);
});

test("session inventory shares identity, timestamps and expiration with activity recording", () => {
  const storage = memoryStorage();
  const session = createReferenceSession(storage);
  const now = Date.UTC(2026, 11, 24, 12);
  session.start("adult", now);
  const initial = session.current(now)!;
  assert.equal(initial.authenticatedAt, new Date(now).toISOString());
  assert.equal(initial.lastRecordedActivityAt, initial.authenticatedAt);
  session.touch(now + 1000);
  const observed = createReferenceSession(storage).current(now + 1000)!;
  assert.equal(observed.id, initial.id);
  assert.equal(observed.lastRecordedActivityAt, new Date(now + 1000).toISOString());
  assert.equal(session.current(Date.parse(initial.expiresAt)), null);
  session.end();
  assert.equal(session.current(now + 1000), null);
});
