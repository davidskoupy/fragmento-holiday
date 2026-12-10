// AI průvodce: konverzace v [data-guide] (panel i sekce na detailu).
// Volá api.guide(slug, zpráva); bez backendu odpovídá mock z údajů o nemovitosti.
import { api } from "../api/client";
import type { GuideMessage } from "../api/types";
import { esc } from "./ui";

const en = () => document.documentElement.lang === "en";
const SEND = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

export function mountGuide(root: HTMLElement, slug: string, intro: { cs: string; en: string }, chips: { cs: string[]; en: string[] }) {
  if (root.dataset.ready) return; root.dataset.ready = "1";
  const history: GuideMessage[] = [];
  root.innerHTML = `<div class="g-zpravy" role="log" aria-live="polite"></div><div class="g-chipy"></div>
    <form class="g-pole"><label class="sr" for="g-${slug || "obecny"}-${Math.random().toString(36).slice(2, 6)}">${en() ? "Your question" : "Vaše otázka"}</label><input autocomplete="off" maxlength="1000"><button type="submit" aria-label="${en() ? "Send" : "Odeslat"}">${SEND}</button></form>
    <p class="g-pozn">${en() ? "The guide is AI. For bookings and anything important, we’re at +420 604 827 601." : "Průvodce je AI. Na rezervace a důležité věci jsme vám k dispozici na +420 604 827 601."}</p>`;
  const log = root.querySelector<HTMLElement>(".g-zpravy")!;
  const chipBox = root.querySelector<HTMLElement>(".g-chipy")!;
  const form = root.querySelector<HTMLFormElement>("form")!;
  const input = form.querySelector("input")!;
  input.id = form.querySelector("label")!.getAttribute("for")!;
  input.placeholder = en() ? "Ask anything about the place…" : "Zeptejte se na cokoli o místě…";
  const bubble = (role: "host" | "pruvodce", text: string) => { const p = document.createElement("p"); p.className = `g-${role}`; p.textContent = text; log.appendChild(p); log.scrollTop = log.scrollHeight; return p; };
  const setChips = (list: string[]) => { chipBox.innerHTML = list.map((c) => `<button type="button">${esc(c)}</button>`).join(""); };
  bubble("pruvodce", en() ? intro.en : intro.cs);
  setChips(en() ? chips.en : chips.cs);
  async function ask(text: string) {
    text = text.trim(); if (!text) return;
    bubble("host", text); history.push({ role: "host", text });
    input.value = ""; chipBox.innerHTML = "";
    const wait = bubble("pruvodce", "…"); wait.classList.add("g-pise");
    try {
      const r = await api.guide(slug, text, history.slice(-10));
      wait.classList.remove("g-pise"); wait.textContent = r.text; history.push({ role: "pruvodce", text: r.text });
      if (r.suggestions) setChips(r.suggestions);
    } catch {
      wait.classList.remove("g-pise"); wait.textContent = en() ? "Sorry, I can’t answer right now. Call us on +420 604 827 601." : "Omlouvám se, teď neodpovím. Zavolejte nám na +420 604 827 601.";
    }
  }
  (root as HTMLElement & { zeptej?: (t: string) => Promise<void> }).zeptej = ask;
  form.addEventListener("submit", (e) => { e.preventDefault(); void ask(input.value); });
  chipBox.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest("button"); if (b) void ask(b.textContent || ""); });
}

