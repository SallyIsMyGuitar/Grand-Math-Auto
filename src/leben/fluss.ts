import type { WorldSpecV2 } from '../world/spec/types';
import type { Rect, Vec2 } from '../world/types';

/**
 * IM-2 – Leben auf dem Wasser Termstadts: eine Fähre über den Fluss, Frachtkahn und Ausflugsboot, Ruderboote auf dem
 * Badesee und Möwen über dem Hafen. Die Spielfigur steigt an den Anlegern wie bei der Standseilbahn durch Draufgehen ein und
 * fährt sichtbar mit (keine Steuerung, keine Schnellreise). Wasser ist überall fest, die Boote brauchen keine Kollision.
 * Kein Zufall.
 */
export const FAEHRE_X = 5312;
/** Fahrtempo (px/s) und Haltezeit am Anleger (s). */
export const FAEHRE_TEMPO = 44;
export const FAEHRE_HALT = 8;
/** Frühestens so lange nach dem Einsteigen oder nach dem Herbeiwinken legt die Fähre ab (s). */
const ABLEGEN = 1.2;
export const FAEHRE_BREITE = 52;
export const FAEHRE_LANG = 72;
/** Abstand des Anlegerpunkts von der Wasserkante und Reichweite zum Einsteigen (px). */
const ANLEGER = 14;
const REICHWEITE = 30;

export type Ufer = 'nord' | 'sued';

export interface Boot {
  readonly art: 'kahn' | 'ausflug';
  readonly laenge: number;
  readonly y: number;
  readonly richtung: 1 | -1;
  readonly tempo: number;
  x: number;
}

export class FlussSim {
  /** Lage der Fähre: 0 Nordufer, 1 Südufer. */
  lage = 0;
  /** Fahrtrichtung der Fähre; 0 = am Anleger. */
  richtung: 1 | -1 | 0 = 0;
  /** Fährt die Spielfigur mit? */
  fahrgast = false;
  readonly boote: Boot[];
  private halt = FAEHRE_HALT;

  /** `fluss`: Flussbett über die ganze Kartenbreite; `mitBooten`: Frachtkahn und Ausflugsboot (nur mit belebter Welt). */
  constructor(readonly fluss: Rect, mitBooten: boolean) {
    this.boote = mitBooten
      ? [
          { art: 'kahn', laenge: 132, y: fluss.y + 252, richtung: 1, tempo: 30, x: fluss.x + fluss.w * 0.45 },
          { art: 'ausflug', laenge: 96, y: fluss.y + 152, richtung: -1, tempo: 38, x: fluss.x + fluss.w * 0.62 },
        ]
      : [];
  }

  /** Mittelpunkt der Fähre. */
  faehre(): Vec2 {
    const { y, h } = this.fluss;
    return { x: FAEHRE_X, y: y + FAEHRE_LANG / 2 + this.lage * (h - FAEHRE_LANG) };
  }

  /** Punkt am Ufer, an dem ein- und ausgestiegen wird. */
  anleger(u: Ufer): Vec2 {
    const { y, h } = this.fluss;
    return { x: FAEHRE_X, y: u === 'nord' ? y - ANLEGER : y + h + ANLEGER };
  }

  /** Steigt ein, wenn die Figur am Anleger zum Wasser hin gegen die wartende Fähre läuft. */
  einsteigen(p: Vec2, dy: number): boolean {
    if (this.richtung !== 0 || this.fahrgast) return false;
    const ufer: Ufer = this.lage === 0 ? 'nord' : 'sued';
    if ((ufer === 'nord' ? dy : -dy) < 0.7 || !this.wartetAn(p, ufer)) return false;
    this.fahrgast = true;
    this.halt = Math.min(Math.max(this.halt, 0), ABLEGEN);
    return true;
  }

  private wartetAn(p: Vec2, u: Ufer): boolean {
    const a = this.anleger(u);
    return Math.hypot(p.x - a.x, p.y - a.y) <= REICHWEITE;
  }

  /** Liegt ein Boot im Fahrwasser der Fähre? Dann wartet sie am Anleger. */
  private fahrwasserBelegt(): boolean {
    return this.boote.some((b) => Math.abs(b.x - FAEHRE_X) < b.laenge / 2 + FAEHRE_BREITE / 2 + 16);
  }

