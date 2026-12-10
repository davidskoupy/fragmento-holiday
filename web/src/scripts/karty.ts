// Doplní na kartách cenu za pobyt, body a termín podle zadání hledání.
import { api } from "../api/client";
import { addDays, iso, nextFree, nightsBetween, rangeFree } from "../api/mock";
import { bySlug } from "../data/properties";
import type { Hledani } from "./hledani-stav";
import { hledaniQuery } from "./hledani-stav";
import { cena, t, range, nightsWord, guestsWord, $, $$, url } from "./ui";

/** Vrátí, zda je nemovitost v termínu volná (pro filtr). */
export async function vyplnKarty(h: Hledani, karty = $$("[data-slug].karta-n")) {
  const vysledek = new Map<string, boolean>();
  await Promise.all(karty.map(async (k) => {
    const slug = k.dataset.slug!; const p = bySlug(slug)!;
    const box = $("[data-kn-cena]", k)!;
    const hoste = h.dosp + h.deti;
    let od = h.od, doo = h.do, volno = true, dalsi = false;
    let posun = 0;
    if (od && doo) {
      volno = rangeFree(slug, od, doo) && nightsBetween(od, doo) >= p.minNights;
      // flexibilní termín: zkusíme posun o ± dny se stejnou délkou
      if (!volno && h.flex && nightsBetween(od, doo) >= p.minNights) {
        for (let d = 1; d <= h.flex && !volno; d++) for (const s of [-d, d]) {
          const a = addDays(od, s); if (a < iso(new Date())) continue;
          if (rangeFree(slug, a, addDays(doo, s))) { od = a; doo = addDays(doo, s); volno = true; posun = s; break; }
        }
      }
    } else {
      // bez termínu: nejbližší volný týden (nebo min. délka)
      const n = Math.max(7, p.minNights);
      const a = nextFree(slug, addDays(iso(new Date()), 14), n);
      if (a) { od = a; doo = addDays(a, n); dalsi = true; } else volno = false;
    }
    vysledek.set(slug, volno && hoste <= p.maxGuests);
    k.classList.toggle("je-obsazeno", !volno);
    if (!od || !doo || !volno) {
      k.dataset.cena = "";
      // nabídneme nejbližší volný termín stejné délky
      const n = h.od && h.do ? Math.max(nightsBetween(h.od, h.do), p.minNights) : Math.max(7, p.minNights);
      const alt = nextFree(slug, h.od ? addDays(h.od, 1) : addDays(iso(new Date()), 14), n);
      box.innerHTML = `<p class="k2-obsazeno">${t("Ve vašem termínu obsazeno", "Booked on your dates")}</p>` +
        (alt ? `<p class="k2-termin">${t("Volno", "Free")} ${range(alt, addDays(alt, n))}</p>` : "");
      $$<HTMLAnchorElement>("[data-karta-odkaz]", k).forEach((a) => (a.href = url(`nemovitost/${slug}/`) + (alt ? hledaniQuery({ od: alt, do: addDays(alt, n), dosp: h.dosp, deti: h.deti, mimi: h.mimi }) : "")));
      return;
    }
    const q = await api.quote({ slug, checkIn: od, checkOut: doo, adults: h.dosp, children: h.deti, infants: h.mimi ?? 0 });
    k.dataset.cena = String(q.total);
    const posunText = posun ? ` <span class="k2-posun">${t(`posun o ${Math.abs(posun)} ${Math.abs(posun) === 1 ? "den" : "dny"} ${posun < 0 ? "dřív" : "později"}`, `${Math.abs(posun)} day${Math.abs(posun) === 1 ? "" : "s"} ${posun < 0 ? "earlier" : "later"}`)}</span>` : "";
    box.innerHTML = `<p class="k2-termin">${dalsi ? t("Nejbližší volno ", "Next free ") : ""}${range(od, doo)} · ${guestsWord(hoste)}${posunText}</p>
      <p class="k2-castka"><b>${cena(q.total, q.currency)}</b> ${t("celkem", "total")}</p>`;
    $$<HTMLAnchorElement>("[data-karta-odkaz]", k).forEach((a) => (a.href = url(`nemovitost/${slug}/`) + hledaniQuery({ od, do: doo, dosp: h.dosp, deti: h.deti, mimi: h.mimi })));
  }));
  obsazeneNaKonec(karty);
  return vysledek;
}

/** Obsazené karty přesune na konec jejich mřížky (u úvodu i s obalem). */
export function obsazeneNaKonec(karty: HTMLElement[]) {
  karty.filter((k) => k.classList.contains("je-obsazeno")).forEach((k) => {
    const pol = k.parentElement?.classList.contains("mrizka2-pol") ? k.parentElement : k;
    pol.parentElement?.appendChild(pol);
  });
}

/** Slideshow fotek na kartě: tečky podle posunu, šipky na desktopu (při najetí),
 *  na dotyku nativní posun prstem se scroll-snap. Bez automatického přehrávání. */
export function teckyKaret(root: ParentNode = document) {
  $$<HTMLElement>(".k2-pas", root as HTMLElement).forEach((pas) => {
    if (pas.dataset.slideshow) return; pas.dataset.slideshow = "1";
    const foto = pas.parentElement!;
    const tecky = foto.querySelectorAll(".k2-tecky i");
    const sipky = foto.querySelectorAll<HTMLButtonElement>("[data-k2-sipka]");
    const fotky = pas.querySelectorAll("img");
    const pocet = fotky.length; if (pocet < 2) return;
    const aktualni = () => Math.round(pas.scrollLeft / Math.max(1, pas.clientWidth));
    const obnov = () => {
      const i = aktualni();
      tecky.forEach((t, j) => t.classList.toggle("on", i === j));
      sipky.forEach((b) => { b.hidden = b.dataset.k2Sipka === "-1" ? i <= 0 : i >= pocet - 1; });
    };
    let ramec = 0;
    pas.addEventListener("scroll", () => { cancelAnimationFrame(ramec); ramec = requestAnimationFrame(obnov); }, { passive: true });
    // Při najetí načte zbylé fotky dopředu, aby listování bylo plynulé.
    foto.addEventListener("pointerenter", () => fotky.forEach((f) => { f.loading = "eager"; }), { once: true });
    const plynule = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    sipky.forEach((b) => b.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      const cil = Math.min(pocet - 1, Math.max(0, aktualni() + Number(b.dataset.k2Sipka)));
      pas.scrollTo({ left: cil * pas.clientWidth, behavior: plynule ? "smooth" : "auto" });
    }));
    obnov();
  });
}
