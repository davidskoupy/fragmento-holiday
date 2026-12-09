// SEO a LLM: seznam veřejných stránek (sitemap, llms.txt), absolutní adresy
// a strukturovaná data schema.org. Nové sekce (např. magazín) přidají své
// stránky do VEREJNE_STRANKY nebo vlastním exportem do seoStranky().
import type { Property, T } from "../api/types";
import { LANG, SITE, SITE_CS, SITE_EN, KONTAKT, ZNACKA } from "../config/web";
import { properties, bySlug, countries } from "./properties";
import { STRANKY, sekceOf } from "./nav";
import { CLANKY } from "./inspirace";
import { enCesta } from "./cesty";
import { strankyInspirace, strankyApartmanu, jeTenka } from "./parametry";

export const txt = (x: T | string) => (typeof x === "string" ? x : x[LANG]);
/** Absolutní adresa stránky v aktuálním jazyce (cesta bez základu webu, např. "hledani/"). */
export const abs = (cesta = "") => SITE + cesta.replace(/^\//, "");
export const absCs = (cesta = "") => SITE_CS + cesta.replace(/^\//, "");
export const absEn = (cesta = "") => SITE_EN + enCesta(cesta.replace(/^\//, ""));

/** Cesty, které se nikdy neindexují (osobní a transakční stránky). */
export const NEVEREJNE = ["ucet/", "rezervace/", "ulozene/", "poradce/"];
export const jeNeverejna = (cesta: string) => NEVEREJNE.some((p) => cesta.startsWith(p));

export const VYCHOZI_OBRAZEK = bySlug("vila-dokola-korenec")?.photos[0] ?? properties[0]?.photos[0] ?? "";

export interface SeoStranka { cesta: string; nazev: T; popis?: T; zmena?: string; priorita?: number; obrazky?: string[] }

/** Veřejné informační stránky. Pořadí = pořadí v llms.txt. */
const INFO = ["jak-to-funguje", "standard", "vernostni-program", "pomoc", "storno-a-podminky", "kontakt"];
const PRAVNI: SeoStranka[] = [
  { cesta: "ochrana-osobnich-udaju/", nazev: { cs: "Ochrana osobních údajů", en: "Privacy policy" }, priorita: 0.2 },
  { cesta: "cookies/", nazev: { cs: "Cookies", en: "Cookies" }, priorita: 0.2 },
];

/** Další sekce (magazín apod.) se sem zaregistrují, aby se dostaly do sitemap a llms.txt. */
const doplnkove: (() => SeoStranka[])[] = [];
export const pridejSeoStranky = (f: () => SeoStranka[]) => { doplnkove.push(f); };

export function seoStranky(): SeoStranka[] {
  return [
    { cesta: "", nazev: { cs: "Apartmány a vily napřímo", en: "Apartments and villas, booked direct" }, popis: ZNACKA.popis, priorita: 1 },
    { cesta: "hledani/", nazev: STRANKY["hledani"].nazev, popis: { cs: "Všechny apartmány a vily s filtry a mapou.", en: "All apartments and villas, with filters and a map." }, priorita: 0.9 },
    ...strankyApartmanu().filter((s) => !s.kanon && !jeTenka(s)).map((s) => ({ cesta: s.cesta, nazev: s.h1, popis: s.popis, priorita: s.zeme && s.vlastnost ? 0.6 : 0.7, obrazky: s.nemovitosti.slice(0, 3).map((p) => p.photos[0]).filter(Boolean) })),
    ...properties.map((p) => ({ cesta: `nemovitost/${p.slug}/`, nazev: p.name, popis: p.perex, priorita: 0.8, obrazky: p.photos.slice(0, 5) })),
    ...INFO.map((k) => ({ cesta: STRANKY[k].href, nazev: STRANKY[k].nazev, popis: STRANKY[k].popis, priorita: 0.5 })),
    { cesta: STRANKY["inspirace"].href, nazev: STRANKY["inspirace"].nazev, popis: STRANKY["inspirace"].popis, priorita: 0.6 },
    ...strankyInspirace().filter((s) => !s.kanon).map((s) => ({ cesta: s.cesta, nazev: s.h1, popis: s.popis, priorita: 0.5 })),
    ...CLANKY.map((c) => ({ cesta: `inspirace/${c.slug}/`, nazev: c.nazev, popis: c.perex, zmena: c.aktualizovano, priorita: 0.6, obrazky: [c.foto] })),
    ...doplnkove.flatMap((f) => f()),
    ...PRAVNI,
  ];
}

// ───────────── schema.org ─────────────

export const orgId = () => absCs("#organizace");

export function schemaOrganizace() {
  return {
    "@type": "TravelAgency",
    "@id": orgId(),
    name: ZNACKA.nazev,
    url: SITE,
    logo: abs(ZNACKA.logo),
    image: VYCHOZI_OBRAZEK,
    description: txt(ZNACKA.popis),
    telephone: KONTAKT.tel,
    email: KONTAKT.email,
    parentOrganization: { "@type": "Organization", name: ZNACKA.materska.nazev, url: ZNACKA.materska.url },
    contactPoint: [{
      "@type": "ContactPoint", contactType: "customer service", telephone: KONTAKT.tel, email: KONTAKT.email,
      availableLanguage: ["cs", "en"],
      hoursAvailable: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "18:00" },
    }],
    areaServed: "Worldwide",
  };
}

export function schemaWeb() {
  return {
    "@type": "WebSite", "@id": abs("#web"), url: SITE, name: ZNACKA.nazev, inLanguage: LANG,
    publisher: { "@id": orgId() },
  };
}

export function schemaDrobky(polozky: { nazev: T | string; cesta?: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: polozky.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: txt(x.nazev), ...(x.cesta !== undefined ? { item: abs(x.cesta) } : {}) })),
  };
}

