// Katalog nemovitostí pro šablonu a mock API.
// Zdroj: data z fragmento.cz (src/data/fragmento/rentals.json, obnova skriptem
// scripts/fragmento_import.py). Co v nich chybí (cena za noc, minimální pobyt,
// hodnocení, počet hostů u části nemovitostí, anglické texty), doplňuje
// src/data/fragmento/doplnky.json, dokud to nedodá backend.
import type { Amenity, Property, T } from "../api/types";
import data from "./fragmento/rentals.json";
import doplnky from "./fragmento/doplnky.json";
import prekladyEn from "./fragmento/preklady-en.json";
// Ukázková data, která zatím backend neposílá (ověření, ložnice, dětská výbava). Viz scripts/ukazkova_data.mjs.
import ukazka from "./fragmento/ukazkova-data.json";

type Lang3 = { cs: string | null; en: string | null; de?: string | null };
interface Doplnek {
  type: "apartman" | "vila"; nightly: number; nightlyCzk?: number; minNights: number; rating?: number | null; reviews?: number | null; maxGuests: number;
  amenities: Amenity[]; name?: T; place?: T; perex?: T; highlights?: { cs?: string[]; en?: string[] };
  rooms?: number; bathrooms?: number; area?: number; geo?: [number, number]; pro?: string[];
}
const D = doplnky as unknown as Record<string, Doplnek>;
interface Ukazka {
  overeno: { kontrola: string; wifiMbps: number; hlavniPostel: string; klice: "osobne" | "schranka" };
  loznice: { postele: { typ: string; pocet: number }[]; foto: number | null }[];
  deti: { postylka: boolean; zidlicka: boolean; vanicka: boolean; zabranaSchody: boolean; oplocenyBazen: boolean | null; hracky: boolean };
}
const U = ukazka as unknown as Record<string, Ukazka>;
const TYP_POSTELE: Record<string, "double" | "single" | "bunk" | "sofa"> = { manzelska: "double", samostatna: "single", palanda: "bunk", gauc: "sofa" };
// Časové pásmo a pobytová taxa podle země nemovitosti, dokud je nedodá backend
// (pole timezone a touristTax). Taxa je odhad, přesnou částku určuje obec.
const PASMO: Record<string, string> = { hr: "Europe/Zagreb", it: "Europe/Rome", cz: "Europe/Prague", es: "Europe/Madrid", th: "Asia/Bangkok", id: "Asia/Makassar", om: "Asia/Muscat", ph: "Asia/Manila" };
const TAXA: Record<string, Property["touristTax"]> = {
  hr: { perPersonNight: { EUR: 2, CZK: 50 }, childrenFreeUnder: 12, note: { cs: "Pobytová taxa v Chorvatsku je asi 2 € za osobu a noc, děti do 12 let neplatí. Platí se na místě.", en: "Croatian tourist tax is about €2 per person per night; children under 12 are exempt. Paid on site." } },
  it: { perPersonNight: { EUR: 2, CZK: 50 }, childrenFreeUnder: 14, note: { cs: "Imposta di soggiorno je asi 2 € za osobu a noc, děti do 14 let neplatí. Platí se na místě.", en: "The Italian imposta di soggiorno is about €2 per person per night; children under 14 are exempt. Paid on site." } },
  cz: { perPersonNight: { EUR: 2, CZK: 50 }, childrenFreeUnder: 18, note: { cs: "Poplatek z pobytu je nejvýš 50 Kč za osobu a noc, děti do 18 let neplatí. Platí se na místě.", en: "The Czech local fee is at most CZK 50 per person per night; under-18s are exempt. Paid on site." } },
};
/** Ceník v Kč, dokud ho nedodá backend: vlastní částka z doplnky.json, jinak zaokrouhlená ukázka. */
const cenaKc = (eur: number) => Math.round((eur * 24.5) / 50) * 50;
const KONTINENT: Record<string, string> = { europe: "evropa", asia: "asie", america: "amerika", africa: "afrika", oceania: "oceanie" };

