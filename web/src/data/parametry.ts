// Parametrické stránky: kombinace filtrů, které mají vlastní adresu, titulek a H1
// a jdou do sitemap. Inspirace: /inspirace/<rubrika>/, /inspirace/<zeme>/,
// /inspirace/<rubrika>/<zeme>/. Apartmány: /apartmany/<zeme>/, /apartmany/<vlastnost>/,
// /apartmany/<zeme>/<vlastnost>/. Stránka vzniká jen tam, kde je aspoň jedna položka.
// Když kombinace ukazuje přesně totéž co širší stránka, má kanonickou adresu širší
// stránky a do sitemap nejde (žádný duplicitní obsah).
import type { T } from "../api/types";
import { properties } from "./properties";
import { countryOf, proOf } from "./extras";
import { CLANKY, RUBRIKY, zemeClanku, type RubrikaKlic, type Clanek } from "./inspirace";

export const slugify = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Adresa země podle českého názvu (hr → chorvatsko, id → bali) */
export const zemeSlug = (code: string) => slugify(countryOf(code).name.cs);

/** „v Chorvatsku“ / „in Croatia“ pro titulky a nadpisy */
const LOKATIV: Record<string, T> = {
  hr: { cs: "v Chorvatsku", en: "in Croatia" },
  it: { cs: "v Itálii", en: "in Italy" },
  cz: { cs: "v Česku", en: "in Czechia" },
  th: { cs: "v Thajsku", en: "in Thailand" },
  id: { cs: "na Bali", en: "in Bali" },
  es: { cs: "ve Španělsku", en: "in Spain" },
  om: { cs: "v Ománu", en: "in Oman" },
  ph: { cs: "na Filipínách", en: "in the Philippines" },
  pt: { cs: "v Portugalsku", en: "in Portugal" },
  gr: { cs: "v Řecku", en: "in Greece" },
  at: { cs: "v Rakousku", en: "in Austria" },
  sk: { cs: "na Slovensku", en: "in Slovakia" },
};
export const zemeLokativ = (code: string): T => {
  const n = countryOf(code).name;
  return LOKATIV[code] ?? { cs: `(${n.cs})`, en: `in ${n.en}` };
};

// ───────────── Inspirace ─────────────

export interface StrankaIns {
  cesta: string;            // bez základu webu, např. "inspirace/sezona/chorvatsko/"
  rubrika?: RubrikaKlic;
  zeme?: string;            // kód země (hr)
  h1: T; titulek: T; popis: T; perex: T;
  clanky: Clanek[];
  kanon?: string;           // cesta širší stránky se stejným obsahem
}
const insCesta = (r?: string, z?: string) => "inspirace/" + [r, z ? zemeSlug(z) : ""].filter(Boolean).map((x) => x + "/").join("");
const pocetClanku = (n: number): T => ({ cs: `${n} ${n === 1 ? "článek" : n < 5 ? "články" : "článků"}`, en: `${n} ${n === 1 ? "article" : "articles"}` });

