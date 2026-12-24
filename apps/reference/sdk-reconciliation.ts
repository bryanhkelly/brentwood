/**
 * Two-way reconciliation of reference simulation adapters with Becomuna's canonical OpenAPI document.
 *
 *   Reference → Becomuna: every bound operation must exist with the recorded method and path at the
 *   pinned revision, and must not have drifted or disappeared on Becomuna's current main.
 *   Becomuna → Reference: every Becomuna operation is reported as bound by a reference adapter or
 *   awaiting an explicit disposition, so missing product experiences are visible.
 *
 * Becomuna is the authority. This script reads a local Becomuna checkout (BECOMUNA_REPO, default
 * ../becomuna) read-only through `git show`; it never modifies it. Without a checkout it reports that
 * reconciliation was not performed and exits non-zero, so a skipped run is never reported as a pass.
 *
 * Usage: node --experimental-strip-types apps/reference/sdk-reconciliation.ts [--current <ref>] [--list] [--require-production <OpenAPI tag>]
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { sdkReconciliationRevision, type HttpMethod } from "./interaction-contract.ts";
import ts from "typescript";
import { sharedActivityActions } from "./activity-actions.ts";
import { referenceContracts } from "./reference-contracts.ts";
import { operationContractDigest, productionCalls } from "./sdk-contract-digest.ts";

type Operation = {
  operationId: string;
  method: HttpMethod;
  path: string;
  tags: readonly string[];
  wireDigest: string;
};

const args = process.argv.slice(2);
const currentRef = args.includes("--current") ? args[args.indexOf("--current") + 1] : "origin/main";
const listUndisposed = args.includes("--list");
const strictSchema = args.includes("--strict-schema");
const repo = path.resolve(process.env.BECOMUNA_REPO ?? path.join(process.cwd(), "..", "becomuna"));

if (!existsSync(path.join(repo, ".git"))) {
  console.error("SDK reconciliation not performed: no Becomuna checkout at " + repo + ". Set BECOMUNA_REPO to run it.");
  process.exit(2);
}

function operationsAt(ref: string): Map<string, Operation> {
  const json = execFileSync("git", ["-C", repo, "show", ref + ":packages/contracts/openapi/openapi.json"], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  const document = JSON.parse(json) as {
    paths: Record<string, Record<string, { operationId?: string; tags?: string[] }>>;
  };
  const operations = new Map<string, Operation>();
  for (const [route, methods] of Object.entries(document.paths))
    for (const [method, operation] of Object.entries(methods))
      if (operation?.operationId)
        operations.set(operation.operationId, {
          operationId: operation.operationId,
          method: method.toUpperCase() as HttpMethod,
          path: route,
          tags: operation.tags ?? [],
          wireDigest: operationContractDigest(document, route, method),
        });
  return operations;
}

const pinned = operationsAt(sdkReconciliationRevision);
const currentRevision = execFileSync("git", ["-C", repo, "rev-parse", currentRef], { encoding: "utf8" }).trim();
const current = operationsAt(currentRevision);
const failures: string[] = [];
const activitySource = execFileSync(
  "git",
  ["-C", repo, "show", currentRevision + ":apps/web/src/lib/activity-registry.ts"],
  { encoding: "utf8" },
);
const parsedActivity = ts.createSourceFile("activity-registry.ts", activitySource, ts.ScriptTarget.Latest, true);
const productionActionIds = new Set<string>();
for (const statement of parsedActivity.statements) {
  if (!ts.isVariableStatement(statement)) continue;
  for (const decl of statement.declarationList.declarations) {
    if (!ts.isIdentifier(decl.name) || decl.name.text !== "personalActivityActions" || !decl.initializer) continue;
    let root = decl.initializer;
    while (ts.isAsExpression(root) || ts.isSatisfiesExpression(root)) root = root.expression;
    if (!ts.isObjectLiteralExpression(root)) continue;
    for (const page of root.properties) {
      if (!ts.isPropertyAssignment(page) || !ts.isObjectLiteralExpression(page.initializer)) continue;
      for (const action of page.initializer.properties)
        if (ts.isPropertyAssignment(action) && ts.isStringLiteral(action.name))
          productionActionIds.add(action.name.text);
    }
  }
}
for (const action of sharedActivityActions)
  if (!productionActionIds.has(action)) failures.push("Shared activity action is absent in Becomuna: " + action);
for (const action of productionActionIds)
  if (!(sharedActivityActions as readonly string[]).includes(action))
    failures.push("New Becomuna activity action needs a reference disposition: " + action);
console.log("Shared activity registry: " + productionActionIds.size + " Becomuna action identifiers checked.");
const bound = new Map<string, string[]>();
const schemaDrift = new Set<string>();

for (const contract of referenceContracts) {
  if (contract.sdk.status === "gap") continue;
  const { operationId, method, path: route } = contract.sdk;
  bound.set(operationId, [...(bound.get(operationId) ?? []), contract.id]);
  const atPin = pinned.get(operationId);
  if (!atPin) failures.push(contract.id + ": " + operationId + " does not exist at the pinned revision");
  else if (atPin.method !== method || atPin.path !== route)
    failures.push(
      contract.id + ": recorded " + method + " " + route + " but pinned is " + atPin.method + " " + atPin.path,
    );
  const now = current.get(operationId);
  if (!now) failures.push(contract.id + ": " + operationId + " was removed on " + currentRef);
  else if (now.method !== method || now.path !== route)
    failures.push(
      contract.id + ": " + operationId + " drifted on " + currentRef + " to " + now.method + " " + now.path,
    );
  else if (atPin && atPin.wireDigest !== now.wireDigest) schemaDrift.add(operationId);
}

const dispositions = JSON.parse(readFileSync(new URL("./sdk-gap-dispositions.json", import.meta.url), "utf8")) as {
  intentionalGaps?: string[];
};
const intentional = new Set(dispositions.intentionalGaps ?? []);
const gaps = referenceContracts.filter((contract) => contract.sdk.status === "gap").length;
const partial = referenceContracts.filter((contract) => contract.sdk.status === "partial").length;
const undocumentedGaps = referenceContracts.filter(
  (contract) => (contract.sdk.status === "gap" || contract.sdk.status === "partial") && !intentional.has(contract.id),
);
const undisposed = [...current.values()].filter((operation) => !bound.has(operation.operationId));
// Pin both sides to the same resolved revision. Only parse production source.
const requiredTag = args.includes("--require-production") ? args[args.indexOf("--require-production") + 1] : undefined;
if (args.includes("--require-production") && !requiredTag)
  throw new Error("Provide an OpenAPI tag for --require-production.");
const readGit = (...params: string[]) =>
  execFileSync("git", ["-C", repo, ...params], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const files = readGit("ls-tree", "-r", "--name-only", currentRevision, "apps/web/src")
  .split("\n")
  .filter((file) => /\.tsx?$/.test(file) && !file.includes(".test."));
if (!files.length) failures.push("Production application sources unavailable at " + currentRevision);
const calls = new Set<string>();
for (const file of files) {
  const source = readGit("show", currentRevision + ":" + file);
  if (source.includes("/api/v1/")) for (const call of productionCalls(source)) calls.add(call);
}
const routeKey = (operation: Operation) => operation.method + " " + operation.path;
const known = new Set([...current.values()].map(routeKey));
for (const call of calls)
  if (!known.has(call)) failures.push("Production SDK method or path absent from OpenAPI: " + call);
const selected = [...current.values()].filter((operation) => !requiredTag || operation.tags.includes(requiredTag));
if (requiredTag && !selected.length) failures.push("Unknown or empty OpenAPI tag: " + requiredTag);
const missing = selected.filter((operation) => !calls.has(routeKey(operation)));
console.log(
  "Production SDK calls (" +
    (requiredTag ?? "all tags") +
    "): " +
    (selected.length - missing.length) +
    " of " +
    selected.length +
    " operations statically bound. Runtime readback is verified separately.",
);
if (requiredTag || listUndisposed)
  for (const operation of missing)
    console.log("  Missing production call: " + operation.operationId + " " + routeKey(operation));
if (requiredTag && missing.length)
  failures.push(
    requiredTag +
      " has " +
      missing.length +
      " operations without a production SDK call. Review indirect and internal uses before acceptance.",
  );
const byTag = new Map<string, number>();
for (const operation of undisposed)
  for (const tag of operation.tags.length ? operation.tags : ["untagged"]) byTag.set(tag, (byTag.get(tag) ?? 0) + 1);

console.log("Becomuna pinned " + sdkReconciliationRevision.slice(0, 12) + ", current " + currentRevision.slice(0, 12));
console.log(
  "Reference → Becomuna: " +
    referenceContracts.length +
    " simulated commands; " +
    (referenceContracts.length - gaps - partial) +
    " mapped, " +
    partial +
    " partial, " +
    gaps +
    " recorded gaps.",
);
console.log(
  "Becomuna → Reference: " +
    bound.size +
    " of " +
    current.size +
    " operations bound by a reference adapter; " +
    undisposed.length +
    " without a reference binding or disposition.",
);
for (const [tag, count] of [...byTag].sort((a, b) => b[1] - a[1])) console.log("  " + tag + ": " + count);
if (listUndisposed)
  for (const operation of undisposed)
    console.log("  " + operation.method + " " + operation.path + " " + operation.operationId);
if (undocumentedGaps.length) {
  const message =
    "Undocumented partial/gap adapters (add to sdk-gap-dispositions.json when intentional):\n  " +
    undocumentedGaps.map((contract) => contract.id).join("\n  ");
  if (strictSchema) failures.push(message);
  else console.warn(message);
}
const staleDispositions = [...intentional].filter(
  (id) => !referenceContracts.some((contract) => contract.id === id && contract.sdk.status !== "mapped"),
);
if (staleDispositions.length) failures.push("Stale SDK gap dispositions: " + staleDispositions.join(", "));
if (schemaDrift.size) {
  const message =
    "Request/response/security contract drift (review before promoting SDK pin): " + [...schemaDrift].sort().join(", ");
  if (strictSchema) failures.push(message);
  else console.warn(message);
}
if (failures.length) {
  console.error("Binding failures:\n  " + failures.join("\n  "));
  process.exit(1);
}
console.log("All reference operation IDs, methods and paths match the pinned and current Becomuna contracts.");
if (!schemaDrift.size) console.log("All bound operation wire fingerprints also match.");
