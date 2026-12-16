/**
 * Overlay review uses the real static Storybook and reference-application builds.
 * Screenshots and geometry are evidence for manual review, not visual or accessibility approval.
 */
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { chromiumLaunchOptions } from "./browser-launch.mjs";
import { serveStatic } from "./static-server.mjs";

const storybookRoot = resolve("storybook-static");
const referenceRoot = resolve("apps/reference/dist");
const out = resolve("artifacts/overlay-review");
await mkdir(out, { recursive: true });
const index = JSON.parse(await readFile(resolve(storybookRoot, "index.json"), "utf8"));
const viewports = [
  [320, 640],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
];
const conditions = [
  { id: "light", widths: viewports.map(([width]) => width) },
  { id: "dark", widths: [390, 1280], globals: "theme:dark" },
  { id: "compact", widths: [1280], globals: "density:compact" },
  { id: "rtl", widths: [390, 1280], globals: "direction:rtl" },
];

async function geometry(locator) {
  return locator.evaluate((element) => {
    const box = (node) => {
      if (!node) return null;
      const rect = node.getBoundingClientRect();
      return {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        right: rect.right,
        bottom: rect.bottom,
        clientHeight: node.clientHeight,
        scrollHeight: node.scrollHeight,
        clientWidth: node.clientWidth,
        scrollWidth: node.scrollWidth,
        overflowY: getComputedStyle(node).overflowY,
      };
    };
    return {
      element: box(element),
      header: box(element.querySelector("header")),
      body: box(element.querySelector('[role="document"]') ?? element.lastElementChild),
      footer: box(element.querySelector("footer")),
    };
  });
}

async function openModal(page) {
  const dialog = page.getByRole("dialog", { name: "Example review dialog", exact: true });
  if (!(await dialog.count())) {
    await page.getByRole("button", { name: "Open review dialog", exact: true }).click();
  }
  await dialog.waitFor({ state: "visible" });
  return dialog;
}

const storyCases = [
  {
    id: "modal-long-content",
    file: "modal.stories.tsx",
    story: "long-content-keeps-actions-available",
    prepare: async (page) => {
      const dialog = await openModal(page);
      const body = dialog.getByRole("document", { name: "Example review dialog", exact: true });
      const dimensions = await body.evaluate((element) => ({
        clientHeight: element.clientHeight,
        scrollHeight: element.scrollHeight,
      }));
      assert.ok(dimensions.scrollHeight > dimensions.clientHeight, "Long dialog body must be scrollable");
      await body.evaluate((element) => {
        element.scrollTop = element.scrollHeight;
      });
      const details = await geometry(dialog);
      assert.ok(await body.evaluate((element) => element.scrollTop > 0), "Dialog body must scroll to its end");
      for (const part of [details.header, details.footer]) {
        assert.ok(part, "Dialog header and footer must remain mounted");
        assert.ok(part.y >= details.element.y - 1 && part.bottom <= details.element.bottom + 1);
      }
      return { target: dialog, details: { persistentChrome: true } };
    },
  },
  {
    id: "modal-mobile-sheet",
    file: "modal.stories.tsx",
    story: "mobile-sheet",
    prepare: async (page, width) => {
      const dialog = await openModal(page);
      assert.equal(await dialog.getAttribute("data-overlay-presentation"), "sheet");
      const details = await geometry(dialog);
      if (width < 640) {
        assert.ok(Math.abs(details.element.bottom - (await page.evaluate(() => innerHeight))) <= 1);
        assert.ok(Math.abs(details.element.x) <= 1);
        assert.ok(Math.abs(details.element.width - width) <= 1);
      }
      return { target: dialog, details: { bottomSheet: width < 640 } };
    },
  },
  {
    id: "drawer-pending",
    file: "context-tray.stories.tsx",
    story: "draft-and-pending-dismissal",
    prepare: async (page) => {
      let dialog = page.getByRole("dialog", { name: "Edit record", exact: true });
      if (!(await dialog.count())) {
        await page.getByRole("button", { name: "Edit record", exact: true }).click();
      }
      dialog = page.getByRole("dialog", { name: "Edit record", exact: true });
      await dialog.waitFor({ state: "visible" });
      await dialog.getByRole("textbox", { name: "Name", exact: true }).fill("Updated record");
      await dialog.getByRole("button", { name: "Save changes", exact: true }).click();
      await page.waitForFunction(
        () =>
          document.querySelector('dialog[data-overlay-presentation="drawer"]')?.getAttribute("aria-busy") === "true",
      );
      assert.equal(await dialog.getAttribute("aria-busy"), "true");
      assert.ok(await dialog.getByRole("button", { name: "Close Edit record", exact: true }).isDisabled());
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "visible" });
      assert.equal(await dialog.getByRole("textbox", { name: "Name", exact: true }).inputValue(), "Updated record");
      return { target: dialog, details: { pending: true, draftRetained: true } };
    },
  },
  {
    id: "nested-dialog-pending",
    file: "action-dialog.stories.tsx",
    story: "pending-cannot-dismiss",
    prepare: async (page) => {
      const dialog = page.getByRole("dialog", { name: "Revoke preview", exact: true });
      await dialog.waitFor({ state: "visible" });
      assert.equal(await dialog.getAttribute("aria-busy"), "true");
      assert.ok(await dialog.getByRole("button", { name: "Cancel", exact: true }).isDisabled());
      assert.ok(await dialog.getByRole("button", { name: "Saving...", exact: true }).isDisabled());
      const parent = page.locator("dialog[data-v7-modal-covered][open]");
      assert.equal(await parent.count(), 1);
      await parent.waitFor({ state: "hidden" });
      assert.equal(await page.locator("dialog[open]").count(), 2);
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "visible" });
      return { target: dialog, details: { nested: true, pending: true } };
    },
  },
  {
    id: "supplemental-panel",
    file: "supplemental-panel.stories.tsx",
    story: "shared-chrome-and-dismissal",
    prepare: async (page) => {
      let panel = page.getByRole("region", { name: "Record notes", exact: true });
      if (!(await panel.count())) {
        await page.getByRole("button", { name: "Open record notes", exact: true }).click();
      }
      panel = page.getByRole("region", { name: "Record notes", exact: true });
      await panel.waitFor({ state: "visible" });
      await panel.getByRole("status").waitFor({ state: "visible" });
      const details = await geometry(panel);
      assert.equal(details.body.overflowY, "auto");
      return { target: panel, details: { sharedBody: true } };
    },
  },
  {
    id: "guided-experience",
    file: "guided-experience.stories.tsx",
    story: "docked-guidance",
    prepare: async (page) => {
      let panel = page.getByRole("complementary", { name: "Help & learning", exact: true });
      if (!(await panel.count())) {
        await page.getByRole("button", { name: "Help & learning", exact: true }).click();
      }
      panel = page.getByRole("complementary", { name: "Help & learning", exact: true });
      await panel.waitFor({ state: "visible" });
      await panel.getByText("Completed · 2 steps", { exact: true }).waitFor();
      return { target: panel, details: { docked: true } };
    },
  },
  {
    id: "assistant-story",
    file: "assistant-workspace.stories.tsx",
    story: "visual-review",
    prepare: async (page) => {
      const main = page.getByRole("main", { name: "Ask Becomuna", exact: true });
      await main.waitFor({ state: "visible" });
      await main.getByRole("region", { name: "Evidence references", exact: true }).waitFor();
      return { target: main, details: { workspace: true } };
    },
  },
];

