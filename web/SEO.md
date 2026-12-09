# SEO a AI vyhledávače (LLM)

## Přepnutí z náhledu do produkce

Jedno nastavení při buildu: `PUBLIC_INDEXOVAT=ano`.

| | Náhled (výchozí) | Produkce (`PUBLIC_INDEXOVAT=ano`) |
|---|---|---|
| `robots.txt` | `Disallow: /` | povoleno vše kromě účtu, rezervace, uložených a poradce, odkaz na sitemap, výslovně povolení AI roboti (GPTBot, ClaudeBot, PerplexityBot, Google-Extended…) |
| `<meta name="robots">` | `noindex, follow` všude | `index, follow, max-image-preview:large` na veřejných stránkách |
| neveřejné stránky | noindex | noindex vždy (`NEVEREJNE` v `src/data/seo.ts`) |

Spolu s tím nastavit domény: `PUBLIC_SITE_CS`, `PUBLIC_SITE_EN` (plné adresy), `BASE=/` a `SITE`.
`robots.txt` platí jen v kořeni domény, na GitHub Pages pod `/app/` drží náhled mimo index meta noindex
a kořenový `robots.txt` repa.

## Co web generuje

- **Každá stránka** (`src/layouts/Layout.astro`): title, description, canonical, hreflang cs/en/x-default,
  Open Graph (titulek, popis, obrázek, URL, jazyk), Twitter karta, theme-color, odkaz na sitemap a llms.txt.
  Props: `image`, `schema`, `ogType` (`article` pro články), `noindex`.
- **Strukturovaná data** (`src/data/seo.ts`), jeden `@graph` na stránku:
  - všude `TravelAgency` (Fragmento Holiday, mateřská firma Fragmento, kontakt, provozní doba) a `WebSite`,
  - úvod a výsledky `ItemList` nemovitostí,
  - detail `VacationRental` (ubytování, poloha, hodnocení, cena od za noc, min. počet nocí, vybavení) + `BreadcrumbList`,
  - info stránky `BreadcrumbList`,
  - `FAQPage` se doplní **automaticky po buildu** ze všech bloků `.faq` / `.faq2` (`integrations/seo-faq.mjs`),
    vypnout jde atributem `data-faq-schema="ne"`.
- **`sitemap.xml`**: všechny veřejné stránky, jazykové alternativy a obrázky nemovitostí.
- **`llms.txt`** (llmstxt.org): kdo jsme, kontakt, všechny nemovitosti s fakty (místo, typ, hosté, ložnice, m², cena od, hodnocení) a odkazy na info stránky. Zvlášť CZ a EN.

## Nová sekce (např. magazín)

1. Stránky předají `Layout` vlastní `schema` (např. `Article`/`BlogPosting` s `author`, `datePublished`, `image`)
   a `ogType="article"`, obrázek přes `image`.
2. Do sitemap a llms.txt se přidají přes `pridejSeoStranky(() => [...])` z `src/data/seo.ts`
   (cesta, název, popis, datum změny, obrázky), nebo přímo do `seoStranky()`.
3. Drobečky: `schemaDrobky([...])`.

## Před spuštěním ověřit

- Ceny, hodnocení a počty recenzí ve strukturovaných datech jsou dnes ukázkové. Do produkce jen skutečné
  (Google penalizuje nepravdivé údaje), backend je dodá přes API.
- Firma a IČ v `ZNACKA` (`src/config/web.ts`), logo v rastru (PNG 512 px) pro Google.
- Google Search Console a Bing Webmaster pro obě domény, odeslat sitemap.
- Rich Results Test a Schema Validator na detailu, úvodu a Pomoci.
