// Mock API: chová se jako backend, ale běží v prohlížeči.
// Rezervace, přihlášení a body ukládá do localStorage, aby šlo
// proklikat celou cestu. Ceny a dostupnost jsou ukázkové.
import { properties, bySlug } from "../data/properties";
import type {
  AvailabilityDay, Booking, Config, Contact, DocumentItem, Guest, PointsAccount,
  Property, Quote, QuoteRequest, Tier, Currency, ApiError, ReviewSummary, Review, GuideReply, GuideMessage,
} from "./types";
import { clankyPro } from "../data/inspirace";
import { FEATURES, featuresBySlug, nearbyBySlug, tipsBySlug, km, kmText, TEPLO_V_ZIME, proOf, proByKey } from "../data/extras";

export const config: Config = {
  phase: 1,
  holdMinutes: 15,          // [doplní klient] délka držení termínu
  pointValue: { CZK: 0.75, EUR: 0.03 }, // 100 bodů = 3 € = 75 Kč (1 € = 25 Kč pevně pro body)
  contact: { phone: "+420 604 827 601", email: "info@fragmento.cz" },
};

// ───────── pomocné ─────────
export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parse = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const addDays = (s: string, n: number) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const nightsBetween = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000);

function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

const store = {
  get<T>(k: string, def: T): T { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* bez úložiště */ } },
  del(k: string) { try { localStorage.removeItem(k); } catch { /* */ } },
};

/** Scénář pro ukázku chybových stavů (přepíná se v liště návrhu). */
export type Scenario = "normal" | "platba_selhala" | "3ds" | "obsazeno" | "vyprselo" | "sit";
export const scenario = (): Scenario => store.get<Scenario>("fh-scenar", "normal");
export const setScenario = (s: Scenario) => store.set("fh-scenar", s);

const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
function fail(code: ApiError["code"], message: string): never { throw { code, message } as ApiError; }
async function net() { await wait(); if (scenario() === "sit") fail("NETWORK", "Spojení se nepodařilo."); }

/** Měna, kterou si host zvolil v patičce (backend dostane ?currency=). */
export const currency = (): Currency => (typeof document !== "undefined" && document.documentElement.dataset.mena === "EUR" ? "EUR" : "CZK");
/** Body: 1 bod za 1 € nebo za 25 Kč útraty. */
const zaBod = (c: Currency) => (c === "CZK" ? 25 : 1);
const zaokrouhli = (n: number, c: Currency) => (c === "CZK" ? Math.round(n / 10) * 10 : Math.round(n));

// ───────── ceny a dostupnost (ukázka) ─────────
function seasonFactor(p: Property, date: Date) {
  const m = date.getMonth() + 1;
  const mountain = p.amenities.includes("hory");
  if (m === 7 || m === 8) return mountain ? 1.0 : 1.35;
  if (m === 6 || m === 9) return 1.1;
  if (m === 12 || m <= 2) return mountain ? 1.3 : 0.9;
  return 1.0;
}
export function nightPrice(p: Property, day: string, c: Currency = currency()) {
  const d = parse(day);
  const weekend = d.getDay() === 5 || d.getDay() === 6 ? 1.08 : 1;
  return zaokrouhli((c === "CZK" ? p.nightlyCzk : p.nightly) * seasonFactor(p, d) * weekend, c);
}
/** Obsazené dny: deterministické bloky 3–7 nocí, zhruba třetina kalendáře. */
export function isBooked(slug: string, day: string) {
  const d = parse(day);
  const epoch = Math.floor(d.getTime() / 86400000);
  const block = Math.floor((epoch + (hash(slug) % 9)) / 6);
  return hash(slug + ":" + block) % 100 < 30;
}
function extraBooked(slug: string, day: string) {
  return store.get<string[]>("fh-obsazeno", []).some((k) => k === slug + ":" + day);
}

export async function listProperties(): Promise<Property[]> { await net(); return properties; }
export async function getProperty(slug: string): Promise<Property> {
  await net(); const p = bySlug(slug); if (!p) fail("NOT_FOUND", "Nemovitost nenalezena."); return p;
}
export function availabilitySync(slug: string, from: string, days: number, c: Currency = currency()): AvailabilityDay[] {
  const p = bySlug(slug)!; const today = iso(new Date());
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(from, i);
    return { date, available: date >= today && !isBooked(slug, date) && !extraBooked(slug, date), price: nightPrice(p, date, c) };
  });
}
export async function getAvailability(slug: string, from: string, days: number) { await net(); return availabilitySync(slug, from, days); }
/** Nejnižší cena za noc v každém dni napříč nabídkou (pro kalendář hledání). */
export async function getCheapest(from: string, days: number, zeme: string[] = []) {
  await net();
  const ps = properties.filter((p) => !zeme.length || zeme.includes(p.country));
  const all = ps.map((p) => availabilitySync(p.slug, from, days));
  return Array.from({ length: days }, (_, i) => {
    const free = all.map((a) => a[i]).filter((d) => d.available);
    return { date: addDays(from, i), available: free.length > 0, price: free.length ? Math.min(...free.map((d) => d.price)) : 0 };
  });
}

