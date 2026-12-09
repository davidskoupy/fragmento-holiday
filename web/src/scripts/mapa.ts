// Interaktivní mapa (Leaflet + podklad CARTO/OpenStreetMap).
// Výsledky: cenové štítky nemovitostí. Detail: poloha a místa v okolí.
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { bySlug } from "../data/properties";
import { cenaText, mena } from "./ui";
import { iconSvg } from "../data/icons";

const TILES = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
const ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';

function zaklad(el: HTMLElement, opts: L.MapOptions = {}) {
  const m = L.map(el, { scrollWheelZoom: false, zoomControl: true, ...opts });
  L.tileLayer(TILES, { attribution: ATTR, subdomains: "abcd", maxZoom: 19 }).addTo(m);
  return m;
}

export interface MapaVysledku { obnov: (karty: HTMLElement[]) => void; zmen: () => void }

/** Mapa výsledků: štítek s cenou za každou viditelnou kartu */
export function mapaVysledku(el: HTMLElement, onVyber: (slug: string) => void): MapaVysledku {
  const m = zaklad(el);
  const vrstva = L.layerGroup().addTo(m);
  m.setView([47, 14], 5);
  const obnov = (karty: HTMLElement[]) => {
    vrstva.clearLayers();
    const body: L.LatLngExpression[] = [];
    karty.forEach((k) => {
      const p = bySlug(k.dataset.slug!); if (!p) return;
      const cena = Number(k.dataset.cena || 0);
      const label = cena ? cenaText(cena) : cenaText(mena() === "CZK" ? p.nightlyCzk : p.nightly);
      const ico = L.divIcon({ className: "mapa-cena", html: `<span>${label}</span>`, iconSize: undefined as unknown as L.PointExpression });
      const mk = L.marker(p.geo, { icon: ico, title: p.name.cs, keyboard: true }).addTo(vrstva);
      const en = document.documentElement.lang === "en";
      const odkaz = k.querySelector<HTMLAnchorElement>("[data-karta-odkaz]")?.href ?? "#";
      mk.bindPopup(`<a class="mapa-karta" href="${odkaz}"><img src="${p.photos[0]}" alt=""><b>${en ? p.name.en : p.name.cs}</b><span>${en ? p.place.en : p.place.cs}${p.rating ? ` · ★ ${String(p.rating).replace(".", ",")}` : ""}</span><span class="mk-cena"><b>${label}</b> ${cena ? (en ? "total" : "celkem") : (en ? "per night" : "za noc")}</span></a>`, { closeButton: false, offset: [0, -8], maxWidth: 260 });
      mk.on("click", () => onVyber(p.slug));
      body.push(p.geo);
    });
    if (body.length) m.fitBounds(L.latLngBounds(body), { padding: [60, 60], maxZoom: 9 });
  };
  return { obnov, zmen: () => m.invalidateSize() };
}

/** Mapa na detailu: dům + místa v okolí */
export function mapaDetailu(el: HTMLElement, geo: [number, number], okoli: { icon: string; label: string; geo: [number, number] }[]) {
  const m = zaklad(el);
  const dum = L.divIcon({ className: "mapa-dum", html: `<span>${iconSvg("resort", 22, 2)}</span>`, iconSize: [52, 52], iconAnchor: [26, 26] });
  L.circle(geo, { radius: 600, color: "#CDAF75", weight: 0, fillOpacity: 0.25 }).addTo(m);
  L.marker(geo, { icon: dum, keyboard: false }).addTo(m);
  const body: L.LatLngExpression[] = [geo];
  okoli.forEach((o) => {
    const ico = L.divIcon({ className: "mapa-poi", html: `<span>${iconSvg(o.icon, 15, 2)}<b>${o.label}</b></span>`, iconSize: undefined as unknown as L.PointExpression });
    L.marker(o.geo, { icon: ico, keyboard: false }).addTo(m);
    body.push(o.geo);
  });
  m.fitBounds(L.latLngBounds(body), { padding: [40, 40], maxZoom: 13 });
  return { zmen: () => m.invalidateSize(), m };
}
