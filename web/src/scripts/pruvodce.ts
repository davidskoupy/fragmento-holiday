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
  if (jmeno) {
    const h = dlg.querySelector<HTMLElement>("[data-pruvodce-nadpis]")!; h.dataset.cs = `Zeptejte se na místo ${jmeno.cs.split(",")[0]}`; h.dataset.en = `Ask about ${jmeno.en.split(",")[0]}`; h.textContent = en() ? h.dataset.en : h.dataset.cs;
    const pdl = dlg.querySelector<HTMLElement>("[data-pruvodce-pod]")!; pdl.dataset.cs = "Průvodce zná apartmán i celé okolí"; pdl.dataset.en = "The guide knows the property and the area"; pdl.textContent = en() ? pdl.dataset.en : pdl.dataset.cs;
  }
  const intro = jmeno
    ? { cs: `Dobrý den, jsem průvodce Fragmento Holiday. Zeptejte se na cokoli o místě ${jmeno.cs.split(",")[0]} a okolí: výlety, cesta, vybavení, děti.`, en: `Hello, I’m the Fragmento Holiday guide. Ask me anything about ${jmeno.en.split(",")[0]} and the area: trips, getting there, amenities, kids.` }
    : { cs: "Dobrý den, pomůžu vám vybrat. S kým pojedete a kam to táhne vás: hory, moře, nebo teplo v zimě?", en: "Hello, I’ll help you choose. Who’s coming along, and where are you drawn to: mountains, the sea, or warmth in winter?" };
  const chips = jmeno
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

/** Bublina u plovoucího tlačítka: po chvíli nabídne pomoc, jde zavřít a do konce návštěvy se neukáže. */
export function initBublina() {
  // Na úvodu se plovoucí průvodce ukáže až pod hlavním pásem, ať nesedí na přepínači Seznam/Mapa.
  const plovak = document.querySelector<HTMLElement>(".pruvodce-plovak");
  const hero = document.querySelector<HTMLElement>(".hero2");
  if (plovak && hero) {
    const hlidej = () => plovak.classList.toggle("ceka", scrollY < hero.offsetHeight * 0.9);
    hlidej(); addEventListener("scroll", hlidej, { passive: true });
  }
  const b = document.querySelector<HTMLElement>("[data-pruvodce-bublina]"); if (!b) return;
  // Na detailu má průvodce vlastní místo v panelu a sekci, bublinu tam nenabízíme.
  if (document.querySelector("main[data-slug]")) return;
  const KLIC = "fh-bublina-skryta";
  if (sessionStorage.getItem(KLIC)) return;
  const main = document.querySelector<HTMLElement>("main[data-slug]");
  if (main) {
    const jm = JSON.parse(main.dataset.jmeno || "{}") as { cs?: string; en?: string };
    const n = b.querySelector<HTMLElement>("[data-pb-nadpis]")!, t = b.querySelector<HTMLElement>("[data-pb-text]")!;
    const cs1 = "Máte otázku k tomuto místu?", en1 = "Questions about this place?";
    const cs2 = `Zeptejte se na místo ${jm.cs?.split(",")[0] ?? ""}, okolí, výlety nebo cestu.`, en2 = `Ask about ${jm.en?.split(",")[0] ?? "the house"}, the area, day trips or getting there.`;
    const en = document.documentElement.lang === "en";
    n.dataset.cs = cs1; n.dataset.en = en1; n.textContent = en ? en1 : cs1;
    t.dataset.cs = cs2; t.dataset.en = en2; t.textContent = en ? en2 : cs2;
  }
  const skryj = () => { b.hidden = true; sessionStorage.setItem(KLIC, "1"); };
  // na mobilu až po odrolování, ať nezakrývá hledání v úvodu
  const mobil = matchMedia("(max-width: 767px)").matches;
  let cas = false;
  const ukaz = () => { if (b.dataset.hotovo || sessionStorage.getItem(KLIC) || document.querySelector<HTMLDialogElement>("#pruvodce")?.open) return; if (cas && (!mobil || scrollY > 400)) { b.hidden = false; b.dataset.hotovo = "1"; } };
  window.setTimeout(() => { cas = true; ukaz(); }, 3500);
  if (mobil) addEventListener("scroll", ukaz, { passive: true });
  b.querySelector("[data-pb-zavrit]")!.addEventListener("click", skryj);
  document.querySelectorAll("[data-otevri-pruvodce]").forEach((x) => x.addEventListener("click", skryj));
}
