// Jediný vstup šablony k datům. Stránky volají jen tyto funkce.
// Bez PUBLIC_API_URL běží mock v prohlížeči (src/api/mock.ts).
// S PUBLIC_API_URL volá backend podle contract/openapi.yaml.
import * as mock from "./mock";
import type { Booking, Contact, Guest, QuoteRequest, Quote, AvailabilityDay, Property, PointsAccount, Tier, DocumentItem, Config, ReviewSummary, GuideReply, GuideMessage } from "./types";

const API = (import.meta.env.PUBLIC_API_URL as string | undefined)?.replace(/\/$/, "");

async function http<R>(method: string, path: string, body?: unknown, headers: Record<string, string> = {}): Promise<R> {
  let r: Response;
  try {
    r = await fetch(API + path, {
      method, credentials: "include",
      headers: { "Content-Type": "application/json", "Accept-Language": document.documentElement.lang, ...headers },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch { throw { code: "NETWORK", message: "Spojení se nepodařilo." }; }
  if (!r.ok) throw await r.json().catch(() => ({ code: "NETWORK", message: r.statusText }));
  return r.status === 204 ? (undefined as R) : r.json();
}

const live = !!API;
// Měna a jazyk hosta jdou s každým dotazem na ceny (backend drží ceník v CZK i EUR).
const cur = () => mock.currency();
const jaz = () => (document.documentElement.lang === "en" ? "en" : "cs");

export const api = {
  live,
  config: (): Promise<Config> => (live ? http("GET", "/config") : Promise.resolve(mock.config)),
  listProperties: (): Promise<Property[]> => (live ? http("GET", "/properties") : mock.listProperties()),
  getProperty: (slug: string): Promise<Property> => (live ? http("GET", `/properties/${slug}`) : mock.getProperty(slug)),
  availability: (slug: string, from: string, days: number): Promise<AvailabilityDay[]> =>
    live ? http("GET", `/properties/${slug}/availability?from=${from}&days=${days}&currency=${cur()}`) : mock.getAvailability(slug, from, days),
  // nejnižší cena za noc po dnech napříč nabídkou (kalendář v hledání)
  cheapest: (from: string, days: number, zeme: string[] = []): Promise<AvailabilityDay[]> =>
    live ? http("GET", `/availability/cheapest?from=${from}&days=${days}&currency=${cur()}${zeme.length ? `&zeme=${zeme.join(",")}` : ""}`) : mock.getCheapest(from, days, zeme),
  reviews: (slug: string): Promise<ReviewSummary> => (live ? http("GET", `/properties/${slug}/reviews`) : mock.getReviews(slug)),
  // AI průvodce: se slugem odpovídá o dané nemovitosti a okolí, bez slugu radí s výběrem
  guide: (slug: string, message: string, history: GuideMessage[] = []): Promise<GuideReply> =>
    live ? http("POST", slug ? `/properties/${slug}/guide` : "/guide", { message, history }) : mock.askGuide(slug, message, history, document.documentElement.lang === "en" ? "en" : "cs"),
  quote: (r: QuoteRequest): Promise<Quote> => (live ? http("POST", "/quotes", { currency: cur(), ...r }) : mock.createQuote(r)),

  // rezervace
  startBooking: (r: QuoteRequest): Promise<Booking> => (live ? http("POST", "/bookings", { currency: cur(), lang: jaz(), ...r }) : mock.startBooking(r)),
  draft: (): Booking | null => mock.draft(), // rozpracovaná rezervace se drží v prohlížeči i s backendem (id + kalkulace)
  updateDraft: (p: { contact?: Contact; usePoints?: boolean }): Promise<Booking> =>
    live ? http("PATCH", `/bookings/${mock.draft()?.id}`, p) : mock.updateDraft(p),
  hold: (): Promise<Booking> => (live ? http("POST", `/bookings/${mock.draft()?.id}/hold`) : mock.hold()),
  pay: (method: Booking["paymentMethod"], key: string): Promise<Booking> =>
    live ? http("POST", `/bookings/${mock.draft()?.id}/payments`, { method }, { "Idempotency-Key": key }) : mock.pay(method, key),
  lastBooking: () => mock.lastBooking(),

  // účet
  session: (): Guest | null => mock.session(),
  /** Přihlášení přes Google, Apple, Seznam nebo Facebook. Backend přesměruje na poskytovatele a zpět s ?token=… */
  oauthStart: (provider: "google" | "apple" | "seznam" | "facebook", zpet: string) => {
    if (live) { location.href = `${API}/auth/oauth/${provider}/start?redirect=${encodeURIComponent(zpet)}`; return; }
    mock.signInAs(mock.DEMO_EMAIL); location.href = zpet;
  },
  /** Klasické heslo: přihlášení, registrace a obnova přes odkaz e-mailem (?reset=token) */
  passwordLogin: (email: string, password: string): Promise<Guest> => (live
    ? http<Guest>("POST", "/auth/password", { email, password }).then((g) => { localStorage.setItem("fh-prihlasen", JSON.stringify(g)); return g; })
    : Promise.resolve(mock.signInAs(email))),
  register: (email: string, password: string): Promise<Guest> => (live
    ? http<Guest>("POST", "/auth/register", { email, password }).then((g) => { localStorage.setItem("fh-prihlasen", JSON.stringify(g)); return g; })
    : Promise.resolve(mock.signInAs(email))),
  requestPasswordReset: (email: string) => (live ? http("POST", "/auth/password/reset", { email }) : mock.requestMagicLink(email)),
  resetPassword: (token: string, password: string): Promise<Guest> => (live
    ? http<Guest>("POST", "/auth/password/reset/confirm", { token, password }).then((g) => { localStorage.setItem("fh-prihlasen", JSON.stringify(g)); return g; })
    : Promise.resolve(mock.signInAs(mock.DEMO_EMAIL))),
  requestMagicLink: (email: string) => (live ? http("POST", "/auth/magic-link", { email }) : mock.requestMagicLink(email)),
  // Odkaz z e-mailu vede na ucet/prihlaseni/?token=…; backend nastaví session cookie a vrátí hosta.
  verifyMagicLink: (expired = false): Promise<Guest> => (live
    ? http<Guest>("POST", "/auth/verify", { token: new URLSearchParams(location.search).get("token") }).then((g) => { localStorage.setItem("fh-prihlasen", JSON.stringify(g)); return g; })
    : mock.verifyMagicLink(expired)),
  // Kód z e-mailu (6 číslic) jako náhrada odkazu, když host otevře e-mail na jiném zařízení
  verifyCode: (email: string, code: string): Promise<Guest> => (live
    ? http<Guest>("POST", "/auth/verify", { email, code }).then((g) => { localStorage.setItem("fh-prihlasen", JSON.stringify(g)); return g; })
    : mock.verifyCode(email)),
  /** Passkey (WebAuthn): uložené ve správci hesel, iCloud Klíčence, Googlu, 1Password…; přihlášení Face ID / otiskem */
  passkeySupported: (): boolean => typeof window !== "undefined" && "PublicKeyCredential" in window,
  passkeyLogin: async (conditional = false): Promise<Guest> => {
    if (!live) { if (conditional) throw new Error("mock"); return mock.signInAs(mock.DEMO_EMAIL); }
    const opts = await http<{ publicKey: Record<string, unknown> }>("POST", "/auth/passkey/options", {});
    const cred = await navigator.credentials.get({ publicKey: dekodujVolby(opts.publicKey) as PublicKeyCredentialRequestOptions, ...(conditional ? { mediation: "conditional" as CredentialMediationRequirement } : {}) });
    const g = await http<Guest>("POST", "/auth/passkey/verify", kodujCredential(cred as PublicKeyCredential));
    localStorage.setItem("fh-prihlasen", JSON.stringify(g)); return g;
  },
  passkeyRegister: async (): Promise<void> => {
    if (!live) { localStorage.setItem("fh-passkey", "1"); return; }
    const opts = await http<{ publicKey: Record<string, unknown> }>("POST", "/me/passkeys/options", {});
    const cred = await navigator.credentials.create({ publicKey: dekodujVolby(opts.publicKey) as PublicKeyCredentialCreationOptions });
    await http("POST", "/me/passkeys", kodujCredential(cred as PublicKeyCredential));
    localStorage.setItem("fh-passkey", "1");
  },
  hasPasskey: (): boolean => localStorage.getItem("fh-passkey") === "1",
  signOut: () => { if (live) void http("POST", "/auth/logout").catch(() => undefined); mock.signOut(); },
  updateMe: (p: Partial<Guest>) => (live ? http("PATCH", "/me", p) : mock.updateMe(p)),
  myBookings: (): Promise<Booking[]> => (live ? http("GET", "/me/bookings") : mock.myBookings()),
  cancelBooking: (id: string) => (live ? http("POST", `/me/bookings/${id}/cancel`) : mock.cancelBooking(id)),
  points: (): Promise<PointsAccount | null> => (live ? http("GET", "/me/points") : Promise.resolve(mock.pointsSync())),
  tier: (): Promise<Tier | null> => (live ? http("GET", "/me/tier") : Promise.resolve(mock.currentTier())),
  documents: (): Promise<DocumentItem[]> => (live ? http("GET", "/me/documents") : Promise.resolve(mock.documentsSync())),
};

// WebAuthn: backend posílá binární pole jako base64url, prohlížeč chce ArrayBuffer
const b64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)).buffer;
const nab64u = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function dekodujVolby(o: Record<string, unknown>) {
  const v: Record<string, unknown> = { ...o, challenge: b64u(o.challenge as string) };
  if (o.user) v.user = { ...(o.user as Record<string, unknown>), id: b64u((o.user as { id: string }).id) };
  for (const k of ["allowCredentials", "excludeCredentials"]) if (Array.isArray(o[k])) v[k] = (o[k] as { id: string }[]).map((c) => ({ ...c, id: b64u(c.id) }));
  return v;
}
function kodujCredential(c: PublicKeyCredential) {
  const r = c.response as AuthenticatorAttestationResponse & AuthenticatorAssertionResponse;
  const out: Record<string, unknown> = { id: c.id, rawId: nab64u(c.rawId), type: c.type, response: { clientDataJSON: nab64u(r.clientDataJSON) } };
  const resp = out.response as Record<string, string>;
  if (r.attestationObject) resp.attestationObject = nab64u(r.attestationObject);
  if (r.authenticatorData) resp.authenticatorData = nab64u(r.authenticatorData);
  if (r.signature) resp.signature = nab64u(r.signature);
  if (r.userHandle) resp.userHandle = nab64u(r.userHandle);
  return out;
}
