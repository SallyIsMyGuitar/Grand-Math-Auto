import type Phaser from 'phaser';
import type { Rect } from '../world/types';
import { PALETTE_V2 as P } from './chunks/palette';

// Gemeinsame Zeichenbausteine der Innenräume (interiorView.ts, moebelHaeuser.ts).

export type G = Phaser.GameObjects.Graphics;

/** Möbelkörper mit Schlagschatten, Seitenfläche, Deckfläche und Lichtkante. */
export function box(g: G, r: Rect, side: number, top: number, light?: number): void {
  g.fillStyle(P.N0, 0.35);
  g.fillRect(r.x + 2, r.y + 3, r.w, r.h);
  g.fillStyle(side, 1);
  g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle(top, 1);
  g.fillRect(r.x + 1, r.y + 1, r.w - 2, Math.max(1, r.h - 4));
  if (light !== undefined) {
    g.fillStyle(light, 1);
    g.fillRect(r.x + 1, r.y + 1, r.w - 2, 1);
  }
}

export function kreis(g: G, cx: number, cy: number, rad: number, farbe: number, alpha = 1): void {
  g.fillStyle(farbe, alpha);
  g.fillCircle(cx, cy, rad);
}
