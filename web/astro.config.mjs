// Fragmento Holiday – funkční šablona.
// BASE určuje, kde web běží: na GitHub Pages pod /fragmento-holiday/app/,
// na vlastní doméně (fragmento-holiday.cz) pak "/".
import { defineConfig } from "astro/config";

const base = process.env.BASE ?? "/fragmento-holiday/app/";

export default defineConfig({
  site: process.env.SITE ?? "https://davidskoupy.github.io",
  base,
  trailingSlash: "always",
  outDir: process.env.OUT_DIR ?? "../app",
  build: { format: "directory", inlineStylesheets: "never" },
  compressHTML: false,
  devToolbar: { enabled: false },
});