export function schemaFaq(faq: { q: T; a: T }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: txt(f.q), acceptedAnswer: { "@type": "Answer", text: txt(f.a) } })),
  };
}

const VYBAVENI: Record<string, T> = {
  bazen: { cs: "Bazén", en: "Pool" }, more: { cs: "U moře", en: "Near the sea" }, hory: { cs: "Na horách", en: "In the mountains" },
  parkovani: { cs: "Parkování", en: "Parking" }, wellness: { cs: "Sauna a wellness", en: "Sauna and spa" }, pes: { cs: "Pes vítán", en: "Pets allowed" },
};

/** Nemovitost jako VacationRental (Google) s ubytováním, polohou, hodnocením a cenou od. */
export function schemaNemovitost(p: Property) {
  const url = abs(`nemovitost/${p.slug}/`);
  const zeme = countries[p.country];
  const mena = LANG === "en" ? "EUR" : "CZK";
  const cena = LANG === "en" ? p.nightly : p.nightlyCzk;
  return {
    "@type": "VacationRental",
    "@id": url + "#ubytovani",
    identifier: p.slug,
    name: txt(p.name),
    url,
    description: txt(p.perex),
    image: p.photos.slice(0, 8),
    brand: { "@id": orgId() },
    address: { "@type": "PostalAddress", addressLocality: txt(p.place), addressCountry: p.country.toUpperCase() },
    geo: { "@type": "GeoCoordinates", latitude: p.geo[0], longitude: p.geo[1] },
    ...(p.rating && p.reviews ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, bestRating: 10, worstRating: 1, ratingCount: p.reviews } } : {}),
    containsPlace: {
      "@type": "Accommodation",
      additionalType: "EntirePlace",
      accommodationCategory: p.type === "vila" ? "Villa" : "Apartment",
      numberOfRooms: p.rooms,
      ...(p.bedroomCount ? { numberOfBedrooms: p.bedroomCount } : {}),
      numberOfBathroomsTotal: p.bathrooms,
      occupancy: { "@type": "QuantitativeValue", maxValue: p.maxGuests },
      floorSize: { "@type": "QuantitativeValue", value: p.area, unitCode: "MTK" },
      amenityFeature: p.amenities.map((a) => ({ "@type": "LocationFeatureSpecification", name: txt(VYBAVENI[a] ?? { cs: a, en: a }), value: true })),
      petsAllowed: p.amenities.includes("pes"),
    },
    ...(cena ? { offers: { "@type": "Offer", url, priceCurrency: mena, price: cena, priceSpecification: { "@type": "UnitPriceSpecification", price: cena, priceCurrency: mena, unitCode: "DAY", referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "DAY" } }, eligibleDuration: { "@type": "QuantitativeValue", minValue: p.minNights, unitCode: "DAY" }, seller: { "@id": orgId() } } } : {}),
    ...(zeme ? { containedInPlace: { "@type": "Country", name: txt(zeme) } } : {}),
  };
}

/** Seznam nemovitostí (úvod, výsledky) jako ItemList odkazů. */
export function schemaSeznam(ps: Property[]) {
  return {
    "@type": "ItemList",
    itemListElement: ps.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`nemovitost/${p.slug}/`), name: txt(p.name) })),
  };
}

/** Obalí uzly do jednoho @graph pro <script type="application/ld+json">. */
export const graf = (uzly: object[]) => JSON.stringify({ "@context": "https://schema.org", "@graph": uzly }).replace(/</g, "\\u003c");

/** Drobečky informační stránky stejně jako ObsahNav (Domů / sekce / stránka). */
export function schemaDrobkyInfo(k: string) {
  const ja = STRANKY[k];
  const sk = sekceOf(ja.sekce);
  return schemaDrobky([{ nazev: { cs: "Domů", en: "Home" }, cesta: "" }, ...(sk.href !== ja.href ? [{ nazev: sk.nazev, cesta: sk.href }] : []), { nazev: ja.nazev, cesta: ja.href }]);
}
