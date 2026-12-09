// Interaktivní mapa (Leaflet + podklad OpenStreetMap).
// Pozn.: CARTO od 12/2026 vyžaduje API klíč; pro produkci doporučen klíčovaný podklad (MapTiler, Mapy.cz, CARTO) přes PUBLIC_MAP_TILES.
// Výsledky: cenové štítky nemovitostí. Detail: poloha a místa v okolí.
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { bySlug } from "../data/properties";
import { cenaText, mena } from "./ui";
import { iconSvg } from "../data/icons";

const TILES: string = import.meta.env.PUBLIC_MAP_TILES || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTR: string = import.meta.env.PUBLIC_MAP_ATTR || '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

function zaklad(el: HTMLElement, opts: L.MapOptions = {}) {
  const m = L.map(el, { scrollWheelZoom: false, zoomControl: true, ...opts });
  L.tileLayer(TILES, { attribution: ATTR, subdomains: "abcd", maxZoom: 19 }).addTo(m);
  // mapa se často zobrazí až po přepnutí (skrytý nebo fixní box): po každé změně velikosti přepočítat
  if ("ResizeObserver" in window) new ResizeObserver(() => m.invalidateSize()).observe(el);
  return m;
}

export interface MapaVysledku {
  obnov: (karty: HTMLElement[]) => void;
  zmen: () => void;
  zvyrazni: (slug: string | null) => void;
  /** zapne/vypne hledání při posunu mapy; cb dostane slugy míst ve výřezu */
  posun: (cb: ((slugy: Set<string>) => void) | null) => void;
  ukaz: (slug: string) => void;
}

interface Bod { slug: string; geo: L.LatLngTuple; label: string; popup: string; title: string }

/** Mapa výsledků: cenové štítky, blízká místa spojená do kruhu s počtem */
export function mapaVysledku(el: HTMLElement, onVyber: (slug: string) => void): MapaVysledku {
  const m = zaklad(el);
  const vrstva = L.layerGroup().addTo(m);
  m.setView([47, 14], 5);
  let body: Bod[] = [];
  let aktivni: string | null = null;
  let posunCb: ((slugy: Set<string>) => void) | null = null;
  const znacky = new Map<string, L.Marker>();
  const en = () => document.documentElement.lang === "en";
  // Výřez podle výsledků; po ručním posunu nebo přiblížení ho necháme na uživateli.
  let rucne = false;
  m.on("dragstart", () => { rucne = true; });
  el.addEventListener("wheel", () => { rucne = true; }, { passive: true });
  const prizpusob = () => { if (body.length && !posunCb && !rucne && el.clientWidth > 0) m.fitBounds(L.latLngBounds(body.map((b) => b.geo)), { padding: [60, 60], maxZoom: 9 }); };

  function vykresli() {
    vrstva.clearLayers(); znacky.clear();
    // jednoduché shlukování v pixelech podle aktuálního přiblížení
    const shluky: { body: Bod[]; px: L.Point }[] = [];
    body.forEach((b) => {
      const px = m.latLngToLayerPoint(b.geo);
      const s = shluky.find((x) => x.px.distanceTo(px) < 56);
      if (s) s.body.push(b); else shluky.push({ body: [b], px });
    });
    shluky.forEach((s) => {
      if (s.body.length === 1 || s.body.some((b) => b.slug === aktivni && s.body.length === 1)) {
        const b = s.body[0];
        const ico = L.divIcon({ className: "mapa-cena" + (b.slug === aktivni ? " on" : ""), html: `<span>${b.label}</span>`, iconSize: undefined as unknown as L.PointExpression });
        const mk = L.marker(b.geo, { icon: ico, title: b.title, keyboard: true, zIndexOffset: b.slug === aktivni ? 1000 : 0 }).addTo(vrstva);
        mk.bindPopup(b.popup, { closeButton: false, offset: [0, -8], maxWidth: 260 });
        mk.on("click", () => onVyber(b.slug));
        znacky.set(b.slug, mk);
      } else {
        const lat = s.body.reduce((a, b) => a + b.geo[0], 0) / s.body.length, lng = s.body.reduce((a, b) => a + b.geo[1], 0) / s.body.length;
        const ico = L.divIcon({ className: "mapa-shluk" + (s.body.some((b) => b.slug === aktivni) ? " on" : ""), html: `<span>${s.body.length}</span>`, iconSize: [44, 44], iconAnchor: [22, 22] });
        const mk = L.marker([lat, lng], { icon: ico, title: en() ? `${s.body.length} places` : `${s.body.length} míst`, keyboard: true }).addTo(vrstva);
        mk.on("click", () => {
          const hr = L.latLngBounds(s.body.map((b) => b.geo));
          if (hr.getNorthEast().equals(hr.getSouthWest())) m.setView(hr.getCenter(), m.getZoom() + 3); else m.fitBounds(hr, { padding: [80, 80], maxZoom: 16 });
        });
        s.body.forEach((b) => znacky.set(b.slug, mk));
      }
    });
  }
  m.on("zoomend", vykresli);
  m.on("moveend", () => {
    if (!posunCb) return;
    const hr = m.getBounds();
    posunCb(new Set(body.filter((b) => hr.contains(b.geo)).map((b) => b.slug)));
  });

  const obnov = (karty: HTMLElement[]) => {
    const pred = body.map((b) => b.slug).join();
    body = [];
    karty.forEach((k) => {
      const p = bySlug(k.dataset.slug!); if (!p) return;
      const cena = Number(k.dataset.cena || 0);
      const label = cena ? cenaText(cena) : cenaText(mena() === "CZK" ? p.nightlyCzk : p.nightly);
      const odkaz = k.querySelector<HTMLAnchorElement>("[data-karta-odkaz]")?.href ?? "#";
      const popup = `<a class="mapa-karta" href="${odkaz}"><img src="${p.photos[0]}" alt=""><b>${en() ? p.name.en : p.name.cs}</b><span>${en() ? p.place.en : p.place.cs}${p.rating ? ` · ★ ${String(p.rating).replace(".", ",")}` : ""}</span><span class="mk-cena"><b>${label}</b> ${cena ? (en() ? "total" : "celkem") : (en() ? "per night" : "za noc")}</span></a>`;
      body.push({ slug: p.slug, geo: p.geo as L.LatLngTuple, label, popup, title: en() ? p.name.en : p.name.cs });
    });
    if (body.map((b) => b.slug).join() !== pred) rucne = false;
    prizpusob();
    vykresli();
  };
  return {
    obnov,
    // Mapa se ukazuje až po přepnutí: s nenulovou velikostí znovu nastavit výřez na výsledky.
    zmen: () => { m.invalidateSize(); prizpusob(); vykresli(); },
    zvyrazni: (slug) => { if (aktivni === slug) return; aktivni = slug; vykresli(); },
    posun: (cb) => { posunCb = cb; if (cb) m.fire("moveend"); },
    ukaz: (slug) => { const b = body.find((x) => x.slug === slug); if (!b) return; aktivni = slug; if (!m.getBounds().pad(-0.15).contains(b.geo)) m.panTo(b.geo); vykresli(); },
  };
}

