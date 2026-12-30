/**
 * EA-1: Erfolgsanimation nach einer abgeschlossenen Mission („MISSION GESCHAFFT!“, dazu Titel und hochzählende XP).
 * Erscheint groß im oberen Bilddrittel, sobald die Welt weiterläuft, etwa 4 s lang. Ohne Pause, ohne Fokus und ohne Bedienung:
 * Die Spielfigur bleibt steuerbar. Öffnet sich währenddessen ein Menü oder Dialog, endet die Animation sofort.
 * P2 (E3): Stern, freigeschaltete Spezialmission und neuer Rang stehen als Zeilen darunter. Wird die Anzeige unterbrochen, bevor
 * sie zu lesen waren, gibt `onVerpasst` sie zurück und sie erscheinen als Einblendungen. P5: Ein neuer Rang steht als erste Zeile,
 * größer und mit Rangabzeichen.
 */
import './missionErfolg.css';
import { einreihen, rangAbzeichen, type Einblendung } from './einblendungen';

export const MISSION_ERFOLG_DAUER_MS = 4200;
/** Beginn und Dauer des Hochzählens (nach dem Aufschlag des Titels). */
const ZAEHLEN_AB_MS = 700;
const ZAEHLEN_DAUER_MS = 900;

export interface MissionErfolg {
  readonly titel: string;
  readonly xp: number;
  readonly zeilen?: readonly Einblendung[];
}

/** Anzeigedauer: mit Zeilen länger (Lesetempo wie BA-4), höchstens 8 s. */
export function erfolgDauer(zeilen: readonly Einblendung[] = []): number {
  if (zeilen.length === 0) return MISSION_ERFOLG_DAUER_MS;
  return Math.min(8000, MISSION_ERFOLG_DAUER_MS + zeilen.reduce((n, z) => n + z.text.length, 0) * 30);
}
/** Ab diesem Anteil der Anzeigedauer gelten die Zeilen als gelesen. */
const GELESEN_ANTEIL = 0.6;

/** Angezeigte XP zu einem Zeitpunkt nach dem Start der Animation (0 vor dem Zählen, danach der volle Wert). */
export function gezaehlteXp(xp: number, vergangenMs: number): number {
  const anteil = Math.max(0, Math.min(1, (vergangenMs - ZAEHLEN_AB_MS) / ZAEHLEN_DAUER_MS));
  return Math.round(xp * anteil);
}

function zeileBauen(text: string, klasse = 'mission-erfolg-zeile'): HTMLElement {
  const p = document.createElement('p');
  p.className = klasse;
  p.textContent = text;
  return p;
}

function meldungBauen(z: Einblendung): HTMLElement {
  if (z.rang === undefined) return zeileBauen(z.text);
  const p = zeileBauen('', 'mission-erfolg-rang');
  p.dataset['testid'] = 'mission-erfolg-rang';
  p.append(rangAbzeichen(z.rang), z.text);
  return p;
}

export class MissionErfolgAnzeige {
  private readonly el: HTMLElement;
  private readonly titelEl: HTMLElement;
  private readonly xpEl: HTMLElement;
  private readonly zeilenEl: HTMLElement;
  private gezeigt: readonly Einblendung[] = [];
  private beginn = 0;
  private readonly ansageEl: HTMLElement;
  private wartend: MissionErfolg | null = null;
  private gesperrt = false;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private frame = 0;

