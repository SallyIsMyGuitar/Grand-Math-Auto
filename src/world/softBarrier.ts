/**
 * Weiche Sperren für Figuren (ZH-23, H-1; G6): kleine Rechtecke an Figurenpositionen, die bestimmte Kanäle am Durchdringen
 * hindern, ohne Verletzung, Bestrafung oder Rückprall. Der Mechanismus ist kanalbezogen und allgemein gehalten; heute wirkt er
 * nur im Fahrzeugkanal gegenüber den Lehrkräften, später kann derselbe Datensatz im Fußgängerkanal für Passanten dienen
 * (Z18, Z20), ohne dass Standorte zusätzlich gepflegt werden müssen.
 *
 * Die Sperren sind **keine zweite Positionsquelle**: sie werden beim Kompilieren aus den vorhandenen Figurenpositionen
 * (Anbieter aus `places`) abgeleitet. Die Rechtecke gehören nicht zu den harten Collidern; die Auflösung (Fahrzeug:
 * `stepVehicle`, Parameter `soft`) schiebt ohne Rückprall heraus und nimmt nur die Geschwindigkeit gegen die Sperre.
 */
import type { Rect } from './types';

export type BarrierChannel = 'fahrzeug' | 'fussgaenger';

export interface FigureBarrier {
  /** Kennung der Figur (bei Lehrkräften `Provider.id`). */
  id: string;
  x: number;
  y: number;
  /** Kanäle, für die die Sperre gilt. */
  channels: readonly BarrierChannel[];
}

/** Halbe Kantenlänge der Sperre in Pixeln (Quadrat 16 × 16 px: etwas breiter als der Oberkörper der Figur, 13 px). */
export const FIGURE_BARRIER_HALF = 8;

/** Rechtecke der Sperren eines Kanals (Reihenfolge wie `barriers`). */
export function figureBarrierRects(barriers: readonly FigureBarrier[], channel: BarrierChannel): Rect[] {
  return barriers
    .filter((b) => b.channels.includes(channel))
    .map((b) => ({ x: b.x - FIGURE_BARRIER_HALF, y: b.y - FIGURE_BARRIER_HALF, w: 2 * FIGURE_BARRIER_HALF, h: 2 * FIGURE_BARRIER_HALF }));
}
