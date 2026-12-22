/**
 * OV-3 – Chunk-Darstellung im glatten Stil (Stilentscheidung OV-E1, Vorschlag A): Kantenglättung, weiche Schatten,
 * abgerundete Ecken an Gebäuden und Plätzen, Bäume mit Verlauf, moderne Schilder. Gleiche Elemente und Lage wie die
 * übrigen Stile (Darstellungsmodell unverändert); Kollision und Kartendaten bleiben unberührt.
 */
import type { RenderItem } from '../../world/renderModel';
import type { Rect } from '../../world/types';
import type { PaintContext } from './chunkPainter';
import { glattTile, KACHEL_AUFLOESUNG } from './glattTiles';
import { naechste, PALETTE_V2 } from './palette';

const hex = (c: number): string => `#${(c & 0xffffff).toString(16).padStart(6, '0')}`;
const P = PALETTE_V2;

/** Weicher Schlagschatten nach Südosten (Gebäude, Bäume). */
export const GLATT_SCHATTEN = { dx: 5, dy: 6, blur: 6, alpha: 0.38 } as const;

type Ctx = PaintContext & Partial<Pick<CanvasRenderingContext2D, 'roundRect' | 'ellipse' | 'createRadialGradient' | 'createLinearGradient' | 'quadraticCurveTo'>> & {
  lineCap?: CanvasLineCap;
};

function rundRect(ctx: Ctx, b: Rect, r: number): void {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(b.x, b.y, b.w, b.h, Math.min(r, b.w / 2, b.h / 2));
  else {
    ctx.moveTo?.(b.x, b.y);
    ctx.lineTo?.(b.x + b.w, b.y);
    ctx.lineTo?.(b.x + b.w, b.y + b.h);
    ctx.lineTo?.(b.x, b.y + b.h);
    ctx.closePath?.();
  }
}

/** Abrundung je Ebene: Gebäude und Plätze weich, Straßen und Gehwege eckig (sie stoßen aneinander). */
const RUNDUNG: Partial<Record<RenderItem['layer'], number>> = { building: 3, plaza: 4, detail: 2, prop: 2 };

function muster(ctx: Ctx, item: RenderItem): boolean {
  if (!item.pattern || !ctx.createPattern) return false;
  const tile = glattTile(item.fill, item.pattern);
  const pat = tile ? ctx.createPattern(tile, 'repeat') : null;
  if (!pat) return false;
  if (typeof DOMMatrix !== 'undefined') pat.setTransform(new DOMMatrix().scaleSelf(1 / KACHEL_AUFLOESUNG, 1 / KACHEL_AUFLOESUNG));
  ctx.fillStyle = pat;
  return true;
}

