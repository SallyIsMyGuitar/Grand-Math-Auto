import type { Rect } from './types';

/**
 * Rendererunabhängiges Darstellungsmodell einer v2-Karte (ZH-05): flache, deterministisch aus der semantischen
 * Quelle abgeleitete Zeichenelemente in Schichtreihenfolge. Es kennt weder Phaser noch Texturen, Chunks oder Tiles;
 * ein Chunk-Renderer, ein späterer Tilemap-Renderer oder ein Test lesen dasselbe Modell.
 */
export const RENDER_LAYERS = ['ground', 'terrain', 'sidewalk', 'road', 'marking', 'plaza', 'building', 'prop', 'post'] as const;
export type RenderLayer = (typeof RENDER_LAYERS)[number];

export interface RenderStroke {
  color: number;
  width: number;
}

export interface RenderItem {
  layer: RenderLayer;
  /** Umgebende Box in Weltpixeln (Sichtbarkeitsbegrenzung, Chunk-Zuordnung). */
  bounds: Rect;
  kind: 'rect' | 'circle' | 'dashes';
  /** Füllfarbe 0xRRGGBB (bei `dashes`: Strichfarbe). */
  fill: number;
  alpha?: number;
  stroke?: RenderStroke;
  /** Nur `dashes`: gestrichelte Mittellinie innerhalb von `bounds`. */
  dashes?: { horizontal: boolean; dash: number; gap: number; thickness: number };
}

export interface RenderModel {
  width: number;
  height: number;
  borderThickness: number;
  /** Farbe außerhalb der Karte (Kartenrand). */
  borderColor: number;
  /** Nach Schicht sortiert (stabil, Eingabereihenfolge innerhalb einer Schicht). */
  items: RenderItem[];
}

/** Stabile Sortierung nach Schichtreihenfolge. */
export function sortByLayer(items: RenderItem[]): RenderItem[] {
  const rank = new Map<RenderLayer, number>(RENDER_LAYERS.map((l, i) => [l, i]));
  return items
    .map((item, i) => ({ item, i }))
    .sort((a, b) => rank.get(a.item.layer)! - rank.get(b.item.layer)! || a.i - b.i)
    .map((e) => e.item);
}
