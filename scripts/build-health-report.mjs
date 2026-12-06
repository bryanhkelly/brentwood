import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const read = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null);
const pkg = read("package.json");
const catalog = read("dist/catalog.json");
const bundle = read("artifacts/bundle-size.json");
const boundaries = read("artifacts/component-boundaries.json");
const compatibility = read("artifacts/package-compatibility.json");
const revision = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const data = {
  package: pkg.name,
  version: pkg.version,
  revision,
  ciRun: process.env.GITHUB_RUN_ID ?? null,
  exports: catalog?.exports.length ?? null,
  components: catalog?.exports.filter((entry) => entry.governance).length ?? null,
  bundles: bundle?.measurements ?? null,
  assets: bundle?.assets ?? null,
  boundaryViolations: boundaries?.violations.length ?? null,
  incompatibleExports: compatibility ? compatibility.missing.length + compatibility.incompatible.length : null,
  removedTokens: compatibility?.removedTokens ?? null,
  acceptance: "Pending until exact-revision CI, manual review and downstream acceptance are recorded",
  downstreamOverrides: null,
};
const escape = (value) =>
  String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const row = (name, value) => "<tr><th scope=\"row\">" + escape(name) + "</th><td>" + escape(value ?? "Not measured") + "</td></tr>";
const entries = [
  ["Package", data.package],
  ["Version", data.version],
  ["Revision", data.revision],
  ["CI run", data.ciRun],
  ["Public exports", data.exports],
  ["Governed components", data.components],
  ["Boundary violations", data.boundaryViolations],
  ["Incompatible exports", data.incompatibleExports],
  ["Downstream overrides", data.downstreamOverrides],
  ["Acceptance", data.acceptance],
];
for (const item of data.bundles ?? []) {
  entries.push([item.name + " initial gzip", item.initialGzip + " / " + item.limit + " bytes"]);
  entries.push([item.name + " lazy gzip", item.lazyGzip + " bytes"]);
}
for (const asset of data.assets ?? []) entries.push([asset.file, asset.bytes + " bytes"]);
const html =
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">' +
  "<title>Brentwood health</title><main><h1>Brentwood health</h1>" +
  "<p>Measured build evidence, not a release approval. Missing measurements are not passes.</p>" +
  "<table><caption>Exact revision health</caption><thead><tr><th>Metric</th><th>Value</th></tr></thead><tbody>" +
  entries.map(([name, value]) => row(name, value)).join("") +
  "</tbody></table><p><a href=\"brentwood-health.json\">Machine-readable evidence</a></p>" +
  '<p><a href="./">Storybook</a></p></main></html>';
mkdirSync("artifacts", { recursive: true });
mkdirSync("storybook-static", { recursive: true });
writeFileSync("artifacts/brentwood-health.json", JSON.stringify(data, null, 2) + "\n");
writeFileSync("storybook-static/brentwood-health.json", JSON.stringify(data, null, 2) + "\n");
writeFileSync("storybook-static/brentwood-health.html", html + "\n");
