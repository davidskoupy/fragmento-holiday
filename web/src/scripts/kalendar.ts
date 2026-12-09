// Kalendář výběru termínu. Se slug ukazuje cenu za noc a obsazené dny
// (z API), bez slug jen volí příjezd a odjezd. Třídy jsou z návrhu v1.
import { api } from "../api/client";
import { addDays, iso, parse, nightsBetween } from "../api/mock";
import type { AvailabilityDay } from "../api/types";
import { t, esc, icon, MESICE, MONTHS, en, onLang, cenaText, mena } from "./ui";

export interface KalOpts {
  el: HTMLElement;
  slug?: string;
  start?: string | null;
  end?: string | null;
  minNights?: number;
  months?: number;          // kolik měsíců vedle sebe (1 nebo 2)
  onChange?: (start: string | null, end: string | null) => void;
  /** Bez slug: ukázat nejnižší cenu za noc napříč nabídkou (země z callbacku) */
  nejlevnejsi?: () => string[];
}

const DNY = [["Po", "Mo"], ["Út", "Tu"], ["St", "We"], ["Čt", "Th"], ["Pá", "Fr"], ["So", "Sa"], ["Ne", "Su"]];

export function kalendar(o: KalOpts) {
  const today = iso(new Date());
  let start = o.start ?? null, end = o.end ?? null;
  const first = parse(start ?? today);
  let view = new Date(first.getFullYear(), first.getMonth(), 1);
  const months = o.months ?? 2;
  let avail = new Map<string, AvailabilityDay>();

  let levne = new Map<string, number>(); let prah = 0;
  async function load() {
    if (!o.slug && o.nejlevnejsi) {
      try {
        const list = await api.cheapest(iso(view), months * 31 + 7, o.nejlevnejsi());
        levne = new Map(list.filter((d) => d.available).map((d) => [d.date, d.price]));
        const ceny = [...levne.entries()].filter(([d]) => d >= today).map(([, c]) => c).sort((a, b) => a - b);
        prah = ceny[Math.floor(ceny.length * 0.25)] ?? 0;
      } catch { levne = new Map(); }
      return;
    }
    if (!o.slug) return;
    const from = iso(view);
    const days = months * 31 + 7;
    try {
      const list = await api.availability(o.slug, from, days);
      avail = new Map(list.map((d) => [d.date, d]));
    } catch { avail = new Map(); }
  }

  const free = (d: string) => (o.slug ? avail.get(d)?.available ?? false : d >= today);
  /** Den odjezdu může být obsazený (v ten den se nespí), noci před ním ne. */
  const canEnd = (d: string) => {
    if (!start || d <= start) return false;
    for (let x = start; x < d; x = addDays(x, 1)) if (!free(x)) return false;
    return true;
  };

  function month(y: number, m: number) {
    const firstDay = new Date(y, m, 1);
    const lead = (firstDay.getDay() + 6) % 7;
    const count = new Date(y, m + 1, 0).getDate();
    let cells = DNY.map(([c, e]) => t(c, e, "span", 'class="kal-den-t" aria-hidden="true"')).join("");
    cells += '<span class="kal-den prazdny" aria-hidden="true"></span>'.repeat(lead);
    for (let d = 1; d <= count; d++) {
      const day = iso(new Date(y, m, d));
      const a = avail.get(day);
      const isFree = free(day);
      const selectable = isFree || (start && !end && canEnd(day));
      const cls = ["kal-den"];
      if (day < today) cls.push("is-minule");
      else if (!selectable) cls.push("is-nedostupny");
      if (day === start) cls.push("is-start");
      if (day === end) cls.push("is-konec");
      if (start && end && day > start && day < end) cls.push("is-rozsah");
      const lc = !o.slug && isFree ? levne.get(day) : undefined;
      if (lc && lc <= prah) cls.push("is-levne");
      const fmt = (n: number) => new Intl.NumberFormat(en() ? "en-GB" : "cs-CZ").format(n);
      const price = o.slug && a && isFree ? fmt(a.price) : lc ? fmt(lc) : " ";
      const lbl = `${d}. ${m + 1}. ${y}, ${!selectable ? "obsazeno" : o.slug && a ? cenaText(a.price, undefined, "cs") + " za noc" : lc ? `od ${cenaText(lc, undefined, "cs")} za noc` : "volno"}`;
      const lblEn = `${d} ${MONTHS[m]} ${y}, ${!selectable ? "booked" : o.slug && a ? cenaText(a.price, undefined, "en") + " per night" : lc ? `from ${cenaText(lc, undefined, "en")} per night` : "available"}`;
      cells += `<button type="button" class="${cls.join(" ")}" data-iso="${day}" ${selectable ? `aria-pressed="${day === start || day === end}"` : 'aria-disabled="true"'} ><span class="sr">${esc(en() ? lblEn : lbl)}</span><b aria-hidden="true">${d}</b> <small aria-hidden="true">${price}</small></button>`;
    }
    return `<div class="kal"><div class="kal-hlava"><h3>${t(`${MESICE[m]} ${y}`, `${MONTHS[m]} ${y}`)}</h3></div><div class="kal-mrizka">${cells}</div></div>`;
  }

  function stav() {
    if (!start) return t("Vyberte den příjezdu.", "Choose your arrival date.");
    if (!end) return t("Teď vyberte den odjezdu.", "Now choose your departure date.");
    const n = nightsBetween(start, end);
    const min = o.minNights ?? 1;
    if (n < min) return t(`Nejkratší pobyt je ${min} ${min < 5 ? "noci" : "nocí"}.`, `The minimum stay is ${min} nights.`);
    return t(`Vybráno: ${n} ${n === 1 ? "noc" : n < 5 ? "noci" : "nocí"}.`, `Selected: ${n} night${n === 1 ? "" : "s"}.`);
  }

  function render() {
    const prevOk = iso(view) > today.slice(0, 8) + "01";
    let html = `<div class="kal-ovl">
      <button type="button" class="kal-sipka" data-kal-posun="-1" aria-label="Předchozí měsíc" data-en-label="Previous month" ${prevOk ? "" : "disabled"}>${icon("i-vlevo")}</button>
      <p class="kal-stav" aria-live="polite">${stav()}</p>
      <button type="button" class="kal-sipka" data-kal-posun="1" aria-label="Další měsíc" data-en-label="Next month">${icon("i-vpravo")}</button></div><div class="kal-dvoj">`;
    for (let i = 0; i < months; i++) { const d = new Date(view.getFullYear(), view.getMonth() + i, 1); html += month(d.getFullYear(), d.getMonth()); }
    html += "</div>";
    if (o.slug || o.nejlevnejsi) {
      const m = mena() === "EUR" ? ["v eurech", "in euros"] : ["v korunách", "in Czech koruna"];
      html += `<p class="kal-pozn">${t(`Ceny za noc ${m[0]}`, `Prices per night ${m[1]}`)}</p>`;
    }
    o.el.innerHTML = html;
  }

  o.el.addEventListener("click", async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-iso],[data-kal-posun]");
    if (!b) return;
    if (b.dataset.kalPosun) {
      view = new Date(view.getFullYear(), view.getMonth() + Number(b.dataset.kalPosun), 1);
      await load(); render(); return;
    }
    if (b.getAttribute("aria-disabled") === "true") return;
    const d = b.dataset.iso!;
    if (!start || end || d <= start || !canEnd(d)) { start = free(d) ? d : null; end = null; }
    else end = d;
    render();
    o.onChange?.(start, end);
  });
  onLang(render);

  const ready = load().then(render);
  return {
    ready,
    get: () => ({ start, end }),
    reload() { load().then(render); },
    set(s: string | null, e: string | null) { start = s; end = e; if (s) view = new Date(parse(s).getFullYear(), parse(s).getMonth(), 1); load().then(render); },
    clear() { start = end = null; render(); o.onChange?.(null, null); },
  };
}
