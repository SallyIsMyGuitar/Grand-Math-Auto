import type { Rect } from '../world/types';

/**
 * BE-2 – Regionalzug an der Ostseite: Auf dem westlichen Gleis des Bahndamms fährt in festem Takt ein Zug durch, abwechselnd
 * nach Süden und nach Norden. Das östliche Gleis liegt bei der festen Sichthöhe meist außerhalb des Bildes, deshalb fährt
 * der Zug immer auf dem stadtseitigen Gleis. Kommt er dem Bahnübergang am Ende der Bahnhofstraße nahe,
 * blinken dort die Warnlichter. Der Bahndamm ist eine feste Fläche; der Zug hat deshalb keine Kollision. Kein Zufall.
 */

export const ZUG_TEMPO = 210;
/** Abstand zweier Zugfahrten (Start zu Start, s) und Wartezeit bis zur ersten Fahrt (s). */
export const ZUG_TAKT = 90;
const ERSTE_FAHRT = 15;
/** Länge der Lok und eines Wagens (px) sowie Zahl der Wagen. */
export const LOK_LAENGE = 72;
export const WAGEN_LAENGE = 66;
export const WAGEN_ABSTAND = 4;
export const WAGEN = 3;
export const ZUG_LAENGE = LOK_LAENGE + WAGEN * (WAGEN_LAENGE + WAGEN_ABSTAND);
/** Warnlichter blinken, solange der Zug näher als dies am Übergang ist (px, Zugspitze bzw. -ende). */
const WARNWEITE = 700;

export interface Zug {
  /** Gleismitte x. */
  x: number;
  /** y der Zugspitze. */
  spitze: number;
  /** +1 nach Süden, −1 nach Norden. */
  richtung: 1 | -1;
}

export class ZugSim {
  /** Laufender Zug oder null zwischen zwei Fahrten. */
  zug: Zug | null = null;
  private zeit = 0;
  private fahrten = 0;
  readonly gleise: readonly [number, number];

  /** `bahn`: Bahnfläche (Gleise bei 1/3 und 2/3 der Breite); `uebergangY`: Höhe des Bahnübergangs. */
  constructor(readonly bahn: Rect, readonly uebergangY: number) {
    // Gleismitte wie in der Darstellung (src/world/spec/render.ts): Schienen bei c − 8 und c + 6 → Mitte c − 1.
    this.gleise = [bahn.x + Math.round(bahn.w / 3) - 1, bahn.x + Math.round((bahn.w * 2) / 3) - 1];
  }

  /** Sichtbarer Bereich der Gleise (nördlich und südlich verschwinden sie im Wald). */
  get sichtbar(): { y0: number; y1: number } {
    return { y0: this.bahn.y, y1: this.bahn.y + this.bahn.h };
  }

  step(dt: number): void {
    this.zeit += dt;
    if (!this.zug) {
      const start = ERSTE_FAHRT + this.fahrten * ZUG_TAKT;
      if (this.zeit < start) return;
      const sued = this.fahrten % 2 === 0;
      const { y0, y1 } = this.sichtbar;
      // Stadtseitiges Gleis: liegt die Bahn am Westrand der Karte (Achsenburg), ist es das östliche.
      const x = this.gleise[this.bahn.x === 0 ? 1 : 0];
      this.zug = sued ? { x, spitze: y0 - 8, richtung: 1 } : { x, spitze: y1 + 8, richtung: -1 };
      this.fahrten++;
      // Bereits verstrichene Zeit seit dem Starttermin nachholen.
      this.zug.spitze += this.zug.richtung * ZUG_TEMPO * (this.zeit - start);
      return;
    }
    this.zug.spitze += this.zug.richtung * ZUG_TEMPO * dt;
    const ende = this.zug.spitze - this.zug.richtung * ZUG_LAENGE;
    const { y0, y1 } = this.sichtbar;
    if ((this.zug.richtung === 1 && ende > y1 + 8) || (this.zug.richtung === -1 && ende < y0 - 8)) this.zug = null;
  }

  /** Blinken die Warnlichter am Bahnübergang? */
  warnung(): boolean {
    const z = this.zug;
    if (!z) return false;
    const ende = z.spitze - z.richtung * ZUG_LAENGE;
    const a = Math.min(z.spitze, ende);
    const b = Math.max(z.spitze, ende);
    const u = this.uebergangY;
    // Noch nicht vorbei: Zug nähert sich (Spitze vor dem Übergang, nahe) oder steht im Übergang.
    if (u >= a && u <= b) return true;
    const vorn = z.richtung === 1 ? u - z.spitze : z.spitze - u;
    return vorn > 0 && vorn < WARNWEITE;
  }

  /** Mittelpunkte und Längen der Fahrzeuge (Lok zuerst) für die Darstellung. */
  teile(): { y: number; laenge: number; lok: boolean }[] {
    const z = this.zug;
    if (!z) return [];
    const out: { y: number; laenge: number; lok: boolean }[] = [];
    let s = 0;
    for (let i = 0; i <= WAGEN; i++) {
      const l = i === 0 ? LOK_LAENGE : WAGEN_LAENGE;
      out.push({ y: z.spitze - z.richtung * (s + l / 2), laenge: l, lok: i === 0 });
      s += l + WAGEN_ABSTAND;
    }
    return out;
  }
}
