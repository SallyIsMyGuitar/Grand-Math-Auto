import type { RenderItem, RenderLayer, RenderModel } from '../../world/renderModel';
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
  /** Optional: Streckenzüge (Rauten der Ortsmarkierungen). */
  moveTo?(x: number, y: number): void;
  lineTo?(x: number, y: number): void;
  closePath?(): void;
  /** Optional: Beschriftungen (Gebäudenamen); fehlt in Test-Attrappen. */
  fillText?(text: string, x: number, y: number): void;
  /** Optional: eingebackene Pixel-Art-Schicht (GRAFIK-05); fehlt in Test-Attrappen. */
  drawImage?(image: CanvasImageSource, x: number, y: number): void;
  imageSmoothingEnabled?: boolean;
  font?: string;
  textAlign?: CanvasTextAlign;
  textBaseline?: CanvasTextBaseline;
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
    if (!item.noFill) ctx.fill();
    if (item.stroke) {
      ctx.strokeStyle = cssColor(item.stroke.color);
      ctx.lineWidth = item.stroke.width;
      ctx.stroke();
    }
  } else if (item.kind === 'poly' && item.points && item.points.length >= 3) {
    if (ctx.moveTo && ctx.lineTo && ctx.closePath) {
      const [first, ...rest] = item.points;
      if (first) {
        ctx.beginPath();
        ctx.moveTo(first.x, first.y);
        for (const p of rest) ctx.lineTo(p.x, p.y);
        ctx.closePath();
        if (!item.noFill) ctx.fill();
        if (item.stroke) {
          ctx.strokeStyle = cssColor(item.stroke.color);
          ctx.lineWidth = item.stroke.width;
          ctx.stroke();
        }
      }
    } else {
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
  } else if (item.kind === 'label' && item.text) {
    const size = item.textSize ?? 11;
    if (item.plate) {
      ctx.globalAlpha = item.plate.alpha;
      ctx.fillStyle = cssColor(item.plate.color);
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.globalAlpha = item.alpha ?? 1;
    }
    if (ctx.fillText) {
      ctx.fillStyle = cssColor(item.fill);
      ctx.font = `600 ${size}px "Trebuchet MS", "Verdana", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.text, b.x + b.w / 2, b.y + b.h / 2 + 1);
      ctx.textAlign = 'start';
      ctx.textBaseline = 'alphabetic';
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

/** Statische Bildschicht in Weltpixeln (GRAFIK-05: Pixel-Art des Vertikalschnitts), unskaliert und ganzzahlig platziert. */
export interface ChunkOverlay {
  image: CanvasImageSource;
  x: number;
  y: number;
  w: number;
  h: number;
  /**
   * GRAFIK-05.2: Ebenen, deren Vektorelemente die Bildschicht vollständig ersetzt. Liegt ein solches Element ganz im
   * Bereich der Bildschicht, wird es nicht gezeichnet (sonst scheint z. B. die weiße Vektorkontur der Poller durch
   * transparente Pixel der Pixel-Art). Nur Darstellung; Kollision und Kartendaten sind davon unberührt.
   */
  ersetzt?: readonly RenderLayer[];
}

const enthaelt = (a: Rect, b: Rect): boolean => b.x >= a.x && b.y >= a.y && b.x + b.w <= a.x + a.w && b.y + b.h <= a.y + a.h;

/**
 * Zeichnet den Weltausschnitt `box` (Chunk samt Überlappung) aus dem Darstellungsmodell. Das Koordinatensystem des
 * Zielcanvas beginnt in der linken oberen Ecke von `box`. Gibt die Zahl der gezeichneten Elemente zurück.
 */
export function paintChunk(ctx: PaintContext, model: RenderModel, box: Rect, overlays: readonly ChunkOverlay[] = []): number {
  ctx.save();
  ctx.translate(-box.x, -box.y);
  ctx.globalAlpha = 1;
  ctx.fillStyle = cssColor(model.borderColor);
  ctx.fillRect(box.x, box.y, box.w, box.h); // Kartenrand außerhalb der Welt
  const sichtbar = ctx.drawImage ? overlays.filter((o) => intersects(o, box)) : [];
  let drawn = 0;
  // Ortsmarkierungen (letzte Schicht) bleiben über einer eingebackenen Bildschicht sichtbar; ohne Bildschicht ist die
  // Reihenfolge unverändert, weil `marker` ohnehin die letzte Schicht des Modells ist.
  const spaet: RenderItem[] = [];
  for (const item of model.items) {
    if (!intersects(item.bounds, box)) continue;
    if (overlays.some((o) => o.ersetzt?.includes(item.layer) && enthaelt(o, item.bounds))) continue;
    if (sichtbar.length > 0 && item.layer === 'marker') {
      spaet.push(item);
      continue;
    }
    paintItem(ctx, item, box);
    drawn++;
  }
  if (sichtbar.length > 0) {
    ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = false;
    for (const o of sichtbar) ctx.drawImage!(o.image, o.x, o.y);
    for (const item of spaet) {
      paintItem(ctx, item, box);
      drawn++;
    }
  }
  ctx.restore();
  return drawn;
}
