import { spawnSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { personalLearningOfferings, publicLearningOffering, publicLearningPath } from "./ecosystem-state.ts";

const app = fileURLToPath(new URL(".", import.meta.url));
const output = resolve(app, "dist");
const root = resolve(app, "../..");
const origin = new URL(
  process.env.REFERENCE_PUBLIC_ORIGIN || process.env.URL || "https://brentwood-reference.netlify.app",
).origin;
if (!origin.startsWith("https://") && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
  throw new Error("Social cards require an HTTPS public origin.");
}
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char],
  );
const absolute = (path) => new URL(path, origin).href;
const appCard = {
  id: "application",
  title: "Be more. Together.",
  organization: "Becomuna",
  category: "Community learning",
  description: "Discover learning opportunities, build skills and celebrate your achievements with your community.",
  details: "Learn. Connect. Grow.",
  path: "/",
  theme: "community",
};
const themes = {
  community: {
    color: "#135fdb",
    tint: "#dae8fd",
    motif:
      '<circle cx="76" cy="73" r="20"/><circle cx="36" cy="100" r="14"/><circle cx="116" cy="100" r="14"/><path d="M42 154v-12a34 34 0 0 1 68 0v12M10 154v-8a26 26 0 0 1 22-26M142 154v-8a26 26 0 0 0-22-26"/>',
  },
  finance: {
    color: "#14554c",
    tint: "#d9eee5",
    motif:
      '<path d="M20 145h112M28 130V100h20v30M66 130V75h20v55M104 130V46h20v84M23 78l45-35 25 8 31-29M104 22h20v20"/>',
  },
  digital: {
    color: "#214b85",
    tint: "#deebff",
    motif:
      '<rect x="16" y="28" width="120" height="90" rx="7"/><path d="M7 142h138M59 57 42 73l17 16M93 57l17 16-17 16M81 52l-10 42"/>',
  },
  health: {
    color: "#593d78",
    tint: "#eee4f5",
    motif:
      '<path d="M76 137S9 99 9 56a35 35 0 0 1 67-13 35 35 0 0 1 67 13c0 43-67 81-67 81Z"/><path d="M30 80h24l12-23 18 43 13-20h25"/>',
  },
};
const themeFor = (id) =>
  ["demo-finance", "demo-ira-rollovers", "demo-social-security"].includes(id)
    ? "finance"
    : ["demo-technology", "demo-online-safety", "demo-shcu-digital"].includes(id)
      ? "digital"
      : id === "demo-community"
        ? "health"
        : "community";
const time = (value) => {
  const [hours, minutes] = value.split(":").map(Number);
  return (hours % 12 || 12) + ":" + String(minutes).padStart(2, "0") + (hours < 12 ? " AM" : " PM");
};
const cards = personalLearningOfferings
  .filter((item) => publicLearningOffering(item.id))
  .map((item) => ({
    id: item.id,
    title: item.title,
    organization: item.organization,
    category: item.experienceProfile === "community-workshop" ? "Community workshop" : "Community class",
    description: item.description,
    details: item.schedule
      ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
          new Date(item.schedule.date + "T12:00:00Z"),
        ) +
        " · " +
        time(item.schedule.start) +
        " Pacific"
      : item.delivery,
    path: "/share/classes/" + encodeURIComponent(item.id) + "/",
    target: "/#" + publicLearningPath(item.id),
    theme: themeFor(item.id),
  }));
const font = async (path) =>
  "data:font/woff2;base64," + (await readFile(resolve(root, "node_modules", path))).toString("base64");