/** Jsou všechny noci volné? */
export function rangeFree(slug: string, checkIn: string, checkOut: string) {
  return availabilitySync(slug, checkIn, nightsBetween(checkIn, checkOut)).every((d) => d.available);
}
/** Nejbližší volný termín dané délky od data. */
export function nextFree(slug: string, from: string, nights: number, limit = 180) {
  for (let i = 0; i < limit; i++) { const a = addDays(from, i); if (rangeFree(slug, a, addDays(a, nights))) return a; }
  return null;
}

// ───────── kalkulace ─────────
/** plain = bez úrovně a bodů hosta (pro ukázkové pobyty, jinak by se počítání zacyklilo). */
export function quoteSync(r: QuoteRequest, plain = false): Quote {
  const p = bySlug(r.slug)!;
  const c = r.currency ?? currency();
  const nights = nightsBetween(r.checkIn, r.checkOut);
  const stay = availabilitySync(r.slug, r.checkIn, nights, c).reduce((s, d) => s + d.price, 0);
  const cleaning = c === "CZK" ? (p.type === "vila" ? 2200 : 1350) : p.type === "vila" ? 90 : 55;
  const total = stay + cleaning;
  const tier = plain ? null : currentTier();
  const acct = !plain && r.usePoints ? pointsSync() : null;
  const pointsUsed = r.usePoints && acct ? Math.min(acct.balance, Math.floor(total / config.pointValue[c])) : 0;
  const pointsDiscount = Math.round(pointsUsed * config.pointValue[c] * 100) / 100;
  const toPay = Math.round((total - pointsDiscount) * 100) / 100;
  const pointsEarned = Math.floor(toPay / zaBod(c)) * (tier?.multiplier ?? 1);
  const taxa = p.touristTax;
  const dospeli = r.adults, deti = r.children;
  const touristTaxEstimate = taxa ? Math.round(taxa.perPersonNight[c] * nights * (dospeli + (taxa.childrenFreeUnder ? 0 : deti)) * 100) / 100 : undefined;
  return {
    slug: r.slug, checkIn: r.checkIn, checkOut: r.checkOut, nights, guests: r.adults + r.children, currency: c,
    lines: [
      { label: { cs: `Ubytování, ${nights} ${nights === 1 ? "noc" : nights < 5 ? "noci" : "nocí"}`, en: `Stay, ${nights} night${nights === 1 ? "" : "s"}` }, amount: stay },
      { label: { cs: "Závěrečný úklid a povlečení", en: "Final cleaning and linen" }, amount: cleaning },
    ],
    total, pointsUsed, pointsDiscount, toPay, pointsEarned,
    pointsEarnedValue: Math.round(pointsEarned * config.pointValue[c] * 100) / 100,
    touristTaxNote: taxa?.note ?? { cs: "Pobytová taxa se platí na místě podle místních pravidel.", en: "Tourist tax is paid on site under local rules." },
    touristTaxEstimate,
    freeCancelUntil: addDays(r.checkIn, -30),
  };
}
export async function createQuote(r: QuoteRequest) { await net(); return quoteSync(r); }

// ───────── rezervace ─────────
const DRAFT = "fh-rozpracovana";
const BOOKINGS = "fh-rezervace";

export const draft = (): Booking | null => {
  const b = store.get<Booking | null>(DRAFT, null);
  // Host přepnul měnu uprostřed rezervace: kalkulaci přepočítáme z ceníku v nové měně.
  if (b && b.quote.currency !== currency() && (b.status === "koncept" || b.status === "drzi_se")) {
    const q = b.quote; b.quote = quoteSync({ slug: q.slug, checkIn: q.checkIn, checkOut: q.checkOut, adults: q.guests, children: 0, usePoints: q.pointsUsed > 0 });
    store.set(DRAFT, b);
  }
  return b;
};
const saveDraft = (b: Booking | null) => (b ? store.set(DRAFT, b) : store.del(DRAFT));

