import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

// Pure logic (parsing, formatting, token and catalog builds) runs in Node: fast and
// independent of the browser suite. Interaction behaviour stays in Storybook tests.
export default defineConfig({
  envDir: false,
  publicDir: false,
  // The reference application imports the public package; read it from source, as its own build does.
  resolve: {
    alias: [{ find: /^@becomuna\/brentwood$/, replacement: fileURLToPath(new URL("./src/index.ts", import.meta.url)) }],
  },
  test: { name: "unit", environment: "node", include: ["tests/unit/**/*.test.ts", "tests/ssr/**/*.test.tsx"] },
});
