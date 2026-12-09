// Společné vykreslování pro obrazovky účtu.
import type { Booking } from "../api/types";
import { bySlug, countries } from "../data/properties";
import { iso } from "../api/mock";
import { t, tt, esc, icon, url, dayShort, nightsWord, guestsWord, cena, pointsWord, dateNum, terminHostu } from "./ui";

export const stavPobytu = (b: Booking) => {
  const dnes = iso(new Date());
  if (b.status === "stornovano") return { cls: "chyba", ico: "i-storno", txt: t("Zrušeno", "Cancelled") };
  if (b.status === "probehlo" || b.quote.checkOut < dnes) return { cls: "ok", ico: "i-ok", txt: t("Dokončeno", "Completed") };
  return { cls: "ceka", ico: "i-ceka", txt: t("Doplňte údaje hostů", "Guest details needed") };
};
export const jeNadchazejici = (b: Booking) => b.status !== "stornovano" && b.status !== "probehlo" && b.quote.checkOut >= iso(new Date());

export function razitko(b: Booking, rot = -4) {
  const p = bySlug(b.quote.slug)!;
  const misto = p.place.cs.split(",")[0].toUpperCase();
  const nazev = p.name.cs.split(",")[0].replace(/^(Apartmán|Butiková vila|Vila|Uluwatu)\s*/i, "").toUpperCase() || misto;
  const d = new Date(b.quote.checkIn);
  const id = "rz-" + b.id.replace(/\W/g, "");
  const datum = `${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
  return `<svg class="razitko" viewBox="0 0 128 128" role="img" aria-label="Razítko pobytu: ${esc(nazev)}, ${datum}" style="transform:rotate(${rot}deg)">
  <defs><path id="${id}" d="M64 64 m-47 0 a47 47 0 1 1 94 0 a47 47 0 1 1 -94 0"/></defs>
  <circle cx="64" cy="64" r="60" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="64" cy="64" r="37" fill="none" stroke="currentColor" stroke-width="1"/>
  <text font-size="10.5" font-weight="600" letter-spacing="2.2"><textPath href="#${id}">${esc(nazev.slice(0, 14))} · ${esc(misto.slice(0, 12))} · ${esc(countries[p.country].cs.toUpperCase())} ·</textPath></text>
  <use href="${url("ikony.svg")}#i-klic" x="48" y="36" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.4"/>
  <text x="64" y="80" text-anchor="middle" font-size="11" font-weight="600" letter-spacing=".5">${datum}</text></svg>`;
}

export function pobytHlavni(b: Booking) {
  const p = bySlug(b.quote.slug)!; const s = stavPobytu(b); const q = b.quote;
  const detail = `${url("ucet/pobyt/")}?id=${encodeURIComponent(b.id)}`;
  const hoste = JSON.parse(localStorage.getItem("fh-hoste-" + b.id) || "[]").length + 1;
  return `<article class="pobyt-hlavni">
    <div class="ph-foto"><img src="${p.photos[0]}" alt="" width="1600" height="1067"></div>
    <div class="ph-telo">
      <div><span class="stav ${s.cls}">${icon(s.ico)}${s.txt}</span>
        <h2 style="margin-top:var(--m-3)"><a href="${detail}">${tt(p.name)}</a></h2>
        <p class="ph-misto">${tt(p.place)} · ${tt(countries[p.country])}</p></div>
      <ul class="fakta">
        <li>${icon("i-kalendar")}<span><span class="nw">${dayShort(q.checkIn)}</span>–<span class="nw">${dayShort(q.checkOut)}</span></span></li>
        <li>${icon("i-cas")}${nightsWord(q.nights)}</li>
        <li>${icon("i-hoste")}${guestsWord(q.guests)}</li>
      </ul>
      <div class="ph-prog" role="status">
        <p class="ph-prog-r"><b>${t(`Údaje hostů: ${Math.min(hoste, q.guests)} z ${q.guests}`, `Guest details: ${Math.min(hoste, q.guests)} of ${q.guests}`)}</b><span>${t("do ", "by ")}${dateNum(terminHostu(q.checkIn))}</span></p>
        <div class="ph-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${q.guests}" aria-valuenow="${Math.min(hoste, q.guests)}" style="--v:${Math.round((Math.min(hoste, q.guests) / q.guests) * 100)}%"><i style="width:${Math.round((Math.min(hoste, q.guests) / q.guests) * 100)}%"></i></div>
      </div>
      <div class="tlacitka"><a class="btn" href="${detail}#hoste">${t("Doplnit údaje hostů", "Add guest details")}</a><a class="btn ghost" href="${detail}">${t("Detail pobytu", "Stay details")}</a></div>
      <div><p class="fine" style="color:var(--text-2)">${t("Rezervace", "Booking")} ${esc(b.id)} · ${t("celkem", "total")} ${cena(q.toPay, q.currency)}${q.pointsUsed ? t(`, z toho ${q.pointsUsed} bodů`, `, of which ${q.pointsUsed} points`) : ""}</p>
        <p class="radek-body">${icon("i-body")}${t(`Za tento pobyt získáte <b>${q.pointsEarned} bodů</b>`, `You’ll earn <b>${q.pointsEarned} points</b> for this stay`)}</p></div>
    </div></article>`;
}

export function pobytRadek(b: Booking, i: number) {
  const p = bySlug(b.quote.slug)!; const s = stavPobytu(b); const q = b.quote;
  const body = b.status === "stornovano" ? t("Body za tento pobyt jsme odečetli", "We’ve taken back the points for this stay")
    : b.status === "probehlo" ? `<b>${pointsWord(q.pointsEarned)}</b> ${t("připsáno", "added")}` : `<b>${pointsWord(q.pointsEarned)}</b> ${t("čeká na připsání", "pending")}`;
  return `<article class="pobyt-r">
    <img src="${p.photos[0]}" alt="" width="1600" height="1067" loading="lazy">
    <div class="pr-text">
      <h3><a href="${url("ucet/pobyt/")}?id=${encodeURIComponent(b.id)}">${tt(p.name)}</a></h3>
      <p class="meta">${dayShort(q.checkIn)}–${dayShort(q.checkOut)}</p>
      <span class="stav ${s.cls}">${icon(s.ico)}${s.txt}</span>
      <p class="radek-body">${icon("i-body")}<span>${body}</span></p>
    </div>${b.status === "probehlo" ? razitko(b, i % 2 ? 4 : -5) : ""}</article>`;
}