export async function startBooking(r: QuoteRequest): Promise<Booking> {
  await net();
  if (!rangeFree(r.slug, r.checkIn, r.checkOut)) fail("TERM_TAKEN", "Termín je obsazený.");
  const year = parse(r.checkIn).getFullYear();
  const id = `FH-${year}-${String(1000 + (hash(r.slug + r.checkIn + Date.now()) % 9000))}`;
  const b: Booking = { id, status: "koncept", quote: quoteSync(r), lang: document.documentElement.lang === "en" ? "en" : "cs", createdAt: new Date().toISOString() };
  saveDraft(b); return b;
}
export async function updateDraft(patch: { contact?: Contact; usePoints?: boolean; guests?: { adults: number; children: number } }) {
  await net(); const b = draft(); if (!b) fail("NOT_FOUND", "Rozpracovaná rezervace nenalezena.");
  if (patch.contact) b.contact = patch.contact;
  if (patch.usePoints !== undefined) {
    const q = b.quote; b.quote = quoteSync({ slug: q.slug, checkIn: q.checkIn, checkOut: q.checkOut, adults: q.guests, children: 0, usePoints: patch.usePoints });
  }
  saveDraft(b); return b;
}
export async function hold(): Promise<Booking> {
  await net(); const b = draft(); if (!b) fail("NOT_FOUND", "Rozpracovaná rezervace nenalezena.");
  if (scenario() === "obsazeno") { b.status = "obsazeno"; saveDraft(b); fail("TERM_TAKEN", "Termín si mezitím rezervoval někdo jiný."); }
  b.status = "drzi_se";
  const minutes = scenario() === "vyprselo" ? 0.1 : config.holdMinutes;
  b.heldUntil = b.heldUntil && b.heldUntil > new Date().toISOString() ? b.heldUntil : new Date(Date.now() + minutes * 60000).toISOString();
  saveDraft(b); return b;
}
const paid = new Set<string>(); // idempotence: druhé klepnutí vrátí výsledek prvního
export async function pay(method: Booking["paymentMethod"], idempotencyKey: string): Promise<Booking> {
  const b = draft(); if (!b) fail("NOT_FOUND", "Rozpracovaná rezervace nenalezena.");
  if (paid.has(idempotencyKey)) return b;
  paid.add(idempotencyKey);
  await wait(900);
  if (b.heldUntil && b.heldUntil < new Date().toISOString()) { b.status = "vyprselo"; saveDraft(b); paid.delete(idempotencyKey); fail("HOLD_EXPIRED", "Držení termínu vypršelo."); }
  if (scenario() === "sit") { paid.delete(idempotencyKey); fail("NETWORK", "Spojení se nepodařilo."); }
  if (scenario() === "platba_selhala") { b.status = "platba_selhala"; saveDraft(b); paid.delete(idempotencyKey); fail("PAYMENT_DECLINED", "Banka platbu zamítla."); }
  if (scenario() === "3ds") { b.status = "ceka_3ds"; saveDraft(b); await wait(2200); }
  b.status = "potvrzeno"; b.paymentMethod = method;
  const all = store.get<Booking[]>(BOOKINGS, []); all.unshift(b); store.set(BOOKINGS, all);
  const taken = store.get<string[]>("fh-obsazeno", []);
  for (let i = 0; i < b.quote.nights; i++) taken.push(b.quote.slug + ":" + addDays(b.quote.checkIn, i));
  store.set("fh-obsazeno", taken);
  if (b.quote.pointsUsed) spendPoints(b.quote.pointsUsed, b.id);
  if (b.contact) signInAs(b.contact.email, b.contact);
  saveDraft(null); store.set("fh-posledni", b.id);
  return b;
}
export const lastBooking = () => { const id = store.get<string | null>("fh-posledni", null); return id ? myBookingsSync().find((b) => b.id === id) ?? null : null; };
export function resetDraftStatus() { const b = draft(); if (b) { b.status = "koncept"; delete b.heldUntil; saveDraft(b); } }

// ───────── účet hosta ─────────
const SESSION = "fh-prihlasen";
export const session = () => store.get<Guest | null>(SESSION, null);

/** Ukázkový stálý host, aby účet nebyl prázdný. */
const demoEmail = "jana.novakova@example.com";
function demoBookings(): Booking[] {
  const mk = (id: string, slug: string, checkIn: string, nights: number, status: Booking["status"]): Booking => ({
    id, status, createdAt: addDays(checkIn, -60) + "T10:00:00Z",
    quote: quoteSync({ slug, checkIn, checkOut: addDays(checkIn, nights), adults: 2, children: 2 }, true),
    contact: { firstName: "Jana", lastName: "Nováková", email: demoEmail, phone: "+420 777 123 456", country: "CZ" },
    paymentMethod: "karta",
  });
  const t = iso(new Date());
  // Jen domy z nabídky (Pronajímá se); když oblíbený chybí, vezme se jiný nabízený.
  const dum = (slug: string, n: number) => (bySlug(slug) ?? properties[n % properties.length]).slug;
  return [
    mk("FH-2027-0142", dum("apartina-3kk", 0), addDays(t, 52), 7, "potvrzeno"),
    mk("FH-2026-0088", dum("apartman-na-sjezdovce-plesivec", 1), addDays(t, -40), 4, "probehlo"),
    mk("FH-2026-0031", dum("vila-dokola-korenec", 2), addDays(t, -210), 3, "probehlo"),
  ];
}

