// LK-1: reiner Zustand des Lehrkraft-Pfeils (ohne Phaser, für Tests). Darstellung in `lehrkraftPfeil.ts`.
import { PALETTE_V2 as P } from './chunks/palette';

/** Tiefe: über Figuren (4) und Fahrzeugen (5), unter der Spielfigur (10). */
export const PFEIL_TIEFE = 9;
/** Abstand der Pfeilspitze über dem Mittelpunkt der Figur (Weltpixel). */
export const SPITZE = 12;
export const HOEHE = 14;
export const BREITE = 18;
/** Oberkante des Pfeils über dem Mittelpunkt der Figur in der höchsten Wippstellung; darüber kann weiterer Schmuck sitzen. */
export const PFEIL_OBERKANTE = SPITZE + HOEHE + 4;

export interface PfeilZustand {
  /** Versatz nach oben (Weltpixel, ≥ 0). */
  readonly hub: number;
  readonly alpha: number;
  readonly farbe: number;
}

/** Zustand des Pfeils für Simulationsschritt `steps` (rein, für Tests). */
export function pfeilZustand(steps: number, gefunden: boolean): PfeilZustand {
  if (gefunden) return { hub: Math.round(1 + Math.sin(steps / 30)), alpha: 1, farbe: P.N8 };
  // ca. 1,2 s Wippen, Blinken im Halbsekundentakt (bei 60 Schritten je Sekunde)
  const hub = Math.round(2 + 2 * Math.sin((steps / 72) * Math.PI * 2));
  const an = Math.floor(steps / 30) % 2 === 0;
  return { hub, alpha: 1, farbe: an ? P.A1 : P.A6 };
}

