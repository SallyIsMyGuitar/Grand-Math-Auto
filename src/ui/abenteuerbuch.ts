/**
 * Abenteuerbuch (SP-4, GDD 9, SPIELSYSTEM.md 6): Übersicht (Rang, XP, Fortschritt), Lehrkräfte, Orte, Karte (SP-5),
 * Auszeichnungen. Öffnen und Schließen sowie Pause, Eingabesperre und Fokusfalle übernimmt das HUD (ein Mechanismus).
 * Unentdecktes bleibt verborgen (N36, N78). Alle Texte werden als Text gesetzt, nie als HTML ausgewertet.
 */

import { BEGEBENHEITEN } from '../leben/begebenheiten';
import { getTeacher } from '../characters';
import {
  hasMasterBadge,
  MEISTER_ZIEL,
  meisterFortschritt,
  nextRank,
  RANKS,
  rankFor,
  specialUnlocked,
  starCount,
  ZAHLENHEIM_DISCOVERY_PLACES,
  ZAHLENHEIM_SPECIAL_PLACES,
  ZAHLENHEIM_TEACHERS,
  type ProgressState,
} from '../progress';
import { LEHRKRAFT_HINWEISE, LEHRKRAFT_SPEZIALGEBIETE, ORT_BESCHREIBUNGEN, SPEZIALMISSION_TITEL } from '../progress/texte';
import { portraitFor } from './portraits';
import { spezialmissionen } from '../missions/spezialKatalog';
import { BELOHNUNG_AB_XP, BELOHNUNG_TITEL, BELOHNUNGSSPIELE, MEDAILLE_NAME, belohnungFrei, medailleVon } from '../progress';
import { belohnungsspiel } from '../belohnung/katalog';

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

  private uebersicht(s: ProgressState): Node[] {
    const rang = rankFor(s.xp);
    const naechster = nextRank(s.xp);
    const anteil = naechster ? (s.xp - rang.abXp) / (naechster.abXp - rang.abXp) : 1;
    const balken = el('div', { class: 'buch-balken', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.floor(anteil * 100)), 'aria-label': 'Fortschritt bis zum nächsten Rang' }, el('div', { class: 'buch-balken-fuellung' }));
    (balken.firstChild as HTMLElement).style.width = `${Math.round(anteil * 100)}%`;
    const gefunden = ZAHLENHEIM_TEACHERS.filter((id) => s.teachers[id].found).length;
    const besondere = ZAHLENHEIM_SPECIAL_PLACES.filter((p) => s.places.includes(p)).length;
    const freiwillig = ZAHLENHEIM_DISCOVERY_PLACES.filter((p) => s.places.includes(p)).length;
    const spezial = ZAHLENHEIM_TEACHERS.filter((id) => s.teachers[id].special).length;
    return [
      el('p', { class: 'buch-rang', 'data-testid': 'buch-rang', text: `Rang ${rang.nummer}: ${rang.titel}` }),
      el('p', { 'data-testid': 'buch-xp', text: naechster ? `${s.xp} XP · noch ${naechster.abXp - s.xp} XP bis „${naechster.titel}“` : `${s.xp} XP · höchster Rang erreicht` }),
      balken,
      el('h3', { text: 'Zahlenheim' }),
      el(
        'ul',
        { class: 'buch-zahlen', 'data-testid': 'buch-zahlen' },
        el('li', { text: `Lehrkräfte gefunden: ${gefunden} von 8` }),
        el('li', { text: `Sterne: ${starCount(s)} von 24` }),
        el('li', { text: `Spezialmissionen: ${spezial} von 8` }),
        el('li', { text: `Besondere Orte: ${besondere} von 5` }),
        el('li', { text: `Weitere Entdeckungen: ${freiwillig} von 7` }),
      ),
    ];
  }

  private lehrkraefte(s: ProgressState): Node[] {
    const liste = el('ul', { class: 'buch-liste', 'data-testid': 'buch-lehrkraefte' });
    for (const id of ZAHLENHEIM_TEACHERS) {
      const t = s.teachers[id];
      if (!t.found) {
        liste.append(
          el(
            'li',
            { class: 'buch-eintrag buch-unbekannt', 'data-testid': `buch-lehrkraft-${id}`, 'data-entdeckt': 'nein' },
            el('div', { class: 'buch-silhouette', 'aria-hidden': 'true', text: '?' }),
            el('div', { class: 'buch-text' }, el('p', { class: 'buch-name', text: 'Unbekannte Lehrkraft' }), el('p', { class: 'buch-hinweis', text: LEHRKRAFT_HINWEISE[id] })),
          ),
        );
        continue;
      }
      const name = getTeacher(id)?.displayName ?? id;
      const bild = portraitFor(id);
      const sterne = t.stars.map((x) => (x ? '★' : '☆')).join(' ');
      const spezial = t.special ? 'abgeschlossen' : specialUnlocked(s, id) ? 'freigeschaltet' : 'noch gesperrt (erster Stern nötig)';
      const img = bild ? el('img', { class: 'buch-portraet', src: bild, alt: `Porträt: ${name}`, width: '64', height: '64' }) : el('div', { class: 'buch-silhouette', 'aria-hidden': 'true', text: name.slice(0, 1) });
      liste.append(
        el(
          'li',
          { class: 'buch-eintrag', 'data-testid': `buch-lehrkraft-${id}`, 'data-entdeckt': 'ja' },
          img,
          el(
            'div',
            { class: 'buch-text' },
            el('p', { class: 'buch-name', text: name }),
            el('p', { text: LEHRKRAFT_SPEZIALGEBIETE[id] }),
            el('p', { 'aria-label': `Sterne: ${t.stars.filter(Boolean).length} von 3`, text: `Sterne: ${sterne}` }),
            el('p', { text: `Spezialmission „${SPEZIALMISSION_TITEL[id]}“: ${spezial}` }),
            ...rueckblick(id, t.special),
          ),
        ),
      );
    }
    return [liste];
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
              el('p', { class: 'buch-name', text: gefunden ? (this.ortNamen.get(id) ?? id) : '???' }),
              el('p', { class: 'buch-hinweis', text: gefunden ? (ORT_BESCHREIBUNGEN[id] ?? '') : 'Noch nicht entdeckt.' }),
            ),
          ),
        );
      }
      return [el('h3', { text: titel }), liste];
    };
    return [...gruppe('Besondere Orte', ZAHLENHEIM_SPECIAL_PLACES), ...gruppe('Weitere Entdeckungen', ZAHLENHEIM_DISCOVERY_PLACES)];
  }

  private kartenansicht(s: ProgressState): Node[] {
    if (!this.karte) return [el('p', { text: 'Die Entdeckerkarte folgt.' })];
    const canvas = el('canvas', { class: 'buch-karte', 'data-testid': 'buch-karte', role: 'img', 'aria-label': `Entdeckerkarte von ${this.karte.weltName} mit deiner Position und deinen Entdeckungen` });
    this.karte.zeichnen(canvas, s);
    return [canvas, el('p', { class: 'buch-legende', 'data-testid': 'buch-legende', text: this.karte.legende })];
  }

  private auszeichnungen(s: ProgressState): Node[] {
    const rang = rankFor(s.xp);
    const raenge = el('ol', { class: 'buch-raenge', 'data-testid': 'buch-raenge' });
    for (const r of RANKS) {
      const erreicht = r.nummer <= rang.nummer;
      raenge.append(el('li', { class: erreicht ? 'buch-erreicht' : 'buch-offen', 'data-erreicht': erreicht ? 'ja' : 'nein', text: `${erreicht ? '✓' : '○'} ${r.titel} · ab ${r.abXp} XP` }));
    }
    const meister = hasMasterBadge(s);
    // SP-8: die vier Bedingungen einzeln mit Stand (N26, N41, K-Q).
    const f = meisterFortschritt(s);
    const bedingung = (titel: string, ist: number, soll: number): HTMLElement =>
      el('li', { 'data-erfuellt': ist >= soll ? 'ja' : 'nein', text: `${ist >= soll ? '✓' : '○'} ${titel}: ${ist} von ${soll}` });
    return [
      el('h3', { text: 'Ränge' }),
      raenge,
      el('h3', { text: 'Abzeichen' }),
      el('p', { 'data-testid': 'buch-meister', 'data-erreicht': meister ? 'ja' : 'nein', text: meister ? '★ Meisterabzeichen Zahlenheim: erreicht!' : '○ Meisterabzeichen Zahlenheim: noch nicht erreicht' }),
      el(
        'ul',
        { class: 'buch-zahlen', 'data-testid': 'buch-meister-bedingungen' },
        bedingung('Lehrkräfte gefunden', f.lehrkraefte, MEISTER_ZIEL.lehrkraefte),
        bedingung('Sterne', f.sterne, MEISTER_ZIEL.sterne),
        bedingung('Spezialmissionen', f.spezialmissionen, MEISTER_ZIEL.spezialmissionen),
        bedingung('Besondere Orte', f.besondereOrte, MEISTER_ZIEL.besondereOrte),
      ),
      el('p', { 'data-testid': 'buch-gesamt', text: '○ Gesamtauszeichnung: alle vier Meisterabzeichen (weitere Welten folgen)' }),
      el('h3', { text: 'Besondere Auszeichnungen' }),
      el('p', {
        'data-testid': 'buch-volltreffer',
        'data-erreicht': s.volltreffer ? 'ja' : 'nein',
        text: s.volltreffer ? '★ Volltreffer: Tor beim Fußballspiel geschossen' : '○ Volltreffer: Schieße beim Fußballspiel ein Tor.',
      }),
      // BE-4: kleine Begebenheiten; noch nicht erlebte ohne Titel (Überraschung).
      el('h3', { 'data-testid': 'buch-begebenheiten-titel', text: `Begebenheiten · ${(s.begebenheiten ?? []).length} von ${BEGEBENHEITEN.length}` }),
      el('ul', { class: 'buch-zahlen', 'data-testid': 'buch-begebenheiten' },
        ...BEGEBENHEITEN.filter((b) => (s.begebenheiten ?? []).includes(b.id)).map((b) => el('li', { 'data-begebenheit': b.id, text: `★ ${b.titel} (${b.person.name})` })),
        ...((s.begebenheiten ?? []).length < BEGEBENHEITEN.length
          ? [el('li', { 'data-testid': 'buch-begebenheiten-offen', text: `○ Noch ${BEGEBENHEITEN.length - (s.begebenheiten ?? []).length} warten auf dich: Achte auf Leute mit einem gelben Ausrufezeichen.` })]
          : []),
      ),
      // BS-E1: Belohnungsspiele mit bester Medaille; gesperrte mit Freischaltgrenze.
      el('h3', { text: 'Belohnungsspiele' }),
      el('ul', { class: 'buch-zahlen', 'data-testid': 'buch-belohnung' }, ...BELOHNUNGSSPIELE.map((id) => {
        const m = medailleVon(s, id);
        const frei = belohnungFrei(s.xp, id);
        const text = !frei
          ? `○ ${BELOHNUNG_TITEL[id]}: freigeschaltet ab Rang „${rankFor(BELOHNUNG_AB_XP[id]).titel}“`
          : `${m ? '★' : '○'} ${BELOHNUNG_TITEL[id]}: ${m ? MEDAILLE_NAME[m] : 'noch keine Medaille'} · Start: ${belohnungsspiel(id)?.ort ?? ''}`;
        return el('li', { 'data-spiel': id, 'data-medaille': String(m ?? 0), 'data-frei': frei ? 'ja' : 'nein', text });
      })),
    ];
  }

  destroy(): void {
    this.root.remove();
  }
}

/** SG-1: Rückblick auf die Geschichte der Spezialmission, erst nach dem Abschluss. */
function rueckblick(id: string, erledigt: boolean): HTMLElement[] {
  const text = erledigt ? spezialmissionen.find((m) => m.lehrkraft === id)?.rueckblick : undefined;
  return text ? [el('p', { class: 'buch-rueckblick', 'data-testid': `buch-rueckblick-${id}`, text })] : [];
}
