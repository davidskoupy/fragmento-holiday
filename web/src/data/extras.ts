// Doplňkové údaje k nemovitostem pro detail a úvod: vybavení s ikonami,
// místa v okolí (skutečné souřadnice, vzdálenost se počítá vzdušnou čarou),
// tipy z okolí a nálady pro úvodní stránku.
// Vybavení vychází z výhod v katalogu fragmento.cz; backend ho může vracet
// v poli `features` a `nearby` (viz contract/openapi.yaml).
import type { T } from "../api/types";
import { properties } from "./properties";

export interface Feature { icon: string; cs: string; en: string; group: "venku" | "uvnitr" | "sluzby" }
export const FEATURES: Record<string, Feature> = {
  vyhled_more: { icon: "view", cs: "Výhled na moře", en: "Sea view", group: "venku" },
  vyhled_hory: { icon: "view", cs: "Výhled na hory", en: "Mountain view", group: "venku" },
  zapad: { icon: "sunset", cs: "Výhled na západy slunce", en: "Sunset views", group: "venku" },
  bazen: { icon: "pool", cs: "Bazén", en: "Pool", group: "venku" },
  bazen_vyhr: { icon: "pool", cs: "Vyhřívaný bazén", en: "Heated pool", group: "venku" },
  terasa: { icon: "sun", cs: "Terasa", en: "Terrace", group: "venku" },
  stresni_terasa: { icon: "sun", cs: "Střešní terasa", en: "Roof terrace", group: "venku" },
  zahrada: { icon: "garden", cs: "Vlastní zahrada", en: "Private garden", group: "venku" },
  gril: { icon: "grill", cs: "Gril", en: "Barbecue", group: "venku" },
  wifi: { icon: "wifi", cs: "Wi-Fi", en: "Wi-Fi", group: "uvnitr" },
  kuchyn: { icon: "kitchen", cs: "Vybavená kuchyň", en: "Equipped kitchen", group: "uvnitr" },
  klima: { icon: "ac", cs: "Klimatizace", en: "Air conditioning", group: "uvnitr" },
  kino: { icon: "cinema", cs: "Domácí kino", en: "Home cinema", group: "uvnitr" },
  design: { icon: "design", cs: "Designový interiér", en: "Designer interior", group: "uvnitr" },
  pradlo: { icon: "linen", cs: "Ložní prádlo a ručníky", en: "Bed linen and towels", group: "uvnitr" },
  sauna: { icon: "sauna", cs: "Sauna", en: "Sauna", group: "sluzby" },
  virivka: { icon: "hottub", cs: "Privátní vířivka", en: "Private hot tub", group: "sluzby" },
  fitness: { icon: "gym", cs: "Fitness", en: "Gym", group: "sluzby" },
  spa: { icon: "spa", cs: "Lázně a wellness", en: "Spa and wellness", group: "sluzby" },
  resort: { icon: "resort", cs: "Služby resortu", en: "Resort services", group: "sluzby" },
  parkovani: { icon: "park", cs: "Vlastní parkování", en: "Private parking", group: "sluzby" },
  uklid: { icon: "broom", cs: "Závěrečný úklid v ceně", en: "Final cleaning included", group: "sluzby" },
  skibus: { icon: "bus", cs: "Skibus kousek od domu", en: "Ski bus nearby", group: "sluzby" },
};
export const GROUPS: Record<Feature["group"], T> = {
  venku: { cs: "Venku a výhled", en: "Outdoors and views" },
  uvnitr: { cs: "Uvnitř", en: "Inside" },
  sluzby: { cs: "Pohodlí a služby", en: "Comfort and services" },
};

