import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Validate the staged archive against the exact workflow that produced it, not merely a claimed CI run. */
export function verifyCandidateProvenance(artifact, env = process.env) {
  const provenance = JSON.parse(readFileSync(join(artifact, "provenance.json"), "utf8"));
  const { filename, sha256, integrity, sourceRevision, ciRunId, ciRunAttempt } = provenance;
  if (
    !/^becomuna-brentwood-[a-zA-Z0-9.+-]+\.tgz$/.test(filename ?? "") ||
    provenance.name !== "@becomuna/brentwood" ||
    provenance.sourceClean !== true ||
    !/^[a-f0-9]{40}$/.test(sourceRevision ?? "") ||
    sourceRevision !== env.PROVENANCE_REVISION ||
    typeof ciRunId !== "string" ||
    !/^[1-9]\d*$/.test(ciRunId) ||
    ciRunId !== env.GITHUB_RUN_ID ||
    typeof ciRunAttempt !== "string" ||
    !/^[1-9]\d*$/.test(ciRunAttempt) ||
    ciRunAttempt !== env.GITHUB_RUN_ATTEMPT
  ) {
    throw new Error("Candidate provenance must match the exact clean CI revision, run and attempt");
  }
  const bytes = readFileSync(join(artifact, filename));
  if (
    createHash("sha256").update(bytes).digest("hex") !== sha256 ||
    "sha512-" + createHash("sha512").update(bytes).digest("base64") !== integrity ||
    readFileSync(join(artifact, "SHA256SUMS"), "utf8").trim() !== sha256 + "  " + filename
  ) {
    throw new Error("Candidate archive digest mismatch");
  }
  return provenance;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) throw new Error("Usage: node scripts/candidate-provenance.mjs <candidate-dir>");
  const candidate = verifyCandidateProvenance(resolve(process.argv[2]));
  console.log("Verified candidate", candidate.sourceRevision, candidate.ciRunId, candidate.ciRunAttempt);
  // The log keeps the exact record, so anyone holding the archive can prove it is this one.
  console.log(JSON.stringify(candidate));
}
