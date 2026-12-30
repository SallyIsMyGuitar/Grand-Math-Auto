/**
 * Kurze Einblendungen (SP-3, N82, docs/spiel/SPIELSYSTEM.md 5): neue Orte, Sterne, Rangaufstiege, Freischaltungen, Abzeichen,
 * Tore der Spielfigur beim Fußballspiel, freigeschaltete Belohnungsspiele (BS-E1).
 * Oben mittig, 3 bis 8 s je nach Textlänge, `role="status"`, ohne Pause und ohne Fokus. Während ein Overlay offen ist (Pause), wird nichts
 * gezeigt; die Meldungen warten und erscheinen danach nacheinander.
 */

import { getTeacher } from '../characters';
import { BELOHNUNG_TITEL, type ProgressEvent } from '../progress';
import { BELOHNUNGSSPIEL_KATALOG, type Belohnungsspiel } from '../belohnung/katalog';
import { WELT_NAMEN } from '../world/welten';
import { ALLE_BEGEBENHEITEN, BEGEBENHEIT_XP } from '../leben/begebenheiten';

export const EINBLENDUNG_DAUER_MS = 3000;
/** BA-4: Längere Texte bleiben länger stehen (Lesetempo jüngerer Kinder, rund 17 Zeichen je Sekunde), höchstens 8 Sekunden. */
export function einblendungDauer(e: Pick<Einblendung, 'text' | 'zusatz' | 'rang'>): number {
  return Math.min(8000, Math.max(e.rang === undefined ? EINBLENDUNG_DAUER_MS : RANG_DAUER_MS, 300 + (e.text.length + (e.zusatz?.length ?? 0)) * 60));
}
export const SICHERN_HINWEIS = 'Spielstand im Menü sichern';

export interface Einblendung {
  readonly text: string;
  /** Zusatzzeile, z. B. die Erinnerung an den Spielstandscode (N88). */
  readonly zusatz?: string;
  /**
   * ZW-E1: Gruppe; eine neue Meldung derselben Gruppe verdrängt noch wartende ältere (z. B. veraltete Missionsschritte, die
   * sich während der Aufgaben angesammelt haben).
   */
  readonly gruppe?: string;
  /** P5: Nummer eines neu erreichten Rangs. Diese Meldung ist hervorgehoben und steht vor allen anderen wartenden. */
  readonly rang?: number;
}

/** P5: Mindestdauer eines Rangaufstiegs. */
export const RANG_DAUER_MS = 5000;

/** P5: Reiht Meldungen ein (`vorn`: vor allen wartenden); ein neuer Rang kommt immer zuerst. Sonst bleibt die Reihenfolge. */
export function einreihen(wartend: readonly Einblendung[], neu: readonly Einblendung[], vorn = false): Einblendung[] {
  const alle = vorn ? [...neu, ...wartend] : [...wartend, ...neu];
  return [...alle.filter((e) => e.rang !== undefined), ...alle.filter((e) => e.rang === undefined)];
}

/** P5: Rangabzeichen mit Nummer wie im Statusblock (nur Schmuck, der Text nennt den Rang). */
export function rangAbzeichen(nummer: number): HTMLElement {
  const el = document.createElement('span');
  el.className = 'rang-abzeichen';
  el.setAttribute('aria-hidden', 'true');
  el.textContent = String(nummer);
  return el;
}

const lehrkraft = (id: string): string => getTeacher(id)?.displayName ?? id;

/**
 * Texte zu Fortschrittsereignissen. `ortName` löst Orts-IDs in Namen auf. `spiele`: Belohnungsspiele der aktuellen Welt; nur deren
 * Freischaltung wird gemeldet (BS-2), die der anderen Welten stehen im Abenteuerbuch.
 */
export function einblendungenFuer(events: readonly ProgressEvent[], ortName: (id: string) => string, spiele: readonly Belohnungsspiel[] = BELOHNUNGSSPIEL_KATALOG): Einblendung[] {
  const out: Einblendung[] = [];
  for (const e of events) {
    switch (e.kind) {
      case 'place_found':
        out.push({ text: `Neuer Ort entdeckt: ${ortName(e.placeId)}`, zusatz: e.special ? 'Besonderer Ort · +50 XP' : '+20 XP' });
        break;
      case 'star':
        out.push({ text: `Stern erhalten: ${lehrkraft(e.teacherId)} · Stufe ${e.stage}`, zusatz: SICHERN_HINWEIS });
        break;
      case 'special_unlocked':
        out.push({ text: `Spezialmission freigeschaltet: ${lehrkraft(e.teacherId)}` });
        break;
      case 'rank':
        out.push({ text: `Neuer Rang: ${e.rank.titel}`, zusatz: SICHERN_HINWEIS, rang: e.rank.nummer });
        break;
      case 'tor':
        out.push(e.erstes ? { text: 'Tor! Auszeichnung „Volltreffer“', zusatz: '+30 XP' } : { text: 'Tor!' });
        break;
      case 'belohnung_frei': {
        const spiel = spiele.find((q) => q.id === e.spiel);
        if (spiel) out.push({ text: `Freigeschaltet: ${BELOHNUNG_TITEL[e.spiel]}`, zusatz: `Streckenposten: ${spiel.ort}` });
        break;
      }
      case 'begebenheit':
        out.push({ text: `Begebenheit geschafft: ${ALLE_BEGEBENHEITEN.find((b) => b.id === e.id)?.titel ?? e.id}`, zusatz: `+${BEGEBENHEIT_XP} XP` });
        break;
      case 'master_badge':
        out.push({ text: `Meisterabzeichen ${WELT_NAMEN[e.welt]}!`, zusatz: SICHERN_HINWEIS });
        break;
      case 'gesamtauszeichnung':
        out.push({ text: 'Gesamtauszeichnung: alle vier Meisterabzeichen!', zusatz: SICHERN_HINWEIS });
        break;
      default:
        break; // ohne Einblendung: XP allein, neue Lehrkräfte (Dialog zeigt „Neu entdeckt!“), Spezialmission (Erfolgsanimation, EA-1)
    }
  }
  return out;
}

