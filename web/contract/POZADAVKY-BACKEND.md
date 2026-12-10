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

## 9. Přihlášení heslem a miminka (9. 12. 2026)

David chce vedle kódu z e-mailu a sociálních účtů i klasické heslo. Passkey zatím ne.

- `POST /auth/password` `{ email, password }` → host + session cookie. Chybná kombinace = 401, bez prozrazení, jestli e-mail existuje. Omezení pokusů (rate limit).
- `POST /auth/register` `{ email, password }` → host + session. Heslo aspoň 10 znaků. Když e-mail už existuje (třeba z rezervace bez účtu), pošleme ověřovací odkaz místo chyby.
- `POST /auth/password/reset` `{ email }` → e-mail s odkazem `…/ucet/prihlaseni/?reset=<token>` (anglický web `…/account/sign-in/?reset=<token>`; platí 15 minut, jednorázový). Vždy 204.
- `POST /auth/password/reset/confirm` `{ token, password }` → host + session.
- `QuoteRequest.infants` a stejně u rezervace: miminka a batolata do 2 let, nepočítají se do `maxGuests`. Podle nich připravit postýlku (`Property.kids.cot`).
- Mapa: CARTO od 12/2026 vyžaduje API klíč. Šablona teď používá OpenStreetMap; pro produkci klíčovaný podklad přes `PUBLIC_MAP_TILES` a `PUBLIC_MAP_ATTR` (MapTiler, Mapy.cz, CARTO).

## 10. Rozpracovaná rezervace napříč zařízeními (9. 12. 2026)

Web ukazuje rozpracovanou rezervaci (odkaz v hlavičce a lišta „Pokračovat v rezervaci“). Dnes ji drží jen prohlížeč (`api.draft()`).
- `GET /bookings/draft` pro přihlášeného hosta → poslední rozpracovaná rezervace (`status` koncept / drzi_se / platba_selhala / vyprselo) nebo 204. Web ji pak nabídne i na jiném zařízení.
- Rezervace s příjezdem v minulosti nevracet.

## 11. Lokalizace: dvě domény, dvě měny, registrace hostů
- **Měna**: ceník nativně v CZK i EUR (`Property.nightlyCzk` vedle `nightlyFrom`), žádný přepočet kurzem. Parametr `currency=CZK|EUR` u `/availability`, `/cheapest`, `POST /quotes` a `POST /bookings`; `Quote.currency` a `DocumentItem.currency`. Úklid i body v měně kalkulace (100 bodů = 3 € = 75 Kč).
- **Pobytová taxa**: `Property.touristTax {perPersonNight:{CZK,EUR}, childrenFreeUnder, note}` a `Quote.touristTaxEstimate`. Platí se na místě, do celkové ceny se nepočítá. Dnes odhad podle země.
- **Místní čas**: `Property.timezone` (IANA), příjezd a odjezd se ukazují v místním čase.
- **Jazyk**: `Booking.lang` (cs/en), podle něj jazyk e-mailů a dokladů. Recenze s polem `lang`.
- **Kontakt**: telefon v E.164 (`+420604827601`), `country` ISO alpha-2, volitelně `invoice {company, companyId, vatId, address}`.
- **Platba převodem**: `paymentMethod: "prevod"` (QR platba, termín se drží do připsání).
- **Registrace hostů**: jméno, příjmení, datum narození, státní příslušnost, typ a číslo dokladu (u Čechů v Česku nepovinné), ve Španělsku i adresa bydliště. Backend předává do místních systémů (eVisitor, Alloggiati Web, SES.Hospedajes, TM30).
- **Domény**: česká a anglická verze běží na samostatných doménách (`PUBLIC_SITE_CS`, `PUBLIC_SITE_EN` při buildu), přihlášení a košík by měly fungovat na obou.

## 12. Nabídka podle parametru „Pronajímá se“ (10. 12. 2026)

Katalog fragmento.cz má u nemovitosti parametr `isRented` (v administraci „Pronajímá se“,
na fragmento.cz štítek PRONAJÍMÁ SE) a `rentedOn` (kanály, kde se už pronajímá: `booking`, `airbnb`).
Na Fragmento Holiday se mají v ostrém provozu nabízet jen nemovitosti s `isRented = true`.

- `GET /properties` vrací jen nemovitosti s `isRented = true` a ne skryté (`status != HIDDEN`).
- `GET /properties/{slug}` u nemovitosti mimo nabídku vrací 404 (detail, dostupnost i kalkulace).
- Stav prodeje podílů (`status`: AVAILABLE, SOLD, COMING_SOON) na nabídku vliv nemá: prodaný dům se dál pronajímá.
- Přepnutí `isRented` v administraci se má na webu projevit bez zásahu vývojáře (při dalším buildu nebo hned přes API).
- Stav k 10. 12. 2026: `isRented = true` mají Apartina 3+kk, Apartina 2+kk, Vila Dokola Kořenec, Uluwatu Eclipse vila 4+kk a Uluwatu Harmonia vila 3+kk.

Šablona teď záměrně ukazuje všech 17 nemovitostí jako ukázková data (rozhodnutí Davida 10. 12.).
Filtr už v ní je: build s `PUBLIC_NABIDKA=pronajimane` ukáže jen pronajímané (`web/src/data/properties.ts`).

## Co je dnes ukázkové
Ceny, dostupnost a hodnocení (doplnky.json) a vše v bodech 1 až 5 a 8 (ukazkova-data.json).
Nemovitosti, fotky a popisy jsou skutečné z produkčního katalogu fragmento.cz, ale v nabídce jsou zatím i ty, které se nepronajímají (bod 12).
