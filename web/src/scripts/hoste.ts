// Limit hostů u konkrétní nemovitosti: dospělí + děti dohromady nejvýš maxGuests,
// miminka do 2 let se nepočítají. Hlídá tlačítka + u obou počítadel a ukáže hlášku.
import { t } from "./ui";

const hodnota = (box: HTMLElement) => Number(box.querySelector<HTMLOutputElement>("output")!.value);
const nastav = (box: HTMLElement, n: number) => { const o = box.querySelector<HTMLOutputElement>("output")!; o.value = String(n); o.textContent = String(n); };

export function hlidejHosty(dosp: HTMLElement, deti: HTMLElement, max: number, hlaska?: HTMLElement | null) {
  // hodnoty z adresy nesmí limit překročit (dospělých aspoň 1)
  let a = Math.min(Math.max(1, hodnota(dosp)), max), c = Math.min(hodnota(deti), max - a);
  nastav(dosp, a); nastav(deti, c);
  const obnov = () => {
    a = hodnota(dosp); c = hodnota(deti);
    dosp.dataset.max = String(Math.max(1, max - c));
    deti.dataset.max = String(Math.max(0, max - a));
    for (const box of [dosp, deti]) {
      const n = hodnota(box);
      box.querySelector<HTMLButtonElement>("[data-pocet='1']")!.disabled = n >= Number(box.dataset.max);
      box.querySelector<HTMLButtonElement>("[data-pocet='-1']")!.disabled = n <= Number(box.dataset.min);
    }
    if (hlaska) {
      const plno = a + c >= max;
      hlaska.hidden = !plno;
      hlaska.innerHTML = plno ? t(`Plno: sem se vejde nejvýš ${max} hostů. Miminka do 2 let se nepočítají.`, `Full: this place sleeps up to ${max} guests. Infants under 2 don’t count.`) : "";
    }
  };
  // holiday.js změní počet při kliknutí; přepočítáme hned po něm
  [dosp, deti].forEach((box) => box.addEventListener("click", (e) => { if ((e.target as HTMLElement).closest("[data-pocet]")) setTimeout(obnov, 0); }));
  obnov();
  return obnov;
}