const zaklad = ["wifi", "kuchyn", "pradlo", "uklid"];
export const featuresBySlug: Record<string, string[]> = {
  "apartina-3kk": ["vyhled_more", "bazen_vyhr", "stresni_terasa", "terasa", "sauna", "fitness", "parkovani", "klima", ...zaklad],
  "apartina-2kk": ["vyhled_more", "bazen_vyhr", "terasa", "sauna", "fitness", "parkovani", "klima", ...zaklad],
  "apartman-2kk-v-srdci-alp": ["vyhled_hory", "skibus", "spa", "parkovani", ...zaklad],
  "apartman-na-sjezdovce-plesivec": ["vyhled_hory", "kino", "design", "parkovani", ...zaklad],
  "vila-dokola-korenec": ["virivka", "sauna", "zahrada", "zapad", "terasa", "parkovani", ...zaklad],
  "boutique-vila-luna-4kk-v-tropicke-zahrade": ["zahrada", "vyhled_more", "resort", "spa", "design", "klima", ...zaklad],
  "boutique-vila-nova-3kk-v-tropicke-zahrade": ["zahrada", "vyhled_more", "resort", "spa", "klima", ...zaklad],
  "uluwatu-bali-4kk": ["bazen", "zahrada", "spa", "klima", ...zaklad],
  "banga-vila-3kk": ["bazen", "zahrada", "spa", "klima", ...zaklad],
};

export interface Nearby { icon: string; name: T; geo: [number, number] }
const zadar: Nearby[] = [
  { icon: "city", name: { cs: "Zadar, staré město", en: "Zadar old town" }, geo: [44.1157, 15.2244] },
  { icon: "plane", name: { cs: "Letiště Zadar", en: "Zadar airport" }, geo: [44.1083, 15.3467] },
  { icon: "hike", name: { cs: "NP Paklenica", en: "Paklenica National Park" }, geo: [44.3637, 15.4757] },
  { icon: "beach", name: { cs: "Ostrov Pag, Most Paški", en: "Pag island bridge" }, geo: [44.3533, 15.2575] },
];
const samui: Nearby[] = [
  { icon: "plane", name: { cs: "Letiště Ko Samui", en: "Samui airport" }, geo: [9.5478, 100.0623] },
  { icon: "city", name: { cs: "Fisherman’s Village, Bophut", en: "Fisherman’s Village, Bophut" }, geo: [9.5600, 100.0270] },
  { icon: "beach", name: { cs: "Pláž Chaweng", en: "Chaweng beach" }, geo: [9.5310, 100.0620] },
];
const uluwatu: Nearby[] = [
  { icon: "plane", name: { cs: "Letiště Denpasar", en: "Denpasar airport" }, geo: [-8.7482, 115.1675] },
  { icon: "surf", name: { cs: "Pláž Padang Padang", en: "Padang Padang beach" }, geo: [-8.8111, 115.1031] },
  { icon: "view", name: { cs: "Chrám Uluwatu", en: "Uluwatu temple" }, geo: [-8.8291, 115.0849] },
];
export const nearbyBySlug: Record<string, Nearby[]> = {
  "apartina-3kk": zadar, "apartina-2kk": zadar,
  "apartman-2kk-v-srdci-alp": [
    { icon: "ski", name: { cs: "Passo del Tonale", en: "Passo del Tonale" }, geo: [46.2600, 10.5800] },
    { icon: "ski", name: { cs: "Ledovec Presena", en: "Presena glacier" }, geo: [46.2272, 10.5856] },
    { icon: "plane", name: { cs: "Letiště Bergamo", en: "Bergamo airport" }, geo: [45.6739, 9.7042] },
  ],
  "apartman-na-sjezdovce-plesivec": [
    { icon: "ski", name: { cs: "Klínovec", en: "Klínovec" }, geo: [50.3958, 12.9675] },
    { icon: "city", name: { cs: "Boží Dar", en: "Boží Dar" }, geo: [50.4097, 12.9246] },
    { icon: "city", name: { cs: "Karlovy Vary", en: "Karlovy Vary" }, geo: [50.2319, 12.8720] },
  ],
  "vila-dokola-korenec": [
    { icon: "golf", name: { cs: "Golf Kořenec", en: "Kořenec golf course" }, geo: [49.5280, 16.7580] },
    { icon: "hike", name: { cs: "Propast Macocha", en: "Macocha Abyss" }, geo: [49.3733, 16.7294] },
    { icon: "city", name: { cs: "Brno", en: "Brno" }, geo: [49.1951, 16.6068] },
  ],
  "boutique-vila-luna-4kk-v-tropicke-zahrade": samui, "boutique-vila-nova-3kk-v-tropicke-zahrade": samui,
  "uluwatu-bali-4kk": uluwatu, "banga-vila-3kk": uluwatu,
};

