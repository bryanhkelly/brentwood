/** Publishes the product typefaces as separate woff2 files.
 * Reads the same @fontsource stylesheets as src/fonts.css, copies each referenced
 * file into dist/fonts/, writes dist/fonts.css and makes dist/styles.css import it,
 * so `import "@becomuna/brentwood/styles.css"` still brings the fonts. Browsers then
 * fetch only the unicode subsets a page renders and cache them apart from the CSS.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join, resolve } from "node:path";

const require = createRequire(import.meta.url);
const entry = readFileSync("src/fonts.css", "utf8");
const sources = [...entry.matchAll(/@import\s+"([^"]+)"/g)].map((match) => match[1]);
if (!sources.length) throw Error("src/fonts.css declares no font stylesheets");
mkdirSync("dist/fonts", { recursive: true });
const copied = new Set();
let output = "/* Brentwood product typefaces. Licenses: ./licenses/ */\n";
for (const source of sources) {
  const cssPath = require.resolve(source.endsWith(".css") ? source : source + "/index.css");
  const css = readFileSync(cssPath, "utf8").replace(/url\((['"]?)(\.\/files\/[^)'"]+)\1\)/g, (_, quote, url) => {
    const file = resolve(dirname(cssPath), url);
    if (!existsSync(file)) throw Error("Missing font file referenced by " + source + ": " + url);
    const name = basename(file);
    if (!copied.has(name)) {
      copyFileSync(file, join("dist/fonts", name));
      copied.add(name);
    }
    return "url(./fonts/" + name + ")";
  });
  output += "\n/* " + source + " */\n" + css.trim() + "\n";
}
writeFileSync("dist/fonts.css", output);
const stylesheet = readFileSync("dist/styles.css", "utf8");
const importRule = '@import "./fonts.css";\n';
// @import must precede every rule; only comments and @charset may come first.
if (!stylesheet.startsWith(importRule)) writeFileSync("dist/styles.css", importRule + stylesheet);
console.log("Published " + copied.size + " font files from " + sources.length + " stylesheets.");
