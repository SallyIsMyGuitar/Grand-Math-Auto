/**
 * Abenteuerbuch (SP-4, GDD 9, docs/spiel/SPIELSYSTEM.md 6): Übersicht (Rang, XP, Fortschritt), Lehrkräfte, Orte, Karte (SP-5),
 * Auszeichnungen. Öffnen und Schließen sowie Pause, Eingabesperre und Fokusfalle übernimmt das HUD (ein Mechanismus).
 * Unentdecktes bleibt verborgen (N36, N78). Alle Texte werden als Text gesetzt, nie als HTML ausgewertet.
 */

import { BEGEBENHEITEN_JE_WELT } from '../leben/begebenheiten';
import { getTeacher } from '../characters';
import {
  hasMasterBadge,
  meisterAnzahl,
  meisterFortschritt,
  meisterZiel,
  nextRank,
  RANKS,
  rankFor,
  specialUnlocked,
  starCount,
  WELTEN_MIT_SPEZIALMISSIONEN,
  WELT_LISTEN,
  personVon,
  weltBegonnen,
  type ProgressState,
  type TeacherId,
} from '../progress';
import { LEHRKRAFT_HINWEISE, LEHRKRAFT_SPEZIALGEBIETE, ORT_BESCHREIBUNGEN, ORT_NAMEN } from '../progress/texte';
import { portraitFor } from './portraits';
import { spezialmissionen } from '../missions/spezialKatalog';
import { spezialmissionenWelten } from '../missions/spezialWelten';
import { geschichten } from '../missions/geschichten';
import { BELOHNUNG_AB_XP, BELOHNUNG_TITEL,  MEDAILLE_NAME, belohnungFrei, medailleVon } from '../progress';
import { SPIELE_JE_WELT } from '../belohnung/katalog';
import { WELT_IDS, WELT_NAMEN, type WeltId } from '../world/welten';

export type BuchReiter = 'uebersicht' | 'lehrkraefte' | 'orte' | 'karte' | 'auszeichnungen';

const REITER: readonly { id: BuchReiter; titel: string }[] = [
  { id: 'uebersicht', titel: 'Übersicht' },
  { id: 'lehrkraefte', titel: 'Lehrkräfte' },
  { id: 'orte', titel: 'Orte' },
  { id: 'karte', titel: 'Karte' },
  { id: 'auszeichnungen', titel: 'Auszeichnungen' },
];

/** Zeichenfläche der Entdeckerkarte (SP-5); ohne Angabe zeigt der Reiter einen Hinweis. */
export interface KartenZeichner {
  readonly legende: string;
  /** Name der dargestellten Welt (Bildschirmleser). */
  readonly weltName: string;
  zeichnen(canvas: HTMLCanvasElement, state: ProgressState): void;
}

type Kinder = (Node | string | null | false)[];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, ...kinder: Kinder): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else e.setAttribute(k, v);
  }
  for (const k of kinder) if (k !== null && k !== false) e.append(k);
  return e;
}

export class Abenteuerbuch {
  readonly root: HTMLElement;
  private readonly tabs = new Map<BuchReiter, HTMLButtonElement>();
  private readonly inhalt: HTMLElement;
  private readonly schliessen: HTMLButtonElement;
  private aktiv: BuchReiter = 'uebersicht';
  private state: ProgressState | null = null;
  /** W-E8: gewählter Weltreiter je Person. */
  private readonly personWelt = new Map<string, WeltId>();