/** Mapa na detailu: dům + místa v okolí */
export function mapaDetailu(el: HTMLElement, geo: [number, number], okoli: { icon: string; label: string; geo: [number, number] }[]) {
  const m = zaklad(el);
  const dum = L.divIcon({ className: "mapa-dum", html: `<span>${iconSvg("resort", 22, 2)}</span>`, iconSize: [52, 52], iconAnchor: [26, 26] });
  L.circle(geo, { radius: 600, color: "#CDAF75", weight: 0, fillOpacity: 0.25 }).addTo(m);
  L.marker(geo, { icon: dum, keyboard: false }).addTo(m);
  const body: L.LatLngExpression[] = [geo];
  const poi: L.Marker[] = [];
  okoli.forEach((o) => {
    const ico = L.divIcon({ className: "mapa-poi", html: `<span>${iconSvg(o.icon, 15, 2)}<b>${o.label}</b></span>`, iconSize: undefined as unknown as L.PointExpression });
    poi.push(L.marker(o.geo, { icon: ico, keyboard: false, title: o.label }).addTo(m));
    body.push(o.geo);
  });
  m.fitBounds(L.latLngBounds(body), { padding: [40, 40], maxZoom: 13 });
  // Popisky, které by se překrývaly, zkrátíme na ikonu (název zůstane v title a v seznamu pod mapou).
  const kolize = () => {
    const boxy: DOMRect[] = [];
    poi.forEach((mk) => {
      const el = mk.getElement(); if (!el) return;
      el.classList.remove("kratky");
      const r = el.querySelector("span")!.getBoundingClientRect();
      if (boxy.some((x) => r.left < x.right + 4 && r.right > x.left - 4 && r.top < x.bottom + 2 && r.bottom > x.top - 2)) el.classList.add("kratky");
      else boxy.push(r);
    });
  };
  m.whenReady(() => requestAnimationFrame(kolize));
  m.on("zoomend resize", kolize);
  return { zmen: () => m.invalidateSize(), m };
}
