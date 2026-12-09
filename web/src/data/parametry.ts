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
  drobek: T;                // krátký název do drobečků
  clanky: Clanek[];
  kanon?: string;           // cesta širší stránky se stejným obsahem
}
const insCesta = (r?: string, z?: string) => "inspirace/" + [r, z ? zemeSlug(z) : ""].filter(Boolean).map((x) => x + "/").join("");

/** Nadpisy rubrik: samotná rubrika (h1, perex) a rubrika v zemi (sZemi, L = „v Chorvatsku“) */
const INS_TEXTY: Record<RubrikaKlic, { h1: T; perex: T; sZemi: (L: T, Z: T) => T }> = {
  "sezona": {
    h1: { cs: "Kam a kdy jet: tipy podle sezóny", en: "Where and when to go: seasonal tips" },
    perex: { cs: "Co dělat v daném měsíci a proč jet zrovna teď. Píšeme jen o místech, kde máme vlastní dům.", en: "What to do each month and why now is the time to go. We only write about places where we have a house of our own." },
    sZemi: (L) => ({ cs: `Kdy jet a co dělat ${L.cs}`, en: `When to go and what to do ${L.en}` }),
  },
  "den-po-dni": {
    h1: { cs: "Plány na víkend i týden, den po dni", en: "Weekend and week-long plans, day by day" },
    perex: { cs: "Hotové plány od našich správců: kam vyrazit ráno, kde se najíst a co nechat na deštivý den.", en: "Ready-made plans from our managers: where to go in the morning, where to eat and what to save for a rainy day." },
    sZemi: (L) => ({ cs: `Plány den po dni ${L.cs}`, en: `Day-by-day plans ${L.en}` }),
  },
  "jako-mistni": {
    h1: { cs: "Jako místní: jídlo, trhy a tipy správců", en: "Like a local: food, markets and tips from our managers" },
    perex: { cs: "Kam chodí na kávu, trh nebo večeři lidé, kteří tam žijí a starají se o naše domy.", en: "Where the people who live there and look after our houses go for coffee, markets and dinner." },
    sZemi: (L) => ({ cs: `Jako místní ${L.cs}`, en: `Like a local ${L.en}` }),
  },
  "pro-koho": {
    h1: { cs: "Kam jet ve dvou, s dětmi nebo s partou", en: "Where to go as a couple, with kids or with friends" },
    perex: { cs: "Místa a domy vybrané podle toho, s kým jedete: páry, rodiny, parta, lyžaři i surfaři.", en: "Places and houses picked by who you travel with: couples, families, friends, skiers and surfers." },
    sZemi: (_L, Z) => ({ cs: `${Z.cs} pro páry, rodiny i partu`, en: `${Z.en} for couples, families and friends` }),
  },
  "prakticke": {
    h1: { cs: "Praktické rady: kdy jet, jak se dostat, co sbalit", en: "Practical advice: when to go, getting there, what to pack" },
    perex: { cs: "Počasí po měsících, doprava, víza a drobnosti, které je dobré vědět před cestou.", en: "Weather by month, getting there, visas and the small things worth knowing before you go." },
    sZemi: (L) => ({ cs: `Praktické rady pro pobyt ${L.cs}`, en: `Practical advice for a stay ${L.en}` }),
  },
  "z-domu": {
    h1: { cs: "Příběhy z našich domů", en: "Stories from our houses" },
    perex: { cs: "Jak naše domy vznikaly, kdo se o ně stará a co se kolem nich děje.", en: "How our houses came to be, who looks after them and what goes on around them." },
    sZemi: (L) => ({ cs: `Příběhy z našich domů ${L.cs}`, en: `Stories from our houses ${L.en}` }),
  },
};

