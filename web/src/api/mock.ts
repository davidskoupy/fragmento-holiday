// Mock API: chová se jako backend, ale běží v prohlížeči.
// Rezervace, přihlášení a body ukládá do localStorage, aby šlo
// proklikat celou cestu. Ceny a dostupnost jsou ukázkové.
import { properties, bySlug } from "../data/properties";
import type {
  AvailabilityDay, Booking, Config, Contact, DocumentItem, Guest, PointsAccount,
  Property, Quote, QuoteRequest, Tier, ApiError,
} from "./types";

export const config: Config = {
  phase: 1,
  holdMinutes: 15,          // [doplní klient] délka držení termínu
  czkRate: 25,
  pointValue: 0.03,         // 100 bodů = 3 €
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

// ───────── ceny a dostupnost (ukázka) ─────────
function seasonFactor(p: Property, date: Date) {
  const m = date.getMonth() + 1;
  const mountain = p.amenities.includes("hory");
  if (m === 7 || m === 8) return mountain ? 1.0 : 1.35;
  if (m === 6 || m === 9) return 1.1;
  if (m === 12 || m <= 2) return mountain ? 1.3 : 0.9;
  return 1.0;
}
export function nightPrice(p: Property, day: string) {
  const d = parse(day);
  const weekend = d.getDay() === 5 || d.getDay() === 6 ? 1.08 : 1;
  return Math.round(p.nightly * seasonFactor(p, d) * weekend);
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
export function availabilitySync(slug: string, from: string, days: number): AvailabilityDay[] {
  const p = bySlug(slug)!; const today = iso(new Date());
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(from, i);
    return { date, available: date >= today && !isBooked(slug, date) && !extraBooked(slug, date), price: nightPrice(p, date) };
  });
}
export async function getAvailability(slug: string, from: string, days: number) { await net(); return availabilitySync(slug, from, days); }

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
  const nights = nightsBetween(r.checkIn, r.checkOut);
  const stay = availabilitySync(r.slug, r.checkIn, nights).reduce((s, d) => s + d.price, 0);
  const cleaning = p.type === "vila" ? 90 : 55;
  const total = stay + cleaning;
  const tier = plain ? null : currentTier();
  const acct = !plain && r.usePoints ? pointsSync() : null;
  const pointsUsed = r.usePoints && acct ? Math.min(acct.balance, Math.floor(total / config.pointValue)) : 0;
  const pointsDiscount = Math.round(pointsUsed * config.pointValue * 100) / 100;
  const toPay = Math.round((total - pointsDiscount) * 100) / 100;
  const pointsEarned = Math.floor(toPay) * (tier?.multiplier ?? 1);
  return {
    slug: r.slug, checkIn: r.checkIn, checkOut: r.checkOut, nights, guests: r.adults + r.children,
    lines: [
      { label: { cs: `Ubytování, ${nights} ${nights === 1 ? "noc" : nights < 5 ? "noci" : "nocí"}`, en: `Stay, ${nights} night${nights === 1 ? "" : "s"}` }, amount: stay },
      { label: { cs: "Závěrečný úklid a povlečení", en: "Final cleaning and linen" }, amount: cleaning },
    ],
    total, pointsUsed, pointsDiscount, toPay, pointsEarned,
    pointsEarnedValue: Math.round(pointsEarned * config.pointValue * 100) / 100,
    czkApprox: Math.round((toPay * config.czkRate) / 100) * 100,
    touristTaxNote: { cs: "Pobytová taxa se platí na místě podle místních pravidel.", en: "Tourist tax is paid on site under local rules." },
    freeCancelUntil: addDays(r.checkIn, -30),
  };
}
export async function createQuote(r: QuoteRequest) { await net(); return quoteSync(r); }

// ───────── rezervace ─────────
const DRAFT = "fh-rozpracovana";
const BOOKINGS = "fh-rezervace";

export const draft = (): Booking | null => store.get<Booking | null>(DRAFT, null);
const saveDraft = (b: Booking | null) => (b ? store.set(DRAFT, b) : store.del(DRAFT));

export async function startBooking(r: QuoteRequest): Promise<Booking> {
  await net();
  if (!rangeFree(r.slug, r.checkIn, r.checkOut)) fail("TERM_TAKEN", "Termín je obsazený.");
  const year = parse(r.checkIn).getFullYear();
  const id = `FH-${year}-${String(1000 + (hash(r.slug + r.checkIn + Date.now()) % 9000))}`;
  const b: Booking = { id, status: "koncept", quote: quoteSync(r), createdAt: new Date().toISOString() };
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
  return [
    mk("FH-2027-0142", "apartina-3kk", addDays(t, 52), 7, "potvrzeno"),
    mk("FH-2026-0088", "apartman-na-sjezdovce-plesivec", addDays(t, -40), 4, "probehlo"),
    mk("FH-2026-0031", "vila-dokola-korenec", addDays(t, -210), 3, "probehlo"),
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
  return { balance: Math.max(0, balance), value: Math.round(Math.max(0, balance) * config.pointValue * 100) / 100, pending, nextExpiry: exp ? { date: exp.expires!, points: exp.points } : undefined, history };
}
function spendPoints(points: number, id: string) {
  const s = store.get<{ id: string; points: number; date: string }[]>("fh-pouzite-body", []);
  s.push({ id, points, date: iso(new Date()) }); store.set("fh-pouzite-body", s);
}

export function documentsSync(): DocumentItem[] {
  return myBookingsSync().filter((b) => b.status !== "stornovano").flatMap((b) => {
    const d: DocumentItem[] = [{ id: b.id + "-P", type: "potvrzeni", bookingId: b.id, date: b.createdAt.slice(0, 10), amount: b.quote.toPay }];
    if (b.status === "probehlo") d.push({ id: b.id + "-F", type: "faktura", bookingId: b.id, date: b.quote.checkOut, amount: b.quote.toPay });
    return d;
  });
}

export const DEMO_EMAIL = demoEmail;
