import type { PaintContext } from './chunkPainter';
import { PALETTE_V2 as P } from './palette';

/**
 * O-2: Ausstattung als Pixel-Art zur Laufzeit (Bäume, Sträucher, Laternen, Bänke, Blumenkübel, Hecken) und
 * Gebäudeschilder als Pixelplaketten. Nur Farben der Palette v2 und die Schattenebene (N0, 35 %); Licht von oben links,
 * Schlagschatten nach Südosten (Stilleitfaden). Zeichnet ausschließlich mit `fillRect` (keine Kantenglättung).
 * Lage und Größe folgen der Box des Ausstattungsobjekts; Kollision und Kartendaten bleiben unberührt.
 */

const hex = (c: number): string => `#${(c & 0xffffff).toString(16).padStart(6, '0')}`;
const SCHATTEN_ALPHA = 0.35;

/** Deterministischer Zufall je Objekt (Lage als Startwert). */
function zufall(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function rect(ctx: PaintContext, x: number, y: number, w: number, h: number, c: number): void {
  ctx.fillStyle = hex(c);
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** Kreisscheibe zeilenweise; `nur(x, y)` kann einzelne Spannen begrenzen (z. B. Lichtkante). */
function scheibe(ctx: PaintContext, cx: number, cy: number, r: number, c: number): void {
  ctx.fillStyle = hex(c);
  for (let y = Math.floor(cy - r); y < Math.ceil(cy + r); y++) {
    const dy = y + 0.5 - cy;
    const h = r * r - dy * dy;
    if (h <= 0) continue;
    const half = Math.sqrt(h);
    const x0 = Math.round(cx - half);
    const x1 = Math.round(cx + half);
    if (x1 > x0) ctx.fillRect(x0, y, x1 - x0, 1);
  }
}

function schatten(ctx: PaintContext, zeichne: () => void): void {
  const a = ctx.globalAlpha;
  ctx.globalAlpha = SCHATTEN_ALPHA;
  zeichne();
  ctx.globalAlpha = a;
}

/** Laubkrone: Kontur G1, Krone in zwei Tönen, Blattbüschel, Lichtkante oben links. */
function krone(ctx: PaintContext, cx: number, cy: number, r: number, variante: number, seed: number, klein = false): void {
  const nadel = !klein && variante % 6 === 5;
  const [kontur, dunkel, mittel, licht] = nadel
    ? [P.G1, P.G1, P.G2, P.G3]
    : klein
      ? [P.G2, P.G3, P.G3, P.G4]
      : variante % 3 === 1
        ? [P.G1, P.G2, P.G3, P.G4]
        : [P.G1, P.G2, P.G2, P.G3];
  schatten(ctx, () => scheibe(ctx, cx + 3, cy + 4, r, P.N0));
  scheibe(ctx, cx, cy, r, kontur);
  scheibe(ctx, cx, cy, r - 1, dunkel);
  scheibe(ctx, cx - r * 0.12, cy - r * 0.12, r * 0.78, mittel);
  const rnd = zufall(seed);
  // Büschel: kleine Scheiben am Kronenrand bzw. Nadelstruktur als Ringe
  if (nadel) {
    for (let k = r * 0.75; k > 2; k -= 3) {
      ctx.fillStyle = hex(k % 2 < 1 ? P.G2 : P.G3);
      for (let i = 0; i < 8; i++) {
        const w = (i / 8) * Math.PI * 2 + rnd() * 0.3;
        ctx.fillRect(Math.round(cx + Math.cos(w) * k), Math.round(cy + Math.sin(w) * k), 1, 1);
      }
    }
  } else {
    const n = Math.max(3, Math.round(r / 2.5));
    for (let i = 0; i < n; i++) {
      const w = rnd() * Math.PI * 2;
      const d = r * (0.35 + rnd() * 0.4);
      const bx = cx + Math.cos(w) * d;
      const by = cy + Math.sin(w) * d;
      const br = Math.max(1.5, r * (0.18 + rnd() * 0.1));
      // Büschel auf der Lichtseite heller
      scheibe(ctx, bx, by, br, Math.cos(w) + Math.sin(w) < -0.3 ? licht : dunkel);
    }
  }
  scheibe(ctx, cx - r * 0.35, cy - r * 0.35, Math.max(1.5, r * 0.28), licht);
  rect(ctx, cx - r * 0.45, cy - r * 0.5, 2, 1, nadel ? P.G4 : klein ? P.G5 : P.G4);
}

export type DekoBox = { x: number; y: number; w: number; h: number };

/** Arten mit eigener Pixel-Art; alle übrigen zeichnet der Painter wie bisher. */
export const PIXEL_DEKO = new Set(['baum', 'strauch', 'laterne', 'bank', 'blumenkuebel', 'hecke']);

export function zeichneDeko(ctx: PaintContext, art: string, variante: number, b: DekoBox): void {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const seed = Math.round(b.x * 31 + b.y * 17);
  ctx.globalAlpha = 1;
  switch (art) {
    case 'baum':
      krone(ctx, cx, cy, Math.min(b.w, b.h) / 2, variante, seed);
      break;
    case 'strauch':
      krone(ctx, cx, cy, Math.min(b.w, b.h) / 2, variante, seed, true);
      break;
    case 'laterne': {
      // Draufsicht: runder Leuchtenkopf mit Fassung, kein Leuchthof (konstante Tagesbeleuchtung, Z58).
      schatten(ctx, () => scheibe(ctx, cx + 3, cy + 3, 5, P.N0));
      scheibe(ctx, cx, cy, 5, P.N1);
      scheibe(ctx, cx, cy, 4, P.N3);
      scheibe(ctx, cx, cy, 2.6, P.N7);
      rect(ctx, cx - 2, cy - 2, 1, 1, P.N8);
      break;
    }
    case 'bank': {
      const h = b.w >= b.h;
      const s = h ? { x: cx - 22, y: cy - 6, w: 44, h: 12 } : { x: cx - 6, y: cy - 22, w: 12, h: 44 };
      schatten(ctx, () => rect(ctx, s.x + 3, s.y + 3, s.w, s.h, P.N0));
      rect(ctx, s.x, s.y, s.w, s.h, P.E1);
      // Latten mit Lichtkante
      const n = 3;
      for (let i = 0; i < n; i++) {
        if (h) {
          const y = s.y + 1 + i * ((s.h - 2) / n);
          rect(ctx, s.x + 1, y, s.w - 2, (s.h - 2) / n - 1, P.E3);
          rect(ctx, s.x + 1, y, s.w - 2, 1, P.E4);
        } else {
          const x = s.x + 1 + i * ((s.w - 2) / n);
          rect(ctx, x, s.y + 1, (s.w - 2) / n - 1, s.h - 2, P.E3);
          rect(ctx, x, s.y + 1, 1, s.h - 2, P.E4);
        }
      }
      // Gestell an den Enden
      if (h) {
        rect(ctx, s.x + 4, s.y - 1, 3, s.h + 2, P.N2);
        rect(ctx, s.x + s.w - 7, s.y - 1, 3, s.h + 2, P.N2);
      } else {
        rect(ctx, s.x - 1, s.y + 4, s.w + 2, 3, P.N2);
        rect(ctx, s.x - 1, s.y + s.h - 7, s.w + 2, 3, P.N2);
      }
      break;
    }
    case 'blumenkuebel': {
      schatten(ctx, () => rect(ctx, b.x + 2, b.y + 2, b.w, b.h, P.N0));
      rect(ctx, b.x, b.y, b.w, b.h, P.H1);
      rect(ctx, b.x + 1, b.y + 1, b.w - 2, b.h - 2, P.H2);
      rect(ctx, b.x + 1, b.y + 1, b.w - 2, 1, P.H3);
      rect(ctx, b.x + 3, b.y + 3, b.w - 6, b.h - 6, P.G2);
      const bluete = [P.A2, P.A6, P.A7, P.A1, P.A5, P.R4][variante % 6]!;
      const rnd = zufall(seed);
      for (let i = 0; i < Math.max(3, Math.floor((b.w * b.h) / 40)); i++) {
        const x = b.x + 3 + rnd() * (b.w - 7);
        const y = b.y + 3 + rnd() * (b.h - 7);
        rect(ctx, x, y, 2, 2, bluete);
        rect(ctx, x, y, 1, 1, P.N8);
      }
      break;
    }
    case 'hecke': {
      schatten(ctx, () => rect(ctx, b.x + 3, b.y + 3, b.w, b.h, P.N0));
      rect(ctx, b.x, b.y, b.w, b.h, P.G1);
      rect(ctx, b.x + 1, b.y + 1, b.w - 2, b.h - 2, P.G2);
      const rnd = zufall(seed);
      for (let i = 0; i < Math.floor((b.w * b.h) / 30); i++) {
        const x = b.x + 1 + rnd() * (b.w - 4);
        const y = b.y + 1 + rnd() * (b.h - 4);
        rect(ctx, x, y, 2, 2, P.G3);
        rect(ctx, x, y, 1, 1, P.G4);
      }
      rect(ctx, b.x + 1, b.y + 1, b.w - 2, 1, P.G3);
      break;
    }
  }
}

/**
 * Gebäudeschild als Pixelplakette (wie die Schilder des Vertikalschnitts): helle Platte N7, Rahmen N1, Schatten nach
 * Südosten, Text in der Pixelschrift (AP-E09) in N1. Ohne geladene Pixelschrift fällt sie auf die bisherige Schrift zurück.
 */
export function zeichneSchild(ctx: PaintContext, text: string, mitte: { x: number; y: number }): void {
  if (!ctx.fillText) return;
  const pixelSchrift = typeof document !== 'undefined' && !!document.fonts?.check?.('8px "Press Start 2P"');
  const groesse = 8;
  const w = pixelSchrift ? text.length * groesse + 10 : Math.round(text.length * 6.5 + 12);
  const h = groesse + 8;
  const x = Math.round(mitte.x - w / 2);
  const y = Math.round(mitte.y - h / 2);
  schatten(ctx, () => rect(ctx, x + 2, y + 2, w, h, P.N0));
  rect(ctx, x, y, w, h, P.N1);
  rect(ctx, x + 1, y + 1, w - 2, h - 2, P.N7);
  rect(ctx, x + 1, y + h - 2, w - 2, 1, P.N6);
  ctx.fillStyle = hex(P.N1);
  ctx.font = pixelSchrift ? `${groesse}px "Press Start 2P"` : `600 11px "Trebuchet MS", "Verdana", sans-serif`;
  ctx.textAlign = 'center';
  // Pixelschrift auf ganzzahliger Oberkante (8-px-Raster), sonst mittig wie bisher
  ctx.textBaseline = pixelSchrift ? 'top' : 'middle';
  ctx.fillText(text, Math.round(mitte.x), pixelSchrift ? y + 4 : Math.round(y + h / 2) + 1);
  ctx.textAlign = 'start';
  ctx.textBaseline = 'alphabetic';
}
