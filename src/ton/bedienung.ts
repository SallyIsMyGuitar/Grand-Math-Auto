// TO-1: Tonschalter auf dem Startbildschirm und im Menü, Tippgeräusch der Schaltflächen und Freigabe des Tons.

import { TON_ARTEN, TON_NAMEN, tonEinstellungen, type TonArt, type TonEinstellungen } from './einstellungen';
import type { Tonwerk } from './tonwerk';

const beschriftung = (art: TonArt, an: boolean): string => `${TON_NAMEN[art]}: ${an ? 'an' : 'aus'}`;

/** Schalter als HTML; `ort` unterscheidet die Fundstellen (Start, Menü). Bedient werden sie zentral von `tonBedienung`. */
export function tonSchalter(ort: string, klasse: string, einstellungen: TonEinstellungen = tonEinstellungen): string {
  return TON_ARTEN.map((art) => `<button type="button" class="${klasse}" data-ton="${art}" data-testid="${ort}-ton-${art}">${beschriftung(art, einstellungen.an(art))}</button>`).join('');
}

/** `ton` fehlt im E2E-Build ohne `?ton=an`: Dann lassen sich die Schalter bedienen, es entsteht aber kein AudioContext. */
export function tonBedienung(ton: Tonwerk | null, einstellungen: TonEinstellungen = tonEinstellungen): void {
  einstellungen.onChange(() => {
    for (const k of document.querySelectorAll<HTMLElement>('[data-ton]')) {
      const art = k.dataset['ton'] as TonArt;
      k.textContent = beschriftung(art, einstellungen.an(art));
    }
  });
  if (ton) {
    // iPadOS erkennt `pointerup`, `click` und `keydown` als Bedienung an.
    for (const art of ['pointerup', 'click', 'keydown']) window.addEventListener(art, () => ton.freischalten(), { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => ton.ruhen(document.hidden));
  }
  document.addEventListener('click', (e) => {
    const knopf = e.target instanceof Element ? e.target.closest<HTMLElement>('button') : null;
    if (!knopf) return;
    const art = knopf.dataset['ton'] as TonArt | undefined;
    if (art) einstellungen.setzen(art, !einstellungen.an(art));
    ton?.spiele('tipp');
  }, true);
}
