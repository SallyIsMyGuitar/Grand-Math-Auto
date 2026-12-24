import { RENDER_LAYERS, type RenderItem, type RenderLayer, type RenderModel } from '../../world/renderModel';
import { patternTile } from './patterns';
import { pixelTile } from './pixelTiles';
import { PIXEL_DEKO, zeichneDeko, zeichneSchild } from './pixelDeko';
import { PALETTE_V2, naechste } from './palette';
import { GLATT_SCHATTEN, paintGlattItem } from './glattPainter';
import { maleKulisse } from './kulissen';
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

const RENDER_RANK = Object.fromEntries(RENDER_LAYERS.map((l, i) => [l, i])) as Record<RenderLayer, number>;

export const cssColor = (n: number): string => `#${(n & 0xffffff).toString(16).padStart(6, '0')}`;

const intersects = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

/**
 * Darstellungsstil der Chunk-Texturen. `klassisch`: bisherige Muster und Vektorformen (v2-Karten ohne Pixel-Art,
 * Testfixtures). `pixel` (O-1): Farben der Palette v2, Pixel-Art-Bodenmuster, Kreise und Vielecke ohne Kantenglättung,
 * Uferkanten und Schlagschatten der Gebäude nach Südosten. Kollision und Kartendaten bleiben unberührt.
 */
export type ChunkStil = 'klassisch' | 'pixel' | 'glatt';

/** Schlagschatten (Stilleitfaden: fest nach Südosten, 2–4 px; ASSET_PRODUCTION 1.4: N0 mit 35 % Deckkraft). */
export const SCHATTEN = { dx: 4, dy: 4, alpha: 0.35, farbe: PALETTE_V2.N0 } as const;

/** Kreisscheibe bzw. Ring zeilenweise mit ganzzahligen Spannen (keine Kantenglättung). */
function pixelKreis(ctx: PaintContext, cx: number, cy: number, r: number, innen = 0): void {
  for (let y = Math.floor(cy - r); y < Math.ceil(cy + r); y++) {
    const dy = y + 0.5 - cy;
    const h = r * r - dy * dy;
    if (h <= 0) continue;
    const half = Math.sqrt(h);
    const x0 = Math.round(cx - half);
    const x1 = Math.round(cx + half);
    const hi = innen * innen - dy * dy;
    if (innen > 0 && hi > 0) {
      const ih = Math.sqrt(hi);
      const i0 = Math.round(cx - ih);
      const i1 = Math.round(cx + ih);
      if (i0 > x0) ctx.fillRect(x0, y, i0 - x0, 1);
      if (x1 > i1) ctx.fillRect(i1, y, x1 - i1, 1);
    } else if (x1 > x0) ctx.fillRect(x0, y, x1 - x0, 1);
  }
}

/** Vieleck zeilenweise (gerade-ungerade-Regel, Abtastung in Pixelmitte), keine Kantenglättung. */
function pixelVieleck(ctx: PaintContext, pts: readonly { x: number; y: number }[]): void {
  const ys = pts.map((p) => p.y);
  for (let y = Math.floor(Math.min(...ys)); y < Math.ceil(Math.max(...ys)); y++) {
    const yc = y + 0.5;
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i]!;
      const b = pts[(i + 1) % pts.length]!;
      if ((a.y <= yc && b.y > yc) || (b.y <= yc && a.y > yc)) xs.push(a.x + ((yc - a.y) / (b.y - a.y)) * (b.x - a.x));
    }
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const x0 = Math.round(xs[i]!);
      const x1 = Math.round(xs[i + 1]!);
      if (x1 > x0) ctx.fillRect(x0, y, x1 - x0, 1);
    }
  }
}

/** Uferkante einer Wasserfläche: heller Rand (W4) außen, Schatten des Ufers (W1) innen oben und links (Licht von oben links). */
function pixelUfer(ctx: PaintContext, b: Rect, breite: number): void {
  const x = Math.round(b.x), y = Math.round(b.y), w = Math.round(b.w), h = Math.round(b.h);
  const r = Math.max(1, Math.min(2, Math.round(breite)));
  ctx.fillStyle = cssColor(PALETTE_V2.W4);
  ctx.fillRect(x, y, w, r);
  ctx.fillRect(x, y + h - r, w, r);
  ctx.fillRect(x, y, r, h);
  ctx.fillRect(x + w - r, y, r, h);
  ctx.fillStyle = cssColor(PALETTE_V2.W1);
  ctx.fillRect(x + r, y + r, w - 2 * r, 2);
  ctx.fillRect(x + r, y + r, 2, h - 2 * r);
}

