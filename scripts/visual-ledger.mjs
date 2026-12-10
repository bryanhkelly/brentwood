/**
 * Rules for scripts/baselines/approved-visual-changes.json, shared by the pixel gate
 * (compare-visual-baseline.mjs) and the foundations test so a malformed approval fails before CI.
 *
 * approvals: an owner-reviewed intentional change, bound to the baseline run it was reviewed
 *   against and the exact revision reviewed. Views may use * but never match everything.
 * knownUnstable: a quarantine for a view proven to render differently between identical runs.
 *   Exact view names only, with owner, evidence and approver; the owner's fix removes it.
 */
const REVISION = /^[0-9a-f]{7,40}$/;
const text = (value) => typeof value === "string" && value.trim().length > 0;

export function validateVisualLedger(ledger) {
  const problems = [];
  if (!ledger || !Array.isArray(ledger.approvals)) return ["approvals must be an array"];
  if (ledger.knownUnstable !== undefined && !Array.isArray(ledger.knownUnstable))
    problems.push("knownUnstable must be an array");
  ledger.approvals.forEach((entry, index) => {
    const at = "approvals[" + index + "]";
    if (!Number.isInteger(entry.baselineRun) || entry.baselineRun <= 0)
      problems.push(at + ": baselineRun must be the numeric CI run id the change was reviewed against");
    if (!Array.isArray(entry.views) || !entry.views.length) problems.push(at + ": views must list the changed views");
    for (const view of entry.views ?? [])
      if (!text(view) || /^\**$/.test(view.replace(/\.png$/, "")))
        problems.push(at + ": view " + JSON.stringify(view) + " must name specific views, not everything");
    if (!text(entry.reason)) problems.push(at + ": reason is required");
    if (!text(entry.approvedBy)) problems.push(at + ": approvedBy is required");
    if (!REVISION.test(entry.revision ?? ""))
      problems.push(at + ": revision must be the exact commit SHA that was reviewed");
  });
  (ledger.knownUnstable ?? []).forEach((entry, index) => {
    const at = "knownUnstable[" + index + "]";
    if (!Array.isArray(entry.views) || !entry.views.length) problems.push(at + ": views must list the unstable views");
    for (const view of entry.views ?? [])
      if (!text(view) || view.includes("*") || !view.endsWith(".png"))
        problems.push(at + ": view " + JSON.stringify(view) + " must be an exact screenshot name");
    for (const field of ["owner", "reason", "evidence", "approvedBy"])
      if (!text(entry[field])) problems.push(at + ": " + field + " is required");
  });
  return problems;
}
