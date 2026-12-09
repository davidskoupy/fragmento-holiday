// Vygeneruje ukázková data, která zatím backend neposílá (src/data/fragmento/ukazkova-data.json):
// ověření Fragmentem, ložnice a postele, dětská výbava, předání klíčů, fotky od hostů, video od správce.
// Spuštění: node scripts/ukazkova_data.mjs (z adresáře web/). Po napojení backendu soubor smažte.
import fs from "fs";
const R = JSON.parse(fs.readFileSync("src/data/fragmento/rentals.json")).properties;
const D = JSON.parse(fs.readFileSync("src/data/fragmento/doplnky.json"));
const ASIE = ["th", "id", "ph", "om"];
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const out = {};
for (const [slug, d] of Object.entries(D)) {
  const r = R.find((x) => x.slug === slug); if (!r) continue;
  const h = hash(slug);
  const zeme = r.destination?.cs?.flag;
  const rooms = d.rooms ?? r.rooms ?? 2;
  const alts = r.photos.map((f) => f.alt?.cs ?? "");
  // ložnice: postele podle popisků fotek, kde jsou, jinak první manželská a další střídavě
  const lozFoto = alts.map((a, i) => [a, i]).filter(([a]) => /ložnic/i.test(a));
  const loznice = Array.from({ length: rooms }, (_, i) => {
    const f = lozFoto[i];
    const dve = f ? /dvěma|dvě |samostatn|palandou/i.test(f[0]) : i > 0 && i % 2 === 1;
    return { postele: dve ? [{ typ: "samostatna", pocet: 2 }] : [{ typ: "manzelska", pocet: 1 }], foto: f ? f[1] : null };
  });
  const asie = ASIE.includes(zeme);
  out[slug] = {
    overeno: {
      kontrola: "2026-11",
      wifiMbps: asie ? 60 + (h % 70) : 120 + (h % 180),
      hlavniPostel: rooms >= 3 || d.type === "vila" ? "180 × 200" : "160 × 200",
      klice: asie || d.type === "vila" ? "osobne" : "schranka",
    },
    loznice,
    // fotky od hostů: několik posledních fotek místa s autorem, zemí a měsícem pobytu
    odHostu: r.photos.slice(-Math.min(6, Math.max(3, r.photos.length - 6))).map((f, i) => {
      const HOSTE = [["Petra", "cz"], ["Tomáš", "cz"], ["Julia", "de"], ["Martin", "sk"], ["Anna", "at"], ["Jakub", "cz"], ["Sophie", "gb"]];
      const [autor, zeme] = HOSTE[(h + i) % HOSTE.length];
      const MES = ["2026-03", "2026-05", "2026-07", "2026-08", "2026-09", "2026-10"];
      return { foto: r.photos.indexOf(f), autor, zeme, mesic: MES[(h + i * 2) % MES.length] };
    }),
    // krátké video od správce z místa (zatím jedno ukázkové video pro všechna místa)
    videoSpravce: { src: "video/intro.mp4", nahled: "video/intro-poster.jpg", delka: 77, autor: "Lenka", natoceno: "2026-11" },
    deti: {
      postylka: true,
      zidlicka: true,
      vanicka: h % 3 !== 0,
      zabranaSchody: h % 2 === 0,
      oplocenyBazen: (d.amenities ?? []).includes("bazen") ? h % 4 !== 0 : null,
      hracky: rooms >= 3,
    },
  };
}
fs.writeFileSync("src/data/fragmento/ukazkova-data.json", JSON.stringify(out, null, 1) + "\n");
console.log(Object.keys(out).length, "nemovitostí");