export function signInAs(email: string, c?: Partial<Contact>) {
  const g: Guest = { email, firstName: c?.firstName ?? (email === demoEmail ? "Jana" : ""), lastName: c?.lastName ?? (email === demoEmail ? "Nováková" : ""), phone: c?.phone ?? "", lang: "cs", marketing: false };
  store.set(SESSION, g); return g;
}
export async function requestMagicLink(email: string) { await net(); store.set("fh-odkaz", { email, at: Date.now() }); return { sent: true }; }
export async function verifyMagicLink(expired = false) {
  await net(); if (expired) fail("LINK_EXPIRED", "Odkaz vypršel.");
  const l = store.get<{ email: string } | null>("fh-odkaz", null); return signInAs(l?.email ?? demoEmail);
}
export async function verifyCode(email: string) { await net(); return signInAs(email); }
export function signOut() { store.del(SESSION); }
export async function updateMe(patch: Partial<Guest>) { await net(); const g = session(); if (!g) return null; Object.assign(g, patch); store.set(SESSION, g); return g; }

export function myBookingsSync(): Booking[] {
  const g = session(); if (!g) return [];
  const own = store.get<Booking[]>(BOOKINGS, []).filter((b) => b.contact?.email === g.email);
  const cancelled = store.get<string[]>("fh-storna", []);
  const list = [...own, ...(g.email === demoEmail ? demoBookings() : [])];
  return list.map((b) => (cancelled.includes(b.id) ? { ...b, status: "stornovano" as const } : b));
}
export async function myBookings() { await net(); return myBookingsSync(); }
export async function cancelBooking(id: string) { await net(); const c = store.get<string[]>("fh-storna", []); c.push(id); store.set("fh-storna", c); }

export function currentTier(): Tier | null {
  const g = session(); if (!g) return null;
  const stays = myBookingsSync().filter((b) => b.status === "probehlo").length;
  if (stays >= 5) return { level: "domaci", stays24m: stays, multiplier: config.phase === 2 ? 2 : 1 };
  if (stays >= 3) return { level: "stalý", stays24m: stays, multiplier: config.phase === 2 ? 1.5 : 1, nextLevel: { level: "domaci", staysNeeded: 5 - stays } };
  if (stays >= 1) return { level: "host", stays24m: stays, multiplier: 1, nextLevel: { level: "stalý", staysNeeded: 3 - stays } };
  return { level: "registrovany", stays24m: 0, multiplier: 1, nextLevel: { level: "host", staysNeeded: 1 } };
}

export function pointsSync(): PointsAccount | null {
  const g = session(); if (!g) return null;
  const history = myBookingsSync().flatMap((b) => {
    const p = bySlug(b.quote.slug)!;
    const e = [] as PointsAccount["history"];
    if (b.status === "probehlo") e.push({ date: b.quote.checkOut, label: { cs: `Pobyt ${p.name.cs}`, en: `Stay ${p.name.en}` }, points: b.quote.pointsEarned, state: "pripsano", expires: addDays(b.quote.checkOut, 730) });
    if (b.status === "potvrzeno") e.push({ date: b.quote.checkOut, label: { cs: `Pobyt ${p.name.cs}, připíšeme po odjezdu`, en: `Stay ${p.name.en}, added after check-out` }, points: b.quote.pointsEarned, state: "ceka" });
    return e;
  });
  const spent = store.get<{ id: string; points: number; date: string }[]>("fh-pouzite-body", []);
  for (const s of spent) history.push({ date: s.date, label: { cs: `Použito na rezervaci ${s.id}`, en: `Used on booking ${s.id}` }, points: -s.points, state: "pouzito" });
  history.sort((a, b) => (a.date < b.date ? 1 : -1));
  const balance = history.filter((h) => h.state === "pripsano" || h.state === "pouzito").reduce((s, h) => s + h.points, 0);
  const pending = history.filter((h) => h.state === "ceka").reduce((s, h) => s + h.points, 0);
  const exp = history.filter((h) => h.state === "pripsano" && h.expires).sort((a, b) => (a.expires! < b.expires! ? -1 : 1))[0];
  return { balance: Math.max(0, balance), value: Math.round(Math.max(0, balance) * config.pointValue[currency()] * 100) / 100, pending, nextExpiry: exp ? { date: exp.expires!, points: exp.points } : undefined, history };
}
function spendPoints(points: number, id: string) {
  const s = store.get<{ id: string; points: number; date: string }[]>("fh-pouzite-body", []);
  s.push({ id, points, date: iso(new Date()) }); store.set("fh-pouzite-body", s);
}

