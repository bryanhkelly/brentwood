import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";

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
const provenance = json(join(artifact, "provenance.json"));
const { filename, sha256, integrity, sourceRevision, ciRunId } = provenance;
if (
  !filename ||
  filename !== basename(filename) ||
  provenance.name !== "@becomuna/brentwood" ||
  !provenance.sourceClean ||
  !ciRunId ||
  !/^[a-f0-9]{40}$/.test(sourceRevision)
) {
  throw new Error("Expected exact clean CI candidate provenance");
}
const archive = join(artifact, filename);
const bytes = readFileSync(archive);
if (
  createHash("sha256").update(bytes).digest("hex") !== sha256 ||
  "sha512-" + createHash("sha512").update(bytes).digest("base64") !== integrity ||
  readFileSync(join(artifact, "SHA256SUMS"), "utf8").trim() !== sha256 + "  " + filename
) {
  throw new Error("Candidate archive digest mismatch");
}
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
  run("npm", ["run", "brentwood:check"], worktree);
  run("npm", ["run", "brentwood:test"], worktree);
  run("npm", ["run", "build:web"], worktree);
  run("npm", ["run", "typecheck", "-w", "@becomuna/web"], worktree);
  run("npm", ["test", "-w", "@becomuna/web"], worktree);
  console.log("Legacy-compatible consumer build and compliance passed.");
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
