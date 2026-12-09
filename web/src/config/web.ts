// Jazyk a domény webu. Česká a anglická verze jsou samostatné weby na
// vlastních doménách, stavějí se ze stejného zdroje:
//   SITE_LANG=cs (výchozí) → česká verze, SITE_LANG=en → anglická verze.
// PUBLIC_SITE_CS a PUBLIC_SITE_EN jsou plné adresy obou verzí (včetně cesty),
// z nich se skládá hreflang, canonical a přepínač jazyka v patičce.
// Náhled na GitHub Pages: česky /app/, anglicky /app/en/.
export type Lang = "cs" | "en";
export type Mena = "CZK" | "EUR";

export const LANG: Lang = import.meta.env.SITE_LANG === "en" ? "en" : "cs";
const slash = (s: string) => s.replace(/\/?$/, "/");
export const SITE_CS = slash(import.meta.env.PUBLIC_SITE_CS ?? "https://davidskoupy.github.io/fragmento-holiday/app/");
export const SITE_EN = slash(import.meta.env.PUBLIC_SITE_EN ?? "https://davidskoupy.github.io/fragmento-holiday/app/en/");
export const SITE = LANG === "en" ? SITE_EN : SITE_CS;

/** Výchozí měna podle jazyka webu. Host ji může přepnout v patičce. */
export const VYCHOZI_MENA: Mena = LANG === "en" ? "EUR" : "CZK";

/** Kontakt a provoz. Hodiny podpory jsou v pražském čase. */
export const KONTAKT = {
  tel: "+420 604 827 601",
  telHref: "tel:+420604827601",
  email: "info@fragmento.cz",
  hodiny: { cs: "Po–Pá 9:00–18:00 (český čas)", en: "Mon–Fri 9 am–6 pm (Central European Time)" },
};
