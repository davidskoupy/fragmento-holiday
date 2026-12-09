// Úroveň věrnostního programu: názvy a karta (sdílí přehled a stránka Body a úroveň).
import type { Tier, PointsAccount } from "../api/types";
import { t, icon, num, cena, dateNum } from "./ui";

export const NAZVY: Record<string, [string, string, string, string]> = {
  registrovany: ["Registrovaný", "Registered", "Za 25 Kč 1 bod", "1 point for every €1"],
  host: ["Host", "Guest", "Za 25 Kč 1 bod", "1 point for every €1"],
  "stalý": ["Stálý host", "Regular", "Za 25 Kč 1,5 bodu", "1.5 points for every €1"],
  domaci: ["Domácí", "Local", "Za 25 Kč 2 body", "2 points for every €1"],
};
const PORADI = ["host", "stalý", "domaci"];

export function kartaUrovne(tier: Tier) {
  const n = NAZVY[tier.level]; const k = Math.max(1, PORADI.indexOf(tier.level) + 1);
  return `<article class="karta-uroven"><div class="ku-hlava"><span>Fragmento Holiday</span><span class="ku-stupen is-phase2" aria-hidden="true">${[1, 2, 3].map((x) => `<i${x <= k ? ' class="plny"' : ""}></i>`).join("")}</span></div>
    <p class="ku-jmeno">${t(n[0], n[1])}<small>${t("Členem od 2026", "Member since 2026")}</small></p>
    <div class="ku-pata">${t(n[2], n[3])}${icon("i-klic", "ku-klic ico")}</div></article>`;
}

export function postup(tier: Tier) {
  if (!tier.nextLevel) return `<div class="postup is-phase2"><p>${t("Máte nejvyšší úroveň. Děkujeme, že se vracíte.", "You’re at the top level. Thank you for coming back.")}</p></div>`;
  const cil = tier.level === "registrovany" ? 1 : tier.level === "host" ? 3 : 5;
  const n = NAZVY[tier.nextLevel.level];
  const s = tier.nextLevel.staysNeeded;
  return `<div class="postup is-phase2"><p>${t(`Ještě ${s === 1 ? "jeden pobyt" : s + " pobyty"} do úrovně ${n[0]}.`, `${s === 1 ? "One more stay" : s + " more stays"} to reach ${n[1]}.`)}</p>
    <div class="drah" role="progressbar" aria-valuemin="0" aria-valuemax="${cil}" aria-valuenow="${tier.stays24m}" style="--v:${Math.round((tier.stays24m / cil) * 100)}%"><i></i></div>
    <small>${t(`${tier.stays24m} z ${cil} pobytů za posledních 24 měsíců`, `${tier.stays24m} of ${cil} stays in the last 24 months`)}</small></div>`;
}

export function zustatek(p: PointsAccount, velky = false) {
  return `<section class="zustatek${velky ? " zustatek-velky" : ""}" aria-labelledby="zu-n">
    <h3 class="zu-hlava" id="zu-n">${icon("i-body")}${t("Vaše body", "Your points")}</h3>
    <p class="zu-cislo">${num(p.balance)} ${t("bodů", "points")}</p>
    <p class="zu-eur">≈ ${cena(p.value)} ${t("na další pobyt", "off your next stay")}</p>
    ${p.pending ? `<p class="zu-cekajici">${icon("i-ceka")}<span>${t("Čeká na připsání:", "Pending:")} <b>${num(p.pending)}</b> ${t("bodů. Připíšeme je po odjezdu.", "points. They’re added after your stay.")}</span></p>` : ""}
    ${p.nextExpiry ? `<p class="zu-exp">${icon("i-ceka")}<span>${t(`Nejbližší expirace: <b>${p.nextExpiry.points} bodů</b> vyprší ${dateNum(p.nextExpiry.date)}.`, `<b>${p.nextExpiry.points} points</b> expire on ${dateNum(p.nextExpiry.date)}.`)}</span></p>` : ""}
    <a class="btn ghost wide" data-hledat>${t("Najít další pobyt", "Find your next stay")}</a>
    <p class="zu-kurz">${t("100 bodů = 75 Kč · platí 24 měsíců", "100 points = €3 · valid for 24 months")}</p></section>`;
}
