# Data nemovitostí z fragmento.cz

Načteno 9. 12. 2026 z MCP produkčního webu (`https://www.fragmento.cz/api/mcp`), jen čtecími voláními.
Obnovit: `python3 -I web/scripts/fragmento_import.py` (potřebuje `FRAGMENTO_PROD_TOKEN` z cloud prostředí „Fragmento“).

- `rentals.json` – 17 nemovitostí v jednom tvaru pro šablonu, texty v `cs`/`en`/`de`, fotky s absolutní URL a popisky (alt).
  Vynechané jsou dva interní záznamy Apartina (Apt. 8, Apt. 9 test) bez fotek a parametrů.
- `raw/` – nezměněná veřejná data stránek (`get_property` po jazycích), seznam, číselníky destinací a tagů, nastavení webu (kontakt, sociální sítě).
  Interní část `editable` (rozpis podílů, poznámky k výnosům) se neukládá.

## Co data obsahují
Název a podtitulek, lokalita a GPS, destinace a tagy charakteru místa, pokoje, koupelny, plocha, terasa, zahrada, max. hostů,
hlavní přednosti (benefits), dlouhý popis, popis lokality s atrakcemi v okolí, fotky lokality, citát, důkaz z pronájmu
(např. hodnocení hostů), u některých klima po měsících a počty turistů v regionu, odkazy na Booking/Airbnb/web resortu, sourozenecké jednotky.

## Co v datech chybí (musí dodat backend nebo doplnit ručně)
- ceny za noc, dostupnost/kalendář, minimální délka pobytu, úklid, kauce, turistická taxa
- strukturované vybavení (Wi-Fi, klimatizace, pračka, parkování…) a rozložení lůžek; dnes jen volný text v popisu a benefits
- check-in/check-out, domovní pravidla (zvířata, kouření, akce), storno podmínky
- vzdálenosti (pláž, letiště, obchod) jako čísla; dnes jen v textu
- hodnocení a recenze hostů (jen jedna věta `rentalProof` u Apartiny)
- max. hostů chybí u 9 ze 17, anglický překlad chybí u 11 ze 17 (EN pak vrací češtinu)
- `status` je stav prodeje podílů (AVAILABLE/SOLD/COMING_SOON), ne obsazenost pro hosty; `isRented` („Pronajímá se“) je k 10. 12. pravda u Apartiny 2+kk a 3+kk, Vily Dokola, Uluwatu Eclipse (uluwatu-bali-4kk) a Harmonia (banga-vila-3kk); podle něj se má řídit nabídka, viz contract/POZADAVKY-BACKEND.md bod 12