/**
 * P2 (E3): Stern, Freischaltung und Rang aus einem Auftrag, einer Spezialmission oder Geschichte stehen direkt in „Mission geschafft!“.
 * Kommt der Rang aus einer Entdeckung, einem Tor oder einer Begebenheit, bleibt er eine Einblendung.
 */
const ERFOLG_ARTEN: ReadonlySet<ProgressEvent['kind']> = new Set(['star', 'special_unlocked', 'rank']);
const OHNE_MISSION: ReadonlySet<ProgressEvent['kind']> = new Set(['place_found', 'teacher_found', 'tor', 'begebenheit', 'medaille']);
export function ereignisseTeilen(events: readonly ProgressEvent[]): { erfolg: ProgressEvent[]; rest: ProgressEvent[] } {
  if (events.some((e) => OHNE_MISSION.has(e.kind))) return { erfolg: [], rest: [...events] };
  return { erfolg: events.filter((e) => ERFOLG_ARTEN.has(e.kind)), rest: events.filter((e) => !ERFOLG_ARTEN.has(e.kind)) };
}

export class Einblendungen {
  private readonly el: HTMLElement;
  private readonly abzeichenEl: HTMLElement;
  private readonly textEl: HTMLElement;
  private readonly zusatzEl: HTMLElement;
  private warteschlange: Einblendung[] = [];
  private timer: ReturnType<typeof setTimeout> | null = null;
  private gesperrt = false;
  private aktuell: Einblendung | null = null;

  constructor(parent: HTMLElement) {
    this.el = document.createElement('div');
    this.el.className = 'einblendung';
    this.el.dataset['testid'] = 'einblendung';
    this.el.setAttribute('role', 'status');
    this.el.setAttribute('aria-live', 'polite');
    this.el.hidden = true;
    this.abzeichenEl = document.createElement('div');
    this.abzeichenEl.className = 'einblendung-rang';
    this.textEl = document.createElement('p');
    this.textEl.className = 'einblendung-text';
    this.textEl.dataset['testid'] = 'einblendung-text';
    this.zusatzEl = document.createElement('p');
    this.zusatzEl.className = 'einblendung-zusatz';
    this.zusatzEl.dataset['testid'] = 'einblendung-zusatz';
    this.el.append(this.abzeichenEl, this.textEl, this.zusatzEl);
    parent.append(this.el);
  }

  get element(): HTMLElement {
    return this.el;
  }

  /** Wartende und laufende Meldungen (Testschnittstelle). */
  get anzahlWartend(): number {
    return this.warteschlange.length;
  }

  zeigen(items: readonly Einblendung[]): void {
    for (const g of new Set(items.map((i) => i.gruppe).filter((g): g is string => !!g))) {
      for (let k = this.warteschlange.length - 1; k >= 0; k--) if (this.warteschlange[k]!.gruppe === g) this.warteschlange.splice(k, 1);
    }
    this.warteschlange = einreihen(this.warteschlange, items);
    this.weiter();
  }

  /** Meldungen vor allen wartenden zeigen (P2: Zeilen einer unterbrochenen Erfolgsanzeige). */
  vorziehen(items: readonly Einblendung[]): void {
    this.warteschlange = einreihen(this.warteschlange, items, true);
    this.weiter();
  }

  /** Während einer Pause (Overlay offen) wird nichts eingeblendet; eine laufende Meldung wird ausgeblendet und später wiederholt. */
  setGesperrt(gesperrt: boolean): void {
    this.gesperrt = gesperrt;
    if (gesperrt && this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
      if (this.aktuell) this.warteschlange = einreihen(this.warteschlange, [this.aktuell], true);
      this.el.hidden = true;
    }
    if (!gesperrt) this.weiter();
  }

  private weiter(): void {
    if (this.gesperrt || this.timer !== null) return;
    const next = this.warteschlange.shift();
    if (!next) {
      this.el.hidden = true;
      return;
    }
    this.aktuell = next;
    this.el.classList.toggle('einblendung--rang', next.rang !== undefined);
    this.abzeichenEl.replaceChildren(...(next.rang === undefined ? [] : [rangAbzeichen(next.rang)]));
    this.textEl.textContent = next.text;
    this.zusatzEl.textContent = next.zusatz ?? '';
    this.zusatzEl.hidden = !next.zusatz;
    this.el.hidden = false;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.el.hidden = true;
      this.weiter();
    }, einblendungDauer(next));
  }

  destroy(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
    this.warteschlange.length = 0;
    this.el.remove();
  }
}
