// Uložené nemovitosti (srdíčko): v prohlížeči, bez přihlášení.
// S backendem lze později synchronizovat k účtu.
const KLIC = "fh-ulozene";
export const nactiUlozene = (): string[] => { try { return JSON.parse(localStorage.getItem(KLIC) || "[]"); } catch { return []; } };
const uloz = (a: string[]) => { try { localStorage.setItem(KLIC, JSON.stringify(a)); } catch { /* */ } };

function prekresli() {
  const a = nactiUlozene();
  document.querySelectorAll<HTMLElement>("[data-ulozene-pocet]").forEach((el) => { el.textContent = String(a.length); el.hidden = a.length === 0; });
  document.querySelectorAll<HTMLButtonElement>("[data-ulozit]").forEach((b) => {
    const on = a.includes(b.dataset.ulozit!);
    b.setAttribute("aria-pressed", String(on));
    const en = document.documentElement.lang === "en";
    b.setAttribute("aria-label", on ? (en ? "Remove from saved" : "Odebrat z uložených") : (en ? "Save" : "Uložit"));
  });
  document.dispatchEvent(new CustomEvent("fh:ulozene", { detail: a }));
}
export function initUlozene() {
  prekresli();
  document.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-ulozit]");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const s = b.dataset.ulozit!; const a = nactiUlozene();
    uloz(a.includes(s) ? a.filter((x) => x !== s) : [...a, s]);
    prekresli();
  });
  document.addEventListener("fh:jazyk", prekresli);
}
