import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";
import { chromiumLaunchOptions } from "./scripts/browser-launch.mjs";

// Chromium is the default gate. BRENTWOOD_BROWSERS=chromium,firefox,webkit adds engines.
const engines = (process.env.BRENTWOOD_BROWSERS ?? "chromium")
  .split(",")
  .map((name) => name.trim())
  .filter(Boolean);
const instances = engines.map((browser) =>
  browser === "chromium"
    ? { browser: "chromium" as const, provider: playwright({ launchOptions: chromiumLaunchOptions() }) }
    : { browser: browser as "firefox" | "webkit" },
);

export default defineConfig({
  envDir: false,
  publicDir: false,
  define: {
    __BRENTWOOD_THEME__: JSON.stringify(process.env.BRENTWOOD_THEME ?? "light"),
    __BRENTWOOD_DENSITY__: JSON.stringify(process.env.BRENTWOOD_DENSITY ?? "standard"),
    __BRENTWOOD_DIRECTION__: JSON.stringify(process.env.BRENTWOOD_DIRECTION ?? "ltr"),
  },
  plugins: [tailwindcss(), storybookTest({ configDir: fileURLToPath(new URL("./.storybook", import.meta.url)) })],
  test: {
    name: "storybook",
    // Firefox focus is document/window-sensitive; serialize its interaction suites.
    maxWorkers: engines.includes("firefox") ? 1 : 2,
    reporters: ["default", "json"],
    outputFile: { json: "artifacts/storybook-interaction-results.json" },
    browser: { enabled: true, headless: true, provider: playwright(), instances },
    setupFiles: ["./.storybook/vitest.setup.ts"],
    testTimeout: 30000,
  },
});
