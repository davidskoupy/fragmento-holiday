// Ceny vykreslené už při buildu (karty, detail): obě měny najednou, CSS podle
// html[data-mena] ukáže tu, kterou si host zvolil. Formát podle jazyka webu.
import { LANG } from "../config/web";

const nf = new Intl.NumberFormat(LANG === "en" ? "en-GB" : "cs-CZ", { maximumFractionDigits: 0 });
export const eurText = (n: number) => (LANG === "en" ? `€${nf.format(n)}` : `${nf.format(n)} €`);
export const czkText = (n: number) => (LANG === "en" ? `CZK ${nf.format(n)}` : `${nf.format(n)} Kč`);
/** HTML s oběma měnami: <span class="m-eur">…</span><span class="m-czk">…</span> */
export const cenaObe = (eur: number, czk: number) => `<span class="m-eur">${eurText(eur)}</span><span class="m-czk">${czkText(czk)}</span>`;
/** Text podle jazyka webu (pro komponenty, kde nejde data-en). */
export const L = (cs: string, en: string) => (LANG === "en" ? en : cs);
