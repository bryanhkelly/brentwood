import { defineConfig } from "vite";
import { execFileSync } from "node:child_process";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
// Storybook-only build identity; the library uses vite.library.config.ts.
let revision = "Not recorded in this build";
try {
  const sha = execFileSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
  if (/^[0-9a-f]{40}$/.test(sha)) revision = sha;
} catch {
  /* Source archives may not include Git metadata. */
}
export default defineConfig({
  plugins: [react(), tailwindcss()],
  envDir: false,
  publicDir: false,
  define: { __BRENTWOOD_STORYBOOK_REVISION__: JSON.stringify(revision) },
});