const sans = await font("@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2");
const serif = await font("@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2");
function artwork(card) {
  const theme = themes[card.theme];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
  @font-face{font-family:DM;src:url(${sans}) format('woff2');font-weight:100 1000}
  @font-face{font-family:Instrument;src:url(${serif}) format('woff2')}
  *{box-sizing:border-box}body{margin:0;color:#101d39;background:#fff;font-family:DM,sans-serif}
  main{width:1200px;height:630px;display:grid;grid-template-columns:800px 400px;overflow:hidden}
  .content{padding:48px 54px 44px;display:flex;flex-direction:column;justify-content:space-between;min-width:0}
  .brand{font-size:29px;letter-spacing:-1.2px;font-weight:750;display:flex;align-items:center;gap:11px}
  .brand i{width:12px;height:12px;background:#135fdb;border-radius:50%;display:inline-block}
  .category{font-size:19px;color:${theme.color};font-weight:700;text-transform:uppercase;letter-spacing:2.5px;margin-bottom:14px}
  h1{font-family:Instrument,Georgia,serif;font-weight:400;font-size:76px;line-height:.99;letter-spacing:-.8px;margin:0;overflow-wrap:break-word}
  .org{font-size:24px;font-weight:600;margin:18px 0 0;line-height:1.2}
  .details{font-size:21px;font-weight:650;color:${theme.color};line-height:1.25}
  .visual{position:relative;background:${theme.tint};display:grid;place-items:center;overflow:hidden;border-left:1px solid #dce4ee}
  .orbit{position:absolute;width:550px;height:550px;border:1px solid ${theme.color}33;border-radius:50%}
  .orbit.small{width:385px;height:385px}
  .symbol{width:208px;height:208px;background:${theme.color};border-radius:50%;display:grid;place-items:center}
  .reference{position:absolute;right:27px;bottom:28px;font-size:16px;font-weight:600;color:#101d39;letter-spacing:.4px}
  </style></head><body><main><section class="content"><div class="brand"><i></i>Becomuna</div><div><div class="category">${escape(card.category)}</div><h1>${escape(card.title)}</h1>${card.id === "application" ? '<p class="org">Learning belongs in every community.</p>' : '<p class="org">' + escape(card.organization) + "</p>"}</div><div class="details">${escape(card.details)}</div></section><div class="visual"><div class="orbit"></div><div class="orbit small"></div><div class="symbol"><svg width="126" height="126" viewBox="0 0 152 168" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${theme.motif}</svg></div><div class="reference">Reference experience</div></div></main></body></html>`;
}
function metadata(card) {
  const title = card.id === "application" ? "Becomuna | Community learning" : card.title + " | " + card.organization;
  const description = card.description + " Fictional reference experience.";
  const image = absolute("/social/" + card.id + ".png");
  const meta = (attribute, key, value) => "<meta " + attribute + '="' + key + '" content="' + escape(value) + '">';
  return [
    meta("name", "description", description),
    '<link rel="canonical" href="' + escape(absolute(card.path)) + '">',
    meta("property", "og:type", "website"),
    meta("property", "og:site_name", "Becomuna"),
    meta("property", "og:title", title),
    meta("property", "og:description", description),
    meta("property", "og:url", absolute(card.path)),
    meta("property", "og:image", image),
    meta("property", "og:image:type", "image/png"),
    meta("property", "og:image:width", "1200"),
    meta("property", "og:image:height", "630"),
    meta("property", "og:image:alt", card.title + " — " + card.organization),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", title),
    meta("name", "twitter:description", description),
    meta("name", "twitter:image", image),
    meta("name", "twitter:image:alt", card.title + " — " + card.organization),
  ].join("\n    ");
}
await mkdir(resolve(output, "social"), { recursive: true });
let browser;
try {
  browser = await chromium.launch();
} catch {
  const install = spawnSync(
    process.execPath,
    [resolve(root, "node_modules/playwright/cli.js"), "install", "chromium", "--only-shell"],
    { stdio: "inherit" },
  );
  if (install.status !== 0) throw new Error("Chromium installation failed for social-card generation.");
  browser = await chromium.launch();
}
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const card of [appCard, ...cards]) {
    await page.setContent(artwork(card), { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page
      .locator(".content")
      .evaluate((node) => node.scrollHeight > node.clientHeight || node.scrollWidth > node.clientWidth);
    if (overflow) throw new Error("Social card overflow: " + card.id);
    await page.screenshot({ path: resolve(output, "social", card.id + ".png"), animations: "disabled" });
    if (card.target) {
      const directory = resolve(output, "." + card.path);
      await mkdir(directory, { recursive: true });
      await writeFile(
        resolve(directory, "index.html"),
        `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${escape(card.title)} | Becomuna</title>
    ${metadata(card)}
    </head><body><main><h1>${escape(card.title)}</h1><p>${escape(card.organization)}</p><p>${escape(card.description)}</p><p>Fictional reference experience.</p><a href="${escape(card.target)}">View class</a></main><script>window.location.replace(${JSON.stringify(card.target)});</script></body></html>`,
      );
    }
  }
} finally {
  await browser.close();
}
const index = resolve(output, "index.html");
const html = await readFile(index, "utf8");
if (!html.includes("</head>")) throw new Error("Reference HTML is missing a head.");
await writeFile(index, html.replace("</head>", "  " + metadata(appCard) + "\n  </head>"));
console.log("Generated " + (cards.length + 1) + " social cards for " + origin);
