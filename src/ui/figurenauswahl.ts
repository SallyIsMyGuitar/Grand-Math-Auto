// FA-1/KS-1: Figurenauswahl (Game Director 21.12.2026 und 25.12.2026). Modales Fenster „Ankleidezimmer“: links die Figur vor
// Kleiderschrank und Spiegel, rechts Reiter mit Kacheln, die jedes Teil an der eigenen Figur zeigen. Gezeichnet wird mit
// derselben Funktion wie im Spiel (`zeichneFigur`). Erscheint beim Neubeginn von Welt 1 vor dem Tutorial und über das Menü
// („Figur ändern“). Speichert nichts selbst: Das Ergebnis geht in den Fortschritt (Spielstandscode, keine Personendaten).

import './figurenauswahl.css';
import {
  figurSchluessel, normaleFigur, STANDARD_FIGUR, wahlAnzahl, wahlWert, zufallsFigur, type FigurWahl, type WahlFeld,
} from '../progress/figur';
import { BEDINGUNGEN, bedingungFuer, teilFrei, type Bedingung } from '../progress/kleidung';
import { emptyProgress, type ProgressState } from '../progress/model';
import { zeichneFigur, type Pose, type Richtung, type Zeichenflaeche } from '../scenes/glatt/figurGlatt';
import {
  SPIELER_AKZENTE, SPIELER_BRILLEN, SPIELER_FRISUREN, SPIELER_HAARE, SPIELER_HALS, SPIELER_HAUT, SPIELER_HOSEN, SPIELER_KOPF, SPIELER_MUSTER,
  SPIELER_OBERTEILE, SPIELER_RUECKEN, SPIELER_SCHNITTE, SPIELER_SCHUHE, spielerAussehen,
} from '../scenes/glatt/figurAussehen';
import { Ankleidezimmer, BUEHNE_H, BUEHNE_W } from './ankleidezimmer';
import { LOOKS, lookAnziehen, lookGetragen } from './figurLooks';

export type FigurenauswahlModus = 'start' | 'menue';

/** Ereignis auf der HUD-Wurzel: Menü „Figur ändern“ angetippt (main.ts öffnet die Auswahl). */
export const FIGUR_EREIGNIS = 'gma:figur-aendern';

/** Bildausschnitt einer Kachel in Figurkoordinaten (quadratisch) und Blickrichtung. */
interface Ausschnitt {
  readonly x: number;
  readonly y: number;
  readonly mass: number;
  readonly richtung: Richtung;
}
const GANZ: Ausschnitt = { x: -9, y: -8, mass: 38, richtung: 's' };
const KOPF: Ausschnitt = { x: -2, y: -7.5, mass: 24, richtung: 's' };
const BRUST: Ausschnitt = { x: 2, y: 8.5, mass: 16, richtung: 's' };

interface Reihe {
  readonly feld: WahlFeld;
  readonly titel: string;
  /** Kacheln mit Bild oder runde Farbtasten. */
  readonly art: 'kacheln' | 'farben';
  readonly optionen: readonly { readonly name: string; readonly anzeige?: string }[];
  readonly ausschnitt?: Ausschnitt;
  /** Zubehörfarbe: nur sichtbar, wenn eines dieser Felder belegt ist. */
  readonly nurMit?: readonly WahlFeld[];
}
interface Reiter {
  readonly id: string;
  readonly titel: string;
  readonly reihen: readonly Reihe[];
}

const kacheln = (feld: WahlFeld, titel: string, optionen: readonly { name: string }[], ausschnitt: Ausschnitt): Reihe => ({ feld, titel, art: 'kacheln', optionen, ausschnitt });
const farben = (feld: WahlFeld, titel: string, optionen: readonly { name: string; farbe: string | readonly string[] }[], nurMit?: readonly WahlFeld[]): Reihe => ({
  feld, titel, art: 'farben', optionen: optionen.map((o) => ({ name: o.name, anzeige: typeof o.farbe === 'string' ? o.farbe : o.farbe[1]! })), ...(nurMit ? { nurMit } : {}),
});

