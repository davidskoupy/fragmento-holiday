// Vyplní souhrn rezervace z kalkulace.
import type { Quote, Booking } from "../api/types";
import { bySlug } from "../data/properties";
import { iso } from "../api/mock";
import { $, t, tt, cena, dayShort, nightsWord, guestsWord, url, icon, dateLong, cenaText } from "./ui";

/** Řádek pobytové taxy: odhad za celý pobyt, platí se na místě (není v celkové ceně). */
export function taxaHtml(q: Quote) {
  const odhad = q.touristTaxEstimate;
  return `<div class="r-misto"><dt>${t("Pobytová taxa, platí se na místě", "Tourist tax, paid on site")}</dt><dd>${odhad ? `≈ ${cena(odhad, q.currency)}` : t("nevybírá se", "none")}</dd></div>` +
    (odhad ? `<div class="r-pozn"><dd>${tt(q.touristTaxNote)}</dd></div>` : "");
}

export function vyplnSouhrn(q: Quote, b?: Booking | null) {
  const s = $("[data-souhrn]"); if (!s) return;
  const p = bySlug(q.slug)!;
  $<HTMLImageElement>("[data-sou-foto]", s)!.src = p.photos[0];
  $("[data-sou-nazev]", s)!.innerHTML = tt(p.name);
  $("[data-sou-misto]", s)!.innerHTML = `<svg class="flag" aria-hidden="true"><use href="${url("ikony.svg")}#f-${p.country}"/></svg>${tt(p.place)}`;
  $("[data-sou-termin]", s)!.innerHTML = `<span class="num">${dayShort(q.checkIn)}</span> – <span class="num">${dayShort(q.checkOut)}</span>`;
  $("[data-sou-noci]", s)!.innerHTML = `${nightsWord(q.nights)} · ${guestsWord(q.guests)}`;
  $("[data-sou-rozpis]", s)!.innerHTML = q.lines.map((l) => `<div><dt>${tt(l.label)}</dt><dd class="num">${cena(l.amount, q.currency)}</dd></div>`).join("") +
    (q.pointsUsed ? `<div class="r-body"><dt>${t(`Použité body (${q.pointsUsed})`, `Points used (${q.pointsUsed})`)}</dt><dd class="num">−${cena(q.pointsDiscount, q.currency)}</dd></div>` : "") +
    taxaHtml(q) +
    `<div class="r-celkem"><dt>${t("Celkem", "Total")}</dt><dd class="num">${cena(q.toPay, q.currency)}</dd></div>` +
    "";
  $("[data-sou-body]", s)!.innerHTML = `${icon("i-body")}${t(`Za tento pobyt získáte <b>${q.pointsEarned} bodů</b> (≈ ${cenaText(q.pointsEarnedValue, q.currency, "cs")}). Připíšeme je po odjezdu.`, `You’ll earn <b>${q.pointsEarned} points</b> (≈ ${cenaText(q.pointsEarnedValue, q.currency, "en")}) for this stay. We credit them after departure.`)}`;
  const zdarma = q.freeCancelUntil >= iso(new Date());
  const datum = dateLong(q.freeCancelUntil).replace(/<[^>]+>/g, "");
  $("[data-sou-storno]", s)!.innerHTML = `${icon("i-storno")}${zdarma ? t(`Zrušíte zdarma do ${datum}.`, `Free cancellation until ${datum}.`) : t("Příjezd je za méně než 30 dní, storno podle podmínek.", "Arrival is less than 30 days away, cancellation as per terms.")} <a href="${url("storno-a-podminky/")}">${t("Podmínky storna", "Cancellation terms")}</a>`;
  if (b?.status === "potvrzeno") {
    const z = $("[data-sou-zaplaceno]", s)!; z.hidden = false;
    z.innerHTML = `${icon("i-ok")}${b.paymentMethod === "apple" ? "Apple Pay" : b.paymentMethod === "google" ? "Google Pay" : b.paymentMethod === "prevod" ? t("Zaplaceno převodem", "Paid by bank transfer") : t("Zaplaceno kartou", "Paid by card")}`;
  }
  const rb = $("[data-souhrn] .sou-rozbal");
  if (rb && !rb.dataset.navazano) {
    rb.dataset.navazano = "1";
    rb.addEventListener("click", () => { const o = s.classList.toggle("otevreno"); rb.setAttribute("aria-expanded", String(o)); });
  }
}

/** Hláška ve stylu návrhu v1 (ikona, tučná věta, vysvětlení, akce). */
export function hlaska(druh: "chyba" | "ceka" | "info" | "ok", ikona: string, titulek: string, text: string, akce = "") {
  return `<div class="hlaska ${druh}" role="${druh === "chyba" ? "alert" : "status"}">${icon(ikona)}<b>${titulek}</b><p>${text}</p>${akce ? `<div class="akce">${akce}</div>` : ""}</div>`;
}