const requestedCases = process.env.BRENTWOOD_OVERLAY_CASES?.split(",").filter(Boolean);
const requestedWidths = process.env.BRENTWOOD_OVERLAY_WIDTHS?.split(",").map(Number).filter(Boolean);
const knownCases = new Set([
  ...storyCases.map((item) => item.id),
  "reference-ask-docked",
  "reference-instructor-docked",
]);
if (requestedCases?.some((id) => !knownCases.has(id))) throw Error("Unknown overlay review case");
if (requestedWidths?.some((width) => !viewports.some(([value]) => value === width)))
  throw Error("Unknown overlay review width");

const storybook = await serveStatic(storybookRoot);
const reference = await serveStatic(referenceRoot);
const browser = await chromium.launch(chromiumLaunchOptions());
const results = [];

async function capture({ id, story, condition = "light", width, height, open }) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: "reduce" });
  const pageErrors = [];
  const errors = [];
  const filename = `${id}-${condition}-${width}.png`;
  let details;
  let targetGeometry;
  page.on("pageerror", (error) => pageErrors.push(error.message));
  try {
    const opened = await open(page);
    const target = opened.target;
    details = opened.details;
    await page.evaluate(() => document.fonts.ready.then(() => true));
    targetGeometry = await geometry(target);
    const documentMetrics = await page.evaluate(() => ({
      viewport: { width: innerWidth, height: innerHeight },
      document: { width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight },
      overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
      theme: document.documentElement.dataset.theme ?? "light",
      density: document.documentElement.dataset.density ?? "standard",
      direction: document.documentElement.dir || "ltr",
    }));
    details = { ...details, ...documentMetrics };
    assert.ok(details.overflow <= 1, "Document-level horizontal overflow");
    assert.deepEqual(pageErrors, [], "Browser runtime errors");
    await page.screenshot({ path: resolve(out, filename), fullPage: true, animations: "disabled" });
    results.push({
      id,
      story,
      condition,
      filename,
      status: "captured",
      pageErrors,
      errors,
      geometry: targetGeometry,
      ...details,
    });
    console.log(`PASS ${filename}`);
  } catch (error) {
    errors.push(error instanceof Error ? error.message : String(error));
    let captured = false;
    try {
      await page.screenshot({ path: resolve(out, filename), fullPage: true, animations: "disabled", timeout: 5000 });
      captured = true;
    } catch {
      // The recorded assertion or runtime failure is primary evidence.
    }
    results.push({
      id,
      story,
      condition,
      filename: captured ? filename : null,
      status: "failed",
      pageErrors,
      errors,
      geometry: targetGeometry,
      viewport: { width, height },
      ...details,
    });
    console.error(`FAIL ${filename}: ${errors.join("\n")}`);
  } finally {
    await page.close();
  }
}

