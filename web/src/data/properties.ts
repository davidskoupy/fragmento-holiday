// Katalog nemovitostí pro mock API.
// Názvy, místa, parametry, výhody, popisy a fotky jsou převzaté z katalogu
// fragmento.cz (stav 8. 12. 2026). Ceny za noc, dostupnost a hodnocení jsou
// UKÁZKOVÉ: vymyslel je návrh, dokud je nedodá backend.
import type { Property } from "../api/types";

const IMG = "https://www.fragmento.cz/media/properties/";
const fotky = (slug: string, cisla: string[]) => cisla.map((c) => `${IMG}${slug}/${c}.webp`);
const n = (k: number) => Array.from({ length: k }, (_, i) => String(i + 1).padStart(2, "0"));

export const properties: Property[] = [
  {
    slug: "apartina-3kk",
    name: { cs: "Apartina, apartmán 3+kk", en: "Apartina, 3-room apartment" },
    type: "apartman",
    country: "hr",
    place: { cs: "Rtina (Ražanac) u Zadaru", en: "Rtina (Ražanac) near Zadar" },
    geo: [44.299, 15.2924],
    rooms: 3, bathrooms: 2, area: 84, terrace: 45, maxGuests: 6,
    amenities: ["bazen", "more", "parkovani", "wellness"],
    highlights: {
      cs: ["Výhled na moře", "Vyhřívaný bazén", "Fitness a sauna", "Panoramatická střešní terasa", "Kousek od pláže", "Vlastní parkovací stání"],
      en: ["Sea view", "Heated pool", "Gym and sauna", "Panoramic roof terrace", "A short walk to the beach", "Private parking space"],
    },
    perex: {
      cs: "Apartmány v butikovém domě Apartina jsou nové, plně zařízené a pár set metrů od moře. Ráno se probudíte s výhledem na Jaderské moře, večer posedíte na střešní terase při západu slunce.",
      en: "The apartments in the Apartina boutique house are new, fully furnished and a few hundred metres from the sea. Wake up to a view of the Adriatic and end the day on the roof terrace at sunset.",
    },
    photos: fotky("apartina-3kk", n(8)),
    nightly: 165, minNights: 3, rating: 9.8, reviews: 46,
  },
  {
    slug: "apartina-2kk",
    name: { cs: "Apartina, apartmán 2+kk", en: "Apartina, 2-room apartment" },
    type: "apartman",
    country: "hr",
    place: { cs: "Rtina (Ražanac) u Zadaru", en: "Rtina (Ražanac) near Zadar" },
    geo: [44.299, 15.2924],
    rooms: 2, bathrooms: 1, area: 49, terrace: 16, maxGuests: 4,
    amenities: ["bazen", "more", "parkovani", "wellness"],
    highlights: {
      cs: ["Výhled na moře", "Vyhřívaný bazén", "Fitness a sauna", "Kousek od pláže"],
      en: ["Sea view", "Heated pool", "Gym and sauna", "A short walk to the beach"],
    },
    perex: {
      cs: "Menší apartmán ve stejném butikovém domě jako Apartina 3+kk. Pro dva až čtyři hosty, s terasou, bazénem a saunou v domě.",
      en: "A smaller apartment in the same boutique house as Apartina 3-room. For two to four guests, with a terrace, pool and sauna in the building.",
    },
    photos: fotky("apartina-2kk", n(8)),
    nightly: 115, minNights: 3, rating: 9.8, reviews: 31,
  },
  {
    slug: "apartman-2kk-v-srdci-alp",
    name: { cs: "Apartmán 2+kk v srdci Alp", en: "Apartment in the heart of the Alps" },
    type: "apartman",
    country: "it",
    place: { cs: "Ponte di Legno, Passo del Tonale", en: "Ponte di Legno, Passo del Tonale" },
    geo: [46.258, 10.5818],
    rooms: 2, bathrooms: 1, area: 42, maxGuests: 4,
    amenities: ["hory", "parkovani", "wellness"],
    highlights: {
      cs: ["100 km sjezdovek", "30 m od skibusu", "Lyžování na ledovci", "Cyklistika a bikepark", "Lázně a wellness", "Apartmán v centru obce"],
      en: ["100 km of ski slopes", "30 m from the ski bus", "Glacier skiing", "Cycling and bike park", "Spa and wellness", "In the village centre"],
    },
    perex: {
      cs: "Moderní apartmán s garážovým stáním a zázemím pro sportovce, v klidné části obce. Pěší zóna začíná hned u domu, v zimě lyže, v létě kolo.",
      en: "A modern apartment with garage parking and space for sports gear, in a quiet part of the village. The pedestrian zone starts at the door: skiing in winter, cycling in summer.",
    },
    photos: fotky("apartman-2kk-v-srdci-alp", n(8)),
    nightly: 130, minNights: 3, rating: 9.4, reviews: 18,
  },
  {
    slug: "apartman-na-sjezdovce-plesivec",
    name: { cs: "Apartmán Na sjezdovce, Krušné hory", en: "Na Sjezdovce apartment, Ore Mountains" },
    type: "apartman",
    country: "cz",
    place: { cs: "Abertamy, Krušné hory", en: "Abertamy, Ore Mountains" },
    geo: [50.3697, 12.8183],
    rooms: 3, bathrooms: 2, area: 118, terrace: 6, maxGuests: 6,
    amenities: ["hory", "parkovani"],
    highlights: {
      cs: ["Přímo na svahu Plešivce", "Designový interiér", "Vlastní domácí kino", "Vlastní parkovací stání", "Pěší turistika a běžky"],
      en: ["Right on the Plešivec slope", "Designer interior", "Private home cinema", "Private parking space", "Hiking and cross-country skiing"],
    },
    perex: {
      cs: "Designový mezonet ve výšce 1 028 m n. m., přímo na svahu Plešivce. Dvě ložnice, dvě koupelny, domácí kino a spací patra pod šikminami pro velkou rodinu nebo partu přátel.",
      en: "A designer maisonette at 1,028 m, right on the Plešivec slope. Two bedrooms, two bathrooms, a home cinema and sleeping lofts for a big family or a group of friends.",
    },
    photos: fotky("apartman-na-sjezdovce-plesivec", ["01", "06", "02", "03", "04", "05", "07", "08"]),
    nightly: 140, minNights: 2, rating: 9.6, reviews: 22,
  },
  {
    slug: "vila-dokola-korenec",
    name: { cs: "Vila Dokola, Golfové domy Kořenec", en: "Villa Dokola, Kořenec golf houses" },
    type: "vila",
    country: "cz",
    place: { cs: "Kořenec, Drahanská vrchovina", en: "Kořenec, Drahany Highlands" },
    geo: [49.53, 16.7538],
    rooms: 4, bathrooms: 3, area: 154, terrace: 26, garden: 1864, maxGuests: 8,
    amenities: ["wellness", "parkovani"],
    highlights: {
      cs: ["Privátní vířivka a sauna", "Zahrada s jezírkem", "Golfová hřiště na dosah", "Výhled na západy slunce", "Běžkařské tratě"],
      en: ["Private hot tub and sauna", "Garden with a pond", "Golf courses close by", "Sunset views", "Cross-country ski trails"],
    },
    perex: {
      cs: "Vilu navrhl architekt František Šmédek. Oblé tvary pouští světlo celý den, z každé místnosti je výhled do krajiny a privátní spa máte jen pro sebe.",
      en: "Designed by architect František Šmédek. The rounded shape lets in light all day, every room looks out over the countryside, and the private spa is yours alone.",
    },
    photos: fotky("vila-dokola-korenec", ["01", "06", "05", "04", "02", "07", "03"]),
    nightly: 240, minNights: 2, rating: 9.7, reviews: 27,
  },
  {
    slug: "boutique-vila-luna-4kk-v-tropicke-zahrade",
    name: { cs: "Butiková vila Luna 4+kk", en: "Boutique Villa Luna, 4 rooms" },
    type: "vila",
    country: "th",
    place: { cs: "Mae Nam, Ko Samui", en: "Mae Nam, Koh Samui" },
    geo: [9.5667, 99.9833],
    rooms: 4, bathrooms: 2, area: 133, terrace: 35, maxGuests: 8,
    amenities: ["more", "wellness"],
    highlights: {
      cs: ["Privátní tropická zahrada", "Výhled na moře", "Služby resortu", "Lázně a wellness", "Designový interiér"],
      en: ["Private tropical garden", "Sea view", "Resort services", "Spa and wellness", "Designer interior"],
    },
    perex: {
      cs: "Vily Hidden Lotus spojují čisté moderní linie s tropickou zahradou a otevřeným venkovním prostorem. Luna má 133 m², tři ložnice a dvě koupelny.",
      en: "The Hidden Lotus villas combine clean modern lines with a tropical garden and open outdoor space. Luna has 133 m², three bedrooms and two bathrooms.",
    },
    photos: fotky("boutique-vila-luna-4kk-v-tropicke-zahrade", n(8)),
    nightly: 210, minNights: 5, rating: 9.5, reviews: 14,
  },
  {
    slug: "boutique-vila-nova-3kk-v-tropicke-zahrade",
    name: { cs: "Butiková vila Nova 3+kk", en: "Boutique Villa Nova, 3 rooms" },
    type: "vila",
    country: "th",
    place: { cs: "Mae Nam, Ko Samui", en: "Mae Nam, Koh Samui" },
    geo: [9.5667, 99.9833],
    rooms: 3, bathrooms: 2, area: 115, terrace: 35, maxGuests: 6,
    amenities: ["more", "wellness"],
    highlights: {
      cs: ["Privátní tropická zahrada", "Výhled na moře", "Služby resortu", "Lázně a wellness"],
      en: ["Private tropical garden", "Sea view", "Resort services", "Spa and wellness"],
    },
    perex: {
      cs: "Sestra vily Luna ve stejném resortu Hidden Lotus. 115 m², dvě ložnice, dvě koupelny a terasa do zahrady.",
      en: "Luna's sister villa in the same Hidden Lotus resort. 115 m², two bedrooms, two bathrooms and a terrace opening onto the garden.",
    },
    photos: fotky("boutique-vila-nova-3kk-v-tropicke-zahrade", n(8)),
    nightly: 185, minNights: 5, rating: 9.5, reviews: 9,
  },
  {
    slug: "uluwatu-bali-4kk",
    name: { cs: "Uluwatu, Eclipse vila 4+kk", en: "Uluwatu, Eclipse Villa, 4 rooms" },
    type: "vila",
    country: "id",
    place: { cs: "Pecatu, Uluwatu, Bali", en: "Pecatu, Uluwatu, Bali" },
    geo: [-8.8283, 115.0879],
    rooms: 4, bathrooms: 2, area: 209, garden: 397, maxGuests: 6,
    amenities: ["bazen", "more", "wellness"],
    highlights: {
      cs: ["Vlastní zahrada s bazénem", "Pláže a vlny pro surfaře", "Spa a relaxace", "50 km od letiště"],
      en: ["Private garden with a pool", "Beaches and surf", "Spa and relaxation", "50 km from the airport"],
    },
    perex: {
      cs: "Minimalistická vila pro šest hostů v jedné z nejžádanějších lokalit Bali, známé plážemi a vlnami. Privátní bazén, terasa a plně vybavená kuchyně.",
      en: "A minimalist villa for six in one of Bali's most sought-after areas, known for its beaches and waves. Private pool, terrace and a fully equipped kitchen.",
    },
    photos: fotky("uluwatu-bali-4kk", n(8)),
    nightly: 195, minNights: 5, rating: 9.6, reviews: 21,
  },
  {
    slug: "banga-vila-3kk",
    name: { cs: "Uluwatu, Harmonia vila 3+kk", en: "Uluwatu, Harmonia Villa, 3 rooms" },
    type: "vila",
    country: "id",
    place: { cs: "Pecatu, Uluwatu, Bali", en: "Pecatu, Uluwatu, Bali" },
    geo: [-8.8283, 115.0879],
    rooms: 3, bathrooms: 1, area: 127, garden: 250, maxGuests: 6,
    amenities: ["bazen", "more", "wellness"],
    highlights: {
      cs: ["Vlastní zahrada s bazénem", "Pláže a vlny pro surfaře", "Spa a relaxace", "50 km od letiště"],
      en: ["Private garden with a pool", "Beaches and surf", "Spa and relaxation", "50 km from the airport"],
    },
    perex: {
      cs: "Menší vila ze stejné lokality jako Eclipse. Propojení s přírodou, privátní bazén a terasa, prostorný obývací pokoj s kuchyní.",
      en: "A smaller villa in the same area as Eclipse. Close to nature, with a private pool and terrace and a spacious living room with kitchen.",
    },
    photos: fotky("banga-vila-3kk", n(8)),
    nightly: 160, minNights: 5, rating: 9.3, reviews: 12,
  },
];

export const countries: Record<string, { cs: string; en: string }> = {
  hr: { cs: "Chorvatsko", en: "Croatia" },
  it: { cs: "Itálie", en: "Italy" },
  cz: { cs: "Česko", en: "Czechia" },
  th: { cs: "Thajsko", en: "Thailand" },
  id: { cs: "Bali", en: "Bali" },
};

export const amenityNames: Record<string, { cs: string; en: string }> = {
  bazen: { cs: "Bazén", en: "Pool" },
  more: { cs: "U moře", en: "By the sea" },
  hory: { cs: "Hory", en: "Mountains" },
  parkovani: { cs: "Parkování", en: "Parking" },
  wellness: { cs: "Wellness a sauna", en: "Spa and sauna" },
  pes: { cs: "Pes vítán", en: "Dogs welcome" },
};

export const bySlug = (slug: string) => properties.find((p) => p.slug === slug);