const REITER: readonly Reiter[] = [
  { id: 'looks', titel: 'Looks', reihen: [] },
  { id: 'koerper', titel: 'Körper', reihen: [kacheln('geschlecht', 'Figur', [{ name: 'männlich' }, { name: 'weiblich' }], GANZ), farben('haut', 'Hautfarbe', SPIELER_HAUT)] },
  { id: 'haare', titel: 'Haare', reihen: [kacheln('frisur', 'Frisur', SPIELER_FRISUREN, KOPF), farben('haar', 'Haarfarbe', SPIELER_HAARE)] },
  {
    id: 'kopf', titel: 'Kopf',
    reihen: [kacheln('kopf', 'Kopfbedeckung', SPIELER_KOPF, KOPF), farben('akzent', 'Zubehörfarbe', SPIELER_AKZENTE, ['kopf']), kacheln('brille', 'Brille', SPIELER_BRILLEN, { x: 2, y: 0, mass: 16, richtung: 's' })],
  },
  {
    id: 'oberteil', titel: 'Oberteil',
    reihen: [farben('oberteil', 'Oberteil', SPIELER_OBERTEILE), kacheln('muster', 'Muster', SPIELER_MUSTER, BRUST), farben('akzent', 'Zubehörfarbe', SPIELER_AKZENTE, ['muster'])],
  },
  { id: 'hose', titel: 'Hose', reihen: [kacheln('schnitt', 'Schnitt', SPIELER_SCHNITTE, { x: 1, y: 11.5, mass: 18, richtung: 's' }), farben('hose', 'Farbe', SPIELER_HOSEN), farben('schuhe', 'Schuhe', SPIELER_SCHUHE)] },
  {
    id: 'extras', titel: 'Extras',
    reihen: [kacheln('ruecken', 'Rücken', SPIELER_RUECKEN, { x: -5, y: -1, mass: 30, richtung: 'n' }), kacheln('hals', 'Hals', SPIELER_HALS, BRUST), farben('akzent', 'Zubehörfarbe', SPIELER_AKZENTE, ['ruecken', 'hals'])],
  },
];

/** In den Kacheln entfällt, was das gezeigte Teil verdecken würde (Gurt der Gitarre über dem Muster, Hut über der Frisur). */
const VERDECKT: Partial<Record<WahlFeld, Partial<FigurWahl>>> = {
  frisur: { kopf: 0, ruecken: 0 }, kopf: { ruecken: 0 }, brille: { ruecken: 0 }, muster: { ruecken: 0, hals: 0 }, hals: { ruecken: 0 }, schnitt: { ruecken: 0 },
};

const DREHUNG: readonly Richtung[] = ['s', 'o', 'n', 'w'];
const LAUFBILD_MS = 160;
const SPRUNG_MS = 340;
const FUNKEN_MS = 520;
/** „Zufall“: So lange rattern die Kleider durch, bevor das Ergebnis steht. */
const RATTERN_MS = 560;
const RATTERBILD_MS = 80;
const ANPROBE_MS = 2600;
/** Wischweg auf der Bühne für eine Vierteldrehung. */
const WISCH_PX = 36;
const KACHEL_PX = 68;

const SCHLOSS = '<svg class="fa-schloss" viewBox="0 0 16 18" aria-hidden="true"><path d="M4 8V5.5a4 4 0 0 1 8 0V8" fill="none" stroke="#2e2c36" stroke-width="3.6"/><path d="M4 8V5.5a4 4 0 0 1 8 0V8" fill="none" stroke="#c9c1ba" stroke-width="1.8"/><rect x="1.5" y="7.5" width="13" height="9.5" rx="2" fill="#f8b425" stroke="#2e2c36" stroke-width="1.2"/><circle cx="8" cy="12.2" r="1.5" fill="#2e2c36"/></svg>';

const esc = (s: string): string => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const teilName = (feld: WahlFeld, wert: number): string => REITER.flatMap((r) => r.reihen).find((r) => r.feld === feld)?.optionen[wert]?.name ?? '';
/** „Zauberhut: Schließe eine Spezialmission ab. (0 von 1)“; bei einem einzelnen Schritt ohne Zählung. */
const bedingungText = (b: Bedingung, s: ProgressState): string =>
  `${teilName(b.feld, b.wert)}: ${b.text}${b.ziel > 1 ? ` (${Math.min(b.stand(s), b.ziel)} von ${b.ziel})` : ''}`;

