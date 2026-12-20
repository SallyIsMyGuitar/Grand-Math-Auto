// TG-1: Form der Außentüren im Handheld-Stil (rein, ohne Phaser, für Tests). Darstellung in `interiorView.ts`.
// Fassadenfeld mit rot-weißem Vordach in der Gebäudekante, dunkler Rahmen, zweiflügeliges Türblatt, helle Stufe und
// rote Fußmatte vor dem Gebäude. Die Form ist in Türkoordinaten beschrieben: u entlang der Gebäudekante, v nach außen,
// v = 0 auf der Kante. Jede Türseite dreht dieselbe Form, damit Nord-, Ost- und Westtüren gleich aussehen (IR-2).
import type { Door } from '../interiors';
import type { Rect } from '../world/types';
import { PALETTE_V2 as P } from './chunks/palette';

export interface TuerTeil {
  readonly u0: number;
  readonly v0: number;
  readonly u1: number;
  readonly v1: number;
  readonly farbe: number;
}

const teil = (u0: number, v0: number, u1: number, v1: number, farbe: number): TuerTeil => ({ u0, v0, u1, v1, farbe });

/** Halbe Breite des Fassadenfelds und Tiefe in das Gebäude hinein (Weltpixel). */
export const FASSADE_HALB = 17;
export const FASSADE_TIEFE = 16;
/** Fußmatte vor der Tür (Türkoordinaten). */
export const MATTE = { u0: -10, v0: 4, u1: 10, v1: 11 } as const;

/** Bauteile von hinten nach vorn (spätere überdecken frühere). */
export const TUER_FORM: readonly TuerTeil[] = (() => {
  const t: TuerTeil[] = [
    // Fassadenfeld mit Kontur
    teil(-FASSADE_HALB, -FASSADE_TIEFE, FASSADE_HALB, 0, P.N1),
    teil(-16, -15, 16, 0, P.N7),
    // Vordach mit Kontur
    teil(-FASSADE_HALB, -FASSADE_TIEFE, FASSADE_HALB, -12, P.N1),
  ];
  for (let u = -16; u < 16; u += 4) t.push(teil(u, -15, u + 2, -12, P.R3), teil(u + 2, -15, Math.min(u + 4, 16), -12, P.N8));
  t.push(
    // Rahmen und Türblatt mit Fenstern, Fuge und Griffen
    teil(-11, -11, 11, 0, P.N1),
    teil(-9, -10, 9, 0, P.H2),
    teil(-9, -10, -1, 0, P.H3),
    teil(-8, -9, -2, -6, P.W3),
    teil(2, -9, 8, -6, P.W3),
    teil(-1, -10, 1, 0, P.H1),
    teil(-4, -4, -2, -2, P.A1),
    teil(2, -4, 4, -2, P.A1),
    // Stufe und Fußmatte
    teil(-12, 0, 12, 3, P.N6),
    teil(-12, 3, 12, 4, P.N5),
    teil(MATTE.u0, MATTE.v0, MATTE.u1, MATTE.v1, P.R1),
    teil(MATTE.u0 + 1, MATTE.v0 + 1, MATTE.u1 - 1, MATTE.v1 - 1, P.R2),
    teil(-7, 7, 7, 8, P.R4),
  );
  return t;
})();

const AUSSEN: Record<Door['side'], { x: number; y: number }> = { S: { x: 0, y: 1 }, N: { x: 0, y: -1 }, O: { x: 1, y: 0 }, W: { x: -1, y: 0 } };

/** Ursprung der Türkoordinaten: Mitte des Türblatts auf der Gebäudekante. */
export function tuerUrsprung(d: Pick<Door, 'side' | 'mark'>): { x: number; y: number } {
  const m = d.mark;
  const cx = m.x + m.w / 2;
  const cy = m.y + m.h / 2;
  switch (d.side) {
    case 'S':
      return { x: cx, y: m.y + m.h };
    case 'N':
      return { x: cx, y: m.y };
    case 'O':
      return { x: m.x + m.w, y: cy };
    case 'W':
      return { x: m.x, y: cy };
  }
}

/** Rechteck in Türkoordinaten → Weltrechteck für die Türseite. */
export function tuerRechteck(d: Pick<Door, 'side' | 'mark'>, u0: number, v0: number, u1: number, v1: number): Rect {
  const o = tuerUrsprung(d);
  const a = AUSSEN[d.side];
  // u-Achse: Außenrichtung um 90° gedreht
  const x0 = o.x - a.y * u0 + a.x * v0;
  const x1 = o.x - a.y * u1 + a.x * v1;
  const y0 = o.y + a.x * u0 + a.y * v0;
  const y1 = o.y + a.x * u1 + a.y * v1;
  return { x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), h: Math.abs(y1 - y0) };
}

/** Abstand (Weltpixel), ab dem die Fußmatte bei Annäherung aufleuchtet. */
export const LEUCHT_NAEHE = 112;
/** Dauer eines Leuchtzyklus in Simulationsschritten (60 je Sekunde): ruhiger als der Lehrkraft-Pfeil. */
export const LEUCHT_PERIODE = 96;

/** Deckkraft des weißen Leuchtrahmens um die Fußmatte (0 = aus); weich ein- und ausblendend, nur in Spielernähe. */
export function mattenLeuchten(steps: number, abstand: number): number {
  if (!(abstand <= LEUCHT_NAEHE)) return 0;
  const welle = 0.5 + 0.5 * Math.sin((steps / LEUCHT_PERIODE) * Math.PI * 2);
  // Zum Rand der Nähe hin ausblenden, damit das Leuchten nicht abrupt einsetzt.
  const rand = Math.min(1, (LEUCHT_NAEHE - abstand) / 24);
  return Math.round((0.2 + 0.5 * welle) * rand * 100) / 100;
}