export function strankyInspirace(): StrankaIns[] {
  const rubriky = (Object.keys(RUBRIKY) as RubrikaKlic[]).filter((k) => CLANKY.some((c) => c.rubrika === k));
  const zeme = [...new Set(CLANKY.map(zemeClanku))].filter(Boolean) as string[];
  const out: StrankaIns[] = [];
  for (const r of rubriky) {
    const cl = CLANKY.filter((c) => c.rubrika === r); const R = RUBRIKY[r].nazev;
    out.push({ cesta: insCesta(r), rubrika: r, clanky: cl, h1: R,
      titulek: { cs: `${R.cs}: tipy na cesty`, en: `${R.en}: travel tips` },
      perex: RUBRIKY[r].popis,
      popis: { cs: `${RUBRIKY[r].popis.cs} ${pocetClanku(cl.length).cs} o místech, kde máme vlastní apartmány a vily.`, en: `${RUBRIKY[r].popis.en} ${pocetClanku(cl.length).en} about places where we have our own apartments and villas.` } });
  }
  for (const z of zeme) {
    const cl = CLANKY.filter((c) => zemeClanku(c) === z); const Z = countryOf(z).name; const L = zemeLokativ(z);
    out.push({ cesta: insCesta(undefined, z), zeme: z, clanky: cl, h1: Z,
      titulek: { cs: `${Z.cs}: tipy na cestu a kdy jet`, en: `${Z.en}: travel tips and when to go` },
      perex: { cs: `Tipy od našich správců, plány den po dni a kdy se vyplatí jet. Všechno ${L.cs}, kousek od našich domů.`, en: `Tips from our managers, day-by-day plans and when it’s worth going. All ${L.en}, close to our houses.` },
      popis: { cs: `Inspirace na cestu ${L.cs}: ${pocetClanku(cl.length).cs} od lidí, kteří tam spravují naše apartmány a vily.`, en: `Travel ideas ${L.en}: ${pocetClanku(cl.length).en} from the people who look after our apartments and villas there.` } });
  }
  for (const r of rubriky) for (const z of zeme) {
    const cl = CLANKY.filter((c) => c.rubrika === r && zemeClanku(c) === z);
    if (!cl.length) continue;
    const R = RUBRIKY[r].nazev, Z = countryOf(z).name, L = zemeLokativ(z);
    const zCela = CLANKY.filter((c) => zemeClanku(c) === z).length, rCela = CLANKY.filter((c) => c.rubrika === r).length;
    out.push({ cesta: insCesta(r, z), rubrika: r, zeme: z, clanky: cl,
      h1: { cs: `${R.cs} · ${Z.cs}`, en: `${R.en} · ${Z.en}` },
      titulek: { cs: `${R.cs} ${L.cs}`, en: `${R.en} ${L.en}` },
      perex: RUBRIKY[r].popis,
      popis: { cs: `${R.cs} ${L.cs}: ${pocetClanku(cl.length).cs} od našich správců.`, en: `${R.en} ${L.en}: ${pocetClanku(cl.length).en} from our managers.` },
      kanon: cl.length === zCela ? insCesta(undefined, z) : cl.length === rCela ? insCesta(r) : undefined });
  }
  // adresy nesmí kolidovat s články
  const slugy = new Set(CLANKY.map((c) => c.slug));
  for (const s of out) { const prvni = s.cesta.split("/")[1]; if (s.cesta.split("/").length === 3 && slugy.has(prvni)) throw new Error(`Inspirace: adresa ${s.cesta} koliduje s článkem`); }
  return out;
}

// ───────────── Apartmány ─────────────

/** Vlastnosti s vlastní stránkou: typ filtru, klíč, adresa a fráze do nadpisu */
export interface Vlastnost { typ: "vyb" | "pro"; klic: string; slug: string; fraze: T }
export const VLASTNOSTI: Vlastnost[] = [
  { typ: "vyb", klic: "more", slug: "u-more", fraze: { cs: "u moře", en: "by the sea" } },
  { typ: "vyb", klic: "hory", slug: "na-horach", fraze: { cs: "na horách", en: "in the mountains" } },
  { typ: "vyb", klic: "bazen", slug: "s-bazenem", fraze: { cs: "s bazénem", en: "with a pool" } },
  { typ: "vyb", klic: "wellness", slug: "s-wellness", fraze: { cs: "s wellness a saunou", en: "with spa and sauna" } },
  { typ: "vyb", klic: "pes", slug: "se-psem", fraze: { cs: "se psem", en: "for dog owners" } },
  { typ: "pro", klic: "pary", slug: "pro-pary", fraze: { cs: "pro páry", en: "for couples" } },
  { typ: "pro", klic: "rodiny", slug: "pro-rodiny-s-detmi", fraze: { cs: "pro rodiny s dětmi", en: "for families with kids" } },
  { typ: "pro", klic: "lyze", slug: "na-lyze", fraze: { cs: "na lyže", en: "for skiing" } },
  { typ: "pro", klic: "parta", slug: "pro-partu", fraze: { cs: "pro partu přátel", en: "for groups of friends" } },
  { typ: "pro", klic: "surf", slug: "pro-surfare", fraze: { cs: "pro surfaře", en: "for surfers" } },
];
type P = (typeof properties)[number];
const maVlastnost = (p: P, v: Vlastnost) => (v.typ === "vyb" ? p.amenities.includes(v.klic) : proOf(p as never).includes(v.klic));

