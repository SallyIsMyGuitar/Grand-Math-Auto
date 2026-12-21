// FA-1: Figurenauswahl (Game Director 21.12.2026, löst N24 ab). Modales Fenster mit großer, sich drehender Vorschau und
// Auswahl von Körperform, Frisur, Haut, Haar, Oberteil, Hose und Schuhen. Die Vorschau zeichnet mit derselben Funktion
// wie das Spiel (`zeichneFigur`). Erscheint beim Neubeginn von Welt 1 vor dem Tutorial und über das Menü („Figur ändern“).
// Speichert nichts selbst: Das Ergebnis geht in den Fortschritt (Spielstandscode, keine Personendaten).

import './figurenauswahl.css';
import { FIGUR_ANZAHL, STANDARD_FIGUR, figurSchluessel, zufallsFigur, type FigurFeld, type FigurWahl } from '../progress/figur';
import { FIGUR_H, FIGUR_W, zeichneFigur, type Pose, type Richtung, type Zeichenflaeche } from '../scenes/glatt/figurGlatt';
import {
  SPIELER_FRISUREN, SPIELER_HAARE, SPIELER_HAUT, SPIELER_HOSEN, SPIELER_OBERTEILE, SPIELER_SCHUHE, spielerAussehen,
} from '../scenes/glatt/figurAussehen';

export type FigurenauswahlModus = 'start' | 'menue';

/** Ereignis auf der HUD-Wurzel: Menü „Figur ändern“ angetippt (main.ts öffnet die Auswahl). */
export const FIGUR_EREIGNIS = 'gma:figur-aendern';

/** Farbreihen in Anzeigereihenfolge: Feld, Überschrift, Optionen (Name und Anzeigefarbe). */
const FARBREIHEN: readonly { feld: FigurFeld; titel: string; optionen: readonly { name: string; anzeige: string }[] }[] = [
  { feld: 'haut', titel: 'Hautfarbe', optionen: SPIELER_HAUT.map((o) => ({ name: o.name, anzeige: o.farbe[1] })) },
  { feld: 'haar', titel: 'Haarfarbe', optionen: SPIELER_HAARE.map((o) => ({ name: o.name, anzeige: o.farbe[1] })) },
  { feld: 'oberteil', titel: 'Oberteil', optionen: SPIELER_OBERTEILE.map((o) => ({ name: o.name, anzeige: o.farbe[1] })) },
  { feld: 'hose', titel: 'Hose', optionen: SPIELER_HOSEN.map((o) => ({ name: o.name, anzeige: o.farbe })) },
  { feld: 'schuhe', titel: 'Schuhe', optionen: SPIELER_SCHUHE.map((o) => ({ name: o.name, anzeige: o.farbe })) },
];

/** Drehfolge der Vorschau (Süden, Osten, Norden, Westen) und Zeit je Laufbild bzw. Richtung. */
const DREHUNG: readonly Richtung[] = ['s', 'o', 'n', 'w'];
const LAUFBILD_MS = 160;
const RICHTUNG_MS = 1600;
/** Vergrößerung der Vorschau gegenüber der Welt. */
const VORSCHAU_FAKTOR = 6;

