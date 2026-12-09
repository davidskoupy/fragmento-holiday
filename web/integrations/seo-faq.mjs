// SEO: po buildu (a po vložení angličtiny) najde na veřejných stránkách bloky
// častých dotazů (.faq / .faq2 > details > summary + odpověď) a přidá k nim
// strukturovaná data FAQPage. Texty tak nejsou ve zdroji dvakrát a platí
// i pro nové sekce (magazín). Stránka se vyřadí atributem data-faq-schema="ne"
// na <main>. Neveřejné stránky (bez JSON-LD organizace) se přeskočí.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, walkSync } from "ultrahtml";

const dekoduj = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|lt|gt|amp|quot|apos|#39|nbsp);/gi, (m, e) => {
  const k = e.toLowerCase();
  if (k[0] === "#") return String.fromCodePoint(k[1] === "x" ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10));
  return { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'", nbsp: " " }[k] ?? m;
});
const text = (n) => {
  let t = "";
  walkSync(n, (x) => { if (x.type === 2) t += x.value; });
  return dekoduj(t).replace(/\s+/g, " ").trim();
};
const tridy = (n) => (n.attributes?.class ?? "").split(/\s+/);

export function faqZHtml(html) {
  if (!html.includes("application/ld+json") || html.includes('"FAQPage"') || html.includes('data-faq-schema="ne"')) return null;
  const strom = parse(html);
  const otazky = [];
  walkSync(strom, (n) => {
    if (n.type !== 1 || n.name !== "details") return;
    const rodic = n.parent;
    if (!rodic || !tridy(rodic).some((c) => c === "faq" || c === "faq2")) return;
    const summary = n.children.find((c) => c.type === 1 && c.name === "summary");
    if (!summary) return;
    const q = text(summary);
    const a = text({ type: 0, children: n.children.filter((c) => c !== summary) });
    if (q && a) otazky.push({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } });
  });
  if (!otazky.length) return null;
  const json = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: otazky }).replace(/</g, "\\u003c");
  return html.replace("</head>", `<script type="application/ld+json">${json}</script>\n</head>`);
}

async function* soubory(dir, preskoc) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (!preskoc.includes(p)) yield* soubory(p, preskoc); }
    else if (e.name.endsWith(".html")) yield p;
  }
}

export default function seoFaq() {
  return {
    name: "seo-faq",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        const koren = fileURLToPath(dir);
        // Česká verze nesahá do podsložky en/ (staví ji druhý build).
        const preskoc = process.env.SITE_LANG === "en" ? [] : [join(koren, "en")];
        let n = 0;
        for await (const f of soubory(koren, preskoc)) {
          const nove = faqZHtml(await readFile(f, "utf8"));
          if (nove) { await writeFile(f, nove); n++; }
        }
        console.log(`[seo-faq] FAQPage na ${n} stránkách`);
      },
    },
  };
}