/** Name eines freigespielten Teils (Einblendung „Neu für deine Figur“). */
export const kleidungName = (b: Pick<Bedingung, 'feld' | 'wert'>): string => teilName(b.feld, b.wert);

function reiheHtml(r: Reihe, reiter: string): string {
  const id = (i: number): string => (r.feld === 'akzent' ? `fa-akzent-${reiter}-${i}` : `fa-${r.feld}-${i}`);
  const attribute = (o: { name: string }, i: number): string =>
    `type="button" role="radio" data-feld="${r.feld}" data-wert="${i}" data-testid="${id(i)}" data-name="${esc(`${r.titel}: ${o.name}`)}" aria-label="${esc(`${r.titel}: ${o.name}`)}"`;
  const tasten = r.optionen.map((o, i) =>
    r.art === 'farben'
      ? `<button ${attribute(o, i)} class="fa-farbe fa-wahl" title="${esc(o.name)}" style="--fa-farbe:${o.anzeige}"></button>`
      : `<button ${attribute(o, i)} class="fa-kachel fa-wahl"><canvas width="${KACHEL_PX}" height="${KACHEL_PX}" aria-hidden="true"></canvas><span>${esc(o.name)}</span></button>`,
  );
  return `<fieldset class="fa-reihe"${r.nurMit ? ` data-nur-mit="${r.nurMit.join(' ')}"` : ''}>
    <legend>${esc(r.titel)}</legend>
    <div class="fa-${r.art}" role="radiogroup" aria-label="${esc(r.titel)}">${tasten.join('')}</div>
  </fieldset>`;
}

const LOOKS_HTML = `<fieldset class="fa-reihe">
    <legend>Fertige Looks</legend>
    <div class="fa-kacheln fa-kacheln-gross" role="radiogroup" aria-label="Fertige Looks">${LOOKS.map((l, i) =>
      `<button type="button" role="radio" data-look="${i}" data-testid="fa-look-${i}" data-name="${esc(`Look: ${l.name}`)}" aria-label="${esc(`Look: ${l.name}`)}" class="fa-kachel"><canvas width="${KACHEL_PX}" height="${KACHEL_PX}" aria-hidden="true"></canvas><span>${esc(l.name)}</span></button>`).join('')}</div>
  </fieldset>`;

export class Figurenauswahl {
  private readonly root: HTMLElement;
  private readonly buehne: Ankleidezimmer;
  private wahl: FigurWahl = STANDARD_FIGUR;
  private stand: ProgressState = emptyProgress();
  private verlauf: FigurWahl[] = [];
  private reiter = 'looks';
  private richtung = 0;
  private laufen = false;
  private bild: number | null = null;
  private letztesBild = '';
  /** Laufende Bewegungen (Startzeit in ms) und durchratternde Figuren. */
  private sprungAb = -Infinity;
  private funkenAb = -Infinity;
  private ratternAb = -Infinity;
  private ratter: readonly FigurWahl[] = [];
  /** Verschlossenes Teil zur Ansicht; danach trägt die Figur wieder die eigene Auswahl. */
  private anprobe: { wahl: FigurWahl; bis: number } | null = null;
  private wisch: { id: number; x: number; gedreht: boolean } | null = null;
  private aufloesen: ((w: FigurWahl | null) => void) | null = null;
  private modus: FigurenauswahlModus = 'start';
  private vorherFokus: HTMLElement | null = null;
  private readonly ruhig: boolean;

