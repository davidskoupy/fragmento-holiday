// Rozpracovaná rezervace: host vidí, že má termín rozjetý, a jedním klepnutím pokračuje.
// - v hlavičce odkaz „Dokončit rezervaci“ s tečkou (na mobilu jen ikona),
// - lišta „Pokračovat v rezervaci“ dole (na mobilu nad spodní navigací); „Teď ne“ ji skryje do zavření prohlížeče.
// Na stránkách rezervace se nic neukazuje. Termín v minulosti rezervaci zahodí.
import { api } from "../api/client";
import { bySlug } from "../data/properties";
import { iconSvg } from "../data/icons";
import { t, esc, url, range, guestsWord, cena } from "./ui";
import { iso } from "../api/mock";

const SKRYTO = "fh-rozpracovana-skryta";
const AKTIVNI = ["koncept", "drzi_se", "platba_selhala", "vyprselo", "ceka_3ds"];

export function initRozpracovana() {
  const b = api.draft();
  if (!b || !AKTIVNI.includes(b.status) || b.quote.checkIn < iso(new Date())) return;
  if (/\/(rezervace|book)\//.test(location.pathname)) return;
  const p = bySlug(b.quote.slug); if (!p) return;
  const kam = url(b.contact ? "rezervace/platba/" : "rezervace/udaje/");
  const nazev = p.name;
  const termin = range(b.quote.checkIn, b.quote.checkOut);

  // hlavička
  document.querySelectorAll<HTMLElement>(".hl2-ulozene").forEach((ul) => {
    if (ul.parentElement!.querySelector(".hl2-rozprac")) return;
    ul.insertAdjacentHTML("beforebegin", `<a class="hl2-rozprac" href="${kam}" aria-label="${esc(t("Dokončit rezervaci", "Finish booking").replace(/<[^>]+>/g, ""))}: ${esc(document.documentElement.lang === "en" ? nazev.en : nazev.cs)}">${iconSvg("calendar", 22, 1.8)}<span class="hl2-rozprac-tecka" aria-hidden="true"></span><span class="hl2-rozprac-text">${t("Dokončit rezervaci", "Finish booking")}</span></a>`);
  });

  // lišta
  try { if (sessionStorage.getItem(SKRYTO) === b.id) return; } catch {}
  const lista = document.createElement("aside");
  lista.className = "rozprac-lista";
  lista.setAttribute("aria-label", document.documentElement.lang === "en" ? "Booking in progress" : "Rozpracovaná rezervace");
  lista.innerHTML = `
    <img src="${esc(p.photos[0])}" alt="" width="64" height="64" loading="lazy">
    <div class="rl-text"><b>${t("Máte rozpracovanou rezervaci", "You have a booking in progress")}</b>
      <span>${t(esc(nazev.cs), esc(nazev.en))} · ${termin} · ${guestsWord(b.quote.guests)}</span>
      <span class="rl-cena">${cena(b.quote.toPay, b.quote.currency)}${b.heldUntil && b.heldUntil > new Date().toISOString() ? ` · ${t("termín vám držíme", "dates on hold")}` : ""}</span></div>
    <a class="btn gold rl-dal" href="${kam}">${t("Pokračovat", "Continue")}</a>
    <button type="button" class="rl-zavrit" aria-label="${document.documentElement.lang === "en" ? "Not now" : "Teď ne"}">${iconSvg("close", 18, 2)}</button>`;
  document.body.appendChild(lista);
  document.body.classList.add("ma-rozpracovanou");
  lista.querySelector(".rl-zavrit")!.addEventListener("click", () => {
    try { sessionStorage.setItem(SKRYTO, b.id); } catch {}
    lista.remove(); document.body.classList.remove("ma-rozpracovanou");
  });
}