const esc = (s: string): string => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export class Figurenauswahl {
  private readonly root: HTMLElement;
  private wahl: FigurWahl = STANDARD_FIGUR;
  private richtung = 0;
  private laufen = true;
  private timer: number | null = null;
  private start = 0;
  private aufloesen: ((w: FigurWahl | null) => void) | null = null;
  private modus: FigurenauswahlModus = 'start';
  private vorherFokus: HTMLElement | null = null;
  private readonly ruhig: boolean;

  constructor(parent: HTMLElement) {
    this.ruhig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.laufen = !this.ruhig;
    const root = document.createElement('div');
    root.className = 'figurenauswahl';
    root.dataset['testid'] = 'figurenauswahl';
    root.hidden = true;
    root.innerHTML = `
      <section class="fa-panel menu-panel" role="dialog" aria-modal="true" aria-labelledby="fa-titel">
        <h2 id="fa-titel" data-testid="fa-titel">Wer bist du?</h2>
        <p class="fa-hinweis" data-testid="fa-hinweis">Stell dir deine Spielfigur zusammen. Du kannst sie später im Menü jederzeit ändern.</p>
        <div class="fa-inhalt">
          <div class="fa-vorschau-spalte">
            <canvas class="fa-vorschau" data-testid="fa-vorschau" width="${FIGUR_W * VORSCHAU_FAKTOR}" height="${FIGUR_H * VORSCHAU_FAKTOR}" role="img" aria-label="Vorschau deiner Spielfigur"></canvas>
            <div class="fa-vorschau-tasten">
              <button type="button" class="fa-klein" data-testid="fa-drehen" aria-label="Figur drehen">Drehen</button>
              <button type="button" class="fa-klein" data-testid="fa-laufen" aria-pressed="${this.laufen}">Laufen</button>
            </div>
          </div>
          <div class="fa-optionen">
            <fieldset class="fa-reihe">
              <legend>Figur</legend>
              <div class="fa-umschalter" role="radiogroup" aria-label="Figur">
                <button type="button" role="radio" class="fa-wahl" data-feld="geschlecht" data-wert="0" data-testid="fa-geschlecht-0">männlich</button>
                <button type="button" role="radio" class="fa-wahl" data-feld="geschlecht" data-wert="1" data-testid="fa-geschlecht-1">weiblich</button>
              </div>
            </fieldset>
            <fieldset class="fa-reihe">
              <legend>Frisur</legend>
              <div class="fa-blaettern">
                <button type="button" class="fa-pfeil" data-testid="fa-frisur-zurueck" aria-label="Vorherige Frisur">◀</button>
                <span class="fa-frisur-name" data-testid="fa-frisur-name" aria-live="polite"></span>
                <button type="button" class="fa-pfeil" data-testid="fa-frisur-weiter" aria-label="Nächste Frisur">▶</button>
              </div>
            </fieldset>
            ${FARBREIHEN.map((r) => `
            <fieldset class="fa-reihe">
              <legend>${esc(r.titel)}</legend>
              <div class="fa-farben" role="radiogroup" aria-label="${esc(r.titel)}">
                ${r.optionen.map((o, i) => `<button type="button" role="radio" class="fa-farbe fa-wahl" data-feld="${r.feld}" data-wert="${i}" data-testid="fa-${r.feld}-${i}" aria-label="${esc(r.titel)}: ${esc(o.name)}" title="${esc(o.name)}" style="--fa-farbe:${o.anzeige}"></button>`).join('')}
              </div>
            </fieldset>`).join('')}
          </div>
        </div>
        <div class="fa-aktionen">
          <button type="button" class="menu-resume fa-zweit" data-testid="fa-zufall">Zufall</button>
          <button type="button" class="menu-resume fa-zweit" data-testid="fa-abbrechen" hidden>Abbrechen</button>
          <button type="button" class="menu-resume" data-testid="fa-ok">Los geht's</button>
        </div>
      </section>`;
    parent.appendChild(root);
    this.root = root;

    root.addEventListener('click', (e) => {
      const t = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!t) return;
      const feld = t.dataset['feld'] as FigurFeld | undefined;
      if (feld) return this.setze(feld, Number(t.dataset['wert']));
      switch (t.dataset['testid']) {
        case 'fa-frisur-zurueck': return this.setze('frisur', (this.wahl.frisur + FIGUR_ANZAHL.frisur - 1) % FIGUR_ANZAHL.frisur);
        case 'fa-frisur-weiter': return this.setze('frisur', (this.wahl.frisur + 1) % FIGUR_ANZAHL.frisur);
        case 'fa-drehen':
          this.richtung = (this.richtung + 1) % DREHUNG.length;
          this.start = performance.now();
          return this.zeichnen();
        case 'fa-laufen':
          this.laufen = !this.laufen;
          t.setAttribute('aria-pressed', String(this.laufen));
          return this.zeichnen();
        case 'fa-zufall':
          this.wahl = zufallsFigur();
          return this.aktualisieren();
        case 'fa-abbrechen': return this.schliessen(null);
        case 'fa-ok': return this.schliessen(this.wahl);
      }
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modus === 'menue') {
        e.preventDefault();
        e.stopPropagation();
        this.schliessen(null);
      }
      e.stopPropagation(); // keine Spielsteuerung (WASD, Esc) während der Auswahl
    });
  }

  get offen(): boolean {
    return !this.root.hidden;
  }

  /** Aktuelle Auswahl (Tests). */
  get auswahl(): FigurWahl {
    return this.wahl;
  }

  /** Öffnet die Auswahl mit `aktuell`; liefert die bestätigte Figur oder null (Abbrechen, nur im Menü). */
  oeffnen(aktuell: FigurWahl | undefined, modus: FigurenauswahlModus): Promise<FigurWahl | null> {
    this.aufloesen?.(null);
    this.wahl = { ...(aktuell ?? STANDARD_FIGUR) };
    this.modus = modus;
    this.richtung = 0;
    this.q('[data-testid="fa-titel"]').textContent = modus === 'start' ? 'Wer bist du?' : 'Figur ändern';
    this.q('[data-testid="fa-hinweis"]').hidden = modus !== 'start';
    this.q('[data-testid="fa-abbrechen"]').hidden = modus === 'start';
    this.q('[data-testid="fa-ok"]').textContent = modus === 'start' ? "Los geht's" : 'Übernehmen';
    this.vorherFokus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.root.hidden = false;
    this.aktualisieren();
    this.start = performance.now();
    this.timer = window.setInterval(() => this.zeichnen(), LAUFBILD_MS);
    this.q<HTMLButtonElement>('[data-testid="fa-ok"]').focus({ preventScroll: true });
    return new Promise((resolve) => (this.aufloesen = resolve));
  }

  destroy(): void {
    this.schliessen(null);
    this.root.remove();
  }

  private q<T extends HTMLElement = HTMLElement>(sel: string): T {
    return this.root.querySelector<T>(sel)!;
  }

  private setze(feld: FigurFeld, wert: number): void {
    if (!Number.isInteger(wert) || wert < 0 || wert >= FIGUR_ANZAHL[feld]) return;
    this.wahl = { ...this.wahl, [feld]: wert };
    this.aktualisieren();
  }

  private aktualisieren(): void {
    for (const b of this.root.querySelectorAll<HTMLButtonElement>('.fa-wahl')) {
      const an = this.wahl[b.dataset['feld'] as FigurFeld] === Number(b.dataset['wert']);
      b.setAttribute('aria-checked', String(an));
      b.classList.toggle('fa-gewaehlt', an);
      b.tabIndex = an ? 0 : -1;
    }
    this.q('[data-testid="fa-frisur-name"]').textContent = SPIELER_FRISUREN[this.wahl.frisur]!.name;
    this.zeichnen();
  }

  private zeichnen(): void {
    const canvas = this.q<HTMLCanvasElement>('[data-testid="fa-vorschau"]');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const t = performance.now() - this.start;
    const auto = this.laufen && !this.ruhig;
    const r = DREHUNG[(this.richtung + (auto ? Math.floor(t / RICHTUNG_MS) : 0)) % DREHUNG.length]!;
    const pose: Pose = { richtung: r, lauf: this.laufen ? Math.floor(t / LAUFBILD_MS) % 4 : null, ruhe: 0 };
    // Schärfe auf hochauflösenden Displays: Zeichenfläche in Gerätepixeln, mindestens die Texturauflösung des Spiels.
    const dpr = Math.max(1, Math.min(3, globalThis.devicePixelRatio || 1));
    const w = Math.round(FIGUR_W * VORSCHAU_FAKTOR * dpr);
    const h = Math.round(FIGUR_H * VORSCHAU_FAKTOR * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.scale(VORSCHAU_FAKTOR * dpr, VORSCHAU_FAKTOR * dpr);
    zeichneFigur(ctx as unknown as Zeichenflaeche, spielerAussehen(this.wahl), pose);
    canvas.dataset['richtung'] = r;
    canvas.dataset['figur'] = figurSchluessel(this.wahl);
  }

  private schliessen(ergebnis: FigurWahl | null): void {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    if (this.root.hidden) return;
    this.root.hidden = true;
    const f = this.aufloesen;
    this.aufloesen = null;
    this.vorherFokus?.focus({ preventScroll: true });
    f?.(ergebnis);
  }
}
