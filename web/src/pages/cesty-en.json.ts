// Slovník anglických adres pro integraci anglicka-verze.mjs. Po buildu se soubor smaže.
import { slovnikEn } from "../data/cesty";
import { SITE_EN } from "../config/web";

export const GET = () => new Response(JSON.stringify({
  base: import.meta.env.BASE_URL.replace(/\/?$/, "/"),
  site: SITE_EN,
  slovnik: slovnikEn(),
}));
