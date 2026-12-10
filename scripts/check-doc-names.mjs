// Docs use canonical component names. Legacy names may appear only in migration records,
// dated decisions and analytics-owned contracts, or on a line that says the name is deprecated.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { LEGACY_NAMES } from "./component-names.mjs";

const root = process.cwd();
const exempt = new Set([
  "CHANGELOG.md",
  "docs/COMPONENT-NAMING.md",
  "docs/DECISIONS.md",
  "docs/ANALYTICS-CONTRACT.md",
  "docs/VISUAL-REVIEW-CHECKLIST.md",
  "docs/VERIFIED-PACKAGE-BASELINE.md",
]);
const pattern = new RegExp(`\\b(${Object.keys(LEGACY_NAMES).join("|")})\\b`);

function markdown(path) {
  return statSync(path).isDirectory()
    ? readdirSync(path).flatMap((entry) => markdown(join(path, entry)))
    : path.endsWith(".md")
      ? [path]
      : [];
}

const findings = [];
for (const file of [join(root, "README.md"), ...markdown(join(root, "docs"))]) {
  const name = relative(root, file).replaceAll("\\", "/");
  if (exempt.has(name)) continue;
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, index) => {
      const match = line.match(pattern);
      if (match && !/deprecated|formerly|legacy name/i.test(line)) {
        findings.push(`${name}:${index + 1} ${match[1]} → ${LEGACY_NAMES[match[1]]}`);
      }
    });
}
if (findings.length) {
  console.error("Legacy component names in docs:\n" + findings.join("\n"));
  process.exit(1);
}
console.log("Docs use canonical component names.");
