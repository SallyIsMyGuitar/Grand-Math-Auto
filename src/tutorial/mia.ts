// TU-2: Mia, ein Kind aus Zahlenheim (fiktiv), führt neue Spielerinnen und Spieler durch die Einführung und steht danach mit
// Tipps am Marktbrunnen. Reine Simulation ohne Phaser und DOM: Position, Blickrichtung und Laufwege; Wege liefert das Navi.
import type { Vec2 } from '../world/types';

/** Anbieter-ID beim Ansprechen (Anbieterart `passant`). */
export const MIA_ID = 'mia';
export const MIA_NAME = 'Mia';
/** Stammplatz am Marktbrunnen, vom Startpunkt aus sichtbar. */
export const MIA_PLATZ: Vec2 = { x: 2676, y: 1972 };
export const MIA_RADIUS = 7;
/** Etwas schneller als die Spielfigur (80 px/s), damit Mia vorausläuft. */
export const MIA_TEMPO = 92;
/** Beim Führen: Ab diesem Abstand wartet Mia, ab `WEITER_ABSTAND` läuft sie weiter. */
export const WARTE_ABSTAND = 130;
export const WEITER_ABSTAND = 90;
/** Näher muss Mia nicht herankommen; weiter weg folgt sie der Spielfigur. */
export const FOLGE_ABSTAND = 120;
/** Außerhalb dieses Abstands (nicht im Bild) erscheint Mia neben der Spielfigur, statt lange hinterherzulaufen. */
export const SPRUNG_ABSTAND = 420;

const abstand = (a: Vec2, b: Vec2): number => Math.hypot(a.x - b.x, a.y - b.y);

export class Mia {
  x = MIA_PLATZ.x;
  y = MIA_PLATZ.y;
  facing = Math.PI / 2;
  moving = false;
  /** Zurückgelegter Weg (Laufbilder). */
  walked = 0;
  /** Winkt zur Begrüßung. */
  winkt = false;
  /** Beim Führen: Spielfigur ist zurückgeblieben, Mia wartet. */
  wartet = false;
  private route: readonly Vec2[] = [];
  private index = 0;
  private fuehrt = false;
  private tipp = 0;

  /** Am Ende des Wegs (bzw. ohne Weg). */
  get amZiel(): boolean {
    return this.index >= this.route.length;
  }

  /** Läuft den Weg voraus und wartet, wenn die Spielfigur zurückbleibt (`fuehrt`), sonst ohne Rücksicht auf sie. */
  gehen(route: readonly Vec2[], fuehrt = false): void {
    this.route = route;
    this.index = 0;
    this.fuehrt = fuehrt;
    this.wartet = false;
  }

  stellen(p: Vec2): void {
    this.x = p.x;
    this.y = p.y;
    this.gehen([]);
  }

  /** Ein Simulationsschritt; `spieler` ist die Spielfigur zu Fuß im Freien, sonst null. */
  step(dt: number, spieler: Vec2 | null): void {
    this.wartet = this.fuehrt && !this.amZiel && this.mussWarten(spieler);
    let rest = this.wartet ? 0 : MIA_TEMPO * dt;
    this.moving = rest > 0 && !this.amZiel;
    while (rest > 0 && !this.amZiel) {
      const p = this.route[this.index]!;
      const d = abstand(this, p);
      if (d <= rest) {
        this.x = p.x;
        this.y = p.y;
        this.index++;
      } else {
        this.facing = Math.atan2(p.y - this.y, p.x - this.x);
        this.x += Math.cos(this.facing) * rest;
        this.y += Math.sin(this.facing) * rest;
      }
      const s = Math.min(d, rest);
      this.walked += s;
      rest -= s;
    }
    if (!this.moving && spieler && abstand(this, spieler) < 260) this.facing = Math.atan2(spieler.y - this.y, spieler.x - this.x);
  }

  private mussWarten(spieler: Vec2 | null): boolean {
    if (!spieler) return true;
    const ziel = this.route[this.route.length - 1]!;
    // Wer schon weiter vorn ist, muss nicht abgewartet werden.
    if (abstand(spieler, ziel) <= abstand(this, ziel)) return false;
    return abstand(this, spieler) > (this.wartet ? WEITER_ABSTAND : WARTE_ABSTAND);
  }

  /** Nächster Tipp auf Nachfrage (reihum). */
  naechsterTipp(tipps: readonly string[]): string {
    return tipps[this.tipp++ % tipps.length]!;
  }
}
