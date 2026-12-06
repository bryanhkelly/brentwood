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
export default defineConfig({
  envDir: false,
  publicDir: false,
  plugins: [react(), tailwindcss()],
  build: {
    lib: { entry: { index: "src/package-entry.ts" }, formats: ["es"], cssFileName: "styles" },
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
        entryFileNames: (chunk) => (chunk.name === "package-entry" ? "index.js" : "[name].js"),
      },
    },
  },
});
