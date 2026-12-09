// Jediný zdroj názvů a odkazů navigace. Bere z něj hlavička (megamenu), mobilní menu,
// patička, drobečky i „Mohlo by vás zajímat“. Název stránky = text v menu = drobečky.
export type T = { cs: string; en: string };

export interface Stranka { k: string; href: string; nazev: T; popis: T; ikona: string; sekce: SekceKlic }
export type SekceKlic = "pobyty" | "inspirace" | "jak" | "pomoc";
export interface Sekce { k: SekceKlic; nazev: T; href: string; skupiny?: { nadpis: T; stranky: string[] }[] }

export const STRANKY: Record<string, Stranka> = {
  "hledani": { k: "hledani", href: "hledani/", nazev: { cs: "Apartmány a vily", en: "Apartments and villas" }, popis: { cs: "Všechna místa na jednom místě", en: "All our places in one list" }, ikona: "search", sekce: "pobyty" },
  "inspirace": { k: "inspirace", href: "inspirace/", nazev: { cs: "Inspirace", en: "Journal" }, popis: { cs: "Tipy a plány pro místa, kde máme domy", en: "Tips and plans for the places where we have houses" }, ikona: "map", sekce: "inspirace" },
  "jak-to-funguje": { k: "jak-to-funguje", href: "jak-to-funguje/", nazev: { cs: "Jak rezervace funguje", en: "How booking works" }, popis: { cs: "Čtyři kroky od výběru k potvrzení", en: "Four steps from choosing to confirmation" }, ikona: "check", sekce: "jak" },
  "standard": { k: "standard", href: "standard/", nazev: { cs: "Standard Fragmenta", en: "The Fragmento standard" }, popis: { cs: "Co u nás najdete vždy a co ověřujeme", en: "What you always get and what we check" }, ikona: "shield", sekce: "jak" },
  "vernostni-program": { k: "vernostni-program", href: "vernostni-program/", nazev: { cs: "Věrnostní body", en: "Loyalty points" }, popis: { cs: "1 bod za každé euro, sleva na další pobyt", en: "1 point per euro, money off your next stay" }, ikona: "key", sekce: "jak" },
  "registrace": { k: "registrace", href: "ucet/prihlaseni/?registrace=1", nazev: { cs: "Registrace zdarma", en: "Free sign-up" }, popis: { cs: "Rezervace a body na jednom místě", en: "Bookings and points in one place" }, ikona: "user", sekce: "jak" },
  "pomoc": { k: "pomoc", href: "pomoc/", nazev: { cs: "Časté otázky", en: "Questions and answers" }, popis: { cs: "Platba, příjezd, klíče, děti a zvířata", en: "Payment, arrival, keys, kids and pets" }, ikona: "chat", sekce: "pomoc" },
  "storno-a-podminky": { k: "storno-a-podminky", href: "storno-a-podminky/", nazev: { cs: "Storno a podmínky", en: "Cancellation and terms" }, popis: { cs: "Kdy zrušíte zdarma a co vracíme", en: "When you can cancel for free and what we refund" }, ikona: "clock", sekce: "pomoc" },
  "ucet": { k: "ucet", href: "ucet/", nazev: { cs: "Můj účet", en: "My account" }, popis: { cs: "Pobyty, doklady a body", en: "Stays, documents and points" }, ikona: "user", sekce: "pomoc" },
  "kontakt": { k: "kontakt", href: "kontakt/", nazev: { cs: "Kontakt", en: "Contact" }, popis: { cs: "Telefon, e-mail a formulář", en: "Phone, email and form" }, ikona: "phone", sekce: "pomoc" },
};

export const SEKCE: Sekce[] = [
  { k: "pobyty", nazev: { cs: "Apartmány a vily", en: "Apartments and villas" }, href: "hledani/" },
  // Inspirace má vlastní megamenu z článků (rubriky, destinace), proto bez skupin stránek
  { k: "inspirace", nazev: { cs: "Inspirace", en: "Journal" }, href: "inspirace/" },
  { k: "jak", nazev: { cs: "Jak to funguje", en: "How it works" }, href: "jak-to-funguje/", skupiny: [
    { nadpis: { cs: "Rezervace napřímo", en: "Booking direct" }, stranky: ["jak-to-funguje", "standard"] },
    { nadpis: { cs: "Výhody pro stálé hosty", en: "Perks for regulars" }, stranky: ["vernostni-program", "registrace"] },
  ] },
  { k: "pomoc", nazev: { cs: "Pomoc", en: "Help" }, href: "pomoc/", skupiny: [
    { nadpis: { cs: "Před cestou", en: "Before you go" }, stranky: ["pomoc", "storno-a-podminky"] },
    { nadpis: { cs: "Moje rezervace", en: "My booking" }, stranky: ["ucet", "kontakt"] },
  ] },
];

export const sekceOf = (k: SekceKlic) => SEKCE.find((s) => s.k === k)!;
/** Informační stránky pro „Mohlo by vás zajímat“ (bez účtu a registrace). */
export const INFO_STRANKY = ["jak-to-funguje", "standard", "vernostni-program", "pomoc", "storno-a-podminky", "kontakt"].map((k) => STRANKY[k]);
export const KONTAKT = { tel: "+420 604 827 601", telHref: "tel:+420604827601", email: "info@fragmento.cz" };
/** Přímý kontakt na člověka. WhatsApp: zatím stejné číslo jako telefon, až dorazí vlastní, změnit jen tady. */
export const OSOBA = {
  jmeno: "Lenka Šídla", krestni: "Lenka", foto: "assets/img/lenka.webp",
  role: { cs: "Vaše kontaktní osoba", en: "Your contact person" },
  whatsapp: "420604827601",
};