export function strankyInspirace(): StrankaIns[] {
  const rubriky = (Object.keys(RUBRIKY) as RubrikaKlic[]).filter((k) => CLANKY.some((c) => c.rubrika === k));
  const zeme = [...new Set(CLANKY.map(zemeClanku))].filter(Boolean) as string[];
  const out: StrankaIns[] = [];
  for (const r of rubriky) {
    const cl = CLANKY.filter((c) => c.rubrika === r); const X = INS_TEXTY[r];
    out.push({ cesta: insCesta(r), rubrika: r, clanky: cl, h1: X.h1, titulek: X.h1, perex: X.perex, popis: X.perex, drobek: RUBRIKY[r].nazev });
  }
  for (const z of zeme) {
    const cl = CLANKY.filter((c) => zemeClanku(c) === z); const Z = countryOf(z).name; const L = zemeLokativ(z);
    const h1 = { cs: `${Z.cs}: tipy na cestu a kdy jet`, en: `${Z.en}: travel tips and when to go` };
    out.push({ cesta: insCesta(undefined, z), zeme: z, clanky: cl, h1, titulek: h1, drobek: Z,
      perex: { cs: `Tipy od lidí, kteří se starají o naše domy ${L.cs}: co dělat, kam vyrazit a kdy se vyplatí jet.`, en: `Tips from the people who look after our houses ${L.en}: what to do, where to go and when it’s worth going.` },
      popis: { cs: `Inspirace na cestu ${L.cs} od správců našich apartmánů a vil: co dělat, kam vyrazit a kdy jet.`, en: `Travel ideas ${L.en} from the managers of our apartments and villas: what to do, where to go and when.` } });
  }
  for (const r of rubriky) for (const z of zeme) {
    const cl = CLANKY.filter((c) => c.rubrika === r && zemeClanku(c) === z);
    if (!cl.length) continue;
    const Z = countryOf(z).name, L = zemeLokativ(z), X = INS_TEXTY[r], h1 = X.sZemi(L, Z);
    const zCela = CLANKY.filter((c) => zemeClanku(c) === z).length, rCela = CLANKY.filter((c) => c.rubrika === r).length;
    out.push({ cesta: insCesta(r, z), rubrika: r, zeme: z, clanky: cl, h1, titulek: h1,
      perex: { cs: `Tipy od lidí, kteří se starají o naše domy ${L.cs}.`, en: `Tips from the people who look after our houses ${L.en}.` },
      popis: { cs: `${h1.cs}: tipy od lidí, kteří se tam starají o naše apartmány a vily.`, en: `${h1.en}: tips from the people who look after our apartments and villas there.` },
      drobek: { cs: `${RUBRIKY[r].nazev.cs} · ${Z.cs}`, en: `${RUBRIKY[r].nazev.en} · ${Z.en}` },
      kanon: cl.length === zCela ? insCesta(undefined, z) : cl.length === rCela ? insCesta(r) : undefined });
  }
  // adresy nesmí kolidovat s články
  const slugy = new Set(CLANKY.map((c) => c.slug));
  for (const s of out) { const prvni = s.cesta.split("/")[1]; if (s.cesta.split("/").length === 3 && slugy.has(prvni)) throw new Error(`Inspirace: adresa ${s.cesta} koliduje s článkem`); }
  return out;
}

// ───────────── Apartmány ─────────────

/** Vlastnosti s vlastní stránkou: typ filtru, klíč, adresa a fráze do nadpisu */
export interface Vlastnost { typ: "vyb" | "pro"; klic: string; slug: string; fraze: T; veta: T }
export const VLASTNOSTI: Vlastnost[] = [
  { typ: "vyb", klic: "more", slug: "u-more", fraze: { cs: "u moře", en: "by the sea" }, veta: { cs: "Domy pár kroků od pláže.", en: "Houses a few steps from the beach." } },
  { typ: "vyb", klic: "hory", slug: "na-horach", fraze: { cs: "na horách", en: "in the mountains" }, veta: { cs: "Domy na horách: v zimě na lyže a běžky, v létě na túry.", en: "Mountain houses: skiing in winter, hiking in summer." } },
  { typ: "vyb", klic: "bazen", slug: "s-bazenem", fraze: { cs: "s bazénem", en: "with a pool" }, veta: { cs: "Domy, kde se můžete kdykoli osvěžit v bazénu.", en: "Houses where a swim in the pool is always close." } },
  { typ: "vyb", klic: "wellness", slug: "s-wellness", fraze: { cs: "s wellness a saunou", en: "with spa and sauna" }, veta: { cs: "Domy se saunou, vířivkou nebo wellness v ceně pobytu.", en: "Houses with a sauna, hot tub or spa included in your stay." } },
  { typ: "vyb", klic: "pes", slug: "se-psem", fraze: { cs: "se psem", en: "for dog owners" }, veta: { cs: "Domy, kam můžete vzít i psa.", en: "Houses where your dog is welcome too." } },
  { typ: "pro", klic: "pary", slug: "pro-pary", fraze: { cs: "pro páry", en: "for couples" }, veta: { cs: "Menší domy pro dva, kde je klid a výhled.", en: "Smaller houses for two, with peace and a view." } },
  { typ: "pro", klic: "rodiny", slug: "pro-rodiny-s-detmi", fraze: { cs: "pro rodiny s dětmi", en: "for families with kids" }, veta: { cs: "Víc ložnic, zahrada nebo bazén a místo na hraní.", en: "More bedrooms, a garden or pool and room to play." } },
  { typ: "pro", klic: "lyze", slug: "na-lyze", fraze: { cs: "na lyže", en: "for skiing" }, veta: { cs: "Svah nebo běžecká stopa kousek od dveří.", en: "Slopes or cross-country trails close to the door." } },
  { typ: "pro", klic: "parta", slug: "pro-partu", fraze: { cs: "pro partu přátel", en: "for groups of friends" }, veta: { cs: "Víc ložnic a jeden velký stůl pro celou partu.", en: "More bedrooms and one big table for the whole group." } },
  { typ: "pro", klic: "surf", slug: "pro-surfare", fraze: { cs: "pro surfaře", en: "for surfers" }, veta: { cs: "Domy pár minut od surfových spotů.", en: "Houses a few minutes from the surf spots." } },
];
type P = (typeof properties)[number];
const maVlastnost = (p: P, v: Vlastnost) => (v.typ === "vyb" ? p.amenities.includes(v.klic) : proOf(p as never).includes(v.klic));

