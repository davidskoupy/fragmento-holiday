// Anglická verze webu: po buildu se SITE_LANG=en vymění v HTML texty za
// jejich anglické varianty z atributů data-en (a data-en-label, -placeholder,
// -alt, -title). Vyhledávače i hosté tak dostanou angličtinu hned v HTML,
// bez přepínání v prohlížeči. Česká verze zůstane v data-cs.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, renderSync, walkSync } from "ultrahtml";

const dekoduj = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|lt|gt|amp|quot|apos|#39|nbsp);/gi, (m, e) => {
  const k = e.toLowerCase();
  if (k[0] === "#") return String.fromCodePoint(k[1] === "x" ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10));
  return { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'", nbsp: " " }[k] ?? m;
});
const doAtributu = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const ATRIBUTY = { "data-en-label": "aria-label", "data-en-placeholder": "placeholder", "data-en-alt": "alt", "data-en-title": "title" };

export function prelozHtml(html) {
  const strom = parse(html);
  walkSync(strom, (n) => {
    if (n.type !== 1) return;
    const a = n.attributes;
    if (a["data-en"] !== undefined) {
      a["data-cs"] = doAtributu(renderSync({ type: 0, children: n.children }));
      n.children = parse(dekoduj(a["data-en"])).children;
      n.children.forEach((c) => (c.parent = n));
    }
    for (const [zdroj, cil] of Object.entries(ATRIBUTY)) if (a[zdroj] !== undefined) a[cil] = a[zdroj];
  });
  return renderSync(strom);
}

async function* soubory(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* soubory(p); else if (e.name.endsWith(".html")) yield p;
  }
}

export default function anglickaVerze() {
  return {
    name: "anglicka-verze",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        if (process.env.SITE_LANG !== "en") return;
        let n = 0;
        for await (const f of soubory(fileURLToPath(dir))) { await writeFile(f, prelozHtml(await readFile(f, "utf8"))); n++; }
        logger.info(`Anglické texty vloženy do ${n} stránek.`);
      },
    },
  };
}