function baum(ctx: Ctx, box: Rect, variante: number): void {
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2, r = box.w / 2;
  if (variante === 6) return zypresse(ctx, box);
  const nadel = variante === 5;
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = hex(P.N0);
  ctx.beginPath();
  ctx.arc(cx + r * 0.3, cy + r * 0.35, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  const laub = LAUB[variante];
  const dunkel = laub?.[0] ?? (nadel ? P.G1 : variante % 2 ? P.G2 : P.G3);
  const mittel = laub?.[1] ?? (nadel ? P.G2 : variante % 2 ? P.G3 : P.G4);
  const licht = laub?.[2] ?? (nadel ? P.G3 : P.G5);
  if (ctx.createRadialGradient) {
    const g = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.4, r * 0.1, cx, cy, r);
    g.addColorStop(0, hex(licht));
    g.addColorStop(0.45, hex(mittel));
    g.addColorStop(1, hex(dunkel));
    ctx.fillStyle = g;
  } else ctx.fillStyle = hex(mittel);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  // Kronenstruktur: drei weiche Lichtballen
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = hex(licht);
  for (const [dx, dy, f] of [[-0.35, -0.2, 0.42], [0.15, -0.4, 0.32], [-0.1, 0.2, 0.3]] as const) {
    ctx.beginPath();
    ctx.arc(cx + dx * r, cy + dy * r, f * r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Zypresse (Variante 6): schmale, hohe Krone in Schrägansicht. */
function zypresse(ctx: Ctx, box: Rect): void {
  const cx = box.x + box.w / 2, unten = box.y + box.h * 0.86, r = box.w * 0.27, hoch = box.h * 0.96;
  const tropfen = (dx: number, dy: number, f: number): void => {
    ctx.beginPath();
    ctx.moveTo?.(cx + dx, unten - hoch * f + dy);
    if (ctx.quadraticCurveTo) {
      ctx.quadraticCurveTo(cx + dx + r * 1.7 * f, unten + dy - r, cx + dx, unten + dy);
      ctx.quadraticCurveTo(cx + dx - r * 1.7 * f, unten + dy - r, cx + dx, unten - hoch * f + dy);
    } else ctx.arc(cx + dx, unten + dy - r, r * f, 0, Math.PI * 2);
    ctx.fill();
  };
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = hex(P.N0);
  tropfen(4, 3, 1);
  ctx.globalAlpha = 1;
  ctx.fillStyle = hex(P.G2);
  tropfen(0, 0, 1);
  ctx.fillStyle = hex(P.G3);
  tropfen(-r * 0.3, -2, 0.7);
}

/** Laubfarben der Varianten 7 bis 9: dunkel, mittel, licht. */
const LAUB: Readonly<Record<number, readonly [number, number, number]>> = {
  7: [P.G3, P.A7, P.N8],
  8: [P.R2, P.R4, P.A6],
  9: [P.R1, P.R2, P.R4],
};

function strauch(ctx: Ctx, box: Rect): void {
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2, r = Math.min(box.w, box.h) / 2;
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = hex(P.N0);
  ctx.beginPath();
  ctx.arc(cx + 2, cy + 2.5, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = hex(P.G3);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hex(P.G4);
  ctx.beginPath();
  ctx.arc(cx - r * 0.3, cy - r * 0.3, r * 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function hecke(ctx: Ctx, box: Rect): void {
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = hex(P.N0);
  rundRect(ctx, { x: box.x + 2, y: box.y + 3, w: box.w, h: box.h }, 4);
  ctx.fill();
  ctx.globalAlpha = 1;
  if (ctx.createLinearGradient) {
    const g = ctx.createLinearGradient(box.x, box.y, box.x, box.y + box.h);
    g.addColorStop(0, hex(P.G4));
    g.addColorStop(1, hex(P.G2));
    ctx.fillStyle = g;
  } else ctx.fillStyle = hex(P.G3);
  rundRect(ctx, box, 4);
  ctx.fill();
}

function laterne(ctx: Ctx, box: Rect): void {
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = hex(P.N0);
  ctx.beginPath();
  ctx.arc(cx + 2, cy + 2, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = hex(P.N3);
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hex(P.N8);
  ctx.beginPath();
  ctx.arc(cx, cy, 2, 0, Math.PI * 2);
  ctx.fill();
}

function bank(ctx: Ctx, box: Rect): void {
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = hex(P.N0);
  rundRect(ctx, { x: box.x + 2, y: box.y + 2, w: box.w, h: box.h }, 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = hex(P.E3);
  rundRect(ctx, box, 2);
  ctx.fill();
  ctx.fillStyle = hex(P.E4);
  const h = box.h >= box.w;
  for (let i = 1; i < 4; i++) {
    if (h) ctx.fillRect(box.x + (box.w * i) / 4 - 0.6, box.y + 1, 1.2, box.h - 2);
    else ctx.fillRect(box.x + 1, box.y + (box.h * i) / 4 - 0.6, box.w - 2, 1.2);
  }
}

function kuebel(ctx: Ctx, box: Rect): void {
  ctx.fillStyle = hex(P.S2);
  rundRect(ctx, box, 3);
  ctx.fill();
  ctx.fillStyle = hex(P.G3);
  rundRect(ctx, { x: box.x + 2, y: box.y + 2, w: box.w - 4, h: box.h - 4 }, 2);
  ctx.fill();
  for (const [fx, fy, c] of [[0.3, 0.4, P.A7], [0.65, 0.35, P.A1], [0.5, 0.68, P.N8]] as const) {
    ctx.fillStyle = hex(c);
    ctx.beginPath();
    ctx.arc(box.x + box.w * fx, box.y + box.h * fy, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function marktstand(ctx: Ctx, box: Rect, variante: number): void {
  const farbe = [P.R3, P.G3, P.W2, P.A6, P.A7, P.A3][variante % 6]!;
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = hex(P.N0);
  rundRect(ctx, { x: box.x + 4, y: box.y + 5, w: box.w, h: box.h }, 4);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Markise in Streifen, Licht von oben
  const n = Math.max(4, Math.round(box.w / 10));
  const sw = box.w / n;
  ctx.save();
  rundRect(ctx, box, 4);
  ctx.fillStyle = hex(P.N8);
  ctx.fill();
  for (let i = 1; i < n; i += 2) {
    ctx.fillStyle = hex(farbe);
    ctx.fillRect(box.x + i * sw, box.y, sw, box.h);
  }
  if (ctx.createLinearGradient) {
    const g = ctx.createLinearGradient(box.x, box.y, box.x, box.y + box.h);
    g.addColorStop(0, 'rgba(255,255,255,0.18)');
    g.addColorStop(0.55, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(22,20,27,0.22)');
    ctx.fillStyle = g;
    rundRect(ctx, box, 4);
    ctx.fill();
  }
  ctx.restore();
  // Volant an der Vorderkante
  ctx.fillStyle = hex(farbe);
  for (let i = 0; i < n; i++) {
    ctx.beginPath();
    ctx.arc(box.x + (i + 0.5) * sw, box.y + box.h - 1, sw / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = hex(P.N1);
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1;
  rundRect(ctx, box, 4);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export const GLATT_DEKO = new Set(['baum', 'strauch', 'laterne', 'bank', 'blumenkuebel', 'hecke', 'marktstand']);

/** Schild: abgerundete helle Plakette mit weicher Schrift. */
export function glattSchild(ctx: Ctx, text: string, mitte: { x: number; y: number }): void {
  if (!ctx.fillText) return;
  const w = Math.round(text.length * 6.2 + 14);
  const h = 15;
  const b = { x: mitte.x - w / 2, y: mitte.y - h / 2, w, h };
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = hex(P.N0);
  rundRect(ctx, { ...b, x: b.x + 1.5, y: b.y + 2 }, 5);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = hex(P.N8);
  rundRect(ctx, b, 5);
  ctx.fill();
  ctx.strokeStyle = hex(P.N5);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = hex(P.N1);
  ctx.font = `600 10px "Trebuchet MS", "Verdana", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, mitte.x, mitte.y + 0.5);
  ctx.textAlign = 'start';
  ctx.textBaseline = 'alphabetic';
}

/** Zeichnet ein Element im glatten Stil. */
export function paintGlattItem(c: PaintContext, item: RenderItem, box: Rect): void {
  const ctx = c as Ctx;
  if (item.deko && GLATT_DEKO.has(item.deko.art)) {
    if (item.deko.teil !== 0) return;
    const d = item.deko.box;
    switch (item.deko.art) {
      case 'baum': return baum(ctx, d, item.deko.variante);
      case 'strauch': return strauch(ctx, d);
      case 'laterne': return laterne(ctx, d);
      case 'bank': return bank(ctx, d);
      case 'blumenkuebel': return kuebel(ctx, d);
      case 'hecke': return hecke(ctx, d);
      case 'marktstand': return marktstand(ctx, d, item.deko.variante);
    }
  }
  const b = item.bounds;
  if (item.layer === 'post' && item.kind === 'rect') {
    // Poller: runde dunkle Säule mit hellem Kopf
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, r = Math.max(2.5, Math.min(b.w, b.h) / 2);
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = hex(P.N0);
    ctx.beginPath();
    ctx.arc(cx + 1.5, cy + 1.5, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = hex(P.N2);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hex(P.N5);
    ctx.beginPath();
    ctx.arc(cx - r * 0.25, cy - r * 0.25, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const farbe = (n: number): string => hex(naechste(n));
  ctx.globalAlpha = item.alpha ?? 1;
  ctx.fillStyle = farbe(item.fill);
  const r = RUNDUNG[item.layer] ?? 0;
  if (item.kind === 'rect') {
    const wasser = item.pattern?.kind === 'wasser';
    if (!item.noFill) {
      muster(ctx, item);
      if (r > 0 && b.w > 6 && b.h > 6) {
        rundRect(ctx, b, r);
        ctx.fill();
      } else ctx.fillRect(b.x, b.y, b.w, b.h);
      // Dächer: Lichtverlauf von oben links nach unten rechts
      if (item.layer === 'building' && item.pattern && ctx.createLinearGradient && b.w > 12 && b.h > 12) {
        const g = ctx.createLinearGradient(b.x, b.y, b.x + b.w * 0.3, b.y + b.h);
        g.addColorStop(0, 'rgba(255,255,255,0.14)');
        g.addColorStop(0.5, 'rgba(255,255,255,0)');
        g.addColorStop(1, 'rgba(22,20,27,0.16)');
        ctx.fillStyle = g;
        rundRect(ctx, b, r);
        ctx.fill();
      }
    }
    if (item.stroke) {
      ctx.strokeStyle = wasser ? hex(P.W4) : farbe(item.stroke.color);
      ctx.lineWidth = wasser ? 2 : item.stroke.width;
      const o = ctx.lineWidth / 2;
      const inner = { x: b.x + o, y: b.y + o, w: b.w - 2 * o, h: b.h - 2 * o };
      if (r > 0) {
        rundRect(ctx, inner, r);
        ctx.stroke();
      } else ctx.strokeRect(inner.x, inner.y, inner.w, inner.h);
    }
  } else if (item.kind === 'circle') {
    ctx.beginPath();
    ctx.arc(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, 0, Math.PI * 2);
    if (!item.noFill) ctx.fill();
    if (item.stroke) {
      ctx.strokeStyle = farbe(item.stroke.color);
      ctx.lineWidth = item.stroke.width;
      ctx.stroke();
    }
  } else if (item.kind === 'poly' && item.points && item.points.length >= 3 && ctx.moveTo && ctx.lineTo && ctx.closePath) {
    const [first, ...rest] = item.points;
    ctx.beginPath();
    ctx.moveTo(first!.x, first!.y);
    for (const p of rest) ctx.lineTo(p.x, p.y);
    ctx.closePath();
    if (!item.noFill) ctx.fill();
    if (item.stroke) {
      ctx.strokeStyle = farbe(item.stroke.color);
      ctx.lineWidth = item.stroke.width;
      ctx.stroke();
    }
  } else if (item.kind === 'label' && item.text) {
    glattSchild(ctx, item.text, { x: b.x + b.w / 2, y: b.y + b.h / 2 });
  } else if (item.dashes) {
    const d = item.dashes;
    const period = d.dash + d.gap;
    ctx.strokeStyle = farbe(item.fill);
    ctx.lineWidth = d.thickness;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (d.horizontal) {
      const y = b.y + b.h / 2;
      const first = Math.max(0, Math.floor((box.x - b.x) / period));
      for (let x = b.x + first * period; x < b.x + b.w && x < box.x + box.w; x += period) {
        ctx.moveTo?.(x + d.thickness / 2, y);
        ctx.lineTo?.(Math.min(x + d.dash, b.x + b.w) - d.thickness / 2, y);
      }
    } else {
      const x = b.x + b.w / 2;
      const first = Math.max(0, Math.floor((box.y - b.y) / period));
      for (let y = b.y + first * period; y < b.y + b.h && y < box.y + box.h; y += period) {
        ctx.moveTo?.(x, y + d.thickness / 2);
        ctx.lineTo?.(x, Math.min(y + d.dash, b.y + b.h) - d.thickness / 2);
      }
    }
    ctx.stroke();
    ctx.lineCap = 'butt';
  }
  ctx.globalAlpha = 1;
}
