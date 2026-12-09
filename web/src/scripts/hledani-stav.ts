// Zadání hledání (kam, kdy, kolik hostů) – v URL a pro pohodlí i v sessionStorage.
export interface Hledani { zeme: string[]; od: string | null; do: string | null; dosp: number; deti: number; mimi?: number; pro?: string | null; flex?: number }

const KLIC = "fh-hledani";
export function nactiHledani(): Hledani {
  const q = new URLSearchParams(location.search);
  let ulozene: Partial<Hledani> = {};
  try { ulozene = JSON.parse(sessionStorage.getItem(KLIC) || "{}"); } catch { /* */ }
  const has = (k: string) => q.has(k);
  // parametrická stránka (/apartmany/chorvatsko/): její předvolba má přednost před uloženým zadáním
  const pr = document.querySelector<HTMLElement>("[data-hl-root]")?.dataset;
  if (pr && (pr.presetZeme || pr.presetVyb || pr.presetPro)) { ulozene = { ...ulozene, zeme: pr.presetZeme ? [pr.presetZeme] : [], pro: pr.presetPro || null }; }
  return {
    zeme: has("zeme") ? q.get("zeme")!.split(",").filter(Boolean) : ulozene.zeme ?? [],
    od: has("od") ? q.get("od") : ulozene.od ?? null,
    do: has("do") ? q.get("do") : ulozene.do ?? null,
    dosp: has("dosp") ? Number(q.get("dosp")) || 2 : ulozene.dosp ?? 2,
    deti: has("deti") ? Number(q.get("deti")) || 0 : ulozene.deti ?? 0,
    mimi: has("mimi") ? Number(q.get("mimi")) || 0 : ulozene.mimi ?? 0,
    pro: has("pro") ? q.get("pro") || null : ulozene.pro ?? null,
    flex: has("flex") ? Number(q.get("flex")) || 0 : ulozene.flex ?? 0,
  };
}
export function ulozHledani(h: Hledani) { try { sessionStorage.setItem(KLIC, JSON.stringify(h)); } catch { /* */ } }
export function hledaniQuery(h: Partial<Hledani>, extra: Record<string, string> = {}) {
  const q = new URLSearchParams(extra);
  if (h.zeme?.length) q.set("zeme", h.zeme.join(","));
  if (h.od && h.do) { q.set("od", h.od); q.set("do", h.do); }
  if (h.dosp) q.set("dosp", String(h.dosp));
  if (h.deti) q.set("deti", String(h.deti));
  if (h.mimi) q.set("mimi", String(h.mimi));
  if (h.pro) q.set("pro", h.pro);
  if (h.flex && h.od && h.do) q.set("flex", String(h.flex));
  const s = q.toString();
  return s ? "?" + s : "";
}