export interface Tip { icon: string; h: T; p: T }
const tipyZadar: Tip[] = [
  { icon: "sunset", h: { cs: "Západ slunce u Varhan moře", en: "Sunset at the Sea Organ" }, p: { cs: "V Zadaru hrají vlny na kamenné varhany na nábřeží. Přijeďte hodinu před západem a zůstaňte na Pozdrav slunci.", en: "In Zadar the waves play a stone organ on the waterfront. Arrive an hour before sunset and stay for the Sun Salutation lights." } },
  { icon: "hike", h: { cs: "Kaňony Paklenice", en: "Paklenica canyons" }, p: { cs: "Národní park pod Velebitem má stezky pro rodiny i lezce. Ráno je tam stín a klid.", en: "The national park under Velebit has trails for families and climbers. Mornings are shady and quiet." } },
  { icon: "beach", h: { cs: "Ostrov Pag", en: "Pag island" }, p: { cs: "Přes most jste za chvíli na Pagu: písečné pláže, solná pole a ovčí sýr paški sir.", en: "Cross the bridge to Pag for sandy beaches, salt pans and the famous Pag cheese." } },
];
const tipySamui: Tip[] = [
  { icon: "city", h: { cs: "Páteční trh v Bophutu", en: "Friday market in Bophut" }, p: { cs: "Fisherman’s Village ožívá v pátek večer stánky s jídlem a muzikou.", en: "Fisherman’s Village comes alive on Friday evenings with food stalls and music." } },
  { icon: "surf", h: { cs: "Mořský park Ang Thong", en: "Ang Thong Marine Park" }, p: { cs: "Celodenní výlet lodí mezi vápencové ostrovy, šnorchlování a výhled z vyhlídky.", en: "A day trip by boat among limestone islands, with snorkelling and a viewpoint hike." } },
];
const tipyUluwatu: Tip[] = [
  { icon: "view", h: { cs: "Tanec kecak u chrámu", en: "Kecak dance at the temple" }, p: { cs: "Chrám Uluwatu stojí na útesu nad oceánem. Večerní tanec kecak se tančí při západu slunce.", en: "Uluwatu temple sits on a cliff above the ocean. The kecak dance is performed at sunset." } },
  { icon: "surf", h: { cs: "Pláže pod útesy", en: "Beaches below the cliffs" }, p: { cs: "Padang Padang a Bingin jsou malé zátoky se schody dolů. Surfaři ráno, rodiny při odlivu.", en: "Padang Padang and Bingin are small coves reached by steps. Surfers in the morning, families at low tide." } },
];
export const tipsBySlug: Record<string, Tip[]> = {
  "apartina-3kk": tipyZadar, "apartina-2kk": tipyZadar,
  "apartman-2kk-v-srdci-alp": [
    { icon: "ski", h: { cs: "Lyžování i v létě", en: "Skiing even in summer" }, p: { cs: "Ledovec Presena je otevřený velkou část roku. Skibus jezdí kousek od domu.", en: "The Presena glacier is open much of the year. The ski bus stops close to the house." } },
    { icon: "bike", h: { cs: "Bikepark a průsmyky", en: "Bike park and passes" }, p: { cs: "V létě se z Tonale jezdí na kole přes Gavii a Mortirolo, legendy Gira.", en: "In summer, ride from Tonale over the Gavia and Mortirolo passes, Giro legends." } },
  ],
  "apartman-na-sjezdovce-plesivec": [
    { icon: "ski", h: { cs: "Lyže od dveří", en: "Ski from the door" }, p: { cs: "Apartmán stojí přímo na svahu Plešivce. Na Klínovec je to kousek autem.", en: "The apartment sits right on the Plešivec slope. Klínovec is a short drive away." } },
    { icon: "hike", h: { cs: "Běžky po Krušných horách", en: "Cross-country in the Ore Mountains" }, p: { cs: "Upravené stopy vedou z Božího Daru po hřebeni. V létě tytéž trasy pěšky.", en: "Groomed trails run along the ridge from Boží Dar. In summer, walk the same routes." } },
  ],
  "vila-dokola-korenec": [
    { icon: "golf", h: { cs: "Golf za humny", en: "Golf next door" }, p: { cs: "Vila stojí v areálu golfových domů. Hřiště máte doslova za plotem.", en: "The villa is part of the golf houses. The course is literally over the fence." } },
    { icon: "hike", h: { cs: "Moravský kras", en: "Moravian Karst" }, p: { cs: "Propast Macocha a Punkevní jeskyně jsou na půldenní výlet autem.", en: "The Macocha Abyss and Punkva Caves make an easy half-day trip by car." } },
  ],
  "boutique-vila-luna-4kk-v-tropicke-zahrade": tipySamui, "boutique-vila-nova-3kk-v-tropicke-zahrade": tipySamui,
  "uluwatu-bali-4kk": tipyUluwatu, "banga-vila-3kk": tipyUluwatu,
};

