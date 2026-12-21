import type { Vec2 } from '../world/types';

/**
 * Standseilbahn am Achsenburger Burgberg (W3-6): Zwei Wagen hängen am selben Seil und pendeln gegenläufig zwischen Tal- und
 * Bergstation. An jedem Bahnsteig wartet deshalb zwischen zwei Fahrten immer genau ein Wagen. Die Spielfigur steigt wie bei
 * den Gebäudetüren durch Draufgehen ein, fährt sichtbar mit (keine Steuerung, keine Schnellreise) und steht danach am
 * anderen Bahnsteig. Die Trasse selbst ist eine feste Fläche. Kein Zufall.
 */
export const SEILBAHN_TERRAIN = 'gelaende-seilbahn';
/** Fahrtempo (px/s) und Haltezeit an den Stationen (s). */
export const SEILBAHN_TEMPO = 36;
export const SEILBAHN_HALT = 6;
/** Frühestens so lange nach dem Einsteigen fährt der Wagen los (s). */
const EINSTIEG = 1.2;
export const WAGEN_BREITE = 20;
export const WAGEN_LANG = 40;
/** Abstand des Bahnsteigpunkts von der Trassenkante und Reichweite zum Einsteigen (px). */
const BAHNSTEIG = 14;
const REICHWEITE = 26;

export type Station = 'tal' | 'berg';

export class SeilbahnSim {
  /** Lage des linken Wagens: 0 Talstation, 1 Bergstation; der rechte Wagen steht bei 1 − lage. */
  lage = 0;
  /** Fahrtrichtung des linken Wagens; 0 = Halt. */
  richtung: 1 | -1 | 0 = 0;
  /** Wagen (0 links, 1 rechts), in dem die Spielfigur sitzt, sonst null. */
  fahrgast: 0 | 1 | null = null;
  private halt = SEILBAHN_HALT;

  constructor(readonly trasse: { x: number; y: number; w: number; h: number }) {}

  private get weg(): number {
    return this.trasse.h - WAGEN_LANG;
  }

  /** Mittelpunkte der beiden Wagen. */
  wagen(): readonly [Vec2, Vec2] {
    const { x, y, w, h } = this.trasse;
    const hoehe = (lage: number): number => y + h - WAGEN_LANG / 2 - lage * this.weg;
    return [{ x: x + w / 4, y: hoehe(this.lage) }, { x: x + (3 * w) / 4, y: hoehe(1 - this.lage) }];
  }

  /** Punkt auf dem Bahnsteig westlich der Trasse, an dem ein- und ausgestiegen wird. */
  bahnsteig(s: Station): Vec2 {
    const { x, y, h } = this.trasse;
    return { x: x - BAHNSTEIG, y: s === 'tal' ? y + h - WAGEN_LANG / 2 : y + WAGEN_LANG / 2 };
  }

  /** Steigt ein, wenn die Figur am Bahnsteig nach Osten gegen einen wartenden Wagen läuft. */
  einsteigen(p: Vec2, dx: number): boolean {
    if (this.richtung !== 0 || this.fahrgast !== null || dx < 0.7) return false;
    for (const s of ['tal', 'berg'] as const) {
      const b = this.bahnsteig(s);
      if (Math.hypot(p.x - b.x, p.y - b.y) > REICHWEITE) continue;
      const linksHier = (this.lage < 0.5) === (s === 'tal');
      this.fahrgast = linksHier ? 0 : 1;
      this.halt = Math.min(Math.max(this.halt, 0), EINSTIEG);
      return true;
    }
    return false;
  }

  /** Ein Simulationsschritt; liefert die Station, an der die Spielfigur gerade ausgestiegen ist. */
  step(dt: number): Station | null {
    if (this.richtung === 0) {
      this.halt -= dt;
      if (this.halt <= 0) this.richtung = this.lage < 0.5 ? 1 : -1;
      return null;
    }
    this.lage += (this.richtung * SEILBAHN_TEMPO * dt) / this.weg;
    if (this.lage > 0 && this.lage < 1) return null;
    this.lage = this.lage <= 0 ? 0 : 1;
    this.richtung = 0;
    this.halt = SEILBAHN_HALT;
    if (this.fahrgast === null) return null;
    const oben = (this.fahrgast === 0) === (this.lage === 1);
    this.fahrgast = null;
    return oben ? 'berg' : 'tal';
  }
}
