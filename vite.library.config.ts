import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
const externalPackages = [
  "react",
  "react-dom",
  "@radix-ui/react-label",
  "@radix-ui/react-slot",
  "class-variance-authority",
  "clsx",
  "lucide-react",
  "tailwind-merge",
  "recharts",
];
const layerEntries = ["core", "patterns", "pages", "domain", "analytics"];
export default defineConfig({
  envDir: false,
  publicDir: false,
  plugins: [react(), tailwindcss()],
  build: {
    // The aggregate plus one entry point per layer; see docs/COMPONENT-API-STANDARD.md#7-layer-and-entry-point.
    lib: {
      entry: {
        index: "src/package-entry.ts",
        core: "src/entries/core.ts",
        patterns: "src/entries/patterns.ts",
        pages: "src/entries/pages.ts",
        domain: "src/entries/domain.ts",
        analytics: "src/entries/analytics.ts",
      },
      formats: ["es"],
      cssFileName: "styles",
    },
    rollupOptions: {
      external: (id) => externalPackages.some((name) => id === name || id.startsWith(name + "/")),
      // Components use hooks and browser APIs. React Server Component frameworks need
      // this directive to treat the package as a client boundary.
      // One output module per source module lets consumers' bundlers drop unused
      // components entirely ("sideEffects" marks only CSS as side-effectful).
      output: {
        banner: '"use client";',
        preserveModules: true,
        preserveModulesRoot: "src",
        entryFileNames: (chunk) =>
          chunk.name === "package-entry"
            ? "index.js"
            : chunk.isEntry && layerEntries.includes(chunk.name)
              ? "entries/[name].js"
              : "[name].js",
      },
    },
  },
});
