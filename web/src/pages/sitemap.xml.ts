// sitemap.xml s jazykovými alternativami (hreflang) a obrázky nemovitostí.
import type { APIRoute } from "astro";
import { LANG } from "../config/web";
import { seoStranky, abs, absCs, absEn } from "../data/seo";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const GET: APIRoute = () => {
  const dnes = new Date().toISOString().slice(0, 10);
  const url = seoStranky().map((s) => `  <url>
    <loc>${esc(abs(s.cesta))}</loc>
    <lastmod>${s.zmena ?? dnes}</lastmod>
    <priority>${(s.priorita ?? 0.5).toFixed(1)}</priority>
    <xhtml:link rel="alternate" hreflang="cs" href="${esc(absCs(s.cesta))}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${esc(absEn(s.cesta))}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(absCs(s.cesta))}"/>
${(s.obrazky ?? []).map((o) => `    <image:image><image:loc>${esc(o)}</image:loc></image:image>`).join("\n")}
  </url>`.replace(/\n\n/g, "\n")).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!-- ${LANG === "en" ? "English" : "Czech"} site -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${url}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
