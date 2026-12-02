import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  envDir: false,
  publicDir: false,
  plugins: [tailwindcss(), storybookTest({configDir:fileURLToPath(new URL("./.storybook",import.meta.url))})],
  test: {
    name:"storybook",
    maxWorkers:2,
    reporters:["default","json"],
    outputFile:{json:"artifacts/storybook-interaction-results.json"},
    browser:{enabled:true,headless:true,provider:playwright(),instances:[{browser:"chromium"}]},
    setupFiles:["./.storybook/vitest.setup.ts"],
    testTimeout:30000
  }
});
