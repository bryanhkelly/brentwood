/** Rendered QUESTIONNAIRE candidate evidence. Passing geometry checks are not visual approval. */
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { chromiumLaunchOptions } from "./browser-launch.mjs";
import { serveStatic } from "./static-server.mjs";

const root = resolve("storybook-static");
const out = resolve("artifacts/questionnaire-review");
await mkdir(out, { recursive: true });
const index = JSON.parse(await readFile(resolve(root, "index.json"), "utf8"));
const cases = [
  {
    id: "response-families-desktop",
    file: "question-response-field.stories.tsx",
    story: "all-response-families-visual-review",
    ready: { role: "textbox", name: /1\. Short answer\s*\(required\)/ },
    width: 1440,
  },
  {
    id: "response-families-mobile-dark",
    file: "question-response-field.stories.tsx",
    story: "all-response-families-visual-review",
    ready: { role: "textbox", name: /1\. Short answer\s*\(required\)/ },
    width: 390,
    globals: "theme:dark",
  },
  {
    id: "response-families-tablet-rtl",
    file: "question-response-field.stories.tsx",
    story: "all-response-families-visual-review",
    ready: { role: "textbox", name: /1\. Short answer\s*\(required\)/ },
    width: 768,
    globals: "direction:rtl",
  },
  {
    id: "single-page-desktop",
    file: "questionnaire.stories.tsx",
    story: "single-page-visual-review",
    ready: { role: "region", name: "Community learning survey" },
    width: 1440,
  },
  {
    id: "single-page-narrow-container",
    file: "questionnaire.stories.tsx",
    story: "single-page-visual-review",
    ready: { role: "region", name: "Community learning survey" },
    width: 960,
    narrow: true,
  },
  {
    id: "single-page-keyboard",
    file: "questionnaire.stories.tsx",
    story: "single-page-visual-review",
    ready: { role: "region", name: "Community learning survey" },
    width: 768,
    prepare: "keyboard",
  },
  {
    id: "sections-tablet",
    file: "questionnaire.stories.tsx",
    story: "sections-visual-review",
    ready: { role: "region", name: "Digital information examination" },
    width: 768,
  },
  {
    id: "one-question-mobile",
    file: "questionnaire.stories.tsx",
    story: "one-question-visual-review",
    ready: { role: "region", name: "Student learning application" },
    width: 390,
  },
  {
    id: "contextual-dark",
    file: "questionnaire.stories.tsx",
    story: "contextual-course-evaluation",
    ready: { role: "combobox", name: "The learning objectives were clear." },
    width: 1280,
    globals: "theme:dark",
  },
  {
    id: "authoring-desktop",
    file: "questionnaire-authoring.stories.tsx",
    story: "authoring-visual-review",
    ready: { role: "textbox", name: /Question title\s*\(required\)/ },
    width: 1440,
  },
  {
    id: "authoring-reuse",
    file: "questionnaire-authoring.stories.tsx",
    story: "authoring-visual-review",
    ready: { role: "textbox", name: /Question title\s*\(required\)/ },
    width: 1280,
    prepare: "reuse",
  },
  {
    id: "authoring-participant-preview-rtl",
    file: "questionnaire-authoring.stories.tsx",
    story: "authoring-visual-review",
    ready: { role: "textbox", name: /Question title\s*\(required\)/ },
    width: 1280,
    globals: "direction:rtl",
    prepare: "preview",
  },
  {
    id: "manual-checkpoint",
    file: "instructional-knowledge-check.stories.tsx",
    story: "manual-checkpoint-visual-review",
    ready: { role: "region", name: /Check the source/ },
    width: 1280,
  },
  {
    id: "external-checkpoint",
    file: "instructional-knowledge-check.stories.tsx",
    story: "external-checkpoint-visual-review",
    ready: { role: "region", name: /Evaluate the evidence/ },
    width: 1280,
  },
  {
    id: "overlay-checkpoint-mobile",
    file: "instructional-knowledge-check.stories.tsx",
    story: "overlay-checkpoint",
    ready: { role: "dialog", name: "Check the source" },
    width: 390,
  },
];

