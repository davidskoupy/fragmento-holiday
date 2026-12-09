// Doplní na kartách cenu za pobyt, body a termín podle zadání hledání.
import { api } from "../api/client";
import { addDays, iso, nextFree, nightsBetween, rangeFree } from "../api/mock";
import { bySlug } from "../data/properties";
import type { Hledani } from "./hledani-stav";
import { hledaniQuery } from "./hledani-stav";
import { eur, czk, t, range, nightsWord, guestsWord, $, $$, url } from "./ui";

/** Vrátí, zda je nemovitost v termínu volná (pro filtr). */
export async function vyplnKarty(h: Hledani, karty = $$("[data-slug].karta-n")) {
  const vysledek = new Map<string, boolean>();
  await Promise.all(karty.map(async (k) => {
    const slug = k.dataset.slug!; const p = bySlug(slug)!;
    const box = $("[data-kn-cena]", k)!;
    const hoste = h.dosp + h.deti;
    let od = h.od, doo = h.do, volno = true, dalsi = false;
    if (od && doo) {
      volno = rangeFree(slug, od, doo) && nightsBetween(od, doo) >= p.minNights;
    } else {
      // bez termínu: nejbližší volný týden (nebo min. délka)
      const n = Math.max(7, p.minNights);
      const a = nextFree(slug, addDays(iso(new Date()), 14), n);
      if (a) { od = a; doo = addDays(a, n); dalsi = true; } else volno = false;
    }
    vysledek.set(slug, volno && hoste <= p.maxGuests);
    if (!od || !doo || !volno) {
      k.dataset.cena = "";
      box.innerHTML = `<p class="kn-termin">${t("V tomto termínu je obsazeno.", "Booked on these dates.")}</p>`;
      return;
    }
    const q = await api.quote({ slug, checkIn: od, checkOut: doo, adults: h.dosp, children: h.deti });
    k.dataset.cena = String(q.total);
    box.innerHTML = `<div class="kn-radek"><div>
        <p class="kn-castka"><strong>${eur(q.total)}</strong><small>${t("za pobyt, vše v ceně", "for the stay, all in")}</small></p>
        <p class="fine jen-cs">${czk(q.czkApprox)} ${t("orientačně", "approx.")}</p></div>
        <span class="kn-bodpill">+${q.pointsEarned} ${t("bodů", "points")}</span></div>
      <p class="kn-termin">${dalsi ? t("Nejbližší volný týden: ", "Next free week: ") : ""}${range(od, doo)} · ${nightsWord(q.nights)} · ${guestsWord(hoste)}</p>`;
    const a = $<HTMLAnchorElement>("[data-karta-odkaz]", k);
    if (a) a.href = url(`nemovitost/${slug}/`) + hledaniQuery({ od, do: doo, dosp: h.dosp, deti: h.deti });
  }));
  return vysledek;
}