export interface StrankaApt {
  cesta: string;
  zeme?: string; vlastnost?: Vlastnost;
  h1: T; titulek: T; popis: T;
  nemovitosti: P[];
  kanon?: string;
}
const aptCesta = (z?: string, v?: Vlastnost) => "apartmany/" + [z ? zemeSlug(z) : "", v?.slug ?? ""].filter(Boolean).map((x) => x + "/").join("");
const pocetMist = (n: number): T => ({ cs: `${n} ${n === 1 ? "apartmán nebo vila" : n < 5 ? "apartmány a vily" : "apartmánů a vil"}`, en: `${n} ${n === 1 ? "apartment or villa" : "apartments and villas"}` });

function aptStranka(z: string | undefined, v: Vlastnost | undefined, ps: P[], kanon?: string): StrankaApt {
  const L = z ? zemeLokativ(z) : null;
  const casti = (lang: "cs" | "en") => [v?.fraze[lang], L?.[lang]].filter(Boolean).join(" ");
  const h1 = { cs: `Apartmány a vily ${casti("cs")}`, en: `Apartments and villas ${casti("en")}` };
  return {
    cesta: aptCesta(z, v), zeme: z, vlastnost: v, nemovitosti: ps, kanon, h1,
    titulek: { cs: `${h1.cs}, napřímo bez provize`, en: `${h1.en}, booked direct` },
    popis: {
      cs: `${pocetMist(ps.length).cs} ${casti("cs")}, které Fragmento samo vybírá a spravuje. Ceny napřímo, bez provize platformám, volné termíny a mapa.`,
      en: `${pocetMist(ps.length).en} ${casti("en")} that Fragmento selects and looks after itself. Direct prices with no platform commission, free dates and a map.`,
    },
  };
}

export function strankyApartmanu(): StrankaApt[] {
  const zeme = [...new Set(properties.map((p) => p.country))];
  const out: StrankaApt[] = [];
  for (const z of zeme) out.push(aptStranka(z, undefined, properties.filter((p) => p.country === z)));
  for (const v of VLASTNOSTI) { const ps = properties.filter((p) => maVlastnost(p, v)); if (ps.length) out.push(aptStranka(undefined, v, ps)); }
  for (const z of zeme) for (const v of VLASTNOSTI) {
    const vZemi = properties.filter((p) => p.country === z);
    const ps = vZemi.filter((p) => maVlastnost(p, v));
    if (ps.length) out.push(aptStranka(z, v, ps, ps.length === vZemi.length ? aptCesta(z) : undefined));
  }
  const slugy = new Set(out.map((s) => s.cesta));
  if (slugy.size !== out.length) throw new Error("Apartmány: dvě parametrické stránky mají stejnou adresu");
  if (zeme.some((z) => VLASTNOSTI.some((v) => v.slug === zemeSlug(z)))) throw new Error("Apartmány: adresa země koliduje s vlastností");
  return out;
}

/** Klíč stavu filtru pro hledání stránky ze stavu (zeme/vyb/pro, každé max. jedna hodnota) */
export const aptKlic = (z?: string, v?: Vlastnost) => [z ? `zeme:${z}` : "", v ? `${v.typ}:${v.klic}` : ""].filter(Boolean).join("|");
export const insKlic = (r?: string, z?: string) => [r ? `rubrika:${r}` : "", z ? `zeme:${z}` : ""].filter(Boolean).join("|");
