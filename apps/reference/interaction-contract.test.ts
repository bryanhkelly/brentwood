import "./sdk-contract-digest.test.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { referenceContracts } from "./reference-contracts.ts";

test("every reference adapter has a unique identity, roles, effects and an SDK binding or recorded gap", () => {
  const ids = referenceContracts.map((contract) => contract.id);
  assert.equal(new Set(ids).size, ids.length, "contract identities must be unique");
  for (const contract of referenceContracts) {
    assert.match(contract.id, /^[a-z]+(-[a-z]+)*\.[a-z]+(-[a-z]+)*$/);
    assert.ok(contract.kind === "command" || contract.kind === "query", contract.id);
    assert.ok(contract.summary.length > 0, contract.id);
    assert.ok(contract.roles.length > 0, contract.id);
    assert.ok(contract.kind === "query" || contract.effects.length > 0, contract.id);
    if (contract.sdk.status === "gap") assert.ok(contract.sdk.gap.length > 0, contract.id);
    else {
      assert.match(contract.sdk.operationId, /^[a-z][A-Za-z]+$/, contract.id);
      assert.match(contract.sdk.path, /^\/api\/v1\//, contract.id);
      if (contract.sdk.status === "partial") assert.ok(contract.sdk.gap.length > 0, contract.id);
    }
  }
  // Binding existence, method, path and drift against Becomuna are verified by `npm run reference:sdk`.
});

test("the published library entry never reaches reference application or simulation code", () => {
  const root = path.resolve("src");
  const seen = new Set<string>();
  const queue = [path.join(root, "index.ts")];
  const resolve = (from: string, specifier: string) => {
    const base = path.resolve(path.dirname(from), specifier);
    for (const candidate of [base, ...[".ts", ".tsx", "/index.ts", "/index.tsx"].map((suffix) => base + suffix)])
      if (existsSync(candidate) && /\.tsx?$/.test(candidate)) return candidate;
    return undefined;
  };
  while (queue.length) {
    const file = queue.pop()!;
    if (seen.has(file)) continue;
    seen.add(file);
    assert.ok(
      file.startsWith(root + path.sep),
      "published library reaches " + path.relative(process.cwd(), file) + " outside src/",
    );
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(
      /(?:import|export)[^"']*?from\s*["'](\.[^"']+)["']|import\(\s*["'](\.[^"']+)["']\s*\)/g,
    )) {
      const next = resolve(file, match[1] ?? match[2]!);
      if (next) queue.push(next);
    }
  }
  assert.ok(seen.size > 50, "library import graph was not traversed");
  const manifest = JSON.parse(readFileSync("package.json", "utf8")) as { files: string[] };
  assert.deepEqual(manifest.files, ["dist"]);
});
