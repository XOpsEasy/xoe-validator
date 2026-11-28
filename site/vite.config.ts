import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { content } from "./plugins/content.ts";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));

export default defineConfig({
  // Every page is a file at its own path ("/docs/async.html"), so the site
  // is served from the root of its domain.
  base: "/",
  plugins: [content({ repoRoot, docsDir: `${repoRoot}docs` }), react()],
  resolve: {
    alias: {
      // The library runs from its source, see tsconfig.json.
      "@x-ops-easy/xoe-validator": `${repoRoot}src/index.ts`,
    },
  },
  server: { fs: { allow: [repoRoot] } },
});