export function initPruvodce() {
  const dlg = document.getElementById("pruvodce") as HTMLDialogElement | null;
  if (!dlg) return;
  const main = document.querySelector<HTMLElement>("main[data-slug]");
  const slug = main?.dataset.slug ?? "";
  const jmeno = main?.dataset.jmeno ? JSON.parse(main.dataset.jmeno) as { cs: string; en: string } : null;
  const dum = detailPruvodce();
  if (jmeno) {
    const h = dlg.querySelector<HTMLElement>("[data-pruvodce-nadpis]")!; h.dataset.cs = `Zeptejte se na ${dum?.na.cs ?? jmeno.cs.split(",")[0]}`; h.dataset.en = `Ask about ${dum?.na.en ?? jmeno.en.split(",")[0]}`; h.textContent = en() ? h.dataset.en : h.dataset.cs;
    const pdl = dlg.querySelector<HTMLElement>("[data-pruvodce-pod]")!; pdl.dataset.cs = "Průvodce zná apartmán i celé okolí"; pdl.dataset.en = "The guide knows the property and the area"; pdl.textContent = en() ? pdl.dataset.en : pdl.dataset.cs;
  }
  const intro = jmeno
    ? { cs: `Dobrý den, jsem průvodce Fragmento Holiday. Zeptejte se na ${dum?.na.cs ?? jmeno.cs.split(",")[0]}: výlety, cesta, vybavení, děti.`, en: `Hello, I’m the Fragmento Holiday guide. Ask me about ${dum?.na.en ?? jmeno.en.split(",")[0]}: trips, getting there, amenities, kids.` }
    : { cs: "Dobrý den, pomůžu vám vybrat. S kým pojedete a kam to táhne vás: hory, moře, nebo teplo v zimě?", en: "Hello, I’ll help you choose. Who’s coming along, and where are you drawn to: mountains, the sea, or warmth in winter?" };
  const chips = dum?.otazky.cs.length ? dum.otazky : jmeno
    ? { cs: ["Hodí se pro děti?", "Jak se tam dostaneme?", "Tipy na výlety v okolí", "Je tam parkování?"], en: ["Is it good for kids?", "How do we get there?", "Tips for trips nearby", "Is there parking?"] }
    : { cs: ["Jedeme ve dvou", "S dětmi", "S partou přátel", "Na lyže"], en: ["Just the two of us", "With kids", "With friends", "Skiing"] };
  document.addEventListener("click", (e) => {
    const spoust = (e.target as HTMLElement).closest<HTMLElement>("[data-otevri-pruvodce]");
    if (!spoust) return;
    const root = dlg.querySelector<HTMLElement>("[data-guide]")!;
    mountGuide(root, slug, intro, chips);
    dlg.showModal();
    dlg.querySelector<HTMLInputElement>(".g-pole input")?.focus();
    // Hotová otázka (např. z článku Inspirace): rovnou ji položí
    const otazka = en() ? spoust.dataset.otazkaEn : spoust.dataset.otazka;
    if (otazka) void (root as HTMLElement & { zeptej?: (t: string) => Promise<void> }).zeptej?.(otazka);
  });
  dlg.addEventListener("click", (e) => { if ((e.target as HTMLElement).closest("[data-zavri]") || e.target === dlg) dlg.close(); });
  // inline průvodce na detailu
  document.querySelectorAll<HTMLElement>("[data-guide-inline]").forEach((el) => mountGuide(el, slug, intro, chips));
}

type DumPruvodce = { na: { cs: string; en: string }; otazky: { cs: string[]; en: string[] } };
/** Na detailu: komu se ptát („Apartinu a Rtinu“) a hotové otázky, z data-pruvodce na <main>. */
function detailPruvodce(): DumPruvodce | null {
  const raw = document.querySelector<HTMLElement>("main[data-slug]")?.dataset.pruvodce;
  try { return raw ? JSON.parse(raw) as DumPruvodce : null; } catch { return null; }
}

/** Bublina u plovoucího tlačítka: po chvíli nabídne pomoc, jde zavřít a do konce návštěvy se neukáže.
 *  Na detailu nemovitosti mluví konkrétně o domě a místě a nabídne dvě hotové otázky. */
