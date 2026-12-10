/**
 * Compares this run's screenshots with a baseline set (normally the last green main run).
 *
 *   node scripts/compare-visual-baseline.mjs <baseline-dir> [current-dir]
 *
 * Images are decoded and compared in Chromium (canvas), so no image library is needed.
 * A view counts as changed when more than 0.1% of its pixels differ by more than a small
 * per-channel tolerance, or when its dimensions changed. Results: visual-diff.json and a
 * Markdown summary (also appended to the GitHub job summary when available).
 *
 * Report-only by default: rendering differences are for review, not automatic rejection.
 * BRENTWOOD_VISUAL_STRICT=1 fails the run when any view changed, was added or was removed
 * without a reviewed approval. Approvals live in scripts/baselines/approved-visual-changes.json
 * and apply only when BRENTWOOD_VISUAL_BASELINE_RUN names the baseline run they were reviewed
 * against, so they lapse once a newer baseline exists.
 */
import { appendFile, readdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { chromiumLaunchOptions } from "./browser-launch.mjs";
import { validateVisualLedger } from "./visual-ledger.mjs";

const [baselineArg, currentArg = "artifacts/foundation-visual-review"] = process.argv.slice(2);
if (!baselineArg) {
  console.error("Usage: compare-visual-baseline.mjs <baseline-dir> [current-dir]");
  process.exit(2);
}
const baseline = resolve(baselineArg),
  current = resolve(currentArg);
if (!existsSync(baseline)) {
  const required =
    process.env.BRENTWOOD_VISUAL_STRICT === "1" || process.env.BRENTWOOD_VISUAL_BASELINE_REQUIRED === "1";
  console.error("No visual baseline at " + baseline + (required ? "; comparison required." : "; skipping comparison."));
  process.exit(required ? 1 : 0);
}
const pngs = async (dir) => new Set((await readdir(dir)).filter((name) => name.endsWith(".png")));
const [before, after] = await Promise.all([pngs(baseline), pngs(current)]);
if (!before.size || !after.size) {
  console.error("Visual baseline and current evidence must both contain PNG screenshots.");
  process.exit(1);
}
const browser = await chromium.launch(chromiumLaunchOptions());
const page = await browser.newPage();
const results = [];
try {
  for (const name of [...after].sort()) {
    if (!before.has(name)) {
      results.push({ name, status: "added" });
      continue;
    }
    const [a, b] = await Promise.all([readFile(resolve(baseline, name)), readFile(resolve(current, name))]);
    if (a.equals(b)) {
      results.push({ name, status: "identical" });
      continue;
    }
    const diff = await page.evaluate(
      async ([a, b]) => {
        const load = async (data) => {
          const image = new Image();
          image.src = "data:image/png;base64," + data;
          await image.decode();
          return image;
        };
        const [x, y] = await Promise.all([load(a), load(b)]);
        if (x.width !== y.width || x.height !== y.height)
          return { sizeChanged: true, from: [x.width, x.height], to: [y.width, y.height] };
        const pixels = (image) => {
          const canvas = new OffscreenCanvas(image.width, image.height);
          const context = canvas.getContext("2d");
          context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, image.width, image.height).data;
        };
        const p = pixels(x),
          q = pixels(y);
        let changed = 0;
        for (let i = 0; i < p.length; i += 4) {
          if (
            Math.abs(p[i] - q[i]) > 16 ||
            Math.abs(p[i + 1] - q[i + 1]) > 16 ||
            Math.abs(p[i + 2] - q[i + 2]) > 16 ||
            Math.abs(p[i + 3] - q[i + 3]) > 16
          )
            changed++;
        }
        return { sizeChanged: false, ratio: changed / (p.length / 4) };
      },
      [a.toString("base64"), b.toString("base64")],
    );
    const status = diff.sizeChanged || diff.ratio > 0.001 ? "changed" : "within-tolerance";
    results.push({ name, status, ...diff });
  }
  for (const name of before) if (!after.has(name)) results.push({ name, status: "removed" });
} finally {
  await browser.close();
}
const ledger = JSON.parse(
  await readFile(process.env.BRENTWOOD_VISUAL_APPROVALS ?? "scripts/baselines/approved-visual-changes.json", "utf8"),
);
const ledgerProblems = validateVisualLedger(ledger);
if (ledgerProblems.length) {
  console.error("Invalid visual approval ledger:\n" + ledgerProblems.join("\n"));
  process.exit(1);
}
const baselineRun = process.env.BRENTWOOD_VISUAL_BASELINE_RUN;
const escape = (text) => text.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
const glob = (pattern) => new RegExp("^" + pattern.split("*").map(escape).join(".*") + "$");
const active = ledger.approvals.filter((approval) => baselineRun && String(approval.baselineRun) === baselineRun);
const lapsed = ledger.approvals.filter((approval) => !active.includes(approval));
const changed = results.filter((result) => ["changed", "added", "removed"].includes(result.status));
for (const result of changed) {
  const approval = active.find((entry) => entry.views.some((view) => glob(view).test(result.name)));
  if (approval) result.approval = { reason: approval.reason, approvedBy: approval.approvedBy };
  // A view whose rendering is proven nondeterministic is still compared and reported, but does not
  // block until its owner fixes the cause. Only in-place pixel changes qualify, never size or presence.
  const unstable = (ledger.knownUnstable ?? []).find((entry) =>
    entry.views.some((view) => glob(view).test(result.name)),
  );
  if (!result.approval && unstable && result.status === "changed" && !result.sizeChanged)
    result.approval = { reason: "known unstable: " + unstable.reason, approvedBy: unstable.owner };
}
const unapproved = changed.filter((result) => !result.approval);
await writeFile(resolve(current, "visual-diff.json"), JSON.stringify(results, null, 2) + "\n");
const describe = (result) =>
  result.sizeChanged
    ? "size " + result.from.join("×") + " → " + result.to.join("×")
    : result.ratio !== undefined
      ? (result.ratio * 100).toFixed(2) + "% of pixels"
      : result.status;
const summary = [
  "### Visual comparison with baseline",
  "",
  results.length +
    " views compared with baseline run " +
    (baselineRun ?? "unknown") +
    ": " +
    changed.length +
    " changed, added or removed; " +
    unapproved.length +
    " without approval." +
    (lapsed.length ? " " + lapsed.length + " approvals name an older baseline and no longer apply." : ""),
  "",
  ...(changed.length
    ? [
        "| View | Change | Approval |",
        "| --- | --- | --- |",
        ...changed.map(
          (result) =>
            "| " +
            result.name +
            " | " +
            describe(result) +
            " | " +
            (result.approval ? result.approval.approvedBy + ": " + result.approval.reason : "**unapproved**") +
            " |",
        ),
      ]
    : ["No visual changes beyond tolerance."]),
  "",
].join("\n");
await writeFile(resolve(current, "visual-diff.md"), summary);
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, summary);
console.log(summary);
if (unapproved.length && process.env.BRENTWOOD_VISUAL_STRICT === "1") process.exit(1);