  constructor(
    parent: HTMLElement,
    private readonly ortNamen: ReadonlyMap<string, string>,
    onSchliessen: () => void,
    private readonly karte: KartenZeichner | null = null,
  ) {
    this.root = el('div', { class: 'menu-overlay buch-overlay', 'data-testid': 'buch' });
    this.root.hidden = true;
    const liste = el('div', { class: 'buch-reiter', role: 'tablist', 'aria-label': 'Bereiche des Abenteuerbuchs' });
    for (const r of REITER) {
      const b = el('button', { type: 'button', class: 'buch-tab', role: 'tab', 'data-testid': `buch-tab-${r.id}`, 'aria-controls': 'buch-inhalt', text: r.titel });
      b.addEventListener('click', () => this.zeige(r.id, true));
      this.tabs.set(r.id, b);
      liste.append(b);
    }
    liste.addEventListener('keydown', (e) => {
      const schritt = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!schritt) return;
      e.preventDefault();
      e.stopPropagation();
      const i = REITER.findIndex((r) => r.id === this.aktiv);
      this.zeige(REITER[(i + schritt + REITER.length) % REITER.length]!.id, true);
    });
    this.inhalt = el('div', { class: 'buch-inhalt', id: 'buch-inhalt', role: 'tabpanel', 'data-testid': 'buch-inhalt', tabindex: '0' });
    this.schliessen = el('button', { type: 'button', class: 'menu-resume buch-schliessen', 'data-testid': 'buch-schliessen', text: 'Buch schließen' });
    this.schliessen.addEventListener('click', onSchliessen);
    const panel = el(
      'div',
      { class: 'menu-panel buch-panel', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'buch-titel' },
      el('h2', { id: 'buch-titel', text: 'Abenteuerbuch' }),
      liste,
      this.inhalt,
      this.schliessen,
    );
    this.root.append(panel);
    parent.append(this.root);
  }

  /** Erstes Fokusziel beim Öffnen (aktiver Reiter). */
  get fokusZiel(): HTMLElement {
    return this.tabs.get(this.aktiv)!;
  }

  get aktiverReiter(): BuchReiter {
    return this.aktiv;
  }

  /** Neu aufbauen mit dem aktuellen Fortschritt (vor jedem Öffnen). */
  aktualisieren(state: ProgressState): void {
    this.state = state;
    this.zeige(this.aktiv, false);
  }

  zeige(reiter: BuchReiter, fokus: boolean): void {
    this.aktiv = reiter;
    for (const [id, b] of this.tabs) {
      const an = id === reiter;
      b.setAttribute('aria-selected', String(an));
      b.tabIndex = an ? 0 : -1;
      if (an && fokus) b.focus({ preventScroll: true });
    }
    const s = this.state;
    if (!s) return;
    this.inhalt.dataset['reiter'] = reiter;
    this.inhalt.replaceChildren(
      ...(reiter === 'uebersicht'
        ? this.uebersicht(s)
        : reiter === 'lehrkraefte'
          ? this.lehrkraefte(s)
          : reiter === 'orte'
            ? this.orte(s)
            : reiter === 'karte'
              ? this.kartenansicht(s)
              : this.auszeichnungen(s)),
    );
  }

  /** Welten im Buch: Zahlenheim, die aktuelle Welt und jede schon begonnene; andere bleiben verborgen (N36). */
  private welten(s: ProgressState): WeltId[] {
    return WELT_IDS.filter((w) => w === 'zahlenheim' || WELT_NAMEN[w] === this.karte?.weltName || weltBegonnen(s, w));
  }

  private uebersicht(s: ProgressState): Node[] {
    const rang = rankFor(s.xp);
    const naechster = nextRank(s.xp);
    const anteil = naechster ? (s.xp - rang.abXp) / (naechster.abXp - rang.abXp) : 1;
    const balken = el('div', { class: 'buch-balken', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.floor(anteil * 100)), 'aria-label': 'Fortschritt bis zum nächsten Rang' }, el('div', { class: 'buch-balken-fuellung' }));
    (balken.firstChild as HTMLElement).style.width = `${Math.round(anteil * 100)}%`;
    return [
      el('p', { class: 'buch-rang', 'data-testid': 'buch-rang', text: `Rang ${rang.nummer}: ${rang.titel}` }),
      el('p', { 'data-testid': 'buch-xp', text: naechster ? `${s.xp} XP · noch ${naechster.abXp - s.xp} XP bis „${naechster.titel}“` : `${s.xp} XP · höchster Rang erreicht` }),
      balken,
      ...this.welten(s).flatMap((w) => this.weltStand(s, w)),
    ];
  }

  /** Stand einer Welt; Zeilen ohne Inhalte (Welt noch im Bau) entfallen. */
  private weltStand(s: ProgressState, w: WeltId): Node[] {
    const { teachers, specialPlaces, discoveryPlaces } = WELT_LISTEN[w];
    if (teachers.length === 0) return [];
    const zeile = (titel: string, ist: number, soll: number): HTMLElement | false => soll > 0 && el('li', { text: `${titel}: ${ist} von ${soll}` });
    const gefunden = (orte: readonly string[]): number => orte.filter((p) => s.places.includes(p)).length;
    return [
      el('h3', { text: WELT_NAMEN[w] }),
      el(
        'ul',
        { class: 'buch-zahlen', 'data-testid': w === 'zahlenheim' ? 'buch-zahlen' : `buch-zahlen-${w}` },
        zeile('Lehrkräfte gefunden', teachers.filter((id) => s.teachers[id].found).length, teachers.length),
        zeile('Sterne', starCount(s, w), teachers.length * 3),
        WELTEN_MIT_SPEZIALMISSIONEN.includes(w) && zeile('Spezialmissionen', teachers.filter((id) => s.teachers[id].special).length, teachers.length),
        zeile('Besondere Orte', gefunden(specialPlaces), specialPlaces.length),
        zeile('Weitere Entdeckungen', gefunden(discoveryPlaces), discoveryPlaces.length),
      ),
    ];
  }

  /** W-E8: ein Eintrag je Person; wer in mehreren Welten auftritt, hat darin einen Reiter je Welt. */
  private lehrkraefte(s: ProgressState): Node[] {
    const liste = el('ul', { class: 'buch-liste', 'data-testid': 'buch-lehrkraefte' });
    const personen = new Map<string, { welt: WeltId; id: TeacherId }[]>();
    for (const welt of this.welten(s)) {
      for (const id of WELT_LISTEN[welt].teachers) {
        const person = personVon(id);
        personen.set(person, [...(personen.get(person) ?? []), { welt, id }]);
      }
    }
    for (const [person, auftritte] of personen) liste.append(this.person(s, person, auftritte));
    return [liste];
  }

  private person(s: ProgressState, person: string, auftritte: readonly { welt: WeltId; id: TeacherId }[]): HTMLElement {
    const aktuell = WELT_IDS.find((w) => WELT_NAMEN[w] === this.karte?.weltName);
    const gewaehlt = this.personWelt.get(person) ?? aktuell;
    const { welt, id } = auftritte.find((a) => a.welt === gewaehlt) ?? auftritte[0]!;
    const bekannt = auftritte.some((a) => s.teachers[a.id].found);
    const t = s.teachers[id];
    const eintrag = el('li', { class: `buch-eintrag${t.found ? '' : ' buch-unbekannt'}`, 'data-testid': `buch-lehrkraft-${person}`, 'data-entdeckt': t.found ? 'ja' : 'nein', 'data-welt': welt });
    const text = el('div', { class: 'buch-text' });
    if (bekannt) {
      const name = getTeacher(id)?.displayName ?? id;
      const bild = portraitFor(id);
      eintrag.append(bild ? el('img', { class: 'buch-portraet', src: bild, alt: `Porträt: ${name}`, width: '64', height: '64' }) : el('div', { class: 'buch-silhouette', 'aria-hidden': 'true', text: name.split(' ').pop()!.slice(0, 1) }));
      text.append(el('p', { class: 'buch-name', text: name }));
    } else {
      eintrag.append(el('div', { class: 'buch-silhouette', 'aria-hidden': 'true', text: '?' }));
      text.append(el('p', { class: 'buch-name', text: 'Unbekannte Lehrkraft' }));
    }
    if (auftritte.length > 1) {
      const wahl = el('div', { class: 'buch-weltreiter', role: 'group', 'aria-label': 'Welt wählen' });
      for (const a of auftritte) {
        const b = el('button', { type: 'button', class: 'buch-tab', 'aria-pressed': String(a.id === id), 'data-testid': `buch-welt-${a.id}`, text: WELT_NAMEN[a.welt] });
        b.addEventListener('click', () => {
          this.personWelt.set(person, a.welt);
          const neu = this.person(s, person, auftritte);
          eintrag.replaceWith(neu);
          neu.querySelector<HTMLButtonElement>(`[data-testid="buch-welt-${a.id}"]`)?.focus({ preventScroll: true });
        });
        wahl.append(b);
      }
      text.append(wahl);
    }
    if (!t.found) {
      text.append(el('p', { class: 'buch-hinweis', text: LEHRKRAFT_HINWEISE[id] }));
    } else {
      text.append(
        el('p', { text: LEHRKRAFT_SPEZIALGEBIETE[id] }),
        el('p', { 'aria-label': `Sterne: ${t.stars.filter(Boolean).length} von 3`, text: `Sterne: ${t.stars.map((x) => (x ? '★' : '☆')).join(' ')}` }),
      );
      const titel = spezialVon(id)?.titel;
      if (titel) {
        const stand = t.special ? 'abgeschlossen' : specialUnlocked(s, id) ? 'freigeschaltet' : 'noch gesperrt (erster Stern nötig)';
        text.append(el('p', { text: `Spezialmission „${titel}“: ${stand}` }), ...rueckblick(id, t.special));
        const g = t.special ? geschichten.find((x) => x.lehrkraft === id && x.offered) : undefined;
        if (g) {
          const erledigt = !!s.geschichten?.includes(g.geschichte!);
          text.append(el('p', { 'data-testid': `buch-geschichte-${g.geschichte}`, text: `Geschichte „${g.titel}“: ${erledigt ? 'abgeschlossen' : 'wartet auf dich'}` }));
          if (erledigt) text.append(el('p', { class: 'buch-rueckblick', text: g.rueckblick! }));
        }
      }
    }
    eintrag.append(text);
    return eintrag;
  }

  private orte(s: ProgressState): Node[] {
    const gruppe = (titel: string, ids: readonly string[]): Node[] => {
      const liste = el('ul', { class: 'buch-liste' });
      for (const id of ids) {
        const gefunden = s.places.includes(id);
        liste.append(
          el(
            'li',
            { class: `buch-eintrag${gefunden ? '' : ' buch-unbekannt'}`, 'data-testid': `buch-ort-${id}`, 'data-entdeckt': gefunden ? 'ja' : 'nein' },
            el(
              'div',
              { class: 'buch-text' },
              el('p', { class: 'buch-name', text: gefunden ? (this.ortNamen.get(id) ?? ORT_NAMEN[id] ?? id) : '???' }),
              el('p', { class: 'buch-hinweis', text: gefunden ? (ORT_BESCHREIBUNGEN[id] ?? '') : 'Noch nicht entdeckt.' }),
            ),
          ),
        );
      }
      return [el('h3', { text: titel }), liste];
    };
    const welten = this.welten(s).filter((w) => WELT_LISTEN[w].specialPlaces.length + WELT_LISTEN[w].discoveryPlaces.length > 0);
    return welten.flatMap((w) => [
      ...(welten.length > 1 ? [el('p', { class: 'buch-hinweis', text: `Orte in ${WELT_NAMEN[w]}` })] : []),
      ...gruppe('Besondere Orte', WELT_LISTEN[w].specialPlaces),
      ...gruppe('Weitere Entdeckungen', WELT_LISTEN[w].discoveryPlaces),
    ]);
  }

  private kartenansicht(s: ProgressState): Node[] {
    if (!this.karte) return [el('p', { text: 'Die Entdeckerkarte folgt.' })];
    const canvas = el('canvas', { class: 'buch-karte', 'data-testid': 'buch-karte', role: 'img', 'aria-label': `Entdeckerkarte von ${this.karte.weltName} mit deiner Position und deinen Entdeckungen` });
    this.karte.zeichnen(canvas, s);
    return [canvas, el('p', { class: 'buch-legende', 'data-testid': 'buch-legende', text: this.karte.legende })];
  }

  /** SP-8, MB-1: Meisterabzeichen einer Welt mit den vier Bedingungen einzeln (N26, N41, K-Q). */
  private meister(s: ProgressState, w: WeltId): Node[] {
    const ist = meisterFortschritt(s, w);
    const soll = meisterZiel(w);
    const erreicht = hasMasterBadge(s, w);
    const id = w === 'zahlenheim' ? 'buch-meister' : `buch-meister-${w}`;
    const bedingung = (titel: string, k: keyof typeof soll): HTMLElement =>
      el('li', { 'data-erfuellt': ist[k] >= soll[k] ? 'ja' : 'nein', text: `${ist[k] >= soll[k] ? '✓' : '○'} ${titel}: ${ist[k]} von ${soll[k]}` });
    return [
      el('p', { 'data-testid': id, 'data-erreicht': erreicht ? 'ja' : 'nein', text: erreicht ? `★ Meisterabzeichen ${WELT_NAMEN[w]}: erreicht!` : `○ Meisterabzeichen ${WELT_NAMEN[w]}: noch nicht erreicht` }),
      el(
        'ul',
        { class: 'buch-zahlen', 'data-testid': `${id}-bedingungen` },
        bedingung('Lehrkräfte gefunden', 'lehrkraefte'),
        bedingung('Sterne', 'sterne'),
        bedingung('Spezialmissionen', 'spezialmissionen'),
        bedingung('Besondere Orte', 'besondereOrte'),
      ),
    ];
  }

  private begebenheiten(s: ProgressState): Node[] {
    const welten = this.welten(s);
    const alle = welten.flatMap((w) => BEGEBENHEITEN_JE_WELT[w].map((b) => ({ w, b })));
    const erlebt = alle.filter(({ b }) => (s.begebenheiten ?? []).includes(b.id));
    const offen = alle.length - erlebt.length;
    return [
      el('h3', { 'data-testid': 'buch-begebenheiten-titel', text: `Begebenheiten · ${erlebt.length} von ${alle.length}` }),
      el('ul', { class: 'buch-zahlen', 'data-testid': 'buch-begebenheiten' },
        ...erlebt.map(({ w, b }) => el('li', { 'data-begebenheit': b.id, text: `★ ${b.titel} (${b.person.name}${welten.length > 1 ? `, ${WELT_NAMEN[w]}` : ''})` })),
        ...(offen > 0 ? [el('li', { 'data-testid': 'buch-begebenheiten-offen', text: `○ Noch ${offen} warten auf dich: Achte auf Leute mit einem gelben Ausrufezeichen.` })] : []),
      ),
    ];
  }

  private auszeichnungen(s: ProgressState): Node[] {
    const rang = rankFor(s.xp);
    const raenge = el('ol', { class: 'buch-raenge', 'data-testid': 'buch-raenge' });
    for (const r of RANKS) {
      const erreicht = r.nummer <= rang.nummer;
      raenge.append(el('li', { class: erreicht ? 'buch-erreicht' : 'buch-offen', 'data-erreicht': erreicht ? 'ja' : 'nein', text: `${erreicht ? '✓' : '○'} ${r.titel} · ab ${r.abXp} XP` }));
    }
    const abzeichen = meisterAnzahl(s);
    return [
      el('h3', { text: 'Ränge' }),
      raenge,
      el('h3', { text: 'Abzeichen' }),
      ...this.welten(s).flatMap((w) => this.meister(s, w)),
      el('p', {
        'data-testid': 'buch-gesamt',
        'data-erreicht': abzeichen === WELT_IDS.length ? 'ja' : 'nein',
        text: abzeichen === WELT_IDS.length ? '★ Gesamtauszeichnung: alle vier Meisterabzeichen erreicht!' : `○ Gesamtauszeichnung: ${abzeichen} von ${WELT_IDS.length} Meisterabzeichen`,
      }),
      el('h3', { text: 'Besondere Auszeichnungen' }),
      el('p', {
        'data-testid': 'buch-volltreffer',
        'data-erreicht': s.volltreffer ? 'ja' : 'nein',
        text: s.volltreffer ? '★ Volltreffer: Tor beim Fußballspiel geschossen' : '○ Volltreffer: Schieße beim Fußballspiel ein Tor.',
      }),
      // BE-4, IM-4: kleine Begebenheiten der sichtbaren Welten; noch nicht erlebte ohne Titel (Überraschung).
      ...this.begebenheiten(s),
      // BS-E1: Belohnungsspiele mit bester Medaille; gesperrte mit Freischaltgrenze.
      ...this.belohnungen(s),
    ];
  }

  /** Belohnungsspiele der sichtbaren Welten (BS-2), je Welt eine Liste. */
  private belohnungen(s: ProgressState): Node[] {
    const welten = this.welten(s).filter((w) => SPIELE_JE_WELT[w].length > 0);
    return welten.flatMap((w) => [
      el('h3', { text: welten.length > 1 ? `Belohnungsspiele ${WELT_NAMEN[w]}` : 'Belohnungsspiele' }),
      el('ul', { class: 'buch-zahlen', 'data-testid': w === 'zahlenheim' ? 'buch-belohnung' : `buch-belohnung-${w}` }, ...SPIELE_JE_WELT[w].map(({ id, ort }) => {
        const m = medailleVon(s, id);
        const frei = belohnungFrei(s.xp, id);
        const text = !frei
          ? `○ ${BELOHNUNG_TITEL[id]}: freigeschaltet ab Rang „${rankFor(BELOHNUNG_AB_XP[id]).titel}“`
          : `${m ? '★' : '○'} ${BELOHNUNG_TITEL[id]}: ${m ? MEDAILLE_NAME[m] : 'noch keine Medaille'} · Start: ${ort}`;
        return el('li', { 'data-spiel': id, 'data-medaille': String(m ?? 0), 'data-frei': frei ? 'ja' : 'nein', text });
      })),
    ]);
  }

  destroy(): void {
    this.root.remove();
  }
}

/** Spezialmission einer Lehrkraft, gleich in welcher Welt. */
const spezialVon = (id: string) => [...spezialmissionen, ...spezialmissionenWelten].find((m) => m.lehrkraft === id);

/** SG-1: Rückblick auf die Geschichte der Spezialmission, erst nach dem Abschluss. */
function rueckblick(id: string, erledigt: boolean): HTMLElement[] {
  const text = erledigt ? spezialVon(id)?.rueckblick : undefined;
  return text ? [el('p', { class: 'buch-rueckblick', 'data-testid': `buch-rueckblick-${id}`, text })] : [];
}