// Obchodní věty (prodej podílů) do textů pro hosty nepatří.
const OBCHOD = /vlastn[ií]ctv|spoluvlast|investi|výnos|podíl|zhodnoc|prodej|splátk|nabízíme podíl|cenu pod/i;
// Věty z prodeje a ze stavby, které hostům nedávají smysl (vyřazují se po větách, ne celé odstavce).
const PRODEJNI_VETA = /prohlídk|viewing|společník|as a resident|second home|druhý domov|zkolaudovan|provoz spustíme|dokončujeme interiér|v ceně je už zahrnut|rekreačním pronájmu|Chcete vědět víc|contact us for more/i;
const bezProdeje = (t: string) => (t.match(/[^.!?…]+[.!?…]*\s*/g) ?? [t]).filter((v) => !PRODEJNI_VETA.test(v)).join("").trim();
const cisty = (t: string) => bezProdeje(t.replace(/^\s*-\s*/, "").replace(/\*\*/g, "").trim());
const odstavce = (a: string[] | null | undefined) => (a ?? []).filter((t) => t && !/^\*\*[^*]+\*\*$/.test(t.trim()) && !OBCHOD.test(t)).map(cisty).filter((t) => t.length > 50);
type PrekladEn = { description?: string[]; locality?: { heading: string; perex: string; attractions: string[] } };
const PREKLAD = (prekladyEn as { properties: Record<string, PrekladEn> }).properties;
const ALTY_EN = (prekladyEn as { alts: Record<string, string> }).alts;
const txt = (v: Lang3 | null | undefined, fb = ""): T => ({ cs: v?.cs ?? fb, en: v?.en ?? v?.cs ?? fb });

type Raw = (typeof data.properties)[number];
// Počet ložnic: české „3+kk“ znamená 3 obytné místnosti včetně obýváku s kuchyní,
// tedy 2 ložnice. Kde popis uvádí jinak (Moon a Sun mají 4 ložnice), platí výjimka.
const LOZNICE: Record<string, number> = { "uluwatu-moon-vila-4kk": 4, "uluwatu-sun-vila-4kk": 4 };
function pocetLoznic(slug: string, titulek: string, mistnosti: number) {
  if (LOZNICE[slug]) return LOZNICE[slug];
  return /\d\+kk/i.test(titulek) ? Math.max(1, mistnosti - 1) : mistnosti;
}
function prevod(r: Raw): Property {
  const d = D[r.slug];
  const dest = r.destination as unknown as { cs: { flag: string; name: string; continent: string }; en: { name: string } };
  const benefity = (r.benefits?.cs ?? []).filter((b: string) => !OBCHOD.test(b));
  const benefityEn = (r.benefits?.en ?? []).filter((b: string) => !OBCHOD.test(b));
  const popisCs = odstavce(r.description?.cs as string[]);
  const prelozeno = (r.translatedTo as string[]).includes("en");
  const pre = PREKLAD[r.slug];
  const popisEn = prelozeno ? odstavce(r.description?.en as string[]) : pre?.description ?? popisCs;
  const loc = r.locality as unknown as { cs: { heading: string; perex: string | null; paragraphs: string[]; attractions: string[] }; en: { heading: string; perex: string | null; attractions: string[] } } | null;
  const misto = (r.locationLabel?.cs ?? "").split("|")[0].trim();
  const perexCs = d.perex?.cs ?? popisCs[0] ?? r.quote?.cs ?? "";
  return {
    slug: r.slug,
    name: d.name ?? { cs: `${r.name.cs}, ${r.title.cs}`, en: `${r.name.en}, ${r.title.en}` },
    type: d.type,
    country: dest.cs.flag,
    countryName: { cs: dest.cs.name, en: dest.en.name },
    continent: KONTINENT[dest.cs.continent] ?? dest.cs.continent,
    place: d.place ?? { cs: misto, en: misto },
    geo: d.geo ?? (r.geo ? [r.geo.lat, r.geo.lng] : [0, 0]),
    rooms: d.rooms ?? r.rooms ?? 2,
    bathrooms: d.bathrooms ?? r.bathrooms ?? 1,
    area: Math.round(d.area ?? r.areaM2 ?? 0),
    terrace: r.terraceM2 ? Math.round(r.terraceM2) : undefined,
    garden: r.gardenM2 ? Math.round(r.gardenM2) : undefined,
    maxGuests: r.maxGuests ?? d.maxGuests,
    amenities: d.amenities,
    highlights: { cs: d.highlights?.cs ?? benefity, en: d.highlights?.en ?? (prelozeno ? benefityEn : benefity) },
    perex: { cs: perexCs, en: d.perex?.en ?? (prelozeno ? popisEn[0] ?? perexCs : perexCs) },
    description: popisCs.length > 1 ? { cs: popisCs, en: popisEn } : undefined,
    locality: loc && loc.cs.attractions?.length ? {
      heading: { cs: loc.cs.heading, en: prelozeno ? loc.en.heading : pre?.locality?.heading ?? loc.cs.heading },
      perex: prelozeno ? txt({ cs: loc.cs.perex, en: loc.en.perex }) : { cs: loc.cs.perex ?? "", en: pre?.locality?.perex ?? loc.cs.perex ?? "" },
      attractions: { cs: loc.cs.attractions.map(cisty), en: (prelozeno ? loc.en.attractions : pre?.locality?.attractions ?? loc.cs.attractions).map(cisty) },
    } : undefined,
    photos: (r.photos as { src: string }[]).map((f) => f.src),
    nightly: d.nightly,
    nightlyCzk: d.nightlyCzk ?? cenaKc(d.nightly),
    timezone: PASMO[dest.cs.flag],
    touristTax: TAXA[dest.cs.flag],
    minNights: d.minNights,
    rating: d.rating ?? undefined,
    reviews: d.reviews ?? undefined,
    // Popisky fotek: anglicky z katalogu, jinak z preklady-en.json, obecné „fotografie N“ jako „photo N“.
    photoAlts: (r.photos as { alt?: Lang3 }[]).map((f, i) => {
      const cs = f.alt?.cs ?? "";
      const en = f.alt?.en && f.alt.en !== cs ? f.alt.en : ALTY_EN[cs] ?? (/fotografie \d+$/.test(cs) ? `${(d.name ?? { en: r.name.en }).en}, photo ${i + 1}` : cs);
      return { cs, en };
    }),
    verification: U[r.slug] ? { by: "fragmento", checkedAt: U[r.slug].overeno.kontrola, wifiMbps: U[r.slug].overeno.wifiMbps, mainBed: U[r.slug].overeno.hlavniPostel, keys: U[r.slug].overeno.klice } : undefined,
    bedroomCount: pocetLoznic(r.slug, `${r.title.cs} ${r.slug}`, d.rooms ?? r.rooms ?? 2),
    bedrooms: U[r.slug]?.loznice.slice(0, pocetLoznic(r.slug, `${r.title.cs} ${r.slug}`, d.rooms ?? r.rooms ?? 2)).map((l) => ({ beds: l.postele.map((b) => ({ type: TYP_POSTELE[b.typ] ?? "double", count: b.pocet })), photo: l.foto })),
    guestMedia: U[r.slug]?.odHostu.map((m) => ({ type: "photo" as const, src: r.photos[m.foto]?.src ?? "", author: m.autor, country: m.zeme, date: m.mesic })).filter((m) => m.src),
    managerVideo: U[r.slug] ? { src: U[r.slug].videoSpravce.src, poster: U[r.slug].videoSpravce.nahled, duration: U[r.slug].videoSpravce.delka, author: U[r.slug].videoSpravce.autor, recordedAt: U[r.slug].videoSpravce.natoceno } : undefined,
    kids: U[r.slug] ? { cot: U[r.slug].deti.postylka, highChair: U[r.slug].deti.zidlicka, babyBath: U[r.slug].deti.vanicka, stairGate: U[r.slug].deti.zabranaSchody, fencedPool: U[r.slug].deti.oplocenyBazen, toys: U[r.slug].deti.hracky } : undefined,
    tags: ((r.tags as unknown as { cs?: { key: string }[] } | null)?.cs ?? []).map((t) => t.key),
    suitableFor: d.pro,
  };
}

