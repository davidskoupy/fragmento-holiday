// Anglická verze webu: po buildu se SITE_LANG=en vymění v HTML texty za
// jejich anglické varianty z atributů data-en (a data-en-label, -placeholder,
// -alt, -title). Vyhledávače i hosté tak dostanou angličtinu hned v HTML,
// bez přepínání v prohlížeči. Česká verze zůstane v data-cs.
import { readdir, readFile, writeFile, mkdir, rm, rmdir } from "node:fs/promises";
import { join, dirname, relative, sep } from "node:path";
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

async function* soubory(dir, pripony = [".html"]) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* soubory(p, pripony); else if (pripony.some((x) => e.name.endsWith(x))) yield p;
  }
}

// Anglické adresy: slovník z /cesty-en.json (src/pages/cesty-en.json.ts, data/cesty.ts).
const rx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const prelozCestu = (cesta, d) => cesta.split("/").map((x) => d[x] ?? x).join("/");
/** Přepíše odkazy na stránky webu (základ webu nebo celá adresa EN + cesta) na anglické cesty. */
export function prelozOdkazy(text, { base, site, slovnik }) {
  for (const pref of [site, base]) {
    const re = new RegExp(`(^|["'(\\s=,>;])(${rx(pref)})([a-z0-9\\-/.]*)`, "g");
    text = text.replace(re, (_, pred, p, cesta) => pred + p + prelozCestu(cesta, slovnik));
  }
  return text;
}

async function anglickeAdresy(koren, logger) {
  const jsonSoubor = join(koren, "cesty-en.json");
  const cfg = JSON.parse(await readFile(jsonSoubor, "utf8"));
  await rm(jsonSoubor);
  // 1) přesun stránek do anglických složek
  let presunuto = 0;
  const prazdne = new Set();
  for await (const f of soubory(koren)) {
    const rel = relative(koren, f).split(sep).join("/");
    const nove = prelozCestu(rel, cfg.slovnik);
    if (nove === rel) continue;
    const cil = join(koren, ...nove.split("/"));
    await mkdir(dirname(cil), { recursive: true });
    await writeFile(cil, await readFile(f));
    await rm(f);
    for (let d = dirname(f); d !== koren && d.startsWith(koren); d = dirname(d)) prazdne.add(d);
    presunuto++;
  }
  for (const d of [...prazdne].sort((a, b) => b.length - a.length)) { try { await rmdir(d); } catch {} }
  // 2) odkazy v HTML, sitemap, llms.txt a skriptech
  let n = 0;
  for await (const f of soubory(koren, [".html", ".xml", ".txt", ".js"])) {
    const puvodni = await readFile(f, "utf8"), nove = prelozOdkazy(puvodni, cfg);
    if (nove !== puvodni) { await writeFile(f, nove); n++; }
  }
  logger.info(`Anglické adresy: ${presunuto} stránek přesunuto, odkazy přepsány v ${n} souborech.`);
}

export default function anglickaVerze() {
  return {
    name: "anglicka-verze",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const koren = fileURLToPath(dir);
        if (process.env.SITE_LANG !== "en") { await rm(join(koren, "cesty-en.json"), { force: true }); return; }
        await anglickeAdresy(koren, logger);
        let n = 0;
        for await (const f of soubory(fileURLToPath(dir))) { await writeFile(f, prelozHtml(await readFile(f, "utf8"))); n++; }
        logger.info(`Anglické texty vloženy do ${n} stránek.`);
      },
    },
  };
}
