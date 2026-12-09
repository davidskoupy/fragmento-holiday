// Úplný slovník anglických adres: pevné stránky (cesty-zaklad.ts), země,
// vlastnosti v parametrických stránkách, rubriky a články Inspirace (Journal).
// Česká verze má české adresy, anglická (SITE_LANG=en) anglické.
// Stránky se staví z českých cest; integrace anglicka-verze.mjs po buildu
// přesune soubory a přepíše odkazy podle slovníku z /cesty-en.json.
import { CESTY_EN, prelozCestu } from "./cesty-zaklad";
import { properties } from "./properties";
import { countryOf } from "./extras";
import { slugify, zemeSlug, VLASTNOSTI } from "./parametry";
import { CLANKY, RUBRIKY } from "./inspirace";

const slug = (s: string) => slugify(s.replace(/[’']/g, ""));
/** Krátký slug z anglického názvu: nejvýš ~60 znaků, celé slova. */
const kratky = (s: string) => { const x = slug(s); if (x.length <= 60) return x; const c = x.slice(0, 61); return c.slice(0, c.lastIndexOf("-")); };

let cache: Record<string, string> | undefined;
export function slovnikEn(): Record<string, string> {
  if (cache) return cache;
  const d: Record<string, string> = { ...CESTY_EN };
  const pridej = (cs: string, en: string) => {
    if (!cs || !en || cs === en) return;
    if (d[cs] && d[cs] !== en) throw new Error(`Anglické adresy: „${cs}“ má dva překlady (${d[cs]}, ${en})`);
    d[cs] = en;
  };
  for (const c of new Set(properties.map((p) => p.country))) pridej(zemeSlug(c), slug(countryOf(c).name.en));
  for (const v of VLASTNOSTI) pridej(v.slug, slug(v.fraze.en));
  for (const [k, r] of Object.entries(RUBRIKY)) pridej(k, slug(r.nazev.en));
  for (const c of CLANKY) pridej(c.slug, kratky(c.nazev.en));
  const en = Object.values(d);
  if (new Set(en).size !== en.length) throw new Error("Anglické adresy: dvě české části mají stejný překlad");
  // anglická část nesmí být zároveň jinou českou částí (překlad musí jít použít opakovaně)
  for (const [cs, e] of Object.entries(d)) if (d[e] && e !== cs) throw new Error(`Anglické adresy: „${e}“ je zároveň česká část`);
  return (cache = d);
}

/** Anglická cesta k české cestě (bez základu webu). */
export const enCesta = (cesta: string) => prelozCestu(cesta, slovnikEn());
