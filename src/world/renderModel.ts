import type { Rect } from './types';

/**
 * Rendererunabhängiges Darstellungsmodell einer v2-Karte (ZH-05): flache, deterministisch aus der semantischen
 * Quelle abgeleitete Zeichenelemente in Schichtreihenfolge. Es kennt weder Phaser noch Texturen, Chunks oder Tiles;
 * ein Chunk-Renderer, ein späterer Tilemap-Renderer oder ein Test lesen dasselbe Modell.
 */
export const RENDER_LAYERS = ['ground', 'terrain', 'sidewalk', 'road', 'marking', 'plaza', 'building', 'detail', 'prop', 'post', 'marker'] as const;
export type RenderLayer = (typeof RENDER_LAYERS)[number];

/** Bodenmuster (kleine, kachelbare Texturen; Darstellung, keine Semantik). */
export const PATTERN_KINDS = ['pflaster', 'dach', 'acker', 'wald', 'wasser', 'gras', 'asphalt', 'kies', 'sport', 'schwellen', 'ziegel'] as const;
export type PatternKind = (typeof PATTERN_KINDS)[number];

export interface RenderPattern {
  kind: PatternKind;
  /** Zweitfarbe (Fugen, Streifen, Lichter). */
  color: number;
  /** Streifenrichtung (nur Muster mit Richtung). Standard `h`. */
  dir?: 'h' | 'v';
}

export interface RenderStroke {
  color: number;
  width: number;
}

export interface RenderItem {
  layer: RenderLayer;
  /** Umgebende Box in Weltpixeln (Sichtbarkeitsbegrenzung, Chunk-Zuordnung). */
  bounds: Rect;
  kind: 'rect' | 'circle' | 'dashes' | 'poly' | 'label';
  /** Füllfarbe 0xRRGGBB (bei `dashes`: Strichfarbe). */
  fill: number;
  /** Keine Füllung (nur `stroke`). */
  noFill?: boolean;
  /** Musterfüllung statt einfarbiger Fläche (nur `rect`). */
  pattern?: RenderPattern;
  alpha?: number;
  stroke?: RenderStroke;
  /** Nur `dashes`: gestrichelte Mittellinie innerhalb von `bounds`. */
  dashes?: { horizontal: boolean; dash: number; gap: number; thickness: number };
  /** Nur `poly`: Eckpunkte in Weltpixeln (geschlossener Streckenzug). */
  points?: { x: number; y: number }[];
  /** Nur `label`: Beschriftung (Z31) mittig in `bounds`. */
  text?: string;
  textSize?: number;
  /** Nur `label`: Unterlegplatte hinter dem Text. */
  plate?: { color: number; alpha: number };
  /**
   * O-2: Zugehörigkeit zu einem Ausstattungsobjekt (Darstellungshinweis ohne Semantik für Kollision oder Spiel). Alle
   * Elemente eines Objekts tragen dieselbe Art, Variante und Box; `teil` zählt sie ab 0. Ein Renderer mit eigener
   * Grafik für die Art zeichnet sie einmal beim Teil 0 und überspringt die übrigen; sonst gelten die Elemente wie bisher.
   */
  deko?: { art: string; variante: number; box: { x: number; y: number; w: number; h: number }; teil: number; motiv?: string };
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
