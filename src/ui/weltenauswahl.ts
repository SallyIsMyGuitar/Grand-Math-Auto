/**
 * GRAFIK-06 – Startbildschirm mit Weltenauswahl.
 *
 * Erscheint beim Spielstart vor der Spielwelt und erneut über „Zur Weltenauswahl“ im Pausemenü. Wählbar ist jede Welt mit
 * Eintrag im Kartenregister (W2-2): „Spielen“ mit Aufträgen, „Erkunden“ als begehbare Karte ohne Aufträge. Welten ohne Eintrag
 * sind deaktivierte visuelle Platzhalter („In Arbeit“) ohne Fortschritts- oder XP-Sperre. Während die
 * Auswahl sichtbar ist, läuft keine Spielsimulation (die Spielinstanz ist pausiert und ihre Bildschleife schläft).
 */

import { rechtslinks } from '../rechtliches/links';
import { BLOCK_WELTEN, WELT_LISTEN, weltBegonnen, decodeProgress, rankFor, starCount, type ProgressState, type ProgressStore } from '../progress';
import { MAP_REGISTRY, type MapEntry } from '../world/maps';
import { WELT_IDS, type WeltId } from '../world/welten';
import { tonSchalter } from '../ton/bedienung';
import { portraitFor } from './portraits';

/** Ereignis, mit dem das Pausemenü die Rückkehr zur Weltenauswahl anfordert (auf der HUD-Wurzel, sprudelnd). */
export const WELTENAUSWAHL_EREIGNIS = 'gma:weltenauswahl';

export interface WeltEintrag {
  readonly id: 'welt-1' | 'welt-2' | 'welt-3' | 'welt-4';
  /** Schlüssel im Kartenregister. */
  readonly welt: WeltId;
  readonly nummer: number;
  /** Fachlicher Umfang, wie vom Game Director vorgegeben. */
  readonly umfang: string;
  /** Untertitel der Karte (nur bei wählbaren Welten). */
  readonly karte: string | null;
  /** `spielbar`: mit Aufträgen; `begehbar`: nur Erkunden; `arbeit`: nicht wählbar. */
  readonly stand: 'spielbar' | 'begehbar' | 'arbeit';
}

/** Fachlicher Umfang je Welt: jede Welt wiederholt das Grundwissen aller vorhergehenden Jahrgangsstufen (W34-S1). */
const UMFANG: Readonly<Record<WeltId, string>> = {
  zahlenheim: 'Grundwissen 5/6',
  termstadt: 'Grundwissen 5–7',
  achsenburg: 'Grundwissen 5–8',
  wurzelburg: 'Grundwissen 5–9',
};

/** Vier Weltkarten in fester Reihenfolge; der Stand folgt allein dem Kartenregister. */
export function weltenListe(registry: readonly MapEntry[] = MAP_REGISTRY): WeltEintrag[] {
  return WELT_IDS.map((welt, i) => {
    const nummer = i + 1;
    const eintrag = registry.find((e) => e.key === welt);
    const stand = eintrag?.stand ?? 'arbeit';
    return { id: `welt-${nummer}` as WeltEintrag['id'], welt, nummer, umfang: UMFANG[welt], karte: eintrag?.stand ? `Karte ${nummer} · ${eintrag.label}` : null, stand };
  });
}

export const WELTEN: readonly WeltEintrag[] = weltenListe();

