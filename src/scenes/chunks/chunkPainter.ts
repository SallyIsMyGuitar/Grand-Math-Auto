import type { RenderItem, RenderModel } from '../../world/renderModel';
import { patternTile } from './patterns';
import type { Rect } from '../../world/types';

/** Der vom Painter benötigte Ausschnitt der Canvas-2D-API (für Tests ersetzbar). */
export interface PaintContext {
  fillStyle: string | CanvasGradient | CanvasPattern;
  strokeStyle: string | CanvasGradient | CanvasPattern;
  lineWidth: number;
  globalAlpha: number;
  fillRect(x: number, y: number, w: number, h: number): void;
  strokeRect(x: number, y: number, w: number, h: number): void;
  beginPath(): void;
  arc(x: number, y: number, r: number, start: number, end: number): void;
  fill(): void;
  stroke(): void;
  save(): void;
  restore(): void;
  translate(x: number, y: number): void;
  /** Optional: Musterfüllung (fehlt in Unit-Test-Attrappen; dann einfarbige Fläche). */
  createPattern?(image: CanvasImageSource, repetition: string): CanvasPattern | null;
}

export const cssColor = (n: number): string => `#${(n & 0xffffff).toString(16).padStart(6, '0')}`;

const intersects = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function paintItem(ctx: PaintContext, item: RenderItem, box: Rect): void {
  const b = item.bounds;
  ctx.globalAlpha = item.alpha ?? 1;
  ctx.fillStyle = cssColor(item.fill);
  if (item.kind === 'rect') {
    if (!item.noFill) {
      if (item.pattern && ctx.createPattern) {
        const tile = patternTile(item.fill, item.pattern);
        const pat = tile ? ctx.createPattern(tile, 'repeat') : null;
        if (pat) ctx.fillStyle = pat;
      }
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
    if (item.stroke) {
      ctx.strokeStyle = cssColor(item.stroke.color);
      ctx.lineWidth = item.stroke.width;
      // Linie innen an der Kante (wie die Legacy-Darstellung der Wasserflächen).
      const o = item.stroke.width / 2;
      ctx.strokeRect(b.x + o, b.y + o, b.w - item.stroke.width, b.h - item.stroke.width);
    }
  } else if (item.kind === 'circle') {
    ctx.beginPath();
    ctx.arc(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, 0, Math.PI * 2);
    ctx.fill();
    if (item.stroke) {
      ctx.strokeStyle = cssColor(item.stroke.color);
      ctx.lineWidth = item.stroke.width;
      ctx.stroke();
    }
  } else if (item.dashes) {
    const d = item.dashes;
    const period = d.dash + d.gap;
    if (d.horizontal) {
      const y = b.y + b.h / 2 - d.thickness / 2;
      const first = Math.max(0, Math.floor((box.x - b.x) / period));
      for (let x = b.x + first * period; x < b.x + b.w && x < box.x + box.w; x += period) ctx.fillRect(x, y, Math.min(d.dash, b.x + b.w - x), d.thickness);
    } else {
      const x = b.x + b.w / 2 - d.thickness / 2;
      const first = Math.max(0, Math.floor((box.y - b.y) / period));
      for (let y = b.y + first * period; y < b.y + b.h && y < box.y + box.h; y += period) ctx.fillRect(x, y, d.thickness, Math.min(d.dash, b.y + b.h - y));
    }
  }
}

/**
 * Zeichnet den Weltausschnitt `box` (Chunk samt Überlappung) aus dem Darstellungsmodell. Das Koordinatensystem des
 * Zielcanvas beginnt in der linken oberen Ecke von `box`. Gibt die Zahl der gezeichneten Elemente zurück.
 */
export function paintChunk(ctx: PaintContext, model: RenderModel, box: Rect): number {
  ctx.save();
  ctx.translate(-box.x, -box.y);
  ctx.globalAlpha = 1;
  ctx.fillStyle = cssColor(model.borderColor);
  ctx.fillRect(box.x, box.y, box.w, box.h); // Kartenrand außerhalb der Welt
  let drawn = 0;
  for (const item of model.items) {
    if (!intersects(item.bounds, box)) continue;
    paintItem(ctx, item, box);
    drawn++;
  }
  ctx.restore();
  return drawn;
}