  /** Ein Simulationsschritt; `wartender`: Spielfigur zu Fuß. Liefert das Ufer, an dem sie gerade ausgestiegen ist. */
  step(dt: number, wartender: Vec2 | null = null): Ufer | null {
    for (const b of this.boote) this.bootSchritt(b, dt);
    if (this.richtung === 0) {
      this.halt -= dt;
      // Wer am anderen Ufer steht, muss nicht die ganze Haltezeit abwarten.
      if (wartender && this.wartetAn(wartender, this.lage === 0 ? 'sued' : 'nord')) this.halt = Math.min(this.halt, ABLEGEN);
      if (this.halt <= 0 && !this.fahrwasserBelegt()) this.richtung = this.lage === 0 ? 1 : -1;
      return null;
    }
    this.lage += (this.richtung * FAEHRE_TEMPO * dt) / (this.fluss.h - FAEHRE_LANG);
    if (this.lage > 0 && this.lage < 1) return null;
    this.lage = this.lage <= 0 ? 0 : 1;
    this.richtung = 0;
    this.halt = FAEHRE_HALT;
    if (!this.fahrgast) return null;
    this.fahrgast = false;
    return this.lage === 0 ? 'nord' : 'sued';
  }

  private bootSchritt(b: Boot, dt: number): void {
    const x = b.x + b.richtung * b.tempo * dt;
    // Die Fähre hat Vorfahrt: Vor ihrem Fahrwasser warten die Boote, bis sie angelegt hat und niemand einsteigt.
    const sperre = b.laenge / 2 + FAEHRE_BREITE / 2 + 16;
    const vorher = (FAEHRE_X - b.x) * b.richtung;
    const nachher = (FAEHRE_X - x) * b.richtung;
    if (vorher >= sperre && nachher < sperre && (this.richtung !== 0 || this.fahrgast)) return;
    const rand = b.laenge / 2 + 40;
    const { x: von, w } = this.fluss;
    b.x = b.richtung > 0 ? (x > von + w + rand ? von - rand : x) : x < von - rand ? von + w + rand : x;
  }
}

/** Flussabschnitte zwischen den Brücken: Nur dort sind Boote sichtbar, unter den Brücken sind sie verdeckt. */
export function flussAbschnitte(spec: WorldSpecV2): Rect[] {
  return (spec.terrain ?? []).filter((t) => t.id.startsWith('gelaende-fluss-')).map((t) => t.rect);
}

/** Flussbett Termstadts über alle Abschnitte; null auf Karten ohne diesen Fluss. */
export function flussbett(spec: WorldSpecV2 | null | undefined): Rect | null {
  if (spec?.id !== 'termstadt') return null;
  const teile = flussAbschnitte(spec);
  const [erster, letzter] = [teile[0], teile[teile.length - 1]];
  return erster && letzter ? { x: erster.x, y: erster.y, w: letzter.x + letzter.w - erster.x, h: erster.h } : null;
}

export interface Lage {
  readonly x: number;
  readonly y: number;
  readonly winkel: number;
}

/** Ruderboote ziehen auf dem Badesee ruhige Ovale; der Nordwesten bleibt den Enten. */
export const RUDERBOOTE = 3;
export function ruderboot(steps: number, i: number, see: Rect): Lage {
  const a = ((steps / (100 * 60)) + i / RUDERBOOTE) * 2 * Math.PI;
  const [rx, ry] = [see.w * 0.27, see.h * 0.26];
  return { x: see.x + see.w * 0.65 + Math.cos(a) * rx, y: see.y + see.h * 0.5 + Math.sin(a) * ry, winkel: Math.atan2(Math.cos(a) * ry, -Math.sin(a) * rx) };
}

/** Möwen kreisen über dem Hafenbecken, jede auf einer eigenen Bahn. */
export const MOEWEN = 6;
export function moewe(steps: number, i: number, hafen: Rect): Lage {
  const sinn = i % 2 ? -1 : 1;
  const a = sinn * (steps / ((13 + i * 2) * 60)) * 2 * Math.PI + i * 1.7;
  const [rx, ry] = [70 + i * 16, 90 + ((i * 53) % 110)];
  const mitte = hafen.y + hafen.h * (0.25 + (i % 3) * 0.22);
  return { x: hafen.x + hafen.w / 2 + Math.cos(a) * rx, y: mitte + Math.sin(a) * ry, winkel: Math.atan2(sinn * Math.cos(a) * ry, -sinn * Math.sin(a) * rx) };
}