export function documentsSync(): DocumentItem[] {
  return myBookingsSync().filter((b) => b.status !== "stornovano").flatMap((b) => {
    const d: DocumentItem[] = [{ id: b.id + "-P", type: "potvrzeni", bookingId: b.id, date: b.createdAt.slice(0, 10), amount: b.quote.toPay, currency: b.quote.currency }];
    if (b.status === "probehlo") d.push({ id: b.id + "-F", type: "faktura", bookingId: b.id, date: b.quote.checkOut, amount: b.quote.toPay, currency: b.quote.currency });
    return d;
  });
}

export const DEMO_EMAIL = demoEmail;

// ───────── hodnocení (ukázka, dokud nebude zdroj recenzí) ─────────
const REV_TEXTS: Record<string, { cs: string[]; en: string[] }> = {
  more: { cs: ["Terasa, ze které se nechce odejít. Příští rok jedeme znovu, zase napřímo.", "Děti byly celé dny v bazénu, my na lehátkách. Na dotazy odpovídali hned.", "Klid, čisto a moře kousek. Týden byl málo."], en: ["Ruhig, sauber und der Blick ist unglaublich. Die Anreise mit Code hat perfekt funktioniert.", "Lovely place, spotless, and the hosts replied within minutes."] },
  hory: { cs: ["Lyže jsme si nazouvali skoro u dveří. Večer sauna a klid.", "Apartmán přesně jako na fotkách, jen ten výhled se vyfotit nedá.", "Skvělé místo pro rodinu, vše po ruce."], en: ["Perfect ski base, warm and well equipped.", "Great location, we will be back in summer for the bikes."] },
  jine: { cs: ["Místo, kde se zastaví čas. Vířivka pod hvězdami byla zážitek.", "Vila přesně jako na fotkách, komunikace bez chyby.", "Klid, zeleň a pohodlí. Doporučujeme."], en: ["A real hideaway, beautifully designed.", "Everything was ready when we arrived, super easy check-in."] },
};
const JMENA = ["Markéta", "Tomáš", "Petra", "Jiří", "Lucie", "Ondřej", "Jana", "Martin"];
const JMENA_EN = ["Lukas", "Emma", "Sophie", "Daniel"];
export async function getReviews(slug: string): Promise<ReviewSummary> {
  await net();
  const p = bySlug(slug); if (!p) fail("NOT_FOUND", "Nemovitost nenalezena.");
  const k = p!.amenities.includes("more") ? "more" : p!.amenities.includes("hory") ? "hory" : "jine";
  const h = hash(slug);
  const types: Review["tripType"][] = ["rodina", "par", "pratele", "rodina", "par"];
  const items: Review[] = [];
  REV_TEXTS[k].cs.forEach((t, i) => items.push({ id: `${slug}-c${i}`, name: JMENA[(h + i) % JMENA.length], country: "cz", date: `2026-${String(((h >>> i) % 9) + 1).padStart(2, "0")}`, tripType: types[(h + i) % types.length], rating: i === 2 ? 9 : 10, text: t, lang: "cs" }));
  REV_TEXTS[k].en.forEach((t, i) => items.push({ id: `${slug}-e${i}`, name: JMENA_EN[(h + i) % JMENA_EN.length], country: t.startsWith("Ruhig") ? "at" : "gb", date: `2026-${String(((h >>> (i + 3)) % 9) + 1).padStart(2, "0")}`, tripType: types[(h + i + 1) % types.length], rating: 10, text: t, lang: t.startsWith("Ruhig") ? "de" : "en" }));
  const r = p!.rating ?? 9.6;
  const c = (d: number) => Math.min(10, Math.round((r + d) * 10) / 10);
  return { rating: r, count: p!.reviews ?? items.length, categories: [{ key: "cistota", score: c(0.1) }, { key: "poloha", score: c(-0.1) }, { key: "komunikace", score: c(0.2) }, { key: "vybaveni", score: c(-0.1) }, { key: "hodnota", score: c(-0.2) }], items };
}