/** Vzdálenost vzdušnou čarou v km */
export function km(a: [number, number], b: [number, number]) {
  const R = 6371, r = Math.PI / 180;
  const dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
export const kmText = (d: number) => (d < 1 ? `${Math.round(d * 10) * 100} m` : `${d < 10 ? d.toFixed(1).replace(".", ",") : Math.round(d)} km`);

/** Nálady na úvodní stránce: filtr výsledků + fotka */
export interface Mood { key: string; title: T; sub: T; photo: string; href: string }

/** Kategorie (ikonové taby) na úvodu: co filtrují */
export interface Category { key: string; icon: string; label: T; test: (p: { amenities: string[]; country: string }) => boolean }
export const CATEGORIES: Category[] = [
  { key: "vse", icon: "sun", label: { cs: "Vše", en: "All" }, test: () => true },
  { key: "hory", icon: "ski", label: { cs: "Na horách", en: "Mountains" }, test: (p) => p.amenities.includes("hory") || p.country === "cz" },
  { key: "more", icon: "beach", label: { cs: "U moře", en: "By the sea" }, test: (p) => p.amenities.includes("more") },
  { key: "bazen", icon: "pool", label: { cs: "Bazén", en: "Pool" }, test: (p) => p.amenities.includes("bazen") },
  { key: "wellness", icon: "sauna", label: { cs: "Wellness", en: "Wellness" }, test: (p) => p.amenities.includes("wellness") },
  { key: "tropy", icon: "moon", label: { cs: "Tropy v zimě", en: "Tropics in winter" }, test: (p) => TEPLO_V_ZIME.includes(p.country) },
];

// Údaje z backendu mají přednost, jinak doplněk z tohoto souboru
// Bez ručního seznamu odvodíme vybavení z hlavních předností a parametrů.
const KLICOVA: [RegExp, string][] = [
  [/výhled.*moř|moř.*výhled|sea view/i, "vyhled_more"], [/výhled.*hor|alp/i, "vyhled_hory"], [/západ/i, "zapad"],
  [/vyhřívan/i, "bazen_vyhr"], [/bazén|pool/i, "bazen"], [/střešn/i, "stresni_terasa"], [/teras/i, "terasa"],
  [/zahrad/i, "zahrada"], [/sauna/i, "sauna"], [/vířivk/i, "virivka"], [/fitness|posilovn|gym/i, "fitness"],
  [/spa|lázn|wellness/i, "spa"], [/resort|areál/i, "resort"], [/parkov|garáž/i, "parkovani"], [/design/i, "design"], [/kino/i, "kino"], [/skibus/i, "skibus"],
];
export const featuresOf = (p: { slug: string; features?: string[]; highlights?: { cs: string[] }; terrace?: number; garden?: number; amenities?: string[] }) => {
  const rucne = p.features ?? featuresBySlug[p.slug];
  if (rucne) return rucne.filter((k) => FEATURES[k]);
  const text = (p.highlights?.cs ?? []).join(" · ");
  const f = new Set<string>();
  KLICOVA.forEach(([re, k]) => { if (re.test(text)) f.add(k); });
  if (f.has("bazen_vyhr")) f.delete("bazen");
  if (f.has("stresni_terasa")) f.delete("terasa");
  if (p.terrace && !f.has("stresni_terasa")) f.add("terasa");
  if (p.garden) f.add("zahrada");
  if (p.amenities?.includes("bazen") && !f.has("bazen_vyhr")) f.add("bazen");
  ["wifi", "klima", "kuchyn", "pradlo", "uklid"].forEach((k) => f.add(k));
  return [...f].filter((k) => FEATURES[k]);
};
export const nearbyOf = (p: { slug: string; nearby?: Nearby[] }) => p.nearby ?? nearbyBySlug[p.slug] ?? [];
export const tipsOf = (p: { slug: string; tips?: Tip[] }) => p.tips ?? tipsBySlug[p.slug] ?? [];

// Země a kontinenty pro karty, filtr a megamenu (z dat nemovitostí)
export const CONTINENTS: Record<string, T> = {
  evropa: { cs: "Evropa", en: "Europe" },
  asie: { cs: "Asie", en: "Asia" },
  amerika: { cs: "Amerika", en: "Americas" },
  afrika: { cs: "Afrika", en: "Africa" },
};
export const countryOf = (code: string) => {
  const p = properties.find((x) => x.country === code);
  return { name: p?.countryName ?? { cs: code.toUpperCase(), en: code.toUpperCase() }, continent: p?.continent ?? "" };
};
/** Kontinenty, na kterých máme aspoň jedno místo */
export const continentsInUse = () => Object.entries(CONTINENTS).filter(([k]) => properties.some((p) => p.continent === k));
/** Teplo i v zimě (tropy a Omán) */
export const TEPLO_V_ZIME = ["th", "id", "ph", "om", "cr"];

// S kým jedete: předvýběr nemovitostí pro páry, rodiny, lyžaře, party a surfaře.
// Backend může poslat `suitableFor` (ručně nastavené skupiny), jinak je odvodíme
// z údajů, které o místě máme. Ručně jde skupiny přepsat v doplnky.json (pole `pro`).
export interface Pro { key: string; icon: string; label: T; short: T; sub: T }
export const PRO: Pro[] = [
  { key: "pary", icon: "heart", label: { cs: "Pro páry", en: "For couples" }, short: { cs: "Pár", en: "Couple" }, sub: { cs: "Romantika ve dvou", en: "Romance for two" } },
  { key: "rodiny", icon: "family", label: { cs: "S dětmi", en: "With kids" }, short: { cs: "S dětmi", en: "With kids" }, sub: { cs: "Místo na hraní i spaní", en: "Room to play and sleep" } },
  { key: "lyze", icon: "ski", label: { cs: "Na lyže a běžky", en: "Ski and cross-country" }, short: { cs: "Na lyže", en: "Skiing" }, sub: { cs: "Svah nebo stopa kousek od dveří", en: "Slopes or trails close by" } },
  { key: "parta", icon: "guests", label: { cs: "S partou", en: "With friends" }, short: { cs: "S partou", en: "Friends" }, sub: { cs: "Víc ložnic, společný stůl", en: "More bedrooms, one big table" } },
  { key: "surf", icon: "surf", label: { cs: "Pro surfaře", en: "For surfers" }, short: { cs: "Surf", en: "Surf" }, sub: { cs: "Vlny na dosah", en: "Waves within reach" } },
];
export const proByKey = (k: string) => PRO.find((g) => g.key === k);

type ProData = { suitableFor?: string[]; maxGuests: number; rooms: number; amenities: string[]; highlights: { cs: string[]; en: string[] }; garden?: number; tags?: string[] };
const hl = (p: ProData) => p.highlights.cs.join(" · ");
const maBazen = (p: ProData) => p.amenities.includes("bazen") || /bazén/i.test(hl(p));
const maZahradu = (p: ProData) => !!p.garden || /zahrad/i.test(hl(p));
const PRAVIDLA: Record<string, (p: ProData) => boolean> = {
  pary: (p) => p.maxGuests <= 5,
  rodiny: (p) => p.maxGuests >= 6 && p.rooms >= 3 && (maBazen(p) || maZahradu(p)),
  lyze: (p) => p.amenities.includes("hory") || /běžk|sjezd|lyž/i.test(hl(p)),
  parta: (p) => p.maxGuests >= 8 || p.rooms >= 4,
  surf: (p) => (p.tags ?? []).includes("surf"),
};
export const proOf = (p: ProData) => p.suitableFor ?? PRO.filter((g) => PRAVIDLA[g.key](p)).map((g) => g.key);

const hosteCs = (n: number) => `${n} ${n >= 5 ? "hostů" : "hosté"}`;
const loznCs = (n: number) => `${n} ${n >= 5 ? "ložnic" : n === 1 ? "ložnice" : "ložnice"}`;
const najdi = (p: ProData, re: RegExp): T | null => { const i = p.highlights.cs.findIndex((h) => re.test(h)); return i < 0 ? null : { cs: p.highlights.cs[i], en: p.highlights.en[i] ?? p.highlights.cs[i] }; };
/** Krátký důvod, proč se místo pro skupinu hodí */
export function proDuvod(p: ProData, key: string): T {
  const cs: string[] = []; const en: string[] = [];
  const pridej = (c: string, e: string) => { cs.push(c); en.push(e); };
  if (key === "pary") {
    pridej(`až ${hosteCs(p.maxGuests)}`, `up to ${p.maxGuests} guests`);
    const h = najdi(p, /výhled|západ|wellness|sauna|vířiv|bazén|spa|klid/i); if (h) pridej(h.cs.toLowerCase(), h.en.toLowerCase());
  } else if (key === "rodiny") {
    pridej(loznCs(p.rooms), `${p.rooms} bedrooms`);
    if (maBazen(p)) pridej("bazén", "pool");
    if (maZahradu(p)) pridej("zahrada", "garden");
    pridej(`až ${hosteCs(p.maxGuests)}`, `up to ${p.maxGuests} guests`);
  } else if (key === "lyze") {
    const h = najdi(p, /sjezd|svah|skibus|lyž|ledov|běžk/i);
    if (h) pridej(h.cs, h.en); else pridej("Na horách", "In the mountains");
  } else if (key === "parta") {
    pridej(`až ${hosteCs(p.maxGuests)}`, `up to ${p.maxGuests} guests`); pridej(loznCs(p.rooms), `${p.rooms} bedrooms`);
    const h = najdi(p, /vířiv|sauna|bazén|gril|kino/i); if (h) pridej(h.cs.toLowerCase(), h.en.toLowerCase());
  } else if (key === "surf") {
    const h = najdi(p, /surf|vln|pláž/i);
    if (h) pridej(h.cs, h.en); else pridej("Surfové pláže na dosah", "Surf beaches nearby");
  }
  const vel = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  return { cs: vel(cs.join(", ")), en: vel(en.join(", ")) };
}
export const proCount = (key: string) => properties.filter((p) => proOf(p).includes(key)).length;

// Místnosti fotek podle popisků (alt). Backend může poslat štítek místnosti přímo.
export const MISTNOSTI: { key: string; label: T; re: RegExp }[] = [
  { key: "loznice", label: { cs: "Ložnice", en: "Bedrooms" }, re: /ložnic|postel/i },
  { key: "koupelna", label: { cs: "Koupelny", en: "Bathrooms" }, re: /koupel|sprch|vana|toalet|wc\b/i },
  { key: "obyvak", label: { cs: "Obývák a kuchyně", en: "Living and kitchen" }, re: /obýv|kuchy|jídel|sedačk|krb|ostrůvek|interiér/i },
  { key: "venku", label: { cs: "Venku a okolí", en: "Outdoors and area" }, re: /teras|bazén|zahrad|venk|exteriér|dům|vila|výhled|pláž|balkon|pergol|areál|moře|hory|sjezd/i },
];
export const mistnostFotky = (alt: string) => MISTNOSTI.find((m) => m.re.test(alt))?.key ?? "jine";

export const POSTEL: Record<string, { cs: [string, string, string]; en: [string, string] }> = {
  double: { cs: ["manželská postel", "manželské postele", "manželských postelí"], en: ["double bed", "double beds"] },
  single: { cs: ["samostatná postel", "samostatné postele", "samostatných postelí"], en: ["single bed", "single beds"] },
  bunk: { cs: ["palanda", "palandy", "palandy"], en: ["bunk bed", "bunk beds"] },
  sofa: { cs: ["rozkládací gauč", "rozkládací gauče", "rozkládacích gaučů"], en: ["sofa bed", "sofa beds"] },
};
export const posteleText = (beds: { type: string; count: number }[]): T => ({
  cs: beds.map((b) => `${b.count} ${POSTEL[b.type]?.cs[b.count === 1 ? 0 : b.count < 5 ? 1 : 2] ?? ""}`).join(", "),
  en: beds.map((b) => `${b.count} ${POSTEL[b.type]?.en[b.count === 1 ? 0 : 1] ?? ""}`).join(", "),
});

export const DETI: { key: string; icon: string; label: T }[] = [
  { key: "cot", icon: "baby", label: { cs: "Dětská postýlka", en: "Cot" } },
  { key: "highChair", icon: "food", label: { cs: "Jídelní židlička", en: "High chair" } },
  { key: "babyBath", icon: "bath", label: { cs: "Dětská vanička", en: "Baby bath" } },
  { key: "stairGate", icon: "shield", label: { cs: "Zábrana na schody", en: "Stair gate" } },
  { key: "fencedPool", icon: "pool", label: { cs: "Oplocený bazén", en: "Fenced pool" } },
  { key: "toys", icon: "family", label: { cs: "Hračky a hry", en: "Toys and games" } },
];

/** Časté dotazy na detailu, skládané z údajů o místě. Backend může poslat vlastní `faq`. */
export function faqOf(p: { maxGuests: number; minNights: number; amenities: string[]; verification?: { wifiMbps?: number; keys?: string }; kids?: { cot?: boolean }; faq?: { q: T; a: T }[] }): { q: T; a: T }[] {
  if (p.faq?.length) return p.faq;
  const park = p.amenities.includes("parkovani");
  const pes = p.amenities.includes("pes");
  const out: { q: T; a: T }[] = [
    { q: { cs: "Je u domu parkování?", en: "Is there parking?" }, a: park ? { cs: "Ano, vlastní parkovací místo je v ceně.", en: "Yes, a private parking space is included." } : { cs: "Vlastní parkování tu není. Kde zaparkovat nejblíž, napíšeme v pokynech k příjezdu.", en: "There is no private parking. We’ll tell you the nearest option in the arrival instructions." } },
    { q: { cs: "Jak probíhá předání klíčů?", en: "How do we get the keys?" }, a: p.verification?.keys === "osobne" ? { cs: "Klíče vám osobně předá náš správce. Čas příjezdu si domluvíte předem.", en: "Our property manager hands over the keys in person. You agree the arrival time in advance." } : { cs: "Klíče jsou ve schránce s kódem u vchodu. Kód pošleme den před příjezdem.", en: "The keys are in a code box at the entrance. We send the code the day before you arrive." } },
    { q: { cs: "Jak rychlá je Wi-Fi?", en: "How fast is the Wi-Fi?" }, a: p.verification?.wifiMbps ? { cs: `Při poslední kontrole jsme naměřili ${p.verification.wifiMbps} Mb/s, na videohovory i práci stačí.`, en: `We measured ${p.verification.wifiMbps} Mbps at our last check, enough for video calls and work.` } : { cs: "Wi-Fi je zdarma v celém domě.", en: "Wi-Fi is free throughout." } },
    { q: { cs: "Můžeme přijet se psem?", en: "Can we bring a dog?" }, a: pes ? { cs: "Ano, pes je vítán. Napište nám prosím předem, jak je velký.", en: "Yes, dogs are welcome. Please let us know its size in advance." } : { cs: "Tady zvířata bohužel povolená nejsou.", en: "Unfortunately pets aren’t allowed here." } },
    { q: { cs: "Jaký je nejkratší pobyt?", en: "What is the minimum stay?" }, a: { cs: `Nejkratší pobyt je ${p.minNights} ${p.minNights < 5 ? "noci" : "nocí"}. Úklid a prádlo jsou v ceně.`, en: `The minimum stay is ${p.minNights} nights. Cleaning and linen are included.` } },
    { q: { cs: "Hodí se to pro malé děti?", en: "Is it suitable for small children?" }, a: p.kids?.cot ? { cs: "Ano, dětskou postýlku i židličku připravíme zdarma. Co dalšího je k dispozici, najdete ve vybavení pro děti.", en: "Yes, we prepare a cot and high chair free of charge. See the kids’ equipment for more." } : { cs: "Napište nám, co pro děti potřebujete, a domluvíme se.", en: "Tell us what you need for the children and we’ll arrange it." } },
    { q: { cs: "Kolik nás může přijet?", en: "How many of us can stay?" }, a: { cs: `Nejvíc ${p.maxGuests} ${p.maxGuests < 5 ? "hosté" : "hostů"} včetně dětí.`, en: `Up to ${p.maxGuests} guests including children.` } },
  ];
  return out;
}

// AI průvodce na detailu: koho se ptát, ve 4. pádě („Zeptejte se na …“), a hotové otázky z dat domu a Inspirace.
// Čeština skloňuje jména domů i míst, proto ruční seznam; dům, který v něm chybí, dostane obecné „tento dům a okolí“.
const PRUVODCE_NA: Record<string, T> = {
  "al-mouj-apartman-oman": { cs: "Al Mouj a Maskat", en: "Al Mouj and Muscat" },
  "apartina-2kk": { cs: "Apartinu a Rtinu", en: "Apartina and Rtina" },
  "apartina-3kk": { cs: "Apartinu a Rtinu", en: "Apartina and Rtina" },
  "apartman-2kk-v-srdci-alp": { cs: "apartmán a Ponte di Legno", en: "the apartment and Ponte di Legno" },
  "apartman-na-sjezdovce-plesivec": { cs: "apartmán Na sjezdovce a Abertamy", en: "Na Sjezdovce and Abertamy" },
  "banga-vila-3kk": { cs: "vilu Harmonia a Uluwatu", en: "Villa Harmonia and Uluwatu" },
  "boutique-vila-luna-4kk-v-tropicke-zahrade": { cs: "vilu Luna a Mae Nam", en: "Villa Luna and Mae Nam" },
  "boutique-vila-nova-3kk-v-tropicke-zahrade": { cs: "vilu Nova a Mae Nam", en: "Villa Nova and Mae Nam" },
  "casares-playa-3kk": { cs: "Casares Playa a okolí", en: "Casares Playa and the area" },
  "designovy-apartman-3kk-spanelsko": { cs: "apartmán a Casares Costa", en: "the apartment and Casares Costa" },
  "lintaon-hills-filipiny": { cs: "Lintaon Hills a Leyte", en: "Lintaon Hills and Leyte" },
  "thajsko-la-casita": { cs: "La Casitu a okolí", en: "La Casita and the area" },
  "uluwatu-bali-4kk": { cs: "vilu Eclipse a Uluwatu", en: "Villa Eclipse and Uluwatu" },
  "uluwatu-moon-vila-4kk": { cs: "vilu Moon a Uluwatu", en: "Villa Moon and Uluwatu" },
  "uluwatu-sun-vila-4kk": { cs: "vilu Sun a Uluwatu", en: "Villa Sun and Uluwatu" },
  "vila-dokola-korenec": { cs: "vilu Dokola a Kořenec", en: "Villa Dokola and Kořenec" },
  "virgin-beach-villa-aurora": { cs: "vilu Aurora a Virgin Beach", en: "Villa Aurora and Virgin Beach" },
};
export const pruvodceNa = (p: { slug: string; guideAbout?: T }): T => p.guideAbout ?? PRUVODCE_NA[p.slug] ?? { cs: "tento dům a okolí", en: "this place and the area" };

/** Až 4 otázky pro průvodce: z článků Inspirace k domu, nejbližší místo z okolí, děti, parkování / cesta. */
export function pruvodceOtazky(p: { slug: string; geo: [number, number]; nearby?: Nearby[]; tips?: Tip[] }, zClanku: { otazky: { cs: string[]; en: string[] }; odpovedi?: { cs: (string | null)[] } }[] = []): { cs: string[]; en: string[] } {
  const cs: string[] = [], en: string[] = [];
  const pridej = (c: string, e: string) => { if (cs.length < 4 && !cs.includes(c)) { cs.push(c); en.push(e); } };
  // z článků jen otázky, na které máme ověřenou odpověď (skutečná AI pak odpoví na všechno)
  for (const c of zClanku) c.otazky.cs.forEach((q, i) => { if (cs.length < 2 && (!c.odpovedi || c.odpovedi.cs[i])) pridej(q, c.otazky.en[i] ?? q); });
  const blizko = nearbyOf(p).map((n) => ({ ...n, d: km(p.geo, n.geo) })).sort((a, z) => a.d - z.d)[0];
  if (blizko) pridej(`Jak daleko je ${blizko.name.cs}?`, `How far is ${blizko.name.en}?`);
  pridej("Hodí se pro děti?", "Is it good for kids?");
  if (tipsOf(p).length || blizko) pridej("Tipy na výlety v okolí", "Tips for trips nearby");
  pridej("Jak se tam dostaneme?", "How do we get there?");
  return { cs, en };
}