export class Weltenauswahl {
  private readonly bereich: HTMLElement;
  /** Karte, die den Fokus erhält: zuerst Welt 1, danach die zuletzt gewählte Welt. */
  private start: HTMLButtonElement;
  private zerstoert = false;
  /**
   * SP-2: Bestätigung zum Ersetzen ungesicherten Fortschritts angefordert. Sie gilt nur für den Code und den Stand, zu denen
   * die Warnung erschien (AR-S02); `ProgressStore` legt bei jeder Änderung ein neues Zustandsobjekt an.
   */
  private bestaetigung: { readonly code: string; readonly stand: ProgressState } | null = null;
  private readonly aufraeumen: (() => void)[] = [];
  /** Vorheriger `inert`-Zustand der gesperrten Geschwister (Spiel, HUD) während der modalen Auswahl. */
  private gesperrt: { el: HTMLElement; inert: boolean }[] = [];
  private readonly onKeydown = (e: KeyboardEvent): void => {
    if (e.key === 'Tab' && this.sichtbar && !this.imFensterDarueber(e.target)) this.fokusfalle(e);
  };
  private readonly onFocusin = (e: FocusEvent): void => {
    // Fokus, der auf anderem Weg (Zeiger, Skript, Browser) außerhalb landet, geht an die Auswahl zurück.
    if (this.sichtbar && e.target instanceof Node && !this.bereich.contains(e.target) && !this.imFensterDarueber(e.target)) this.start.focus({ preventScroll: true });
  };
  /** KS-1: Die Figurenauswahl liegt beim Neubeginn über der Weltenauswahl und verwaltet ihren Fokus selbst. */
  private imFensterDarueber(ziel: EventTarget | null): boolean {
    return ziel instanceof Element && !this.root.contains(ziel) && ziel.closest('[aria-modal="true"]') !== null;
  }