// ───────── AI průvodce (ukázka: odpovídá z údajů o nemovitosti) ─────────
export async function askGuide(slug: string, message: string, _history: GuideMessage[] = [], lang: "cs" | "en" = "cs"): Promise<GuideReply> {
  await wait(700);
  const q = message.toLowerCase();
  const L = (cs: string, en: string) => (lang === "en" ? en : cs);
  if (!slug) return generalGuide(q, L, lang);
  const p = bySlug(slug); if (!p) fail("NOT_FOUND", "Nemovitost nenalezena.");
  const name = lang === "en" ? p!.name.en : p!.name.cs;
  // Hotové otázky z článků Inspirace (nabízí je bublina a průvodce) mají připravenou odpověď
  const norm = (x: string) => x.toLowerCase().replace(/[?!.\s]+$/g, "").trim();
  for (const c of clankyPro(slug)) {
    const i = c.otazky[lang].findIndex((x) => norm(x) === norm(q));
    if (i < 0 || !c.odpovedi) continue;
    const odp = c.odpovedi[lang][i] ?? L("Na tohle nemám ověřenou odpověď. Napište Lence, zjistí to a ozve se.", "I don’t have a verified answer to that. Message Lenka and she’ll find out for you.");
    return { text: odp, suggestions: c.otazky[lang].filter((_, j) => j !== i) };
  }
  // „Jak daleko je …?“: vzdálenost k místu z okolí, které dotaz jmenuje
  if (/daleko|how far|vzdálen|vzdalen/.test(q)) {
    const okoli = (nearbyBySlug[slug] ?? []).map((n) => ({ n, d: km(p!.geo, n.geo) })).sort((a, z) => a.d - z.d);
    const bez = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const hit = okoli.find(({ n }) => bez(lang === "en" ? n.name.en : n.name.cs).split(/[^a-z0-9]+/).some((w) => w.length >= 4 && bez(q).includes(w.slice(0, 5)))) ?? okoli[0];
    if (hit) {
      const jm = lang === "en" ? hit.n.name.en : hit.n.name.cs;
      return { text: L(`${jm} je od domu ${kmText(hit.d)} vzdušnou čarou. ${hit.d < 1.5 ? "Dojdete pěšky." : hit.d < 15 ? "Autem je to pár minut." : "Počítejte s cestou autem."} Přesný popis cesty pošleme po rezervaci.`, `${jm} is ${kmText(hit.d)} from the house as the crow flies. ${hit.d < 1.5 ? "You can walk there." : hit.d < 15 ? "It’s a few minutes by car." : "Plan on driving."} We send detailed directions after booking.`), suggestions: lang === "en" ? ["Tips for trips nearby", "Is it good for kids?", "Is there parking?"] : ["Tipy na výlety v okolí", "Hodí se pro děti?", "Je tam parkování?"] };
    }
  }
  const zClanku = /park/.test(q) ? null : odpovedZClanku(slug, q, lang);
  if (zClanku) return { text: zClanku, suggestions: clankyPro(slug)[0]?.otazky[lang] };
  const feats = (featuresBySlug[slug] ?? []).map((f) => (lang === "en" ? FEATURES[f].en : FEATURES[f].cs).toLowerCase());
  const near = (nearbyBySlug[slug] ?? []).map((n) => `${lang === "en" ? n.name.en : n.name.cs} (${kmText(km(p!.geo, n.geo))})`);
  const tips = (tipsBySlug[slug] ?? []).map((t) => (lang === "en" ? t.h.en : t.h.cs));
  let text: string;
  const vybava = feats.length ? L(` a ${feats.slice(0, 3).join(", ")}`, ` and ${feats.slice(0, 3).join(", ")}`) : "";
  const hoste = (n: number) => (n < 5 ? "hosty" : "hostů");
  if (/dět|deti|kid|child|rodin|family/.test(q)) text = L(`${name} je pro rodiny dobrá volba: až ${p!.maxGuests} ${hoste(p!.maxGuests)}, ${p!.rooms} ${p!.rooms < 5 ? "pokoje" : "pokojů"}${vybava}. Dětskou postýlku připravíme na požádání.${tips[0] ?? near[0] ? ` Na výlet s dětmi: ${tips[0] ?? near[0]}.` : ""}`, `${name} works well for families: up to ${p!.maxGuests} guests, ${p!.rooms} rooms${vybava}. We can prepare a cot on request.${tips[0] ?? near[0] ? ` A day out with kids: ${tips[0] ?? near[0]}.` : ""}`);
  else if (/letiště|letiste|airport|dostat|dostan|doprav|auto|car|get there/.test(q)) text = near.length ? L(`Nejbližší body v okolí: ${near.join(", ")}. Vzdálenosti jsou vzdušnou čarou. Přesnou adresu a popis příjezdu pošleme po rezervaci.`, `Nearby: ${near.join(", ")}. Distances are as the crow flies. We send the exact address and arrival instructions after booking.`) : L(`Přesnou adresu a popis příjezdu do místa ${p!.place.cs.split(",")[0]} pošleme po rezervaci. S letenkami a dopravou vám ráda poradí Lenka.`, `We send the exact address and arrival instructions for ${p!.place.en.split(",")[0]} after booking. Lenka is happy to help with flights and transport.`);
  else if (/park/.test(q)) text = feats.some((f) => f.includes("park")) ? L("Ano, parkování je u domu a je v ceně.", "Yes, parking is at the property and included.") : L("Parkování v místě je možné, podrobnosti pošleme v pokynech k příjezdu.", "Parking is available locally; details come with your arrival instructions.");
  else if (/pes|psa|dog|pet/.test(q)) text = L("Psy zatím nepřijímáme. Pokud je to pro vás důležité, napište nám a zeptáme se majitele.", "We don’t accept dogs yet. If it matters to you, write to us and we’ll ask the owner.");
  else if (/prác|prac|wifi|work/.test(q)) text = L(`Wi-Fi je ve všech našich nemovitostech. ${name} je klidné místo, na práci s výhledem ideální.`, `Wi-Fi is in all our properties. ${name} is quiet and good for working with a view.`);
  else if (/výlet|vylet|okolí|okoli|tip|trip|do |see/.test(q)) text = tips.length || near.length
    ? L(`${tips.length ? `Z okolí doporučujeme: ${tips.join(", ")}.` : ""}${near.length ? ` Blízko je ${near.slice(0, 2).join(" a ")}.` : ""}`.trim(), `${tips.length ? `Around here we recommend: ${tips.join(", ")}.` : ""}${near.length ? ` Close by: ${near.slice(0, 2).join(" and ")}.` : ""}`.trim())
    : L(`Tipy na výlety kolem místa ${p!.place.cs.split(",")[0]} pro vás připravujeme. Zatím se zeptejte Lenky, ráda poradí.`, `We’re still putting together trip tips around ${p!.place.en.split(",")[0]}. Until then, ask Lenka, she’s happy to help.`);
  else if (/cen|price|kolik|cost|levn/.test(q)) text = L("V kalendáři je cena za noc. Celková cena pobytu už zahrnuje i závěrečný úklid a prádlo, na místě se platí jen pobytová taxa obce. Napřímo neplatíme provizi platformám, proto je to levnější než na Bookingu nebo Airbnb.", "The calendar shows the nightly price. The total for your stay already includes final cleaning and linen; only the local tourist tax is paid on site. Booking direct has no platform commission, so it costs less than on Booking or Airbnb.");
  else text = L(`${name}: ${(lang === "en" ? p!.perex.en : p!.perex.cs)} Mohu poradit s výlety, cestou, vybavením nebo s tím, jestli se místo hodí pro děti.`, `${name}: ${(lang === "en" ? p!.perex.en : p!.perex.cs)} I can help with trips, getting there, amenities or whether it suits kids.`);
  return { text, suggestions: lang === "en" ? ["Is it good for kids?", "How do we get there?", "Tips for trips nearby", "Is there parking?"] : ["Hodí se pro děti?", "Jak se tam dostaneme?", "Tipy na výlety v okolí", "Je tam parkování?"] };
}