export function initBublina() {
  // Na úvodu se plovoucí průvodce ukáže až pod hlavním pásem, ať nesedí na přepínači Seznam/Mapa.
  const plovak = document.querySelector<HTMLElement>(".pruvodce-plovak");
  const hero = document.querySelector<HTMLElement>(".hero2");
  if (plovak && hero) {
    const hlidej = () => plovak.classList.toggle("ceka", scrollY < hero.offsetHeight * 0.9);
    hlidej(); addEventListener("scroll", hlidej, { passive: true });
  }
  const b = document.querySelector<HTMLElement>("[data-pruvodce-bublina]"); if (!b) return;
  const main = document.querySelector<HTMLElement>("main[data-slug]");
  const dum = detailPruvodce();
  // Na detailu se bublina nabízí u každého domu zvlášť, jinde jednou za návštěvu.
  const KLIC = main ? `fh-bublina-${main.dataset.slug}` : "fh-bublina-skryta";
  if (sessionStorage.getItem(KLIC)) return;
  const jeEn = document.documentElement.lang === "en";
  const fab = document.querySelector<HTMLElement>(".pruvodce-fab");
  if (main && dum) {
    const n = b.querySelector<HTMLElement>("[data-pb-nadpis]")!, t = b.querySelector<HTMLElement>("[data-pb-text]")!;
    const cs1 = `Zeptejte se na ${dum.na.cs}`, en1 = `Ask about ${dum.na.en}`;
    const cs2 = "Poradím s okolím, výlety, cestou i vybavením. Odpovídám hned, i v noci.", en2 = "I can help with the area, day trips, getting there and amenities. I answer straight away, even at night.";
    n.dataset.cs = cs1; n.dataset.en = en1; n.textContent = jeEn ? en1 : cs1;
    t.dataset.cs = cs2; t.dataset.en = en2; t.textContent = jeEn ? en2 : cs2;
    const box = b.querySelector<HTMLElement>("[data-pb-otazky]");
    if (box) {
      const qs = (jeEn ? dum.otazky.en : dum.otazky.cs).slice(0, 2);
      box.innerHTML = qs.map((q, i) => `<button type="button" class="pb-q" data-otevri-pruvodce data-otazka="${esc(dum.otazky.cs[i])}" data-otazka-en="${esc(dum.otazky.en[i])}">${esc(q)}</button>`).join("");
      box.hidden = !qs.length;
    }
    // Plovoucí tlačítko taky říká, na co se ptát (text je vidět jen na širokých obrazovkách)
    const ft = fab?.querySelector<HTMLElement>(".pf-text");
    if (ft) { ft.dataset.cs = "Zeptat se na místo"; ft.dataset.en = "Ask about this place"; ft.textContent = jeEn ? ft.dataset.en : ft.dataset.cs; }
  }
  const skryj = (natrvalo = true) => { b.hidden = true; if (natrvalo) sessionStorage.setItem(KLIC, "1"); };
  const mobil = matchMedia("(max-width: 767px)").matches;
  // Na detailu až pod galerií (na mobilu by jinak zakryla fotky), jinde na mobilu po odrolování
  const galerie = main ? document.querySelector<HTMLElement>(".d2-galerie") : null;
  const dostOdrolovano = () => galerie ? galerie.getBoundingClientRect().bottom < innerHeight * 0.5 : (!mobil || scrollY > 400);
  // Bublina nesmí nic zakrývat: pryč, když je vidět průvodce přímo na stránce, otevřený dialog nebo patička
  const prekazi = new Set<Element>();
  const io = "IntersectionObserver" in window ? new IntersectionObserver((zaznamy) => {
    zaznamy.forEach((z) => (z.isIntersecting ? prekazi.add(z.target) : prekazi.delete(z.target)));
    if (prekazi.size && !b.hidden) skryj(false);
  }) : null;
  document.querySelectorAll("#pruvodce-misto, .pata2, .pata-rez").forEach((el) => io?.observe(el));
  let cas = false;
  let ukazanoY = 0;
  const ukaz = () => {
    if (b.dataset.hotovo || sessionStorage.getItem(KLIC) || document.querySelector("dialog[open]") || prekazi.size) return;
    if (cas && dostOdrolovano()) { b.hidden = false; b.dataset.hotovo = "1"; ukazanoY = scrollY; }
  };
  window.setTimeout(() => { cas = true; ukaz(); }, main ? 2500 : 3500);
  addEventListener("scroll", () => {
    ukaz();
    // Na mobilu zmizí, jakmile host odroluje dál: nabídka zazněla a dál by překážela textu
    if (mobil && !b.hidden && Math.abs(scrollY - ukazanoY) > innerHeight * 0.9) skryj(false);
  }, { passive: true });
  b.querySelector("[data-pb-zavrit]")!.addEventListener("click", () => skryj());
  document.addEventListener("click", (e) => { if ((e.target as HTMLElement).closest("[data-otevri-pruvodce]")) skryj(); });
}
