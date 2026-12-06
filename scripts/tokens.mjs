/** Converts the CSS custom properties in src/styles.css into Design Tokens Community
 * Group (DTCG 2025.10) JSON, so design tools, native apps and docs read the same values.
 * src/styles.css stays the single authoring source; this file only translates it.
 *
 * Exported: color, dimension, duration, number and fontFamily tokens from :root.
 * Dark values come from the [data-theme="dark"] rule and are carried per token in
 * $extensions["com.becomuna.brentwood"].modes.dark. Composite CSS values that DTCG
 * cannot express exactly (clamp(), shadows) are listed under $extensions as cssOnly.
 */
const EXTENSION = "com.becomuna.brentwood";

export function declarations(body) {
  return Object.fromEntries([...body.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

export function ruleBody(css, selector) {
  const start = css.indexOf(selector + " {");
  if (start < 0) throw new Error("Missing rule: " + selector);
  const open = css.indexOf("{", start);
  return css.slice(open + 1, css.indexOf("}", open));
}

function color(hex) {
  const value = hex.toLowerCase();
  const components = value
    .slice(1)
    .match(/../g)
    .map((part) => Math.round((parseInt(part, 16) / 255) * 10000) / 10000);
  return { colorSpace: "srgb", components, hex: value };
}

/** Returns a DTCG $type/$value pair, or null for CSS-only values. */
export function toToken(raw) {
  if (/^#[0-9a-f]{6}$/i.test(raw)) return { $type: "color", $value: color(raw) };
  let match = raw.match(/^(-?\d*\.?\d+)(rem|px)$/);
  if (match) return { $type: "dimension", $value: { value: Number(match[1]), unit: match[2] } };
  if (raw === "0") return { $type: "dimension", $value: { value: 0, unit: "px" } };
  match = raw.match(/^(\d*\.?\d+)(ms|s)$/);
  if (match) return { $type: "duration", $value: { value: Number(match[1]), unit: match[2] } };
  if (/^-?\d*\.?\d+$/.test(raw)) return { $type: "number", $value: Number(raw) };
  return null;
}

const groupFor = (type) =>
  ({ color: "color", dimension: "dimension", duration: "duration", number: "number", fontFamily: "fontFamily" })[type];

export function buildTokens(css, { name = "brentwood", version = "0.0.0" } = {}) {
  const light = declarations(ruleBody(css, ":root"));
  const dark = declarations(ruleBody(css, '[data-theme="dark"]'));
  const theme = declarations(ruleBody(css, "@theme inline"));
  const tokens = {};
  const cssOnly = [];
  const resolved = new Map();
  const resolve = (raw, seen = new Set()) => {
    const alias = raw.match(/^var\(--([\w-]+)\)$/);
    if (!alias) return toToken(raw);
    if (seen.has(alias[1])) return null;
    seen.add(alias[1]);
    const target = light[alias[1]];
    return target ? resolve(target, seen) : null;
  };
  for (const [key, raw] of Object.entries(light)) {
    const token = resolve(raw);
    if (!token) {
      cssOnly.push(key);
      continue;
    }
    resolved.set(key, token.$type);
  }
  for (const [key, raw] of Object.entries(light)) {
    const type = resolved.get(key);
    if (!type) continue;
    const alias = raw.match(/^var\(--([\w-]+)\)$/);
    const entry = {
      $type: type,
      $value:
        alias && resolved.has(alias[1])
          ? "{" + groupFor(resolved.get(alias[1])) + "." + alias[1] + "}"
          : resolve(raw).$value,
    };
    const extension = { cssVariable: "--" + key };
    if (key in dark) {
      const darkAlias = dark[key].match(/^var\(--([\w-]+)\)$/);
      const darkToken = darkAlias ? null : toToken(dark[key]);
      extension.modes = {
        dark: darkAlias
          ? "{" + groupFor(resolved.get(darkAlias[1])) + "." + darkAlias[1] + "}"
          : (darkToken?.$value ?? dark[key]),
      };
    }
    entry.$extensions = { [EXTENSION]: extension };
    (tokens[groupFor(type)] ??= {})[key] = entry;
  }
  for (const key of ["font-sans", "font-serif", "font-mono"]) {
    if (!theme[key]) continue;
    const families = theme[key].split(",").map((part) => part.trim().replace(/^"|"$/g, ""));
    (tokens.fontFamily ??= {})[key.replace("font-", "")] = {
      $type: "fontFamily",
      $value: families,
      $extensions: { [EXTENSION]: { cssVariable: "--" + key } },
    };
  }
  return {
    $description: name + " " + version + " design tokens. Generated from src/styles.css; do not edit.",
    $extensions: { [EXTENSION]: { modes: ["light", "dark"], defaultMode: "light", cssOnly: cssOnly.sort() } },
    ...tokens,
  };
}
