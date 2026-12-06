/**
 * Adaptation review: the same rendered Storybook build under the conditions people set
 * themselves, which the main capture matrix does not cover.
 *
 *   dark          data-theme="dark"                         (1280 and 320)
 *   compact       data-density="compact"                    (1280)
 *   text-spacing  WCAG 1.4.12 overrides                     (1280 and 320)
 *   text-200      root font size 200%, WCAG 1.4.4           (1280)
 *   forced-colors Windows High Contrast emulation            (1280)
 *   rtl           dir="rtl"                                 (1280 and 320)
 *
 * Each view must render without page errors or document-level horizontal overflow, and
 * text-spacing views must not clip text inside fixed-height boxes. In forced colors, the
 * first focusable elements must show an outline when focused (box-shadow rings vanish). Screenshots go to
 * artifacts/adaptation-review/ for manual review; passing checks are not visual approval.
 * Analytical views also capture dark, RTL and forced-colors presentation for intelligence review.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { chromiumLaunchOptions } from "./browser-launch.mjs";
import { serveStatic } from "./static-server.mjs";

const root = resolve("storybook-static");
const out = resolve("artifacts/adaptation-review");
await mkdir(out, { recursive: true });
const index = JSON.parse(await readFile(resolve(root, "index.json"), "utf8"));
const cases = [
  {
    id: "report-grouped",
    file: "report-chart.stories.tsx",
    story: "grouped-comparison",
    ready: { role: "table", name: "Completion by program exact values" },
    analytics: true,
    plot: true,
  },
  {
    id: "report-currency",
    file: "report-chart.stories.tsx",
    story: "localized-currency",
    ready: { role: "table", name: "Funding exact values" },
    analytics: true,
    plot: true,
  },
  {
    id: "report-metric",
    file: "stat-card.stories.tsx",
    story: "metric-variants",
    ready: { role: "heading", name: "Metric presentation" },
    analytics: true,
  },
  { id: "themes", file: "themes.stories.tsx", story: "side-by-side", ready: { role: "heading", name: "Dark" } },
  {
    id: "core-controls",
    file: "core-controls.stories.tsx",
    story: "progress",
    ready: { role: "progressbar", name: "Course completion" },
  },
  {
    id: "segmented",
    file: "core-controls.stories.tsx",
    story: "segmented-visual-review",
    ready: { role: "group", name: "Calendar view" },
  },
  {
    id: "selection-controls",
    file: "enterprise-interactions.stories.tsx",
    story: "selection-visual-review",
    ready: { role: "switch", name: "Email notifications" },
  },
  {
    id: "button-hierarchy",
    file: "button.stories.tsx",
    story: "action-hierarchy-visual-review",
    ready: { role: "heading", name: "Button hierarchy" },
  },
  {
    id: "semantic-colors",
    file: "feedback.stories.tsx",
    story: "semantic-color-families",
    ready: { role: "heading", name: "Semantic color families" },
  },
  {
    id: "structured-forms",
    file: "structured-fields.stories.tsx",
    story: "visual-review",
    ready: { role: "heading", name: "Structured form" },
  },
  {
    id: "collection",
    file: "administrative-collection.stories.tsx",
    story: "visual-review",
    ready: { role: "cell", name: "Jordan Lee", exact: true },
  },
  {
    id: "record-form",
    file: "record-form.stories.tsx",
    story: "visual-review",
    ready: { role: "main", name: "Edit program information" },
  },
  {
    id: "product-shell",
    file: "product-shell.stories.tsx",
    story: "visual-review",
    ready: { role: "main", name: "Workspace overview" },
  },
  {
    id: "learner-home",
    file: "learner-home.stories.tsx",
    story: "visual-review",
    ready: { role: "main", name: "Your learning" },
  },
  {
    id: "registrar-home",
    file: "registrar-home.stories.tsx",
    story: "visual-review",
    ready: { role: "main", name: "Registrar command center" },
  },
  { id: "schedule", file: "schedule.stories.tsx", story: "visual-review", ready: { role: "main", name: "Schedule" } },
  {
    id: "notification-center",
    file: "notification-center.stories.tsx",
    story: "visual-review",
    ready: { role: "main", name: "Notifications" },
  },
];
const textSpacing =
  "*{line-height:1.5!important;letter-spacing:0.12em!important;word-spacing:0.16em!important}p{margin-bottom:2em!important}";
const conditions = [
  { id: "dark", widths: [1280, 320], globals: "theme:dark" },
  { id: "compact", widths: [1280], globals: "density:compact" },
  { id: "text-spacing", widths: [1280, 320], css: textSpacing, checkClipping: true },
  {
    id: "text-200",
    widths: [1280],
    script: () => {
      document.documentElement.style.fontSize = "200%";
    },
  },
  { id: "forced-colors", widths: [1280], forcedColors: true },
  { id: "rtl", widths: [1280, 320], globals: "direction:rtl" },
];

const server = await serveStatic(root);
const browser = await chromium.launch(chromiumLaunchOptions());
const results = [];
try {
  for (const item of cases) {
    const entry = Object.values(index.entries).find(
      (e) => e.type === "story" && e.importPath?.endsWith("/" + item.file) && e.id.endsWith("--" + item.story),
    );
    if (!entry) throw Error("Missing Storybook story: " + item.file + " / " + item.story);
    const viewConditions = item.analytics
      ? conditions.filter((value) => ["dark", "rtl", "forced-colors"].includes(value.id))
      : conditions;
    for (const condition of viewConditions)
      for (const width of condition.widths) {
        const page = await browser.newPage({
          viewport: { width, height: 900 },
          deviceScaleFactor: 1,
          reducedMotion: "reduce",
        });
        if (condition.forcedColors) await page.emulateMedia({ forcedColors: "active" });
        const errors = [];
        page.on("pageerror", (error) => errors.push(error.message));
        const filename = item.id + "-" + condition.id + "-" + width + ".png";
        try {
          const globals = condition.globals ? "&globals=" + encodeURIComponent(condition.globals) : "";
          await page.goto(
            server.origin + "/iframe.html?id=" + encodeURIComponent(entry.id) + "&viewMode=story" + globals,
            { waitUntil: "load" },
          );
          const { role, ...options } = item.ready;
          await page.getByRole(role, options).first().waitFor({ state: "visible", timeout: 30000 });
          if (condition.css) await page.addStyleTag({ content: condition.css });
          if (condition.script) await page.evaluate(condition.script);
          await page.evaluate(() => document.fonts.ready.then(() => true));
          if (item.plot) {
            await page.waitForFunction(() => {
              const plot = document.querySelector("[data-report-chart-plot] .recharts-surface");
              const box = plot?.getBoundingClientRect();
              return !!box && box.width > 0 && box.height > 0;
            });
          }
          if (item.id === "button-hierarchy" && condition.id === "dark") {
            const colors = await page.getByRole("heading", { name: "Button hierarchy" }).evaluate((heading) => {
              const style = getComputedStyle(heading);
              const probe = document.createElement("span");
              probe.style.color = "var(--foreground)";
              heading.append(probe);
              const expected = getComputedStyle(probe).color;
              probe.remove();
              return { actual: style.color, expected };
            });
            if (colors.actual !== colors.expected) errors.push("Dark heading does not use the foreground token");
          }
          if (condition.forcedColors) {
            for (let step = 0; step < 6; step += 1) {
              await page.keyboard.press("Tab");
              const focus = await page.evaluate(() => {
                const element = document.activeElement;
                if (!element || element === document.body) return null;
                const style = getComputedStyle(element);
                return {
                  name: (element.getAttribute("aria-label") || element.textContent || element.tagName)
                    .trim()
                    .slice(0, 40),
                  visible: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0,
                };
              });
              if (focus && !focus.visible) errors.push("No forced-colors focus outline: " + focus.name);
            }
            await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
          }
          const metrics = await page.evaluate((checkClipping) => {
            const overflow = Math.max(0, document.documentElement.scrollWidth - innerWidth);
            const clipped = [];
            if (checkClipping) {
              // Text clipped by a fixed-height box that hides overflow loses content (1.4.12).
              for (const element of document.querySelectorAll("body *")) {
                const style = getComputedStyle(element);
                if (
                  !/(hidden|clip)/.test(style.overflowY) ||
                  !element.textContent?.trim() ||
                  element.children.length > 3
                )
                  continue;
                if (
                  element.scrollHeight > element.clientHeight + 2 &&
                  !element.matches(".sr-only,[role=region],[role=listbox],[role=dialog],dialog,[popover]")
                )
                  clipped.push((element.getAttribute("aria-label") || element.textContent).trim().slice(0, 60));
              }
            }
            return {
              overflow,
              clipped,
              theme: document.documentElement.dataset.theme ?? "light",
              density: document.documentElement.dataset.density ?? "standard",
              direction: document.documentElement.dir || "ltr",
            };
          }, !!condition.checkClipping);
          if (condition.globals?.startsWith("theme:") && metrics.theme !== "dark")
            errors.push("Theme global was not applied");
          if (condition.globals?.startsWith("density:") && metrics.density !== "compact")
            errors.push("Density global was not applied");
          if (condition.globals?.startsWith("direction:") && metrics.direction !== "rtl")
            errors.push("Direction global was not applied");
          if (metrics.overflow > 1) errors.push("Document-level horizontal overflow: " + metrics.overflow + "px");
          if (metrics.clipped.length) errors.push("Clipped text: " + metrics.clipped.join(" | "));
          await page.screenshot({ path: resolve(out, filename), fullPage: true, animations: "disabled" });
          results.push({ case: item.id, condition: condition.id, width, filename, ...metrics, errors });
          console.log((errors.length ? "✗ " : "✓ ") + filename + (errors.length ? " " + errors.join("; ") : ""));
        } catch (error) {
          errors.push(error instanceof Error ? error.message : String(error));
          results.push({ case: item.id, condition: condition.id, width, filename: null, errors });
          console.error("✗ " + filename + " " + errors.join("; "));
        } finally {
          await page.close();
        }
      }
  }
} finally {
  await browser.close();
  await server.close();
  await writeFile(resolve(out, "results.json"), JSON.stringify(results, null, 2) + "\n");
}
const failed = results.filter((result) => result.errors.length);
if (failed.length)
  throw Error(failed.length + " adaptation views failed; see artifacts/adaptation-review/results.json");
console.log("Captured " + results.length + " adaptation views. Visual approval is manual.");