export interface StrankaApt {
  cesta: string;
  zeme?: string; vlastnost?: Vlastnost;
  h1: T; titulek: T; popis: T; perex: T; drobek: T;
  nemovitosti: P[];
  kanon?: string;
}
const aptCesta = (z?: string, v?: Vlastnost) => "apartmany/" + [z ? zemeSlug(z) : "", v?.slug ?? ""].filter(Boolean).map((x) => x + "/").join("");

function aptStranka(z: string | undefined, v: Vlastnost | undefined, ps: P[], kanon?: string): StrankaApt {
  const L = z ? zemeLokativ(z) : null;
  const casti = (lang: "cs" | "en") => [v?.fraze[lang], L?.[lang]].filter(Boolean).join(" ");
  const h1 = { cs: `Apartmány a vily ${casti("cs")}`, en: `Apartments and villas ${casti("en")}` };
  const zemeVeta: T | null = L ? { cs: `Každý dům ${L.cs} sami spravujeme a známe ho osobně.`, en: `We look after every house ${L.en} ourselves and know it personally.` } : null;
  const perex: T = {
    cs: [v?.veta.cs, zemeVeta?.cs ?? (!v ? "" : "Všechny domy sami spravujeme."), "Rezervujete napřímo, bez provize platformám."].filter(Boolean).join(" "),
    en: [v?.veta.en, zemeVeta?.en ?? (!v ? "" : "We look after every house ourselves."), "You book direct, with no platform commission."].filter(Boolean).join(" "),
  };
  return {
    cesta: aptCesta(z, v), zeme: z, vlastnost: v, nemovitosti: ps, kanon, h1, perex,
    drobek: z && v ? { cs: `${countryOf(z).name.cs}, ${v.fraze.cs}`, en: `${countryOf(z).name.en}, ${v.fraze.en}` } : z ? countryOf(z).name : { cs: v!.fraze.cs.replace(/^./, (c) => c.toUpperCase()), en: v!.fraze.en.replace(/^./, (c) => c.toUpperCase()) },
    titulek: { cs: `${h1.cs}, rezervace napřímo`, en: `${h1.en}, booked direct` },
    popis: {
      cs: `${h1.cs}, které Fragmento samo vybírá a spravuje. ${v ? v.veta.cs + " " : ""}Ceny napřímo bez provize, volné termíny a mapa.`,
      en: `${h1.en} that Fragmento selects and looks after itself. ${v ? v.veta.en + " " : ""}Direct prices with no commission, free dates and a map.`,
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

/** Kombinace země + vlastnost s jediným domem: stránka zůstává pro navigaci, ale bez indexace a mimo sitemapu (tenký obsah). */
export const jeTenka = (s: StrankaApt) => !!(s.zeme && s.vlastnost && !s.kanon && s.nemovitosti.length < 2);