function paintItem(ctx: PaintContext, item: RenderItem, box: Rect, stil: ChunkStil = 'klassisch'): void {
  if (item.deko?.motiv && maleKulisse(ctx, item.deko.motiv, item.deko.box, item.deko.variante)) return;
  if (stil === 'pixel') {
    paintPixelItem(ctx, item, box);
    return;
  }
  if (stil === 'glatt') {
    paintGlattItem(ctx, item, box);
    return;
  }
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

/** O-1: Pixel-Art-Variante von `paintItem` (Farben der Palette v2, keine Kantenglättung). Beschriftungen bleiben unverändert (O-2). */
function paintPixelItem(ctx: PaintContext, item: RenderItem, box: Rect): void {
  // O-2: Ausstattung mit eigener Pixel-Art einmal beim ersten Teil zeichnen, übrige Teile überspringen.
  if (item.deko && PIXEL_DEKO.has(item.deko.art)) {
    if (item.deko.teil === 0) zeichneDeko(ctx, item.deko.art, item.deko.variante, item.deko.box);
    return;
  }
  const b = item.bounds;
  const farbe = (c: number): string => cssColor(naechste(c));
  ctx.globalAlpha = item.alpha ?? 1;
  ctx.fillStyle = farbe(item.fill);
  if (item.kind === 'rect') {
    const wasser = item.pattern?.kind === 'wasser';
    if (!item.noFill) {
      if (item.pattern && ctx.createPattern) {
        const tile = pixelTile(item.fill, item.pattern);
        const pat = tile ? ctx.createPattern(tile, 'repeat') : null;
        if (pat) ctx.fillStyle = pat;
      }
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
    if (item.stroke) {
      if (wasser) pixelUfer(ctx, b, item.stroke.width);
      else {
        const w = Math.max(1, Math.round(item.stroke.width));
        ctx.fillStyle = farbe(item.stroke.color);
        const x = Math.round(b.x), y = Math.round(b.y), bw = Math.round(b.w), bh = Math.round(b.h);
        ctx.fillRect(x, y, bw, w);
        ctx.fillRect(x, y + bh - w, bw, w);
        ctx.fillRect(x, y, w, bh);
        ctx.fillRect(x + bw - w, y, w, bh);
      }
    }
  } else if (item.kind === 'circle') {
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const r = b.w / 2;
    if (item.stroke) {
      ctx.fillStyle = farbe(item.stroke.color);
      pixelKreis(ctx, cx, cy, r + item.stroke.width / 2, item.noFill ? Math.max(0, r - item.stroke.width / 2) : 0);
    }
    if (!item.noFill) {
      ctx.fillStyle = farbe(item.fill);
      pixelKreis(ctx, cx, cy, item.stroke ? r - item.stroke.width / 2 : r);
    }
  } else if (item.kind === 'poly' && item.points && item.points.length >= 3) {
    if (!item.noFill) pixelVieleck(ctx, item.points);
    if (item.stroke && ctx.moveTo && ctx.lineTo && ctx.closePath) {
      paintItem(ctx, { ...item, noFill: true, fill: naechste(item.fill), stroke: { ...item.stroke, color: naechste(item.stroke.color) } }, box);
    }
  } else if (item.kind === 'label' && item.text) {
    zeichneSchild(ctx, item.text, { x: b.x + b.w / 2, y: b.y + b.h / 2 });
  } else if (item.dashes) {
    paintItem(ctx, { ...item, fill: naechste(item.fill) }, box);
  }
}

/** Ein Rechteck der Gebäudeschicht, das in keinem anderen liegt (Grundriss samt Wand), wirft einen Schatten. */
function schattenwerfer(items: readonly RenderItem[]): Rect[] {
  const kandidaten = items
    .filter((i) => i.layer === 'building' && i.kind === 'rect' && !i.noFill && i.alpha === undefined)
    .map((i) => i.bounds)
    .sort((a, b) => b.w * b.h - a.w * a.h);
  const out: Rect[] = [];
  for (const r of kandidaten) if (!out.some((o) => enthaelt(o, r))) out.push(r);
  return out;
}

let schattenFlaeche: HTMLCanvasElement | null = null;

/**
 * Schlagschatten aller Gebäude, die den Ausschnitt `box` berühren: deckend in eine Maske, dann einmal mit 35 % über
 * den Boden (überlappende Schatten werden nicht doppelt dunkel). Ohne DOM oder `drawImage` (Test-Attrappen) entfällt er.
 */
function zeichneSchatten(ctx: PaintContext, items: readonly RenderItem[], box: Rect, glatt = false): void {
  if (!ctx.drawImage || typeof document === 'undefined') return;
  const werfer = schattenwerfer(items);
  if (werfer.length === 0) return;
  // Maske nur so groß wie die Schatten im Ausschnitt (spart Füll- und Zeichenaufwand auf dem iPad).
  const dx = glatt ? GLATT_SCHATTEN.dx : SCHATTEN.dx;
  const dy = glatt ? GLATT_SCHATTEN.dy : SCHATTEN.dy;
  const rand = glatt ? GLATT_SCHATTEN.blur : 0;
  const x0 = Math.max(box.x, Math.min(...werfer.map((r) => Math.round(r.x + dx - rand))));
  const y0 = Math.max(box.y, Math.min(...werfer.map((r) => Math.round(r.y + dy - rand))));
  const x1 = Math.min(box.x + box.w, Math.max(...werfer.map((r) => Math.round(r.x + r.w + dx + rand))));
  const y1 = Math.min(box.y + box.h, Math.max(...werfer.map((r) => Math.round(r.y + r.h + dy + rand))));
  if (x1 <= x0 || y1 <= y0) return;
  schattenFlaeche ??= document.createElement('canvas');
  const c = schattenFlaeche;
  // OV-3: Im glatten Stil entsteht die Maske in Viertelauflösung; das weiche Hochskalieren ergibt den weichen Rand.
  const q = glatt ? 4 : 1;
  const mw = Math.ceil((x1 - x0) / q) + 2;
  const mh = Math.ceil((y1 - y0) / q) + 2;
  if (c.width < mw || c.height < mh) {
    c.width = Math.max(c.width, mw);
    c.height = Math.max(c.height, mh);
  }
  const g = c.getContext('2d');
  if (!g) return;
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = cssColor(SCHATTEN.farbe);
  if (glatt) for (const r of werfer) g.fillRect((r.x + dx - x0) / q, (r.y + dy - y0) / q, r.w / q, r.h / q);
  else for (const r of werfer) g.fillRect(Math.round(r.x + SCHATTEN.dx) - x0, Math.round(r.y + SCHATTEN.dy) - y0, Math.round(r.w), Math.round(r.h));
  ctx.save();
  ctx.translate(x0, y0);
  ctx.globalAlpha = glatt ? GLATT_SCHATTEN.alpha : SCHATTEN.alpha;
  ctx.imageSmoothingEnabled = glatt;
  if (glatt) (ctx as unknown as CanvasRenderingContext2D).drawImage(c, 0, 0, mw, mh, 0, 0, mw * q, mh * q);
  else ctx.drawImage(c, 0, 0);
  ctx.restore();
  ctx.globalAlpha = 1;
}

/** Gibt die Schattenmaske frei (beim Zerstören des Chunk-Renderers). */
export function clearSchattenFlaeche(): void {
  if (schattenFlaeche) {
    schattenFlaeche.width = 0;
    schattenFlaeche.height = 0;
  }
  schattenFlaeche = null;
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
export function paintChunk(ctx: PaintContext, model: RenderModel, box: Rect, overlays: readonly ChunkOverlay[] = [], stil: ChunkStil = 'klassisch'): number {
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
  // O-1: Schatten liegen über Boden, Straßen und Plätzen, aber unter den Gebäuden. Auch Gebäude knapp außerhalb des
  // Ausschnitts werfen ihren Schatten hinein (Erweiterung um den Versatz).
  let schattenOffen = stil === 'pixel' || stil === 'glatt';
  const sr = stil === 'glatt' ? GLATT_SCHATTEN.dx + 2 * GLATT_SCHATTEN.blur : SCHATTEN.dx;
  const schattenBox: Rect = { x: box.x - sr, y: box.y - sr, w: box.w + 2 * sr, h: box.h + 2 * sr };
  const zeichneSchattenJetzt = (): void => {
    schattenOffen = false;
    zeichneSchatten(ctx, model.items.filter((i) => i.layer === 'building' && intersects(i.bounds, schattenBox)), box, stil === 'glatt');
  };
  for (const item of model.items) {
    if (schattenOffen && RENDER_RANK[item.layer] >= RENDER_RANK.building) zeichneSchattenJetzt();
    if (!intersects(item.bounds, box)) continue;
    if (overlays.some((o) => o.ersetzt?.includes(item.layer) && enthaelt(o, item.bounds))) continue;
    if (sichtbar.length > 0 && item.layer === 'marker') {
      spaet.push(item);
      continue;
    }
    paintItem(ctx, item, box, stil);
    drawn++;
  }
  if (schattenOffen) zeichneSchattenJetzt();
  if (sichtbar.length > 0) {
    ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = false;
    for (const o of sichtbar) ctx.drawImage!(o.image, o.x, o.y);
    for (const item of spaet) {
      paintItem(ctx, item, box, stil);
      drawn++;
    }
  }
  ctx.restore();
  return drawn;
}
