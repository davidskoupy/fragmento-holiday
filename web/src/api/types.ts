// Datový kontrakt šablony. Odpovídá contract/openapi.yaml.
// Backend (Vladimír, Roman) vrací tyto tvary; šablona nic jiného nečeká.

export type Lang = "cs" | "en";
export type T = { cs: string; en: string };

export type Amenity = "bazen" | "more" | "hory" | "parkovani" | "wellness" | "pes";

export interface Property {
  slug: string;
  name: T;
  type: "apartman" | "vila";
  country: string;            // ISO 3166-1 alpha-2, malými písmeny
  place: T;
  geo: [number, number];
  rooms: number;
  bathrooms: number;
  area: number;               // m²
  terrace?: number;           // m²
  garden?: number;            // m²
  maxGuests: number;
  amenities: Amenity[];
  highlights: { cs: string[]; en: string[] };
  perex: T;
  photos: string[];
  nightly: number;            // základní cena za noc v EUR (ukázka)
  minNights: number;
  rating?: number;            // 0–10
  reviews?: number;
  features?: string[];        // klíče vybavení s ikonou (src/data/extras.ts)
  nearby?: { icon: string; name: T; geo: [number, number] }[];
  tips?: { icon: string; h: T; p: T }[];
  description?: { cs: string[]; en: string[] };   // delší popis po odstavcích
  locality?: { heading: T; perex: T; attractions: { cs: string[]; en: string[] } };
  continent?: string;         // evropa | asie | …
  countryName?: T;
  tags?: string[];            // štítky z katalogu Fragmenta (sea, mountain, surf…)
  suitableFor?: string[];     // pro koho: pary | rodiny | lyze | parta | surf (ručně, má přednost před pravidly)
  photoAlts?: T[];            // popisky fotek (podle nich šablona řadí fotky do místností)
  verification?: Verification; // Ověřeno Fragmentem (u vlastních nemovitostí vždy)
  bedrooms?: { beds: { type: "double" | "single" | "bunk" | "sofa"; count: number }[]; photo?: number | null }[];
  faq?: { q: T; a: T }[];
  /** Fotky a videa, které nahráli hosté po pobytu (po schválení správcem). */
  guestMedia?: GuestMedia[];
  /** Krátké video od správce natočené na místě. */
  managerVideo?: { src: string; poster?: string; duration: number; author: string; recordedAt: string };
  kids?: { cot?: boolean; highChair?: boolean; babyBath?: boolean; stairGate?: boolean; fencedPool?: boolean | null; toys?: boolean };
}

export interface Verification {
  by: "fragmento";
  checkedAt: string;          // YYYY-MM, poslední osobní kontrola
  wifiMbps?: number;          // změřená rychlost Wi-Fi
  mainBed?: string;           // rozměr hlavní postele, např. "180 × 200"
  keys?: "osobne" | "schranka"; // předání klíčů
}

export interface AvailabilityDay {
  date: string;               // YYYY-MM-DD
  available: boolean;
  price: number;              // EUR za noc
}

export interface QuoteRequest {
  slug: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  usePoints?: boolean;
}

export interface QuoteLine { label: T; amount: number }

export interface Quote {
  slug: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  lines: QuoteLine[];
  total: number;              // EUR, vše v ceně
  pointsUsed: number;
  pointsDiscount: number;     // EUR
  toPay: number;              // EUR
  pointsEarned: number;
  pointsEarnedValue: number;  // EUR
  czkApprox: number;          // orientačně v Kč
  touristTaxNote: T;
  freeCancelUntil: string;    // YYYY-MM-DD
}

export type BookingStatus =
  | "koncept" | "drzi_se" | "ceka_3ds" | "plati_se" | "potvrzeno"
  | "doplnit_udaje" | "platba_selhala" | "vyprselo" | "obsazeno" | "stornovano" | "probehlo";

export interface Contact {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  note?: string;
}

export interface Booking {
  id: string;                 // např. FH-2027-0142
  status: BookingStatus;
  quote: Quote;
  contact?: Contact;
  heldUntil?: string;         // ISO čas
  paymentMethod?: "karta" | "apple" | "google";
  createdAt: string;
}

export type PointsEntryState = "ceka" | "pripsano" | "pouzito" | "expiruje" | "expirovano";

export interface PointsEntry {
  date: string;
  label: T;
  points: number;             // + připsáno, − použito
  state: PointsEntryState;
  expires?: string;
}

export interface PointsAccount {
  balance: number;
  value: number;              // EUR
  pending: number;
  nextExpiry?: { date: string; points: number };
  history: PointsEntry[];
}

export interface Tier {
  level: "host" | "stalý" | "domaci" | "registrovany";
  stays24m: number;
  multiplier: number;
  nextLevel?: { level: string; staysNeeded: number };
}

export interface Guest {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  lang: Lang;
  marketing: boolean;
}

export interface DocumentItem {
  id: string;
  type: "potvrzeni" | "faktura";
  bookingId: string;
  date: string;
  amount: number;
}

export interface Config {
  phase: 1 | 2;
  holdMinutes: number;
  czkRate: number;
  pointValue: number;         // EUR za 1 bod
  contact: { phone: string; email: string };
}

export interface ApiError { code: "TERM_TAKEN" | "HOLD_EXPIRED" | "PAYMENT_DECLINED" | "NETWORK" | "NOT_FOUND" | "LINK_EXPIRED"; message: string }

// Hodnocení hostů (GET /properties/{slug}/reviews)
export interface Review {
  id: string;
  name: string;               // křestní jméno hosta
  country: string;            // ISO 3166-1 alpha-2
  date: string;               // YYYY-MM (měsíc pobytu)
  tripType: "rodina" | "par" | "pratele" | "sam";
  rating: number;             // 0–10
  text: string;
  lang: Lang | string;
}
export interface ReviewSummary {
  rating: number;
  count: number;
  categories: { key: "cistota" | "poloha" | "komunikace" | "vybaveni" | "hodnota"; score: number }[];
  items: Review[];
}

// AI průvodce k nemovitosti (POST /properties/{slug}/guide)
export interface GuideMessage { role: "host" | "pruvodce"; text: string }
export interface GuideReply { text: string; suggestions?: string[] }

export interface GuestMedia { type: "photo" | "video"; src: string; poster?: string; author: string; country?: string; date: string }
