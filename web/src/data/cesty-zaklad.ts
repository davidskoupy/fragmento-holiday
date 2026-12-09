// Anglické adresy stránek: pevné části cesty (sekce a stránky).
// Malé a bez závislostí, aby šlo použít i ve skriptech v prohlížeči (url() v ui.ts).
// Úplný slovník se zeměmi, vlastnostmi a články je v cesty.ts.
export const CESTY_EN: Record<string, string> = {
  "apartmany": "apartments",
  "hledani": "search",
  "nemovitost": "stay",
  "inspirace": "journal",
  "jak-to-funguje": "how-it-works",
  "kontakt": "contact",
  "pomoc": "help",
  "storno-a-podminky": "cancellation-and-terms",
  "ochrana-osobnich-udaju": "privacy-policy",
  "ulozene": "saved",
  "vernostni-program": "loyalty-programme",
  "poradce": "advisor",
  "ucet": "account",
  "prihlaseni": "sign-in",
  "body": "points",
  "doklady": "documents",
  "pobyt": "booking",
  "uroven": "level",
  "odkaz-vyprsel": "link-expired",
  "rezervace": "book",
  "termin": "dates",
  "udaje": "guest-details",
  "platba": "payment",
  "potvrzeni": "confirmation",
};

/** Přeloží cestu (bez základu webu) po částech podle slovníku; neznámé části nechá. */
export const prelozCestu = (cesta: string, slovnik: Record<string, string> = CESTY_EN) =>
  cesta.replace(/^[^?#]*/, (p) => p.split("/").map((s) => slovnik[s] ?? s).join("/"));