  /** `onWelt`: eine wählbare Welt wurde gewählt (Maus, Touch, Enter oder Leertaste). */
  constructor(
    private readonly root: HTMLElement,
    onWelt: (welt: WeltId) => void,
    /** SP-2: Fortschritt der Sitzung für „Spielstand laden“; ohne Angabe entfällt der Bereich. */
    private readonly fortschritt: ProgressStore | null = null,
    /** AR-S01: Ein Code hat den Fortschritt ersetzt; eine laufende Welt gehört noch zum alten Stand. */
    private readonly onGeladen: () => void = () => {},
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
            ${tonSchalter('wa', 'wa-laden-knopf')}
            <form class="wa-laden-form" id="wa-laden-form" data-testid="wa-laden-form" hidden>
              <label class="wa-sr" for="wa-laden-eingabe">Spielstandscode</label>
              <input id="wa-laden-eingabe" class="wa-laden-eingabe" data-testid="wa-laden-eingabe" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="GMA-XXXX-XXXX-XXXX-XXXX-XXXX" />
              <button type="submit" class="wa-laden-ok" data-testid="wa-laden-ok">Laden</button>
              <p class="wa-laden-status" data-testid="wa-laden-status" role="status"></p>
            </form>
          </div>` : ''}
          ${rechtslinks('wa')}
        </div>
      </section>`;
    this.bereich = root.querySelector<HTMLElement>('.weltenauswahl')!;
    this.start = root.querySelector<HTMLButtonElement>('[data-testid="welt-1"]')!;
    for (const w of WELTEN) {
      if (w.stand === 'arbeit') continue;
      const knopf = root.querySelector<HTMLButtonElement>(`[data-testid="${w.id}"]`)!;
      const klick = (): void => {
        if (!this.sichtbar) return;
        this.start = knopf;
        onWelt(w.welt);
      };
      knopf.addEventListener('click', klick);
      this.aufraeumen.push(() => knopf.removeEventListener('click', klick));
    }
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
      if (!form.hidden) {
        this.ladenSchliessen();
        return;
      }
      form.hidden = false;
      knopf.setAttribute('aria-expanded', 'true');
      eingabe.focus({ preventScroll: true });
    };
    /** BA-3: Art der Meldung über Symbol und Rahmen (CSS), nicht nur über den Text; ein falscher Code markiert das Eingabefeld. */
    const melden = (text: string, art: '' | 'fehler' | 'frage' | 'ok'): void => {
      status.textContent = text;
      status.dataset['art'] = art;
      eingabe.setAttribute('aria-invalid', String(art === 'fehler'));
    };
    const absenden = (e: Event): void => {
      e.preventDefault();
      const r = decodeProgress(eingabe.value);
      if (!r.ok) {
        melden(r.message, 'fehler');
        this.bestaetigung = null;
        return;
      }
      const bestaetigt = this.bestaetigung?.code === eingabe.value && this.bestaetigung.stand === store.state;
      if (store.unsaved && !bestaetigt) {
        this.bestaetigung = { code: eingabe.value, stand: store.state };
        melden('Dein aktueller Fortschritt ist noch nicht gesichert und wird ersetzt. Tippe zum Bestätigen noch einmal auf „Laden“.', 'frage');
        return;
      }
      this.bestaetigung = null;
      store.replace(r.state);
      this.lehrkraefteAktualisieren();
      this.onGeladen();
      const rang = rankFor(r.state.xp);
      const weitere = BLOCK_WELTEN.filter((w) => weltBegonnen(r.state, w));
      const sterne = [...weitere, 'zahlenheim' as const].reduce((n, w) => n + starCount(r.state, w), 0);
      melden(`Spielstand geladen: Rang ${rang.nummer} „${rang.titel}“, ${r.state.xp} XP, ${sterne} von ${WELT_LISTEN.zahlenheim.teachers.length * 3 + weitere.reduce((n, w) => n + WELT_LISTEN[w].teachers.length * 3, 0)} Sternen. Wähle jetzt deine Welt.`, 'ok');
    };
    const eingabeGeaendert = (): void => {
      if (this.bestaetigung) melden('', '');
      this.bestaetigung = null;
    };
    knopf.addEventListener('click', umschalten);
    form.addEventListener('submit', absenden);
    eingabe.addEventListener('input', eingabeGeaendert);
    this.aufraeumen.push(
      () => knopf.removeEventListener('click', umschalten),
      () => form.removeEventListener('submit', absenden),
      () => eingabe.removeEventListener('input', eingabeGeaendert),
    );
  }

  /** LP-2: gefundene Lehrkräfte farbig, noch unbekannte grau; der Stand folgt dem Fortschritt der Sitzung. */
  private lehrkraefteAktualisieren(): void {
    const stand = this.fortschritt?.state;
    if (!stand) return;
    for (const w of WELTEN) {
      const knopf = this.root.querySelector<HTMLElement>(`[data-testid="${w.id}"]`)!;
      const reihe = knopf.querySelector<HTMLElement>('[data-testid="wa-lehrkraefte"]');
      if (!reihe) continue;
      const { teachers } = WELT_LISTEN[w.welt];
      const gefunden = teachers.filter((id) => stand.teachers[id].found);
      for (const id of teachers) reihe.querySelector<HTMLElement>(`[data-lehrkraft="${id}"]`)!.dataset['gefunden'] = stand.teachers[id].found ? 'ja' : 'nein';
      reihe.querySelector('.wa-lehrkraefte-text')!.textContent = lehrkraftText(gefunden.length, teachers.length);
      knopf.setAttribute('aria-label', `${kartenName(w)}. ${lehrkraftText(gefunden.length, teachers.length)}`);
    }
  }

  /** Schließt das Formular; Bestätigung und Meldung verfallen, der eingegebene Code bleibt stehen. */
  private ladenSchliessen(): void {
    this.bestaetigung = null;
    const form = this.root.querySelector<HTMLFormElement>('[data-testid="wa-laden-form"]');
    if (!form) return;
    form.hidden = true;
    this.root.querySelector('[data-testid="wa-laden-knopf"]')!.setAttribute('aria-expanded', 'false');
    const status = this.root.querySelector<HTMLElement>('[data-testid="wa-laden-status"]')!;
    status.textContent = '';
    status.dataset['art'] = '';
    this.root.querySelector('[data-testid="wa-laden-eingabe"]')!.setAttribute('aria-invalid', 'false');
  }

  get sichtbar(): boolean {
    return !this.zerstoert && !this.root.hidden;
  }

  /**
   * Zeigt die Auswahl modal und setzt den Fokus auf die zuletzt gewählte Welt, anfangs Welt 1 (Tastaturbedienung). Spielwelt und HUD sind währenddessen
   * `inert` (weder fokussierbar noch bedienbar); Tab und Shift+Tab bleiben in der Auswahl (GRAFIK-06.1).
   */
  zeigen(): void {
    if (this.zerstoert) return;
    if (this.root.hidden) this.hintergrundSperren(true);
    this.lehrkraefteAktualisieren();
    this.root.hidden = false;
    this.start.focus({ preventScroll: true });
  }

  verbergen(): void {
    if (this.zerstoert) return;
    if (this.bereich.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
    this.ladenSchliessen();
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
    for (const f of this.aufraeumen.splice(0)) f();
    document.removeEventListener('keydown', this.onKeydown, true);
    document.removeEventListener('focusin', this.onFocusin, true);
    this.hintergrundSperren(false);
    this.root.replaceChildren();
    this.root.hidden = true;
  }
}