try {
  for (const item of storyCases.filter((item) => !requestedCases || requestedCases.includes(item.id))) {
    const entry = Object.values(index.entries).find(
      (candidate) =>
        candidate.type === "story" &&
        candidate.importPath?.endsWith("/" + item.file) &&
        candidate.id.endsWith("--" + item.story),
    );
    if (!entry) throw Error("Missing Storybook story: " + item.file + " / " + item.story);
    for (const condition of conditions) {
      for (const width of condition.widths) {
        if (requestedWidths && !requestedWidths.includes(width)) continue;
        const height = viewports.find(([value]) => value === width)[1];
        await capture({
          id: item.id,
          story: entry.id,
          condition: condition.id,
          width,
          height,
          open: async (page) => {
            const globals = condition.globals ? "&globals=" + encodeURIComponent(condition.globals) : "";
            await page.goto(
              storybook.origin + "/iframe.html?id=" + encodeURIComponent(entry.id) + "&viewMode=story" + globals,
              {
                waitUntil: "load",
              },
            );
            // Static Storybook runs each story's play function; allow its final state to settle
            // before deliberately reopening stories whose interaction checks close the overlay.
            await page.waitForTimeout(1500);
            return item.prepare(page, width);
          },
        });
      }
    }
  }

  const referenceCases = [
    {
      id: "reference-ask-docked",
      route: "/#/registrar",
      open: async (page) => {
        await page.getByRole("button", { name: "Ask", exact: true }).click();
        const panel = page.getByRole("region", { name: "Ask", exact: true });
        await panel.waitFor({ state: "visible" });
        await panel.getByRole("textbox", { name: "Message Ask", exact: true }).waitFor();
        return { target: panel, details: { docked: true } };
      },
    },
    {
      id: "reference-instructor-docked",
      route: "/#/learning/classes/digital?lesson=practice&tab=discussions",
      open: async (page) => {
        await page.getByRole("button", { name: "Evaluating AI-generated information", exact: true }).click();
        await page.getByRole("button", { name: "Message Jordan Williams", exact: true }).click();
        await page.mouse.move(0, 0);
        const panel = page.getByRole("region", { name: "Message Jordan Williams", exact: true });
        await panel.waitFor({ state: "visible" });
        await panel.getByRole("textbox").first().waitFor({ state: "visible" });
        await panel.getByRole("link", { name: "Open full conversation", exact: true }).waitFor();
        await page.getByRole("tooltip", { name: "Message Jordan Williams", exact: true }).waitFor({ state: "hidden" });
        const title = panel.getByRole("heading", { name: "Message Jordan Williams", exact: true });
        const titleHeight = await title.evaluate((element) => ({
          height: element.getBoundingClientRect().height,
          lineHeight: Number.parseFloat(getComputedStyle(element).lineHeight),
        }));
        assert.ok(
          titleHeight.height <= titleHeight.lineHeight * 3,
          "The dock title must not collapse into one character per line",
        );
        return { target: panel, details: { docked: true, titleHeight } };
      },
    },
  ];
  for (const item of referenceCases.filter((item) => !requestedCases || requestedCases.includes(item.id))) {
    for (const [width, height] of viewports) {
      if (requestedWidths && !requestedWidths.includes(width)) continue;
      await capture({
        id: item.id,
        story: "reference application",
        width,
        height,
        open: async (page) => {
          await page.goto(reference.origin + "/index.html#/", { waitUntil: "load" });
          await page.evaluate(() => sessionStorage.setItem("brentwood-reference:active-session", "active"));
          await page.goto(reference.origin + "/index.html" + item.route, { waitUntil: "load" });
          await page.getByRole("main").waitFor({ state: "visible" });
          return item.open(page);
        },
      });
    }
  }
} finally {
  await browser.close();
  await Promise.all([storybook.close(), reference.close()]);
  await writeFile(resolve(out, "results.json"), JSON.stringify(results, null, 2) + "\n");
}

if (results.some((result) => result.status === "failed")) {
  throw Error("Overlay capture or runtime errors; see artifacts/overlay-review/results.json");
}
console.log(`Captured ${results.length} overlay review screenshots. Visual and accessibility approval remain manual.`);
