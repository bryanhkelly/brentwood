import { execFileSync } from "node:child_process";
import { verifyCandidateProvenance } from "./candidate-provenance.mjs";
import { migratePageEntryImports, pageEntryMoves } from "./migrate-page-entry-imports.mjs";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

// Linux/CI preflight. The caller provides an authenticated Becomuna checkout and an
// exact Brentwood integration-candidate artifact. No branch or real pin is changed.
const [checkoutArg, artifactArg] = process.argv.slice(2);
if (!checkoutArg || !artifactArg) {
  throw new Error("Usage: node scripts/check-becomuna-consumer.mjs <becomuna-checkout> <candidate-artifact-dir>");
}
const checkout = resolve(checkoutArg);
const artifact = resolve(artifactArg);
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const write = (path, data) => writeFileSync(path, JSON.stringify(data, null, 2) + "\n");
const provenance = verifyCandidateProvenance(artifact);
const { filename, sha256, integrity, sourceRevision, ciRunId } = provenance;
const archive = join(artifact, filename);
// Becomuna binds a production build to its API at build time and refuses to build without one.
// This check builds and measures the bundle but never calls the API, so it supplies a reserved,
// unresolvable placeholder unless the caller provides a real value.
const consumerEnv = {
  ...process.env,
  VITE_API_BASE_URL: process.env.VITE_API_BASE_URL || "https://api.consumer-check.invalid",
};
const run = (command, args, cwd) => execFileSync(command, args, { cwd, stdio: "inherit", env: consumerEnv });
// The checked-out revision: Becomuna main by default, or the pinned BECOMUNA_REF in CI.
const revision = execFileSync("git", ["rev-parse", "HEAD"], { cwd: checkout, encoding: "utf8" }).trim();
const temp = mkdtempSync(join(tmpdir(), "brentwood-consumer-"));
const worktree = join(temp, "becomuna");
let added = false;
try {
  run("git", ["worktree", "add", "--detach", worktree, revision], checkout);
  added = true;
  console.log("Testing candidate", sourceRevision, "against Becomuna", revision);
  const vendor = join(worktree, "apps/web/vendor");
  const previous = json(join(vendor, "approved-baseline.json"));
  const evidence = resolve("artifacts/consumer-performance");
  mkdirSync(evidence, { recursive: true });
  write(join(evidence, "consumer-provenance.json"), { becomunaRevision: revision, candidate: provenance });
  const measure = (name, source) =>
    run(
      process.execPath,
      [
        resolve("scripts/measure-consumer-routes.mjs"),
        join(worktree, "apps/web/dist"),
        join(evidence, name + ".json"),
        source,
      ],
      checkout,
    );
  run("npm", ["ci"], worktree);
  run("npm", ["run", "build:web"], worktree);
  measure("approved", revision + ":" + previous.sourceRevision);
  const installedCatalog = join(worktree, "node_modules/@becomuna/brentwood/dist/catalog.json");
  const approvedCatalog = json(installedCatalog);
  if (previous.filename !== filename) rmSync(join(vendor, previous.filename), { force: true });
  copyFileSync(archive, join(vendor, filename));
  copyFileSync(join(artifact, "provenance.json"), join(vendor, "provenance.json"));
  copyFileSync(join(artifact, "SHA256SUMS"), join(vendor, "SHA256SUMS"));
  // Candidate metadata is written only inside this disposable worktree to exercise
  // the existing compliance gate. This is not an owner approval or a production pin.
  write(join(vendor, "approved-baseline.json"), { sourceRevision, sha256, integrity, ciRunId, filename });
  const manifestPath = join(worktree, "apps/web/package.json");
  const manifest = json(manifestPath);
  manifest.dependencies["@becomuna/brentwood"] = "file:vendor/" + filename;
  write(manifestPath, manifest);
  const lockPath = join(worktree, "package-lock.json");
  const lock = json(lockPath);
  delete lock.packages["node_modules/@becomuna/brentwood"];
  write(lockPath, lock);
  run("npm", ["install", "--package-lock-only", "--ignore-scripts"], worktree);
  run("npm", ["ci"], worktree);
  // The owner-approved canonical-page layer contract is a breaking import
  // location change. Exercise that exact catalog delta in the disposable
  // consumer only; the original approved build above still has to pass.
  const pageMoves = pageEntryMoves(approvedCatalog, json(installedCatalog));
  const movedFiles = migratePageEntryImports(worktree, pageMoves, true);
  if (migratePageEntryImports(worktree, pageMoves).length)
    throw new Error("Canonical page import migration is not idempotent");
  write(join(evidence, "page-entry-migration.json"), { moves: Object.fromEntries(pageMoves), files: movedFiles });
  run("npm", ["run", "brentwood:check"], worktree);
  run("npm", ["run", "brentwood:test"], worktree);
  run("npm", ["run", "build:web"], worktree);
  run("npm", ["run", "typecheck", "-w", "@becomuna/web"], worktree);
  run("npm", ["test", "-w", "@becomuna/web"], worktree);
  console.log(
    pageMoves.size
      ? "Coordinated page-entry consumer build and compliance passed."
      : "Legacy-compatible consumer build and compliance passed.",
  );
  const migration = resolve("scripts/migrate-brentwood-names.mjs");
  run(process.execPath, [migration, worktree, "--write"], checkout);
  run(process.execPath, [migration, worktree, "--check"], checkout);
  run("npm", ["run", "brentwood:check"], worktree);
  run("npm", ["run", "build:web"], worktree);
  run("npm", ["run", "typecheck", "-w", "@becomuna/web"], worktree);
  run("npm", ["test", "-w", "@becomuna/web"], worktree);
  measure("candidate", revision + ":" + sourceRevision);
  run(
    process.execPath,
    [
      resolve("scripts/compare-consumer-routes.mjs"),
      join(evidence, "approved.json"),
      join(evidence, "candidate.json"),
      join(evidence, "comparison.json"),
    ],
    checkout,
  );
  console.log("Canonical-name consumer build and compliance passed. Authenticated browser workflows remain separate.");
} finally {
  if (added) run("git", ["worktree", "remove", "--force", worktree], checkout);
  rmSync(temp, { recursive: true, force: true });
}
