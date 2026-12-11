import type { Rect } from './types';

/**
 * Abfragbare Menge von Kollisionsrechtecken (ZH-04).
 *
 * Vertrag: `query` liefert die Indizes **aller** Rechtecke, deren Umrandung die Abfragebox schneidet oder berührt
 * (konservativ: ein Treffer bedeutet nicht zwingend eine Kollision), in **aufsteigender Indexreihenfolge**. Damit ist
 * die Auflösungsreihenfolge identisch zur linearen Iteration über `rects`.
 */
export interface ColliderSet {
  readonly rects: readonly Rect[];
  query(x0: number, y0: number, x1: number, y1: number): number[];
}

/** Standard-Zellgröße des Gitters in Weltpixeln (größer als Spielfigur, kleiner als ein Straßenblock). */
export const DEFAULT_INDEX_CELL = 64;

/**
 * Gleichmäßiges Gitter über den Kollisionsrechtecken. Jedes Rechteck steht in allen Zellen, die es (inklusive
 * Rand) berührt. Die Rechteckliste wird als Referenz gehalten; ändert sich ihre Länge (Tests ergänzen Collider
 * nachträglich), wird der Index beim nächsten Zugriff neu aufgebaut. Inhaltsänderungen bei gleicher Länge werden
 * nicht erkannt: Collider gelten nach dem Aufbau als unveränderlich.
 */
export class GridColliderSet implements ColliderSet {
  private cells: Map<number, number[]> = new Map();
  private stamp: Int32Array = new Int32Array(0);
  private stampCounter = 0;
  private builtLength = -1;
  private originX = 0;
  private originY = 0;
  private cols = 1;
  private rows = 1;

  constructor(
    readonly rects: readonly Rect[],
    readonly cellSize: number = DEFAULT_INDEX_CELL,
  ) {
    if (!Number.isFinite(cellSize) || cellSize <= 0) throw new Error(`Ungültige Zellgröße ${cellSize}`);
    this.build();
  }

  private build(): void {
    const rects = this.rects;
    this.builtLength = rects.length;
    this.cells = new Map();
    this.stamp = new Int32Array(rects.length);
    this.stampCounter = 0;
    if (rects.length === 0) {
      this.originX = 0;
      this.originY = 0;
      this.cols = 1;
      this.rows = 1;
      return;
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const r of rects) {
      minX = Math.min(minX, r.x);
      minY = Math.min(minY, r.y);
      maxX = Math.max(maxX, r.x + r.w);
      maxY = Math.max(maxY, r.y + r.h);
    }
    this.originX = minX;
    this.originY = minY;
    this.cols = Math.floor((maxX - minX) / this.cellSize) + 1;
    this.rows = Math.floor((maxY - minY) / this.cellSize) + 1;
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i]!;
      const cx0 = Math.floor((r.x - this.originX) / this.cellSize);
      const cx1 = Math.floor((r.x + r.w - this.originX) / this.cellSize);
      const cy0 = Math.floor((r.y - this.originY) / this.cellSize);
      const cy1 = Math.floor((r.y + r.h - this.originY) / this.cellSize);
      for (let cy = cy0; cy <= cy1; cy++) {
        for (let cx = cx0; cx <= cx1; cx++) {
          const key = cy * this.cols + cx;
          const list = this.cells.get(key);
          if (list) list.push(i);
          else this.cells.set(key, [i]);
        }
      }
    }
  }

  query(x0: number, y0: number, x1: number, y1: number): number[] {
    if (this.rects.length !== this.builtLength) this.build();
    const out: number[] = [];
    if (this.builtLength === 0) return out;
    const cx0 = Math.max(0, Math.floor((x0 - this.originX) / this.cellSize));
    const cx1 = Math.min(this.cols - 1, Math.floor((x1 - this.originX) / this.cellSize));
    const cy0 = Math.max(0, Math.floor((y0 - this.originY) / this.cellSize));
    const cy1 = Math.min(this.rows - 1, Math.floor((y1 - this.originY) / this.cellSize));
    if (cx1 < cx0 || cy1 < cy0) return out;
    const stamp = ++this.stampCounter;
    for (let cy = cy0; cy <= cy1; cy++) {
      for (let cx = cx0; cx <= cx1; cx++) {
        const list = this.cells.get(cy * this.cols + cx);
        if (!list) continue;
        for (const i of list) {
          if (this.stamp[i] !== stamp) {
            this.stamp[i] = stamp;
            out.push(i);
          }
        }
      }
    }
    return out.length > 1 ? out.sort((a, b) => a - b) : out;
  }

  /** Anzahl belegter Gitterzellen (Diagnose). */
  get occupiedCells(): number {
    if (this.rects.length !== this.builtLength) this.build();
    return this.cells.size;
  }
}

/** Erzeugt den Standardindex. */
export function createColliderSet(rects: readonly Rect[], cellSize: number = DEFAULT_INDEX_CELL): ColliderSet {
  return new GridColliderSet(rects, cellSize);
}
