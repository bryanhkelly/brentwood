import { defineConfig } from "vitest/config";

// Pure logic (parsing, formatting, token and catalog builds) runs in Node: fast and
// independent of the browser suite. Interaction behaviour stays in Storybook tests.
export default defineConfig({
  envDir: false,
  publicDir: false,
  test: { name: "unit", environment: "node", include: ["tests/unit/**/*.test.ts", "tests/ssr/**/*.test.tsx"] },
});
