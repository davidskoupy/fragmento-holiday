// Výběr země s vlajkou a hledáním (země bydliště, telefonní předvolba).
// Nativní <select> zůstává ve formuláři (hodnota, validace, automatické vyplnění),
// jen ho překryje tlačítko s vlajkou a panel se seznamem a hledáním.
import { t, esc, en } from "./ui";

/** Vlajka jako emoji z ISO kódu (CZ → 🇨🇿). */
export const vlajka = (iso = "") => iso.length === 2 ? iso.toUpperCase().replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0))) : "🌐";
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

interface Volby { typ: "zeme" | "predvolba" }
let pocitadlo = 0;

export function vyberZeme(select: HTMLSelectElement, { typ }: Volby) {
  const id = `vz-${++pocitadlo}`;
  const polozky = [...select.options].filter((o) => o.value && !o.disabled).map((o) => {
    const iso = o.dataset.iso ?? o.value, tel = o.dataset.tel ?? (typ === "predvolba" ? o.value : "");
    const nazev = o.dataset.nazev ?? o.textContent!.trim();
    return { value: o.value, iso, tel, nazev, hledat: norm(`${nazev} ${iso} ${tel} ${tel.replace("+", "")}`) };
  });
  const obal = document.createElement("div");
  obal.className = `vz vz-${typ}`;
  select.classList.add("vz-nativni"); select.tabIndex = -1; select.setAttribute("aria-hidden", "true");
  select.parentElement!.insertBefore(obal, select); obal.appendChild(select);
  const popisek = select.id ? document.querySelector(`label[for="${select.id}"]`) : null;
  const jmeno = () => select.getAttribute("aria-label") ?? popisek?.textContent ?? "";
  obal.insertAdjacentHTML("beforeend", `
    <button type="button" class="vstup vz-tlacitko" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}-panel"></button>
    <div class="vz-zavoj" hidden></div>
    <div class="vz-panel" id="${id}-panel" hidden>
      <div class="vz-hlava"><b class="vz-nadpis"></b><button type="button" class="vz-zavrit" aria-label="${en() ? "Close" : "Zavřít"}">×</button></div>
      <input type="search" class="vstup vz-hledat" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="${id}-seznam" autocomplete="off" spellcheck="false">
      <ul class="vz-seznam" id="${id}-seznam" role="listbox"></ul>
    </div>`);
  const btn = obal.querySelector<HTMLButtonElement>(".vz-tlacitko")!, panel = obal.querySelector<HTMLElement>(".vz-panel")!, zavoj = obal.querySelector<HTMLElement>(".vz-zavoj")!;
  const hledat = obal.querySelector<HTMLInputElement>(".vz-hledat")!, seznam = obal.querySelector<HTMLUListElement>(".vz-seznam")!;
  if (select.id) { popisek?.setAttribute("for", `${id}-tl`); btn.id = `${id}-tl`; }
  let aktivni = -1, viditelne = polozky;

  const vykresliTlacitko = () => {
    const p = polozky.find((x) => x.value === select.value);
    const text = !p ? t("Vyberte", "Choose") : typ === "predvolba" ? esc(p.tel) : esc(p.nazev);
    btn.innerHTML = `<span class="vz-vlajka" aria-hidden="true">${p ? vlajka(p.iso) : "🌐"}</span><span class="vz-text">${text}</span><svg class="vz-sipka" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    btn.setAttribute("aria-label", `${jmeno()}: ${p ? (typ === "predvolba" ? `${p.nazev} ${p.tel}` : p.nazev) : t("nevybráno", "not selected")}`);
    obal.classList.toggle("je-chyba", select.getAttribute("aria-invalid") === "true");
  };
  const vykresliSeznam = () => {
    const q = norm(hledat.value.trim());
    viditelne = q ? polozky.filter((p) => p.hledat.includes(q)) : polozky;
    seznam.innerHTML = viditelne.length ? viditelne.map((p, i) => `<li role="option" id="${id}-o${i}" data-i="${i}" aria-selected="${p.value === select.value}" class="${i === aktivni ? "je-aktivni" : ""}"><span class="vz-vlajka" aria-hidden="true">${vlajka(p.iso)}</span><span class="vz-nazev">${esc(p.nazev)}</span>${p.tel ? `<span class="vz-tel">${esc(p.tel)}</span>` : ""}</li>`).join("")
      : `<li class="vz-nic" role="presentation">${t("Nic jsme nenašli.", "No match.")}</li>`;
    if (aktivni >= 0) hledat.setAttribute("aria-activedescendant", `${id}-o${aktivni}`); else hledat.removeAttribute("aria-activedescendant");
  };
  const otevri = () => {
    panel.hidden = false; zavoj.hidden = false; btn.setAttribute("aria-expanded", "true"); obal.classList.add("je-otevreno");
    obal.querySelector(".vz-nadpis")!.textContent = jmeno();
    hledat.placeholder = typ === "predvolba" ? t("Země nebo předvolba", "Country or code") : t("Hledat zemi", "Search country");
    hledat.value = ""; aktivni = polozky.findIndex((p) => p.value === select.value); vykresliSeznam();
    hledat.focus({ preventScroll: true });
    seznam.querySelector(".je-aktivni")?.scrollIntoView({ block: "center" });
  };
  const zavri = (fokus = true) => { panel.hidden = true; zavoj.hidden = true; btn.setAttribute("aria-expanded", "false"); obal.classList.remove("je-otevreno"); if (fokus) btn.focus(); };
  const vyber = (i: number) => {
    const p = viditelne[i]; if (!p) return;
    select.value = p.value; select.dispatchEvent(new Event("change", { bubbles: true }));
    vykresliTlacitko(); zavri();
  };

  btn.addEventListener("click", () => (panel.hidden ? otevri() : zavri()));
  zavoj.addEventListener("click", () => zavri());
  obal.querySelector(".vz-zavrit")!.addEventListener("click", () => zavri());
  hledat.addEventListener("input", () => { aktivni = 0; vykresliSeznam(); });
  hledat.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault(); aktivni = Math.max(0, Math.min(viditelne.length - 1, aktivni + (e.key === "ArrowDown" ? 1 : -1))); vykresliSeznam();
      seznam.querySelector(".je-aktivni")?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") { e.preventDefault(); vyber(aktivni < 0 ? 0 : aktivni); }
    else if (e.key === "Escape") { e.preventDefault(); zavri(); }
  });
  seznam.addEventListener("click", (e) => { const li = (e.target as HTMLElement).closest<HTMLElement>("[data-i]"); if (li) vyber(Number(li.dataset.i)); });
  document.addEventListener("click", (e) => { if (!panel.hidden && !obal.contains(e.target as Node)) zavri(false); });
  // hodnota se mění i ze skriptu (předvolba podle země, uložené údaje) a stav chyby z validace
  select.addEventListener("change", vykresliTlacitko);
  select.addEventListener("focus", () => btn.focus());
  new MutationObserver(vykresliTlacitko).observe(select, { attributes: true, attributeFilter: ["aria-invalid"] });
  document.addEventListener("fh:jazyk", vykresliTlacitko);
  vykresliTlacitko();
  return { obnov: vykresliTlacitko };
}
