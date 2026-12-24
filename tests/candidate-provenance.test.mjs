import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { verifyCandidateProvenance } from "../scripts/candidate-provenance.mjs";

test("candidate is usable only for the exact clean CI revision, run and attempt", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "brentwood-provenance-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const bytes = Buffer.from("example archive bytes");
  const filename = "becomuna-brentwood-1.0.0-alpha.1.tgz";
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const provenance = {
    filename,
    sha256,
    integrity: "sha512-" + createHash("sha512").update(bytes).digest("base64"),
    name: "@becomuna/brentwood",
    sourceClean: true,
    sourceRevision: "a".repeat(40),
    ciRunId: "123",
    ciRunAttempt: "2",
  };
  const env = { PROVENANCE_REVISION: provenance.sourceRevision, GITHUB_RUN_ID: "123", GITHUB_RUN_ATTEMPT: "2" };
  const write = (value) => writeFileSync(join(dir, "provenance.json"), JSON.stringify(value));
  writeFileSync(join(dir, filename), bytes);
  writeFileSync(join(dir, "SHA256SUMS"), sha256 + "  " + filename + "\n");
  write(provenance);
  assert.deepEqual(verifyCandidateProvenance(dir, env), provenance);
  for (const [field, value] of Object.entries({
    sourceClean: "true",
    ciRunId: "124",
    ciRunAttempt: "1",
    sourceRevision: "b".repeat(40),
    filename: "../bad.tgz",
  })) {
    write({ ...provenance, [field]: value });
    assert.throws(() => verifyCandidateProvenance(dir, env), /exact clean CI/);
  }
  write(provenance);
  assert.throws(() => verifyCandidateProvenance(dir, {}), /exact clean CI/);
  writeFileSync(join(dir, filename), "corrupt");
  assert.throws(() => verifyCandidateProvenance(dir, env), /digest mismatch/);
});

test("technical staging precedes visual comparison without relaxing candidate promotion", () => {
  const workflow = readFileSync(new URL("../.github/workflows/design-system.yml", import.meta.url), "utf8");
  assert.ok(
    workflow.indexOf("id: stage_package") < workflow.indexOf("Compare screenshots with the last verified main run"),
  );
  assert.match(workflow, /needs\.verify\.outputs\.technical_staging == 'success'/);
  const promotion = workflow.slice(workflow.indexOf("\n  candidate:"), workflow.indexOf("\n  reference-application:"));
  for (const gate of ["verify", "cross-browser", "consumer", "performance", "visual"]) {
    assert.ok(promotion.includes("needs." + gate + ".result == 'success'"), gate);
  }
  assert.match(promotion, /node scripts\/candidate-provenance\.mjs candidate/);
});
