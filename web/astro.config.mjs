// Fragmento Holiday – funkční šablona.
// BASE určuje, kde web běží: na GitHub Pages pod /fragmento-holiday/app/,
// na vlastní doméně (fragmento-holiday.cz) pak "/".
// Angličtina je samostatný web na vlastní doméně: SITE_LANG=en, BASE a OUT_DIR
// pro ni nastaví `npm run build` (náhled pod /app/en/). Viz src/config/web.ts.
import { defineConfig } from "astro/config";
import anglickaVerze from "./integrations/anglicka-verze.mjs";
import seoFaq from "./integrations/seo-faq.mjs";

const lang = process.env.SITE_LANG === "en" ? "en" : "cs";
const base = process.env.BASE ?? (lang === "en" ? "/fragmento-holiday/app/en/" : "/fragmento-holiday/app/");

export default defineConfig({
  site: process.env.SITE ?? "https://davidskoupy.github.io",
  base,
  trailingSlash: "always",
  outDir: process.env.OUT_DIR ?? (lang === "en" ? "../app/en" : "../app"),
  integrations: [anglickaVerze(), seoFaq()],
  vite: { define: { "import.meta.env.SITE_LANG": JSON.stringify(lang) } },
  build: { format: "directory", inlineStylesheets: "never" },
  compressHTML: false,
  devToolbar: { enabled: false },
});
