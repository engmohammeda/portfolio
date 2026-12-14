import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(({ command }) => ({
  // GitHub Pages project site is served from /portfolio/ — the dev server uses the root.
  base: command === "build" ? "/portfolio/" : "/",
  plugins: [react(), tailwindcss(), viteSingleFile()],
  build: {
    // .github/workflows/deploy.yml uploads ./docs
    outDir: "docs",
    emptyOutDir: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
}));
