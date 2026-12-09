// llms.txt (llmstxt.org): stručný průvodce webem pro AI asistenty a vyhledávače.
// Skládá se ze stejných dat jako web, takže nové nemovitosti a sekce přibudou samy.
import type { APIRoute } from "astro";
import { LANG, KONTAKT, ZNACKA, SITE_CS, SITE_EN } from "../config/web";
import { properties, countries } from "../data/properties";
import { seoStranky, abs, txt } from "../data/seo";

const cs = LANG === "cs";
const T = (c: string, e: string) => (cs ? c : e);
const cena = (n: number) => (cs ? `${n.toLocaleString("cs-CZ")} Kč` : `€${n.toLocaleString("en-GB")}`);

// Místo a země bez zdvojení („Uluwatu, Bali“ + „Bali“).
const misto = (p: { place: { cs: string; en: string }; country: string }) => {
  const m = txt(p.place), z = txt(countries[p.country] ?? { cs: p.country, en: p.country });
  return m.toLowerCase().endsWith(z.toLowerCase()) ? m : `${m}, ${z}`;
};

export const GET: APIRoute = () => {
  const ostatni = seoStranky().filter((s) => s.cesta !== "" && !s.cesta.startsWith("nemovitost/"));
  const radky = [
    `# ${ZNACKA.nazev}`,
    "",
    `> ${txt(ZNACKA.popis)}`,
    "",
    T(
      `Fragmento Holiday je značka společnosti Fragmento (${ZNACKA.materska.url}). Každou nemovitost Fragmento samo vybírá, osobně ověřuje a spravuje. Rezervuje se napřímo u Fragmenta, bez zprostředkovatele, proto je cena nejvýhodnější na internetu. Ceny jsou v Kč i v eurech, každá měna má vlastní ceník. Za pobyty se sbírají věrnostní body.`,
      `Fragmento Holiday is a brand of Fragmento (${ZNACKA.materska.url}). Fragmento selects, personally checks and manages every property itself. You book directly with Fragmento, with no intermediary, which is why the price is the best online. Prices are in euros and Czech koruna, each with its own price list. Stays earn loyalty points.`,
    ),
    "",
    T(`Kontakt: ${KONTAKT.tel}, ${KONTAKT.email}, ${KONTAKT.hodiny.cs}.`, `Contact: ${KONTAKT.tel}, ${KONTAKT.email}, ${KONTAKT.hodiny.en}.`),
    T(`Anglická verze: ${SITE_EN}llms.txt`, `Czech version: ${SITE_CS}llms.txt`),
    "",
    T("## Apartmány a vily", "## Apartments and villas"),
    "",
    ...properties.map((p) => {
      const fakta = [
        misto(p),
        p.type === "vila" ? T("vila", "villa") : T("apartmán", "apartment"),
        T(`až ${p.maxGuests} hostů`, `up to ${p.maxGuests} guests`),
        p.bedroomCount ? T(`${p.bedroomCount} ${p.bedroomCount === 1 ? "ložnice" : p.bedroomCount < 5 ? "ložnice" : "ložnic"}`, `${p.bedroomCount} bedroom${p.bedroomCount === 1 ? "" : "s"}`) : "",
        `${p.area} m²`,
        T(`od ${cena(cs ? p.nightlyCzk : p.nightly)} za noc`, `from ${cena(p.nightly)} a night`),
        p.rating && p.reviews ? T(`hodnocení ${p.rating}/10 (${p.reviews})`, `rated ${p.rating}/10 (${p.reviews})`) : "",
      ].filter(Boolean).join(" · ");
      return `- [${txt(p.name)}](${abs(`nemovitost/${p.slug}/`)}): ${fakta}. ${txt(p.perex)}`;
    }),
    "",
    T("## Jak to funguje a pomoc", "## How it works and help"),
    "",
    `- [${T("Všechny apartmány a vily", "All apartments and villas")}](${abs("hledani/")}): ${T("filtry podle místa, termínu, počtu hostů a pro koho (páry, rodiny, lyže, parta, surf)", "filter by place, dates, guests and who it suits (couples, families, skiing, groups, surfing)")}`,
    ...ostatni.map((s) => `- [${txt(s.nazev)}](${abs(s.cesta)})${s.popis ? `: ${txt(s.popis)}` : ""}`),
    "",
  ];
  return new Response(radky.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
