/**
 * GRAFIK-06 – Startbildschirm mit Weltenauswahl.
 *
 * Erscheint beim Spielstart vor der Spielwelt und erneut über „Zur Weltenauswahl“ im Pausemenü. Nur Welt 1 ist spielbar;
 * die Welten 2 bis 4 sind deaktivierte visuelle Platzhalter („In Arbeit“) ohne Fortschritts- oder XP-Sperre. Während die
 * Auswahl sichtbar ist, läuft keine Spielsimulation (die Spielinstanz ist pausiert und ihre Bildschleife schläft).
 */

/** Ereignis, mit dem das Pausemenü die Rückkehr zur Weltenauswahl anfordert (auf der HUD-Wurzel, sprudelnd). */
export const WELTENAUSWAHL_EREIGNIS = 'gma:weltenauswahl';

export interface WeltEintrag {
  readonly id: 'welt-1' | 'welt-2' | 'welt-3' | 'welt-4';
  readonly nummer: number;
  /** Fachlicher Umfang, wie vom Game Director vorgegeben. */
  readonly umfang: string;
  /** Untertitel der Karte (nur bei spielbaren Welten). */
  readonly karte: string | null;
  readonly spielbar: boolean;
}

/** Feste Weltenliste (GRAFIK-06). Welt 1 startet Karte 1 (Zahlenheim). */
export const WELTEN: readonly WeltEintrag[] = [
  { id: 'welt-1', nummer: 1, umfang: 'Grundwissen 5/6', karte: 'Karte 1 · Zahlenheim', spielbar: true },
  { id: 'welt-2', nummer: 2, umfang: 'Grundwissen 7', karte: null, spielbar: false },
  { id: 'welt-3', nummer: 3, umfang: 'Grundwissen 8', karte: null, spielbar: false },
  { id: 'welt-4', nummer: 4, umfang: 'Grundwissen 9', karte: null, spielbar: false },
];

export class Weltenauswahl {
  private readonly bereich: HTMLElement;
  private readonly start: HTMLButtonElement;
  private readonly onClick: () => void;
  private zerstoert = false;

  /** `onWelt1`: Welt 1 wurde gewählt (Maus, Touch, Enter oder Leertaste). */
  constructor(
    private readonly root: HTMLElement,
    onWelt1: () => void,
  ) {
    root.innerHTML = `
      <section class="weltenauswahl" data-testid="weltenauswahl" role="dialog" aria-modal="true" aria-labelledby="wa-titel" aria-describedby="wa-hinweis">
        <div class="wa-inhalt">
          <header class="wa-kopf">
            <h1 id="wa-titel" class="wa-titel">Grand Math Auto</h1>
            <p id="wa-hinweis" class="wa-untertitel">Wähle deine Welt</p>
          </header>
          <ul class="wa-karten">
            ${WELTEN.map((w) => karte(w)).join('')}
          </ul>
        </div>
      </section>`;
    this.bereich = root.querySelector<HTMLElement>('.weltenauswahl')!;
    this.start = root.querySelector<HTMLButtonElement>('[data-testid="welt-1"]')!;
    this.onClick = () => {
      if (!this.sichtbar) return;
      onWelt1();
    };
    this.start.addEventListener('click', this.onClick);
    root.hidden = true;
  }

  get sichtbar(): boolean {
    return !this.zerstoert && !this.root.hidden;
  }

  /** Zeigt die Auswahl und setzt den Fokus auf Welt 1 (Tastaturbedienung). */
  zeigen(): void {
    if (this.zerstoert) return;
    this.root.hidden = false;
    this.start.focus({ preventScroll: true });
  }

  verbergen(): void {
    if (this.zerstoert) return;
    if (this.bereich.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
    this.root.hidden = true;
  }

  destroy(): void {
    if (this.zerstoert) return;
    this.zerstoert = true;
    this.start.removeEventListener('click', this.onClick);
    this.root.replaceChildren();
    this.root.hidden = true;
  }
}

function karte(w: WeltEintrag): string {
  const status = w.spielbar
    ? '<span class="wa-status wa-status-spielen">Spielen</span>'
    : '<span class="wa-status wa-status-arbeit">In Arbeit</span>';
  const ort = w.karte ? `<span class="wa-karte-ort">${w.karte}</span>` : '<span class="wa-karte-ort">noch nicht verfügbar</span>';
  // Platzhalter sind deaktivierte Schaltflächen: sichtbar und vorlesbar, aber nicht auswählbar (keine Sperrlogik).
  return `
            <li class="wa-eintrag">
              <button type="button" class="wa-karte${w.spielbar ? '' : ' wa-karte-platzhalter'}" data-testid="${w.id}"
                ${w.spielbar ? '' : 'disabled aria-disabled="true"'} aria-label="Welt ${w.nummer}: ${w.umfang}. ${w.spielbar ? 'Spielen' : 'In Arbeit'}">
                <span class="wa-bild wa-bild-${w.nummer}" aria-hidden="true"></span>
                <span class="wa-text">
                  <span class="wa-nummer">Welt ${w.nummer}</span>
                  <span class="wa-umfang">${w.umfang}</span>
                  ${ort}
                </span>
                ${status}
              </button>
            </li>`;
}
