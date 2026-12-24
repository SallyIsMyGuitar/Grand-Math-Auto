/**
 * LB-1 – Ladebildschirm beim Öffnen der Seite und beim Betreten einer Welt.
 *
 * Das Element `#laden` steht fest in `index.html`, damit es schon vor dem Programm sichtbar ist. Bis dahin füllt das Skript aus
 * `scripts/viteLadeanzeige.ts` den Balken nach den empfangenen Bytes; danach übernimmt diese Klasse. Die Anteile sind erreichte
 * Schritte, keine geschätzte Zeit, und es gibt keine künstliche Wartezeit.
 */
import { WELT_NAMEN, type WeltId } from '../world/welten';

/** Erreichter Balkenanteil nach den Schritten beim Betreten einer Welt. */
export const WELT_SCHRITTE = { begonnen: 0.1, karte: 0.35, bilder: 0.7, fertig: 1 } as const;

/** Balkenanteil, während die Bilder geladen werden (`anteil`: Fortschritt des Laders, 0 bis 1). */
export const bilderAnteil = (anteil: number): number => WELT_SCHRITTE.karte + (WELT_SCHRITTE.bilder - WELT_SCHRITTE.karte) * Math.min(1, Math.max(0, anteil));

export class Ladebildschirm {
  private stand = 0;

  constructor(private readonly root: HTMLElement) {}

  /** Zeigt den Ladebildschirm für eine Welt mit leerem Balken. */
  weltZeigen(welt: WeltId): void {
    this.teil('text').textContent = `${WELT_NAMEN[welt]} wird geladen`;
    this.root.hidden = false;
    this.setzen(0);
    void this.root.offsetWidth; // Übergang bei 0 beginnen lassen, nicht beim letzten Stand
    this.setzen(WELT_SCHRITTE.begonnen);
  }

  /** Erreichter Anteil (0 bis 1); der Balken läuft innerhalb eines Ladevorgangs nie zurück. */
  fortschritt(anteil: number): void {
    if (anteil > this.stand) this.setzen(Math.min(1, anteil));
  }

  verbergen(): void {
    this.root.hidden = true;
  }

  private setzen(anteil: number): void {
    this.stand = anteil;
    const prozent = Math.round(anteil * 100);
    this.root.style.setProperty('--laden-anteil', String(anteil));
    this.teil('prozent').textContent = `${prozent} %`;
    this.root.querySelector('[role="progressbar"]')!.setAttribute('aria-valuenow', String(prozent));
  }

  private teil(name: 'text' | 'prozent'): HTMLElement {
    return this.root.querySelector<HTMLElement>(`[data-laden="${name}"]`)!;
  }
}

/**
 * Führt `weiter` aus, sobald der Browser den aktuellen Stand gezeichnet hat. Im Hintergrund-Tab gibt es keine Bilder, dann
 * nach kurzer Zeit.
 */
export function nachDemZeichnen(weiter: () => void): void {
  let offen = true;
  const los = (): void => {
    if (!offen) return;
    offen = false;
    weiter();
  };
  requestAnimationFrame(() => window.setTimeout(los, 0));
  window.setTimeout(los, 250);
}
