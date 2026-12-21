/**
 * EA-1: Erfolgsanimation nach einer abgeschlossenen Mission („MISSION GESCHAFFT!“, dazu Titel und hochzählende XP).
 * Erscheint groß im oberen Bilddrittel, sobald die Welt weiterläuft, etwa 4 s lang. Ohne Pause, ohne Fokus und ohne Bedienung:
 * Die Spielfigur bleibt steuerbar. Öffnet sich währenddessen ein Menü oder Dialog, endet die Animation sofort.
 */
import './missionErfolg.css';

export const MISSION_ERFOLG_DAUER_MS = 4200;
/** Beginn und Dauer des Hochzählens (nach dem Aufschlag des Titels). */
const ZAEHLEN_AB_MS = 700;
const ZAEHLEN_DAUER_MS = 900;

export interface MissionErfolg {
  readonly titel: string;
  readonly xp: number;
}

/** Angezeigte XP zu einem Zeitpunkt nach dem Start der Animation (0 vor dem Zählen, danach der volle Wert). */
export function gezaehlteXp(xp: number, vergangenMs: number): number {
  const anteil = Math.max(0, Math.min(1, (vergangenMs - ZAEHLEN_AB_MS) / ZAEHLEN_DAUER_MS));
  return Math.round(xp * anteil);
}

export class MissionErfolgAnzeige {
  private readonly el: HTMLElement;
  private readonly titelEl: HTMLElement;
  private readonly xpEl: HTMLElement;
  private readonly ansageEl: HTMLElement;
  private wartend: MissionErfolg | null = null;
  private gesperrt = false;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private frame = 0;

  /** `onLaeuft` meldet Beginn und Ende, damit die kleinen Einblendungen so lange warten. */
  constructor(parent: HTMLElement, private readonly onLaeuft: (laeuft: boolean) => void) {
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
    parent.append(this.ansageEl, this.el);
  }

  get laeuft(): boolean {
    return this.timer !== null;
  }

  /** Zeigt den Erfolg sofort oder, solange ein Overlay offen ist, direkt nach dessen Schließen. */
  zeigen(erfolg: MissionErfolg): void {
    this.wartend = erfolg;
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
    this.ansageEl.textContent = `Mission geschafft: ${erfolg.titel}, plus ${erfolg.xp} XP`;
    this.el.hidden = false;
    this.timer = setTimeout(() => this.beenden(), MISSION_ERFOLG_DAUER_MS);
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
    this.onLaeuft(false);
  }

  destroy(): void {
    this.wartend = null;
    this.beenden();
    this.el.remove();
    this.ansageEl.remove();
  }
}
