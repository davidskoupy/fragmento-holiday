// robots.txt: v náhledu zakáže vše, v produkci (PUBLIC_INDEXOVAT=ano) povolí
// veřejné stránky, zakáže osobní a transakční a odkáže na sitemap.
// Pozn.: robots.txt platí jen v kořeni domény. Na GitHub Pages pod /app/ ho
// vyhledávače nečtou, tam drží náhled mimo index meta noindex a kořenový robots.txt repa.
import type { APIRoute } from "astro";
import { INDEXOVAT } from "../config/web";
import { abs, NEVEREJNE } from "../data/seo";

export const GET: APIRoute = () => {
  const zaklad = import.meta.env.BASE_URL.replace(/\/?$/, "/");
  const telo = INDEXOVAT
    ? ["User-agent: *", "Allow: /", ...NEVEREJNE.map((p) => `Disallow: ${zaklad}${p}`), "",
       "# AI vyhledávače a asistenti smí číst veřejné stránky (citace a doporučení).",
       ...["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended"].flatMap((b) => [`User-agent: ${b}`, "Allow: /", ...NEVEREJNE.map((p) => `Disallow: ${zaklad}${p}`), ""]),
       `Sitemap: ${abs("sitemap.xml")}`, ""]
    : ["# Náhled: neindexovat. V produkci nastavte PUBLIC_INDEXOVAT=ano.", "User-agent: *", "Disallow: /", ""];
  return new Response(telo.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
