/** Vite library mode embeds CSS assets regardless of assetsInlineLimit.
 * Extract large raster assets from the compiled stylesheet into cacheable package files.
 * Keep the exact bytes and relative URLs; do not change the shared visual design.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const stylesheet = "dist/styles.css";
const images = new Set();
const css = readFileSync(stylesheet, "utf8").replace(
  /url\((["']?)data:image\/(jpeg|png|webp|avif|gif);base64,([A-Za-z0-9+/=]+)\1\)/gi,
  (match, _quote, mime, base64) => {
    const bytes = Buffer.from(base64, "base64");
    if (bytes.length < 4096) return match;
    const extension = mime.toLowerCase() === "jpeg" ? "jpg" : mime.toLowerCase();
    const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 20);
    const name = hash + "." + extension;
    mkdirSync("dist/assets", { recursive: true });
    if (!images.has(name)) writeFileSync("dist/assets/" + name, bytes);
    images.add(name);
    return 'url("./assets/' + name + '")';
  },
);
writeFileSync(stylesheet, css);
console.log("Externalized " + images.size + " large stylesheet image assets.");