// Odpověď z článků Inspirace k domu: najde oddíl nebo otázku, které se slovy nejvíc shodují s dotazem.
const bezDiakritiky = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const NEVYZNAMNA = new Set(["kdyz", "bude", "jaka", "jake", "jaky", "jsou", "mame", "muzeme", "what", "where", "there", "with", "when", "from", "have", "does", "will", "about", "neni"]);
function odpovedZClanku(slug: string, q: string, lang: "cs" | "en"): string | null {
  const slova = bezDiakritiky(q).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !NEVYZNAMNA.has(w)).map((w) => w.slice(0, 5));
  if (!slova.length) return null;
  let nej: { skore: number; text: string; clanek: string } | null = null;
  for (const c of clankyPro(slug)) {
    const kandidati = [
      ...c.faq.map((f) => ({ hledat: f.q[lang] + " " + f.a[lang], text: f.a[lang] })),
      ...c.oddily.map((o) => ({ hledat: o.h[lang] + " " + o.p.map((x) => x[lang]).join(" "), text: o.p[0][lang] + (o.cesta ? (lang === "en" ? ` Getting there: ${o.cesta.en}.` : ` Cesta: ${o.cesta.cs}.`) : "") })),
    ];
    for (const k of kandidati) {
      const slovaTextu = bezDiakritiky(k.hledat).split(/[^a-z0-9]+/).map((w) => w.slice(0, 5));
      const skore = slova.filter((w) => slovaTextu.includes(w)).length;
      if (skore > (nej?.skore ?? 0)) nej = { skore, text: k.text, clanek: c.nazev[lang] };
    }
  }
  if (!nej || nej.skore < 2) return null;
  return lang === "en" ? `${nej.text} More in our article “${nej.clanek}”.` : `${nej.text} Víc v našem článku „${nej.clanek}“.`;
}