  /** `onLaeuft` meldet Beginn und Ende, damit die kleinen Einblendungen so lange warten. */
  constructor(
    parent: HTMLElement,
    private readonly onLaeuft: (laeuft: boolean) => void,
    private readonly onVerpasst: (zeilen: readonly Einblendung[]) => void = () => undefined,
  ) {
    // Die Ansage steht dauerhaft im Dokument, sonst melden Screenreader die Textänderung nicht zuverlässig.
    this.ansageEl = document.createElement('p');
    this.ansageEl.className = 'mission-erfolg-ansage';
    this.ansageEl.dataset['testid'] = 'mission-erfolg-ansage';
    this.ansageEl.setAttribute('role', 'status');
    this.el = document.createElement('div');
    this.el.className = 'mission-erfolg';
    this.el.dataset['testid'] = 'mission-erfolg';
    this.el.setAttribute('aria-hidden', 'true');
    this.el.hidden = true;
    const zeile = (klasse: string, text = ''): HTMLElement => {
      const p = document.createElement('p');
      p.className = klasse;
      p.textContent = text;
      this.el.append(p);
      return p;
    };
    zeile('mission-erfolg-kopf', 'Mission geschafft!');
    this.titelEl = zeile('mission-erfolg-titel');
    this.titelEl.dataset['testid'] = 'mission-erfolg-titel';
    this.xpEl = zeile('mission-erfolg-xp');
    this.xpEl.dataset['testid'] = 'mission-erfolg-xp';
    this.zeilenEl = document.createElement('div');
    this.zeilenEl.className = 'mission-erfolg-zeilen';
    this.zeilenEl.dataset['testid'] = 'mission-erfolg-zeilen';
    this.el.append(this.zeilenEl);
    parent.append(this.ansageEl, this.el);
  }

  get laeuft(): boolean {
    return this.timer !== null;
  }

  /** Zeigt den Erfolg sofort oder, solange ein Overlay offen ist, direkt nach dessen Schließen. */
  zeigen(erfolg: MissionErfolg): void {
    const vorher = this.wartend?.zeilen ?? [];
    this.wartend = vorher.length ? { ...erfolg, zeilen: [...vorher, ...(erfolg.zeilen ?? [])] } : erfolg;
    this.starten();
  }

  /** Overlay offen bzw. geschlossen. Eine laufende Animation endet beim Öffnen und wird nicht wiederholt. */
  setGesperrt(gesperrt: boolean): void {
    this.gesperrt = gesperrt;
    if (gesperrt) this.beenden();
    else this.starten();
  }

  private starten(): void {
    const erfolg = this.wartend;
    if (this.gesperrt || !erfolg) return;
    this.wartend = null;
    this.beenden();
    this.titelEl.textContent = erfolg.titel;
    const zeilen = einreihen([], erfolg.zeilen ?? []);
    this.gezeigt = zeilen;
    this.beginn = performance.now();
    this.zeilenEl.replaceChildren(...zeilen.map(meldungBauen));
    const zusaetze = [...new Set(zeilen.map((z) => z.zusatz).filter((z): z is string => !!z))];
    this.zeilenEl.append(...zusaetze.map((z) => zeileBauen(z, 'mission-erfolg-zusatz')));
    const dauer = erfolgDauer(zeilen);
    this.el.style.setProperty('--erfolg-ende', `${dauer - 600}ms`);
    this.ansageEl.textContent = [`Mission geschafft: ${erfolg.titel}, plus ${erfolg.xp} XP`, ...zeilen.map((z) => z.text), ...zusaetze].join('. ');
    this.el.hidden = false;
    this.timer = setTimeout(() => this.beenden(), dauer);
    this.onLaeuft(true);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.xpEl.textContent = `+${erfolg.xp} XP`;
      return;
    }
    const start = performance.now();
    const zaehlen = (): void => {
      const xp = gezaehlteXp(erfolg.xp, performance.now() - start);
      this.xpEl.textContent = `+${xp} XP`;
      if (xp < erfolg.xp) this.frame = requestAnimationFrame(zaehlen);
    };
    zaehlen();
  }

  private beenden(): void {
    if (this.timer === null) return;
    clearTimeout(this.timer);
    this.timer = null;
    cancelAnimationFrame(this.frame);
    this.el.hidden = true;
    this.ansageEl.textContent = '';
    const verpasst = performance.now() - this.beginn < erfolgDauer(this.gezeigt) * GELESEN_ANTEIL ? this.gezeigt : [];
    this.gezeigt = [];
    if (verpasst.length) this.onVerpasst(verpasst);
    this.onLaeuft(false);
  }

  destroy(): void {
    this.wartend = null;
    this.beenden();
    this.el.remove();
    this.ansageEl.remove();
  }
}
