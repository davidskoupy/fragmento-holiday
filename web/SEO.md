# SEO a AI vyhledávače (LLM)

## Přepnutí z náhledu do produkce

Jedno nastavení při buildu: `PUBLIC_INDEXOVAT=ano`.

| | Náhled (výchozí) | Produkce (`PUBLIC_INDEXOVAT=ano`) |
|---|---|---|
| `robots.txt` | `Disallow: /` | povoleno vše kromě účtu, rezervace, uložených a poradce, odkaz na sitemap, výslovně povolení AI roboti (GPTBot, ClaudeBot, PerplexityBot, Google-Extended…) |
| `<meta name="robots">` | `noindex, follow` všude | `index, follow, max-image-preview:large` na veřejných stránkách |
| neveřejné stránky | noindex | noindex vždy (`NEVEREJNE` v `src/data/seo.ts`) |

Anglická verze má anglické adresy (`/en/stay/…`, `/en/apartments/croatia/`, `/en/journal/…`). Slovník je v `src/data/cesty-zaklad.ts` (pevné stránky) a `src/data/cesty.ts` (země, vlastnosti, rubriky a články z anglických názvů); stránky se po buildu přesunou a odkazy přepíšou v `integrations/anglicka-verze.mjs`. Odkazy ve skriptech skládat přes `url()` z `src/scripts/ui.ts`. Změna anglického názvu článku mění jeho adresu.

Spolu s tím nastavit domény: `PUBLIC_SITE_CS`, `PUBLIC_SITE_EN` (plné adresy), `BASE=/` a `SITE`.
`robots.txt` platí jen v kořeni domény, na GitHub Pages pod `/app/` drží náhled mimo index meta noindex
a kořenový `robots.txt` repa.

## Co web generuje

- **Každá stránka** (`src/layouts/Layout.astro`): title, description, canonical, hreflang cs/en/x-default,
  Open Graph (titulek, popis, obrázek, URL, jazyk), Twitter karta, theme-color, odkaz na sitemap a llms.txt.
  Props: `image`, `schema`, `ogType` (`article` pro články), `noindex`, `canonical` (cesta širší stránky se stejným obsahem).
- **Strukturovaná data** (`src/data/seo.ts`), jeden `@graph` na stránku:
  - všude `TravelAgency` (Fragmento Holiday, mateřská firma Fragmento, kontakt, provozní doba) a `WebSite`,
  - úvod a výsledky `ItemList` nemovitostí,
  - detail `VacationRental` (ubytování, poloha, hodnocení, cena od za noc, min. počet nocí, vybavení) + `BreadcrumbList`,
  - info stránky `BreadcrumbList`,
  - `FAQPage` se doplní **automaticky po buildu** ze všech bloků `.faq` / `.faq2` (`integrations/seo-faq.mjs`),
    vypnout jde atributem `data-faq-schema="ne"`.
- **`sitemap.xml`**: všechny veřejné stránky, jazykové alternativy a obrázky nemovitostí.
- **`llms.txt`** (llmstxt.org): kdo jsme, kontakt, všechny nemovitosti s fakty (místo, typ, hosté, ložnice, m², cena od, hodnocení) a odkazy na info stránky. Zvlášť CZ a EN.

## Parametrické stránky (filtry s vlastní adresou)

Definice v `src/data/parametry.ts`, stránky se generují při buildu:

- **Apartmány** `apartmany/<zeme>/`, `apartmany/<vlastnost>/`, `apartmany/<zeme>/<vlastnost>/`
  (vlastnosti: u-more, na-horach, s-bazenem, s-wellness, se-psem, pro-pary, pro-rodiny-s-detmi, na-lyze,
  pro-partu, pro-surfare). Šablona je stejná jako `/hledani/` (`components/HledaniStranka.astro`), jen s předvolbou,
  vlastním H1, titulkem, popisem, drobečky a `ItemList` nemovitostí. `/apartmany/` přesměruje na `/hledani/`.
- **Inspirace** `inspirace/<rubrika>/`, `inspirace/<zeme>/`, `inspirace/<rubrika>/<zeme>/` (`components/InspiracePrehled.astro`).
- Stránka vzniká jen tam, kde je aspoň jedna položka. Když kombinace ukazuje přesně totéž co širší stránka
  (např. všechny chorvatské domy jsou u moře), má `canonical` na širší stránku a do sitemap nejde.
- Adresa země je český název bez diakritiky (`chorvatsko`, `bali`); tvar „v Chorvatsku“ je v `LOKATIV`,
  novou zemi tam doplňte. Build hlídá kolize adres (s články i mezi sebou).
- Filtry na stránce přepínají bez načítání a adresu přepisují na odpovídající parametrickou stránku
  (i nadpis a titulek); kombinace bez vlastní stránky (víc zemí, víc vybavení) zůstávají v `?zeme=…&vyb=…`
  a kanonická adresa je pak rozcestník. Volby v Inspiraci jsou odkazy, takže je prohledávače projdou;
  u apartmánů je pod výsledky blok „Procházet pobyty“ s odkazy na země, typy pobytu a kombinace.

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