const server = await serveStatic(root);
const browser = await chromium.launch(chromiumLaunchOptions());
const results = [];
try {
  for (const item of cases) {
    const entry = Object.values(index.entries).find(
      (candidate) =>
        candidate.type === "story" &&
        candidate.importPath?.endsWith("/" + item.file) &&
        candidate.id.endsWith("--" + item.story),
    );
    assert.ok(entry, "Missing Storybook story: " + item.file + " / " + item.story);
    const page = await browser.newPage({
      viewport: { width: item.width, height: 900 },
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const filename = item.id + ".png";
    try {
      const globals = item.globals ? "&globals=" + encodeURIComponent(item.globals) : "";
      await page.goto(server.origin + "/iframe.html?id=" + encodeURIComponent(entry.id) + "&viewMode=story" + globals, {
        waitUntil: "load",
      });
      const { role, ...options } = item.ready;
      await page.getByRole(role, options).first().waitFor({ state: "visible", timeout: 30000 });
      if (item.narrow) {
        await page.addStyleTag({ content: "#storybook-root{max-width:20rem!important;margin:0 auto!important}" });
      }
      let keyboard = null;
      if (item.prepare === "keyboard") {
        const digital = page.getByRole("radio", { name: "Digital workshop" });
        await digital.focus();
        await page.keyboard.press("Space");
        assert.equal(await digital.isChecked(), true, "Space selects the focused radio");
        const followUp = page.getByRole("textbox", { name: /What accessibility support helped you participate/ });
        for (let step = 0; step < 4; step += 1) {
          if (await followUp.evaluate((field) => field === document.activeElement)) break;
          await page.keyboard.press("Tab");
        }
        assert.equal(
          await followUp.evaluate((field) => field === document.activeElement),
          true,
          "Tab reaches the revealed question through its help control",
        );
        keyboard = await page.evaluate(() => {
          const active = document.activeElement;
          if (!(active instanceof HTMLElement)) return null;
          const style = getComputedStyle(active);
          return {
            name: active.getAttribute("aria-label") || active.textContent || active.id,
            outline: style.outlineStyle + " " + style.outlineWidth,
            boxShadow: style.boxShadow,
          };
        });
      }
      if (item.prepare === "reuse") {
        await page.getByRole("button", { name: "Question bank" }).click();
        await page.getByRole("button", { name: "Reuse approved source-evaluation question" }).waitFor();
      }
      if (item.prepare === "preview") {
        await page.getByRole("button", { name: "Participant preview" }).click();
        await page.getByRole("region", { name: "Digital information skills assessment" }).waitFor();
      }
      await page.evaluate(() => document.fonts.ready.then(() => true));
      const metrics = await page.evaluate(() => ({
        overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
        theme: document.documentElement.dataset.theme ?? "light",
        direction: document.documentElement.dir || "ltr",
        rootWidth: document.querySelector("#storybook-root")?.getBoundingClientRect().width ?? null,
      }));
      if (item.globals === "theme:dark" && metrics.theme !== "dark") errors.push("Dark theme global was not applied");
      if (item.globals === "direction:rtl" && metrics.direction !== "rtl") errors.push("RTL global was not applied");
      if (item.narrow && Math.abs((metrics.rootWidth ?? 0) - 320) > 1) errors.push("Narrow container was not applied");
      if (metrics.overflow > 1) errors.push("Document-level horizontal overflow: " + metrics.overflow + "px");
      await page.screenshot({ path: resolve(out, filename), fullPage: true, animations: "disabled" });
      results.push({ case: item.id, story: entry.id, width: item.width, filename, keyboard, ...metrics, errors });
      console.log((errors.length ? "✗ " : "✓ ") + filename + (errors.length ? " " + errors.join("; ") : ""));
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
      results.push({ case: item.id, story: entry.id, width: item.width, filename: null, errors });
      console.error("✗ " + filename + " " + errors.join("; "));
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
  await writeFile(resolve(out, "results.json"), JSON.stringify(results, null, 2) + "\n");
}
const failed = results.filter((result) => result.errors.length);
if (failed.length)
  throw Error(failed.length + " questionnaire views failed; see artifacts/questionnaire-review/results.json");
console.log("Captured " + results.length + " questionnaire views. Visual approval is manual.");
