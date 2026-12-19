/**
 * GRAFIK-06 – Startbildschirm mit Weltenauswahl.
 *
 * Erscheint beim Spielstart vor der Spielwelt und erneut über „Zur Weltenauswahl“ im Pausemenü. Nur Welt 1 ist spielbar;
 * die Welten 2 bis 4 sind deaktivierte visuelle Platzhalter („In Arbeit“) ohne Fortschritts- oder XP-Sperre. Während die
 * Auswahl sichtbar ist, läuft keine Spielsimulation (die Spielinstanz ist pausiert und ihre Bildschleife schläft).
 */

import { decodeProgress, rankFor, starCount, type ProgressStore } from '../progress';
import { PORTRAETS } from './portraits';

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
  /** SP-2: Bestätigung zum Ersetzen ungesicherten Fortschritts angefordert. */
  private ersetzenBestaetigen = false;
  private readonly ladenAufraeumen: (() => void)[] = [];
  /** Vorheriger `inert`-Zustand der gesperrten Geschwister (Spiel, HUD) während der modalen Auswahl. */
  private gesperrt: { el: HTMLElement; inert: boolean }[] = [];
  private readonly onKeydown = (e: KeyboardEvent): void => {
    if (e.key === 'Tab' && this.sichtbar) this.fokusfalle(e);
  };
  private readonly onFocusin = (e: FocusEvent): void => {
    // Fokus, der auf anderem Weg (Zeiger, Skript, Browser) außerhalb landet, geht an die Auswahl zurück.
    if (this.sichtbar && e.target instanceof Node && !this.bereich.contains(e.target)) this.start.focus({ preventScroll: true });
  };

  /** `onWelt1`: Welt 1 wurde gewählt (Maus, Touch, Enter oder Leertaste). */
  constructor(
    private readonly root: HTMLElement,
    onWelt1: () => void,
    /** SP-2: Fortschritt der Sitzung für „Spielstand laden“; ohne Angabe entfällt der Bereich. */
    private readonly fortschritt: ProgressStore | null = null,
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
          ${fortschritt ? `
          <div class="wa-laden" data-testid="wa-laden">
            <button type="button" class="wa-laden-knopf" data-testid="wa-laden-knopf" aria-expanded="false" aria-controls="wa-laden-form">Spielstand laden</button>
            <form class="wa-laden-form" id="wa-laden-form" data-testid="wa-laden-form" hidden>
              <label class="wa-sr" for="wa-laden-eingabe">Spielstandscode</label>
              <input id="wa-laden-eingabe" class="wa-laden-eingabe" data-testid="wa-laden-eingabe" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="GMA-XXXX-XXXX-XXXX-XXXX-XXXX" />
              <button type="submit" class="wa-laden-ok" data-testid="wa-laden-ok">Laden</button>
              <p class="wa-laden-status" data-testid="wa-laden-status" role="status"></p>
            </form>
          </div>` : ''}
        </div>
      </section>`;
    this.bereich = root.querySelector<HTMLElement>('.weltenauswahl')!;
    this.start = root.querySelector<HTMLButtonElement>('[data-testid="welt-1"]')!;
    this.onClick = () => {
      if (!this.sichtbar) return;
      onWelt1();
    };
    this.start.addEventListener('click', this.onClick);
    this.ladenEinrichten();
    document.addEventListener('keydown', this.onKeydown, true);
    document.addEventListener('focusin', this.onFocusin, true);
    root.hidden = true;
  }

  /** SP-2: „Spielstand laden“ mit Eingabefeld; ein gültiger Code ersetzt den Fortschritt (bei ungesichertem nach Bestätigung). */
  private ladenEinrichten(): void {
    const knopf = this.root.querySelector<HTMLButtonElement>('[data-testid="wa-laden-knopf"]');
    const form = this.root.querySelector<HTMLFormElement>('[data-testid="wa-laden-form"]');
    const eingabe = this.root.querySelector<HTMLInputElement>('[data-testid="wa-laden-eingabe"]');
    const status = this.root.querySelector<HTMLElement>('[data-testid="wa-laden-status"]');
    if (!knopf || !form || !eingabe || !status || !this.fortschritt) return;
    const store = this.fortschritt;
    const umschalten = (): void => {
      form.hidden = !form.hidden;
      knopf.setAttribute('aria-expanded', String(!form.hidden));
      if (!form.hidden) eingabe.focus({ preventScroll: true });
    };
    const absenden = (e: Event): void => {
      e.preventDefault();
      const r = decodeProgress(eingabe.value);
      if (!r.ok) {
        status.textContent = r.message;
        this.ersetzenBestaetigen = false;
        return;
      }
      if (store.unsaved && !this.ersetzenBestaetigen) {
        this.ersetzenBestaetigen = true;
        status.textContent = 'Dein aktueller Fortschritt ist noch nicht gesichert und wird ersetzt. Tippe zum Bestätigen noch einmal auf „Laden“.';
        return;
      }
      this.ersetzenBestaetigen = false;
      store.replace(r.state);
      const rang = rankFor(r.state.xp);
      status.textContent = `Spielstand geladen: Rang ${rang.nummer} „${rang.titel}“, ${r.state.xp} XP, ${starCount(r.state)} von 24 Sternen. Wähle jetzt Welt 1.`;
    };
    const eingabeGeaendert = (): void => {
      this.ersetzenBestaetigen = false;
    };
    knopf.addEventListener('click', umschalten);
    form.addEventListener('submit', absenden);
    eingabe.addEventListener('input', eingabeGeaendert);
    this.ladenAufraeumen.push(
      () => knopf.removeEventListener('click', umschalten),
      () => form.removeEventListener('submit', absenden),
      () => eingabe.removeEventListener('input', eingabeGeaendert),
    );
  }

  get sichtbar(): boolean {
    return !this.zerstoert && !this.root.hidden;
  }

  /**
   * Zeigt die Auswahl modal und setzt den Fokus auf Welt 1 (Tastaturbedienung). Spielwelt und HUD sind währenddessen
   * `inert` (weder fokussierbar noch bedienbar); Tab und Shift+Tab bleiben in der Auswahl (GRAFIK-06.1).
   */
  zeigen(): void {
    if (this.zerstoert) return;
    if (this.root.hidden) this.hintergrundSperren(true);
    this.root.hidden = false;
    this.start.focus({ preventScroll: true });
  }

  verbergen(): void {
    if (this.zerstoert) return;
    if (this.bereich.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
    this.root.hidden = true;
    this.hintergrundSperren(false);
  }

  /** Fokussierbare Elemente der Auswahl (deaktivierte Platzhalter zählen nicht). */
  private fokussierbar(): HTMLElement[] {
    return [...this.bereich.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')].filter((el) => !el.closest('[hidden]'));
  }

  /** Tab/Shift+Tab zyklisch innerhalb der Auswahl; mit nur einem Element bleibt der Fokus dort. */
  private fokusfalle(e: KeyboardEvent): void {
    e.preventDefault();
    const liste = this.fokussierbar();
    if (liste.length === 0) return;
    const i = liste.indexOf(document.activeElement as HTMLElement);
    const n = liste.length;
    const ziel = i < 0 ? (e.shiftKey ? liste[n - 1]! : liste[0]!) : liste[(i + (e.shiftKey ? n - 1 : 1)) % n]!;
    ziel.focus({ preventScroll: true });
  }

  private hintergrundSperren(an: boolean): void {
    if (an) {
      const eltern = this.root.parentElement;
      if (!eltern || this.gesperrt.length > 0) return;
      for (const el of Array.from(eltern.children) as HTMLElement[]) {
        if (el === this.root) continue;
        this.gesperrt.push({ el, inert: el.inert });
        el.inert = true;
      }
    } else {
      for (const { el, inert } of this.gesperrt.splice(0)) el.inert = inert;
    }
  }

  destroy(): void {
    if (this.zerstoert) return;
    this.zerstoert = true;
    this.start.removeEventListener('click', this.onClick);
    for (const f of this.ladenAufraeumen.splice(0)) f();
    document.removeEventListener('keydown', this.onKeydown, true);
    document.removeEventListener('focusin', this.onFocusin, true);
    this.hintergrundSperren(false);
    this.root.replaceChildren();
    this.root.hidden = true;
  }
}

/**
 * WA-1: Porträtreihe der Lehrkräfte von Zahlenheim auf der spielbaren Karte (O-5, gleiche Bilder wie im Dialog).
 * Rein dekorativ: der Name der Welt steht im aria-label der Karte, die Bilder sind ausgeblendet.
 */
function lehrkraftReihe(): string {
  const bilder = Object.values(PORTRAETS)
    .map((src) => `<img class="wa-portraet" src="${src}" alt="" width="32" height="32" draggable="false" />`)
    .join('');
  return `<span class="wa-lehrkraefte" data-testid="wa-lehrkraefte" aria-hidden="true"><span class="wa-lehrkraefte-text">Hier warten deine Lehrkräfte</span><span class="wa-portraets">${bilder}</span></span>`;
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
                ${w.spielbar ? lehrkraftReihe() : ''}
                ${status}
              </button>
            </li>`;
}
