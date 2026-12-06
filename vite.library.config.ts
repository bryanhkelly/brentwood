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
    lib: { entry: "src/package-entry.ts", formats: ["es"], fileName: () => "index.js", cssFileName: "styles" },
    rollupOptions: {
      external: (id) => externalPackages.some((name) => id === name || id.startsWith(name + "/")),
      // Components use hooks and browser APIs. React Server Component frameworks need
      // this directive to treat the package as a client boundary.
      output: { banner: '"use client";' },
    },
  },
});
