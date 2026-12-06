import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { buildTokens } from "./tokens.mjs";
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const tokens = buildTokens(readFileSync("src/styles.css", "utf8"), { name: pkg.name, version: pkg.version });
mkdirSync("dist", { recursive: true });
writeFileSync("dist/tokens.json", JSON.stringify(tokens, null, 2) + "\n");
const count = Object.entries(tokens)
  .filter(([key]) => !key.startsWith("$"))
  .reduce((sum, [, group]) => sum + Object.keys(group).length, 0);
console.log(
  "Generated " +
    count +
    " DTCG tokens (" +
    tokens.$extensions["com.becomuna.brentwood"].cssOnly.length +
    " CSS-only values listed).",
);
