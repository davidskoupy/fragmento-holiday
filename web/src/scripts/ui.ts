// Pomocné funkce pro skripty stránek: jazyk, formáty, odkazy.
import type { T } from "../api/types";
import { parse, iso, addDays } from "../api/mock";
import { prelozCestu } from "../data/cesty-zaklad";

/** Termín pro údaje hostů: 7 dní před příjezdem, u last minute rezervace den příjezdu. */
export const terminHostu = (checkIn: string) => { const d = addDays(checkIn, -7); return d >= iso(new Date()) ? d : checkIn; };
/** Datum nejdřív dnes (pro kroky, které by jinak vyšly do minulosti). */
export const nejdrivDnes = (d: string) => { const dnes = iso(new Date()); return d < dnes ? dnes : d; };

export const BASE = import.meta.env.BASE_URL.replace(/\/?$/, "/");
/** Odkaz v rámci webu. V anglické verzi s anglickými adresami (cesty-zaklad.ts). */
export const url = (p = "") => { const c = p.replace(/^\//, ""); return BASE + (import.meta.env.SITE_LANG === "en" ? prelozCestu(c) : c); };

export const lang = (): "cs" | "en" => (document.documentElement.lang === "en" ? "en" : "cs");
export const en = () => lang() === "en";

export const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Dvojjazyčný úsek: holiday.js ho přepne při změně jazyka. Vstup je HTML. */
export const t = (cs: string, enText: string, tag = "span", attrs = "") =>
  `<${tag}${attrs ? " " + attrs : ""} data-cs="${esc(cs)}" data-en="${esc(enText)}">${en() ? enText : cs}</${tag}>`;
export const tt = (x: T, tag = "span", attrs = "") => t(esc(x.cs), esc(x.en), tag, attrs);

const nf = (l: string, d = 0) => new Intl.NumberFormat(l === "en" ? "en-GB" : "cs-CZ", { minimumFractionDigits: d, maximumFractionDigits: d });
export type Mena = "CZK" | "EUR";
/** Měna, kterou si host zvolil (výchozí: česká verze CZK, anglická EUR). */
export const mena = (): Mena => (document.documentElement.dataset.mena === "EUR" ? "EUR" : "CZK");
/** Text částky: „1 120 €“ / „€1,120“ / „28 000 Kč“ / „CZK 28,000“. */
export const cenaText = (n: number, m: Mena = mena(), l: string = lang()) => {
  if (m === "CZK") n = Math.round(n); // koruny bez haléřů
  const s = nf(l, Number.isInteger(n) ? 0 : 2).format(n);
  if (m === "EUR") return l === "en" ? `€${s}` : `${s}\u00a0€`;
  return l === "en" ? `CZK\u00a0${s}` : `${s}\u00a0Kč`;
};
/** Částka v měně hosta (kalkulace z API už v ní je). */
export const cena = (n: number, m: Mena = mena()) => t(cenaText(n, m, "cs"), cenaText(n, m, "en"));
export const num = (n: number) => t(nf("cs").format(n), nf("en").format(n));
/** Hodnota bodů: 100 bodů = 3 € = 75 Kč. */
export const bodyHodnota = (body: number, m: Mena = mena()) => Math.round(body * (m === "EUR" ? 0.03 : 0.75) * 100) / 100;

const MES = ["ledna", "února", "března", "dubna", "května", "června", "července", "srpna", "září", "října", "listopadu", "prosince"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DNY = ["Ne", "Po", "Út", "St", "Čt", "Pá", "So"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const MESICE = ["Leden", "Únor", "Březen", "Duben", "Květen", "Červen", "Červenec", "Srpen", "Září", "Říjen", "Listopad", "Prosinec"];
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** „So 10. 7.“ / „Sat 10 Jul“ */
export const dayShort = (s: string) => { const d = parse(s); return t(`${DNY[d.getDay()]} ${d.getDate()}. ${d.getMonth() + 1}.`, `${DAYS[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`); };
/** „10. července 2027“ / „10 July 2027“ */
export const dateLong = (s: string) => { const d = parse(s); return t(`${d.getDate()}. ${MES[d.getMonth()]} ${d.getFullYear()}`, `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`); };
export const dateNum = (s: string) => { const d = parse(s); return `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}`; };
export const range = (a: string, b: string) => `${dayShort(a)}–${dayShort(b)}`;

export const nightsWord = (n: number) => t(`${n} ${n === 1 ? "noc" : n < 5 ? "noci" : "nocí"}`, `${n} night${n === 1 ? "" : "s"}`);
export const guestsWord = (n: number) => t(`${n} ${n === 1 ? "host" : n < 5 ? "hosté" : "hostů"}`, `${n} guest${n === 1 ? "" : "s"}`);
/** Miminka a batolata do 2 let: nepočítají se do hostů */
export const infantsWord = (n: number) => t(`${n} ${n === 1 ? "miminko" : n < 5 ? "miminka" : "miminek"}`, `${n} infant${n === 1 ? "" : "s"}`);
export const pointsWord = (n: number) => {
  const cs = nf("cs").format(n), e = nf("en").format(n);
  return t(`${cs} ${Math.abs(n) === 1 ? "bod" : Math.abs(n) < 5 && Math.abs(n) > 0 ? "body" : "bodů"}`, `${e} point${Math.abs(n) === 1 ? "" : "s"}`);
};

export const icon = (id: string, cls = "ico") => `<svg class="${cls}" aria-hidden="true"><use href="${url("ikony.svg")}#${id}"/></svg>`;

export const qs = () => new URLSearchParams(location.search);
export const $ = <E extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as E | null;
export const $$ = <E extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as E[];

/** Překreslí při přepnutí jazyka (formáty čísel a dat). */
export const onLang = (fn: () => void) => document.addEventListener("fh:jazyk", () => fn());