function generalGuide(q: string, L: (cs: string, en: string) => string, lang: "cs" | "en"): GuideReply {
  const nm = (x: Property) => (lang === "en" ? x.name.en : x.name.cs);
  const pick = (f: (x: Property) => boolean) => properties.filter(f).map(nm).join(", ");
  let text: string;
  // S kým jedete: páry, děti, parta, surf (lze kombinovat s mořem, horami nebo teplem)
  const skupina = /dvou|pár|par\b|romant|couple|two of us/.test(q) ? "pary" : /dět|deti|rodin|kid|family/.test(q) ? "rodiny" : /part|přátel|pratel|kamar|friends|group/.test(q) ? "parta" : /surf/.test(q) ? "surf" : /lyž|lyz|běžk|bezk|ski/.test(q) ? "lyze" : null;
  if (skupina) {
    const misto = /moř|mor|pláž|plaz|sea|beach/.test(q) ? (x: Property) => x.amenities.includes("more") : /tepl|zim|tropy|warm|winter|tropic/.test(q) ? (x: Property) => TEPLO_V_ZIME.includes(x.country) : /hor|mountain/.test(q) ? (x: Property) => x.amenities.includes("hory") : () => true;
    let vyber = properties.filter((x) => proOf(x).includes(skupina) && misto(x));
    if (!vyber.length) vyber = properties.filter((x) => proOf(x).includes(skupina));
    const g = proByKey(skupina)!;
    text = L(`Pro skupinu „${g.label.cs}“ doporučuji: ${vyber.slice(0, 4).map(nm).join(", ")}. Všechna taková místa najdete ve výsledcích pod volbou „Pro koho“. Napište termín a spočítám vám cenu.`, `For “${g.label.en}” I recommend: ${vyber.slice(0, 4).map(nm).join(", ")}. You’ll find all of them in the results under “Who’s travelling”. Tell me your dates and I’ll work out the price.`);
  }
  else if (/hor|lyž|lyz|sníh|snih|ski|mountain|snow/.test(q)) text = L(`Na hory máme: ${pick((x) => x.amenities.includes("hory") || x.country === "cz")}. Lyže od dveří nabízí Apartmán Na sjezdovce v Krušných horách.`, `For the mountains: ${pick((x) => x.amenities.includes("hory") || x.country === "cz")}.`);
  else if (/moř|mor|pláž|plaz|sea|beach/.test(q)) text = L(`K moři: ${pick((x) => x.amenities.includes("more"))}. Jadran je nejblíž autem, Thajsko a Bali jsou ideální v zimě.`, `By the sea: ${pick((x) => x.amenities.includes("more"))}. The Adriatic is closest by car; Thailand and Bali are best in winter.`);
  else if (/tepl|zim|tropy|warm|winter|tropic/.test(q)) text = L(`Když u nás sněží, doporučujeme vily v Thajsku a na Bali: ${pick((x) => TEPLO_V_ZIME.includes(x.country))}.`, `When it snows here, try our villas in Thailand and Bali: ${pick((x) => TEPLO_V_ZIME.includes(x.country))}.`);
  else if (/dět|det|rodin|kid|family/.test(q)) text = L(`Pro rodiny se hodí místa s bazénem a víc pokoji: ${pick((x) => x.maxGuests >= 6)}.`, `Good for families: ${pick((x) => x.maxGuests >= 6)}.`);
  else if (/cen|levn|booking|airbnb|price|cheap/.test(q)) text = L("Napřímo neplatíme provizi platformám, proto je pobyt u nás levnější než na Bookingu nebo Airbnb. Celková cena zahrnuje úklid i prádlo, na místě se platí jen pobytová taxa obce.", "Booking direct has no platform commission, so your stay costs less than on Booking or Airbnb. The total includes cleaning and linen; only the local tourist tax is paid on site.");
  else if (/storno|zruš|zrus|cancel/.test(q)) text = L("Do 30 dnů před příjezdem zrušíte zdarma, od 30 do 8 dnů vracíme 50 %.", "Free cancellation up to 30 days before arrival; 50 % refund from 30 to 8 days.");
  else text = L("Rád pomůžu vybrat. Napište, jestli chcete hory, moře nebo teplo v zimě, kolik vás pojede a kdy. Na detailu každého místa se mě pak můžete ptát na konkrétní apartmán a okolí.", "Happy to help you choose. Tell me if you want mountains, the sea or warmth in winter, how many of you and when. On each property page you can ask me about that place and its surroundings.");
  return { text, suggestions: lang === "en" ? ["Just the two of us", "Sea with kids", "With friends", "Warm in winter"] : ["Jedeme ve dvou", "K moři s dětmi", "S partou přátel", "Teplo v zimě"] };
}