const lehrkraftText = (gefunden: number, gesamt: number): string => `${gefunden} von ${gesamt} Lehrkräften gefunden`;

/**
 * LP-2 (vorher WA-1 nur für Zahlenheim): Porträts der Lehrkräfte dieser Welt, gleiche Bilder wie im Dialog. Zuerst sind
 * alle grau; `lehrkraefteAktualisieren` setzt den Stand. Die Bilder sind dekorativ, die Zahl steht auch im aria-label.
 */
function lehrkraftReihe(welt: WeltId): string {
  const { teachers } = WELT_LISTEN[welt];
  const bilder = teachers
    .map((id) => `<img class="wa-portraet" data-lehrkraft="${id}" data-gefunden="nein" src="${portraitFor(id) ?? ''}" alt="" width="32" height="32" draggable="false" />`)
    .join('');
  return `<span class="wa-lehrkraefte" data-testid="wa-lehrkraefte" aria-hidden="true"><span class="wa-lehrkraefte-text">${lehrkraftText(0, teachers.length)}</span><span class="wa-portraets">${bilder}</span></span>`;
}

const STATUS: Readonly<Record<WeltEintrag['stand'], { text: string; klasse: string }>> = {
  spielbar: { text: 'Spielen', klasse: 'wa-status-spielen' },
  begehbar: { text: 'Erkunden', klasse: 'wa-status-spielen' },
  arbeit: { text: 'In Arbeit', klasse: 'wa-status-arbeit' },
};

const kartenName = (w: WeltEintrag): string => `Welt ${w.nummer}: ${w.umfang}. ${w.stand === 'begehbar' ? 'Erkunden, noch ohne Aufträge' : STATUS[w.stand].text}`;

export function karte(w: WeltEintrag): string {
  const offen = w.stand !== 'arbeit';
  const { text, klasse } = STATUS[w.stand];
  const zusatz = w.stand === 'begehbar' ? '<span class="wa-karte-ort">noch ohne Aufträge</span>' : '';
  // Platzhalter sind deaktivierte Schaltflächen: sichtbar und vorlesbar, aber nicht auswählbar (keine Sperrlogik).
  return `
            <li class="wa-eintrag">
              <button type="button" class="wa-karte${offen ? '' : ' wa-karte-platzhalter'}" data-testid="${w.id}"
                ${offen ? '' : 'disabled aria-disabled="true"'} aria-label="${kartenName(w)}">
                <span class="wa-bild wa-bild-${w.nummer}" aria-hidden="true"></span>
                <span class="wa-text">
                  <span class="wa-nummer">Welt ${w.nummer}</span>
                  <span class="wa-umfang">${w.umfang}</span>
                  <span class="wa-karte-ort">${w.karte ?? 'noch nicht verfügbar'}</span>
                  ${zusatz}
                </span>
                ${w.stand === 'spielbar' ? lehrkraftReihe(w.welt) : ''}
                <span class="wa-status ${klasse}">${text}</span>
              </button>
            </li>`;
}
