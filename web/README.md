# Fragmento Holiday: frontendová šablona

Proklikatelný web Fragmento Holiday (hledání, detail, rezervace ve 4 krocích, účet hosta, obsahové stránky) jako statická Astro šablona. Bez backendu běží s ukázkovými daty v prohlížeči.

- Náhled: https://davidskoupy.github.io/fragmento-holiday/app/ (sestavený výstup je ve složce `../app/`)
- Návrh v1, ze kterého šablona vychází: kořen repozitáře (`../index.html`, `../koncept/`)

## Co je skutečné a co ukázka

| Skutečné | Ukázka (nahradí backend) |
| --- | --- |
| 9 nemovitostí z fragmento.cz: názvy, místa, parametry, výhody, popisy, fotky (odkazované z fragmento.cz) | ceny za noc, dostupnost, hodnocení a recenze |
| firemní údaje FRAGMENTO SE, kontakt | rezervace, platba, přihlášení, body, doklady (vše v localStorage) |
| pravidla bodů podle rozhodnutí z 27. 10. 2026 | storno podmínky, poplatky, texty souhlasů (čekají na právníka) |

## Spuštění

```bash
npm install
npm run dev        # http://localhost:4321/fragmento-holiday/app/
npm run build      # zapíše do ../app/
```

Proměnné prostředí:

- `BASE` cesta webu, výchozí `/fragmento-holiday/app/`. Pro vlastní doménu `BASE=/`.
- `OUT_DIR` kam se sestaví, výchozí `../app`.
- `PUBLIC_NABIDKA=pronajimane` jen nemovitosti, které mají na fragmento.cz zapnuté „Pronajímá se“ (`isRented`). Bez něj šablona ukazuje všechny jako ukázková data.
- `PUBLIC_API_URL` adresa backendu. Když není, běží mock v prohlížeči. Když je, šablona volá API podle `contract/openapi.yaml`.

## Pro backend (Vladimír, Roman)

1. Kontrakt je `contract/openapi.yaml`. Tvary dat v TypeScriptu jsou v `src/api/types.ts`.
2. Stránky volají data jen přes `src/api/client.ts` (objekt `api`). Nic jiného na backend nesahá.
3. `src/api/mock.ts` je referenční chování: kalkulace ceny a bodů, držení termínu, idempotentní platba, chybové stavy, magic link.
4. Session: HttpOnly cookie, `fetch` posílá `credentials: "include"`. Odkaz z e-mailu má vést na `/ucet/prihlaseni/?token=…`.
5. Chyby vracejte jako `{ code, message }` s kódy `TERM_TAKEN`, `HOLD_EXPIRED`, `PAYMENT_DECLINED`, `NETWORK`, `NOT_FOUND`, `LINK_EXPIRED`.
6. Platba: šablona nemá žádná pole pro kartu. Formulář brány (iframe nebo přesměrování) se napojí do kroku `rezervace/platba/`.
7. Katalog: dnes `src/data/properties.ts`. Až bude `GET /properties`, stránky se generují z API při buildu nebo se přepnou na načítání v prohlížeči.

## Lišta návrhu

Nahoře je lišta jen pro posouzení: režim světlý/tmavý, CZ/EN, fáze 1/2 věrnostního programu, scénář chyb (platba selže, 3D Secure, termín obsazen, vypršelé držení, výpadek sítě) a tlačítko Vymazat ukázku. V ostrém provozu se odstraní v `src/layouts/Layout.astro`.

## Struktura

```
src/
  api/          client.ts (jediný vstup), mock.ts, types.ts
  data/         properties.ts (katalog z fragmento.cz)
  components/   karta nemovitosti, vyhledávací dialog, kroky a souhrn rezervace, záložky účtu
  layouts/      Layout.astro (hlavička, patička, lišta návrhu)
  pages/        index, hledani, nemovitost/[slug], poradce, rezervace/*, ucet/*, obsahové stránky
  scripts/      vykreslování v prohlížeči (kalendář, karty, souhrn, účet, úroveň)
public/         CSS a JS z návrhu v1, ikony, obrázky
contract/       openapi.yaml
```