// Co se nabízí hostům, má v ostrém provozu řídit katalog fragmento.cz: parametr `isRented`
// („Pronajímá se“ v administraci, štítek PRONAJÍMÁ SE na fragmento.cz). Stav prodeje podílů
// (`status`, např. SOLD) na nabídku vliv nemá. Skryté záznamy (HIDDEN) pak také ne.
// Zatím šablona ukazuje všechny domy jako ukázková data (David 10. 12. 2026); jen pronajímané
// ukáže build s PUBLIC_NABIDKA=pronajimane. Viz contract/POZADAVKY-BACKEND.md, bod 12.
const JEN_PRONAJIMANE = import.meta.env.PUBLIC_NABIDKA === "pronajimane";
export const nabizetHostum = (r: { public: boolean; isRented: boolean }) => !JEN_PRONAJIMANE || (r.public && r.isRented);

// Nejdřív místa, která už hosté znají, pak ostatní podle zdroje.
const PORADI = Object.keys(D);
export const properties: Property[] = data.properties
  .filter((r) => nabizetHostum(r) && D[r.slug] && (r.photos as unknown[]).length > 0)
  .sort((a, b) => PORADI.indexOf(a.slug) - PORADI.indexOf(b.slug))
  .map(prevod);

export const countries: Record<string, T> = Object.fromEntries(
  properties.map((p) => [p.country, p.countryName ?? { cs: p.country, en: p.country }]),
);

export const amenityNames: Record<string, T> = {
  bazen: { cs: "Bazén", en: "Pool" },
  more: { cs: "U moře", en: "By the sea" },
  hory: { cs: "Hory", en: "Mountains" },
  parkovani: { cs: "Parkování", en: "Parking" },
  wellness: { cs: "Wellness a sauna", en: "Spa and sauna" },
  pes: { cs: "Pes vítán", en: "Dogs welcome" },
};

export const bySlug = (slug: string) => properties.find((p) => p.slug === slug);
