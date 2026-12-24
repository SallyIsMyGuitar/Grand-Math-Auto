/**
 * WL-1 – Kulissen: unbewegte Ausstattung mit eigenem Bild (`DecorationKind` „kulisse“). Sie wird in die Chunk-Texturen
 * gezeichnet und kostet deshalb weder Zeichenaufrufe noch zusätzlichen Grafikspeicher. Neue Motive je Datei ergänzen.
 */
import type { Rect } from '../../../world/types';
import type { PaintContext } from '../chunkPainter';
import { ALTSTADT_MOTIVE } from './altstadt';
import { BRUCH_MOTIVE } from './bruch';
import { KIRMES_MOTIVE } from './kirmes';
import { NEUSTADT_MOTIVE } from './neustadt';
import type { Box, Ctx } from './pinsel';
import { SEE_MOTIVE } from './see';
import { WALD_MOTIVE } from './wald';

export type Maler = (c: Ctx, b: Box, variante: number) => void;

export const KULISSEN: Readonly<Record<string, Maler>> = { ...KIRMES_MOTIVE, ...ALTSTADT_MOTIVE, ...WALD_MOTIVE, ...BRUCH_MOTIVE, ...SEE_MOTIVE, ...NEUSTADT_MOTIVE };

/** Zeichnet das Motiv; `false`, wenn es fehlt oder das Ziel keine vollständige Zeichenfläche ist (Test-Attrappen). */
export function maleKulisse(ctx: PaintContext, motiv: string, box: Rect, variante: number): boolean {
  const maler = KULISSEN[motiv];
  if (!maler || !('roundRect' in ctx) || !('ellipse' in ctx)) return false;
  const c = ctx as unknown as Ctx;
  c.save();
  c.globalAlpha = 1;
  c.translate(box.x, box.y);
  maler(c, { x: 0, y: 0, w: box.w, h: box.h }, variante);
  c.restore();
  return true;
}