  constructor(parent: HTMLElement) {
    this.ruhig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.createElement('div');
    root.className = 'figurenauswahl';
    root.dataset['testid'] = 'figurenauswahl';
    root.hidden = true;
    root.innerHTML = `
      <section class="fa-panel menu-panel" role="dialog" aria-modal="true" aria-labelledby="fa-titel">
        <header class="fa-kopfzeile">
          <h2 id="fa-titel" data-testid="fa-titel">Wer bist du?</h2>
          <p class="fa-hinweis" data-testid="fa-hinweis">Du kannst deine Figur später im Menü jederzeit ändern.</p>
        </header>
        <div class="fa-inhalt">
          <div class="fa-vorschau-spalte">
            <canvas class="fa-vorschau" data-testid="fa-vorschau" width="${BUEHNE_W * 3}" height="${BUEHNE_H * 3}" role="img" aria-label="Deine Spielfigur vor dem Spiegel"></canvas>
            <div class="fa-vorschau-tasten">
              <button type="button" class="fa-klein" data-testid="fa-drehen" aria-label="Figur drehen">Drehen</button>
              <button type="button" class="fa-klein" data-testid="fa-laufen" aria-pressed="false">Laufen</button>
              <button type="button" class="fa-klein" data-testid="fa-rueckgaengig" disabled>Rückgängig</button>
            </div>
          </div>
          <div class="fa-optionen">
            <div class="fa-reiter" role="tablist" aria-label="Bereiche">
              ${REITER.map((r) => `<button type="button" role="tab" id="fa-tab-${r.id}" data-reiter="${r.id}" data-testid="fa-reiter-${r.id}" aria-controls="fa-seite-${r.id}">${esc(r.titel)}</button>`).join('')}
            </div>
            ${REITER.map((r) => `<div class="fa-seite" role="tabpanel" id="fa-seite-${r.id}" data-seite="${r.id}" aria-labelledby="fa-tab-${r.id}">${r.id === 'looks' ? LOOKS_HTML : r.reihen.map((x) => reiheHtml(x, r.id)).join('')}</div>`).join('')}
            <p class="fa-info" data-testid="fa-info" role="status"></p>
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
    const canvas = this.q<HTMLCanvasElement>('[data-testid="fa-vorschau"]');
    this.buehne = new Ankleidezimmer(canvas);

    root.addEventListener('click', (e) => {
      const t = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (t) this.taste(t);
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modus === 'menue') {
        e.preventDefault();
        e.stopPropagation();
        this.schliessen(null);
      } else if (e.key === 'Tab') this.fokusHalten(e);
      else this.pfeiltaste(e);
      e.stopPropagation(); // keine Spielsteuerung (WASD, Esc) während der Auswahl
    });
    // Bühne: wischen dreht, tippen lässt die Figur hüpfen.
    canvas.addEventListener('pointerdown', (e) => {
      this.wisch = { id: e.pointerId, x: e.clientX, gedreht: false };
      canvas.setPointerCapture?.(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!this.wisch || this.wisch.id !== e.pointerId) return;
      const dx = e.clientX - this.wisch.x;
      if (Math.abs(dx) < WISCH_PX) return;
      this.wisch = { id: e.pointerId, x: e.clientX, gedreht: true };
      this.drehen(dx > 0 ? 1 : -1);
    });
    canvas.addEventListener('pointerup', () => {
      if (this.wisch && !this.wisch.gedreht) this.bewegen(false);
      this.wisch = null;
    });
    canvas.addEventListener('pointercancel', () => (this.wisch = null));
  }

  get offen(): boolean {
    return !this.root.hidden;
  }

  /** Aktuelle Auswahl (Tests). */
  get auswahl(): FigurWahl {
    return this.wahl;
  }

  /**
   * Öffnet die Auswahl mit `aktuell`; liefert die bestätigte Figur oder null (Abbrechen, nur im Menü). `stand` bestimmt,
   * welche Teile freigespielt sind.
   */
  oeffnen(aktuell: FigurWahl | undefined, modus: FigurenauswahlModus, stand: ProgressState = emptyProgress()): Promise<FigurWahl | null> {
    this.aufloesen?.(null);
    this.wahl = { ...(aktuell ?? STANDARD_FIGUR) };
    this.stand = stand;
    this.verlauf = [];
    this.anprobe = null;
    this.modus = modus;
    this.richtung = 0;
    this.sprungAb = this.funkenAb = this.ratternAb = -Infinity;
    this.q('[data-testid="fa-titel"]').textContent = modus === 'start' ? 'Wer bist du?' : 'Figur ändern';
    this.q('[data-testid="fa-hinweis"]').hidden = modus !== 'start';
    this.q('[data-testid="fa-abbrechen"]').hidden = modus === 'start';
    this.q('[data-testid="fa-ok"]').textContent = modus === 'start' ? "Los geht's" : 'Übernehmen';
    for (const b of this.root.querySelectorAll<HTMLButtonElement>('.fa-kachel')) this.schloss(b);
    this.vorherFokus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.root.hidden = false;
    this.reiterZeigen('looks');
    if (this.bild !== null) cancelAnimationFrame(this.bild);
    const schleife = (): void => {
      this.zeichnen();
      this.bild = requestAnimationFrame(schleife);
    };
    schleife();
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

  private taste(t: HTMLButtonElement): void {
    if (t.dataset['reiter']) return this.reiterZeigen(t.dataset['reiter']);
    const feld = t.dataset['feld'] as WahlFeld | undefined;
    if (feld) return this.setze(feld, Number(t.dataset['wert']));
    if (t.dataset['look']) return this.look(Number(t.dataset['look']));
    switch (t.dataset['testid']) {
      case 'fa-drehen': return this.drehen(1);
      case 'fa-laufen':
        this.laufen = !this.laufen;
        t.setAttribute('aria-pressed', String(this.laufen));
        return;
      case 'fa-rueckgaengig': {
        const alt = this.verlauf.pop();
        if (!alt) return;
        this.wahl = alt;
        this.anprobe = null;
        this.ratternAb = -Infinity;
        this.info('');
        return this.aktualisieren();
      }
      case 'fa-zufall': {
        const neu = zufallsFigur(Math.random, (f, w) => teilFrei(this.stand, f, w));
        this.rattern();
        return this.anziehen(neu, 'Zufällige Figur');
      }
      case 'fa-abbrechen': return this.schliessen(null);
      case 'fa-ok': return this.schliessen(normaleFigur(this.wahl));
    }
  }

  /** Pfeiltasten wechseln in Reitern und Auswahlgruppen (dort liegt nur eine Taste in der Tab-Reihenfolge). */
  private pfeiltaste(e: KeyboardEvent): void {
    const schritt = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const gruppe = (e.target as HTMLElement).closest<HTMLElement>('[role="radiogroup"], [role="tablist"]');
    if (!schritt || !gruppe) return;
    e.preventDefault();
    const tasten = [...gruppe.querySelectorAll<HTMLButtonElement>('button')];
    const i = tasten.indexOf((e.target as HTMLElement).closest('button')!);
    const ziel = tasten[(i + schritt + tasten.length) % tasten.length]!;
    ziel.click();
    ziel.focus();
  }

  /** Tab und Shift+Tab bleiben im Fenster. */
  private fokusHalten(e: KeyboardEvent): void {
    const tasten = [...this.root.querySelectorAll<HTMLButtonElement>('button')].filter((b) => b.tabIndex >= 0 && !b.disabled && b.offsetParent !== null);
    const [erste, letzte] = [tasten[0], tasten[tasten.length - 1]];
    if (e.target !== (e.shiftKey ? erste : letzte)) return;
    e.preventDefault();
    (e.shiftKey ? letzte : erste)?.focus();
  }

  private drehen(schritt: 1 | -1): void {
    this.richtung = (this.richtung + schritt + DREHUNG.length) % DREHUNG.length;
  }

  private bewegen(funken: boolean): void {
    if (this.ruhig) return;
    this.sprungAb = performance.now();
    if (funken) this.funkenAb = this.sprungAb;
  }

  private rattern(): void {
    if (this.ruhig) return;
    this.ratternAb = performance.now();
    this.ratter = Array.from({ length: Math.ceil(RATTERN_MS / RATTERBILD_MS) }, () => zufallsFigur(Math.random, (f, w) => teilFrei(this.stand, f, w)));
    // Sprung und Funken erst, wenn das Ergebnis steht
    this.sprungAb = this.funkenAb = this.ratternAb + RATTERN_MS;
  }

  private anziehen(neu: FigurWahl, meldung: string): void {
    this.anprobe = null;
    if (figurSchluessel(neu) !== figurSchluessel(this.wahl) || wahlWert(neu, 'akzent') !== wahlWert(this.wahl, 'akzent')) this.verlauf.push(this.wahl);
    this.wahl = neu;
    this.info(meldung);
    this.aktualisieren();
  }

  private setze(feld: WahlFeld, wert: number): void {
    if (!Number.isInteger(wert) || wert < 0 || wert >= wahlAnzahl(feld)) return;
    const neu: FigurWahl = { ...this.wahl, [feld]: wert };
    const b = bedingungFuer(feld, wert);
    if (b && !teilFrei(this.stand, feld, wert)) return this.nurZeigen(neu, b);
    this.ratternAb = -Infinity;
    this.bewegen(!!b);
    this.anziehen(neu, teilName(feld, wert));
  }

  private look(i: number): void {
    const l = LOOKS[i];
    if (!l) return;
    const neu = lookAnziehen(this.wahl, l);
    const fehlt = this.fehlt(neu);
    if (fehlt) return this.nurZeigen(neu, fehlt);
    this.ratternAb = -Infinity;
    this.bewegen(true);
    this.anziehen(neu, `Look: ${l.name}`);
  }

  private fehlt(w: FigurWahl): Bedingung | undefined {
    return BEDINGUNGEN.find((b) => wahlWert(w, b.feld) === b.wert && !teilFrei(this.stand, b.feld, b.wert));
  }

  /** Verschlossenes Teil kurz anprobieren und sagen, wie es freigespielt wird. */
  private nurZeigen(w: FigurWahl, b: Bedingung): void {
    this.ratternAb = -Infinity;
    this.anprobe = { wahl: w, bis: performance.now() + ANPROBE_MS };
    this.info(bedingungText(b, this.stand), true);
  }

  private info(text: string, zu = false): void {
    const el = this.q('[data-testid="fa-info"]');
    const frei = BEDINGUNGEN.filter((b) => teilFrei(this.stand, b.feld, b.wert)).length;
    el.textContent = text || `Besondere Teile freigespielt: ${frei} von ${BEDINGUNGEN.length}`;
    el.classList.toggle('fa-info-zu', zu);
  }

  private schloss(b: HTMLButtonElement): void {
    const zu = b.dataset['look'] ? !!this.fehlt(lookAnziehen(this.wahl, LOOKS[Number(b.dataset['look'])]!)) : !teilFrei(this.stand, b.dataset['feld'] as WahlFeld, Number(b.dataset['wert']));
    b.classList.toggle('fa-zu', zu);
    b.setAttribute('aria-label', `${b.dataset['name']}${zu ? ' (noch verschlossen)' : ''}`);
    b.querySelector('.fa-schloss')?.remove();
    if (zu) b.insertAdjacentHTML('beforeend', SCHLOSS);
  }

  private reiterZeigen(id: string): void {
    this.reiter = id;
    for (const b of this.root.querySelectorAll<HTMLButtonElement>('[data-reiter]')) {
      const an = b.dataset['reiter'] === id;
      b.setAttribute('aria-selected', String(an));
      b.tabIndex = an ? 0 : -1;
    }
    for (const s of this.root.querySelectorAll<HTMLElement>('[data-seite]')) s.hidden = s.dataset['seite'] !== id;
    this.info('');
    this.aktualisieren();
  }

  private aktualisieren(): void {
    this.q<HTMLButtonElement>('[data-testid="fa-rueckgaengig"]').disabled = this.verlauf.length === 0;
    for (const r of this.root.querySelectorAll<HTMLElement>('[data-nur-mit]')) r.hidden = !r.dataset['nurMit']!.split(' ').some((f) => wahlWert(this.wahl, f as WahlFeld) !== 0);
    for (const g of this.root.querySelectorAll<HTMLElement>('[role="radiogroup"]')) {
      const tasten = [...g.querySelectorAll<HTMLButtonElement>('button')];
      let gewaehlt = false;
      for (const b of tasten) {
        const an = b.dataset['look'] ? lookGetragen(this.wahl, LOOKS[Number(b.dataset['look'])]!) : wahlWert(this.wahl, b.dataset['feld'] as WahlFeld) === Number(b.dataset['wert']);
        b.setAttribute('aria-checked', String(an));
        b.classList.toggle('fa-gewaehlt', an);
        b.tabIndex = an ? 0 : -1;
        gewaehlt ||= an;
      }
      if (!gewaehlt && tasten[0]) tasten[0].tabIndex = 0;
    }
    this.kachelnZeichnen();
    this.letztesBild = '';
    this.zeichnen();
  }

  /** Kacheln des offenen Reiters: jede zeigt die eigene Figur mit genau diesem Teil. */
  private kachelnZeichnen(): void {
    const reiter = REITER.find((r) => r.id === this.reiter)!;
    const dpr = Math.max(1, Math.min(3, globalThis.devicePixelRatio || 1));
    for (const b of this.q(`[data-seite="${this.reiter}"]`).querySelectorAll<HTMLButtonElement>('.fa-kachel')) {
      const canvas = b.querySelector('canvas')!;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      const feld = b.dataset['feld'] as WahlFeld | undefined;
      const w = feld ? { ...this.wahl, ...VERDECKT[feld], [feld]: Number(b.dataset['wert']) } : lookAnziehen(this.wahl, LOOKS[Number(b.dataset['look'])]!);
      const a = reiter.reihen.find((r) => r.feld === feld)?.ausschnitt ?? GANZ;
      const px = Math.round(KACHEL_PX * dpr);
      canvas.width = canvas.height = px; // leert die Fläche
      ctx.scale(px / a.mass, px / a.mass);
      ctx.translate(-a.x, -a.y);
      zeichneFigur(ctx as unknown as Zeichenflaeche, spielerAussehen(w), { richtung: a.richtung, lauf: null, ruhe: 0 });
    }
  }

  private zeichnen(): void {
    const t = performance.now();
    if (this.anprobe && t >= this.anprobe.bis) this.anprobe = null;
    const rattert = t - this.ratternAb < RATTERN_MS;
    const gezeigt = rattert ? this.ratter[Math.floor((t - this.ratternAb) / RATTERBILD_MS)]! : (this.anprobe?.wahl ?? this.wahl);
    const anteil = (ab: number, dauer: number): number | null => (t >= ab && t < ab + dauer ? (t - ab) / dauer : null);
    const sprung = anteil(this.sprungAb, SPRUNG_MS);
    const funken = anteil(this.funkenAb, FUNKEN_MS);
    // Ruhe: atmen und gelegentlich blinzeln
    const ruhe = this.ruhig ? 0 : t % 3400 < 140 ? 3 : Math.floor(t / 700) % 2;
    const pose: Pose = { richtung: DREHUNG[this.richtung]!, lauf: this.laufen ? Math.floor(t / LAUFBILD_MS) % 4 : null, ruhe };
    const canvas = this.q<HTMLCanvasElement>('[data-testid="fa-vorschau"]');
    // Nur neu zeichnen, wenn sich etwas bewegt hat.
    const kennung = [figurSchluessel(gezeigt), pose.richtung, pose.lauf, pose.ruhe, sprung, funken, canvas.clientWidth].join('|');
    if (kennung === this.letztesBild) return;
    this.letztesBild = kennung;
    this.buehne.zeichnen({ figur: spielerAussehen(gezeigt), pose, sprung: sprung === null ? 0 : Math.sin(sprung * Math.PI), funken });
    canvas.dataset['richtung'] = pose.richtung;
    canvas.dataset['figur'] = figurSchluessel(this.wahl);
    canvas.dataset['anprobe'] = this.anprobe ? figurSchluessel(this.anprobe.wahl) : '';
  }

  private schliessen(ergebnis: FigurWahl | null): void {
    if (this.bild !== null) cancelAnimationFrame(this.bild);
    this.bild = null;
    if (this.root.hidden) return;
    this.root.hidden = true;
    const f = this.aufloesen;
    this.aufloesen = null;
    this.vorherFokus?.focus({ preventScroll: true });
    f?.(ergebnis);
  }
}
