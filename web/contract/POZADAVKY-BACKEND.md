# Požadavky na backend (šablona Fragmento Holiday)

Stav k 9. 12. 2026. Frontend už tato data zobrazuje. Teď je bere z ukázkového souboru
`web/src/data/fragmento/ukazkova-data.json` (generuje `web/scripts/ukazkova_data.mjs`).
Až je backend dodá přes API (viz `openapi.yaml`), ukázkový soubor se smaže.

## 1. Ověřeno Fragmentem (`Property.verification`)
Volitelné. Když chybí, blok se na detailu nezobrazí. Dnes jsou všechny nemovitosti naše,
takže ho mají všechny. Do budoucna může přibýt nemovitost, kterou neověřujeme.

| pole | typ | příklad |
|---|---|---|
| by | "fragmento" | "fragmento" |
| checkedAt | "YYYY-MM" | "2026-11" (měsíc poslední osobní kontroly) |
| wifiMbps | číslo | 180 (změřená rychlost) |
| mainBed | text | "180 × 200" |
| keys | "osobne" \| "schranka" | předání klíčů |

## 2. Fotky po místnostech a Kde budete spát
- `photoAlts` (CS/EN popisky fotek, už máme z MCP u 11 ze 17 nemovitostí).
- `photoRooms`: místnost ke každé fotce (`loznice`, `koupelna`, `obyvak`, `venku`, `jine`).
  Dnes ji odhadujeme z popisků, lepší je přímé označení v katalogu.
- `bedrooms`: pole ložnic, každá `{ beds: [{ type: "double"|"single"|"bunk"|"sofa", count }], photo: index fotky | null }`.

## 3. Ceny v kalendáři hledání a flexibilní termín
- `GET /availability/cheapest?from=YYYY-MM-DD&days=N&zeme=CZ,AT` vrací pro každý den
  nejnižší cenu za noc mezi volnými nemovitostmi: `[{ date, minPrice }]`.
- Hledání přijímá `flex` (0, 1, 3 dny). Frontend zatím posun termínu dopočítává sám
  z dostupnosti, backend může vracet rovnou nejbližší volný termín k nemovitosti.

## 4. Pro děti (`Property.kids`)
Booleany: `cot` (postýlka), `highChair` (židlička), `babyBath` (vanička),
`stairGate` (zábrana na schody), `fencedPool` (oplocený bazén, null když bazén není), `toys`.

## 5. Časté dotazy (`Property.faq`)
Volitelné pole `[{ q: {cs,en}, a: {cs,en} }]`. Když chybí, frontend sestaví 7 odpovědí
z dat (parkování, klíče, Wi-Fi, pes, minimální pobyt, malé děti, počet hostů).
Ruční FAQ od správce má přednost.

## 6. Pro koho (`Property.suitableFor`)
Pole klíčů `pary`, `rodiny`, `lyze`, `parta`, `surf`. Když chybí, odvodí se z parametrů.
Hledání přijímá `?pro=klíč`.

## 7. Přihlášení přes Google, Apple, Seznam a Facebook
`GET /auth/oauth/{provider}/start?redirect=…` (provider: google, apple, seznam, facebook).
Po návratu od poskytovatele spárovat účet podle ověřeného e-mailu, aby host přes Google
a přes magic link skončil ve stejném účtu. Pak přesměrovat na `redirect?token=…`, frontend
token ověří stejně jako magic link (`/auth/verify`). Seznam: přihlášení přes Seznam.cz (OAuth 2.0).
Apple: pozor na skrytý e-mail (privaterelay), účet párovat i podle Apple ID.

## 8. Fotky a videa od hostů, video od správce
- `Property.guestMedia`: fotky (a videa) od hostů `{ type, src, poster?, author, country?, date }`.
  Host je nahraje v účtu po pobytu (nový endpoint `POST /me/bookings/{id}/media`), správce
  je schválí, teprve pak se zobrazí. Ukládat jen křestní jméno a zemi, souhlas s uveřejněním.
- `Property.managerVideo`: krátké video ze správy místa `{ src, poster, duration, author, recordedAt }`,
  ideálně do 2 minut, 16:9, s náhledem. Dnes všude stejné ukázkové `video/intro.mp4`.

## Co je dnes ukázkové
Ceny, dostupnost a hodnocení (doplnky.json) a vše v bodech 1 až 5 a 8 (ukazkova-data.json).
Nemovitosti, fotky a popisy jsou skutečné z produkčního katalogu fragmento.cz.
