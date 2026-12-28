import { PLAYER, PROVIDER_REACH } from '../../config';
import { circleOverlapsAny, segmentClear } from '../collision';
import type { Vec2 } from '../types';
import type { WorldMap } from '../worldMap';

/**
 * Analysemodule (ZH-06): reine Funktionen, nicht Teil des Spielbundles. Sie arbeiten auf der Laufzeitwelt (`WorldMap`)
 * und damit auf derselben Kollisionsgeometrie wie das Spiel. Sie sind **diskrete Näherungen**: ein positives Ergebnis
 * gilt für die geprüfte Rasterauflösung, nicht als vollständiger physikalischer Beweis (siehe Hinweise je Funktion).
 */

export interface PedestrianGrid {
  cell: number;
  cols: number;
  rows: number;
  /** 1 = Mittelpunkt der Spielfigur dort kollisionsfrei und innerhalb der Karte. */
  free: Uint8Array;
}

/** Belegungsraster der Spielfigur: Zelle frei, wenn ein Kreis mit `PLAYER.radius` im Zellmittelpunkt keinen Fußgänger-Collider berührt. */
export function buildPedestrianGrid(map: WorldMap, cell = 8): PedestrianGrid {
  const { width, height } = map.data;
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const free = new Uint8Array(cols * rows);
  for (let cy = 0; cy < rows; cy++) {
    for (let cx = 0; cx < cols; cx++) {
      const x = (cx + 0.5) * cell;
      const y = (cy + 0.5) * cell;
      if (x <= width && y <= height && !circleOverlapsAny(x, y, PLAYER.radius, map.playerColliders)) free[cy * cols + cx] = 1;
    }
  }
  return { cell, cols, rows, free };
}

export interface PedestrianReach {
  grid: PedestrianGrid;
  /** 1 = vom Start aus erreichbar. */
  reached: Uint8Array;
  count: number;
}

/**
 * Erreichbare Zellen per Breitensuche (8er-Nachbarschaft; Diagonalen nur, wenn beide Nachbarzellen frei sind, damit
 * keine Ecken geschnitten werden). Konservativ gegenüber der Rasterauflösung: Engstellen schmaler als eine Zelle
 * können übersehen werden (zu pessimistisch), nie Wege durch Wände ergeben.
 */
export function pedestrianReach(map: WorldMap, start: Vec2, grid: PedestrianGrid = buildPedestrianGrid(map)): PedestrianReach {
  const { cell, cols, rows, free } = grid;
  const reached = new Uint8Array(cols * rows);
  const sx = Math.min(cols - 1, Math.max(0, Math.floor(start.x / cell)));
  const sy = Math.min(rows - 1, Math.max(0, Math.floor(start.y / cell)));
  const queue = new Int32Array(cols * rows);
  let head = 0;
  let tail = 0;
  let count = 0;
  const startIdx = sy * cols + sx;
  if (free[startIdx]) {
    reached[startIdx] = 1;
    queue[tail++] = startIdx;
  }
  const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  while (head < tail) {
    const idx = queue[head++]!;
    count++;
    const cx = idx % cols;
    const cy = (idx - cx) / cols;
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      const n = ny * cols + nx;
      if (!free[n] || reached[n]) continue;
      if (dx !== 0 && dy !== 0 && (!free[cy * cols + nx] || !free[ny * cols + cx])) continue;
      reached[n] = 1;
      queue[tail++] = n;
    }
  }
  return { grid, reached, count };
}

/** Ist der Punkt (als Mittelpunkt der Spielfigur) in einer erreichten Zelle bzw. erreichbar innerhalb einer Zellbreite? */
export function pedestrianCanStandAt(reach: PedestrianReach, p: Vec2): boolean {
  const { cell, cols, rows } = reach.grid;
  const cx = Math.floor(p.x / cell);
  const cy = Math.floor(p.y / cell);
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const x = cx + dx;
      const y = cy + dy;
      if (x >= 0 && y >= 0 && x < cols && y < rows && reach.reached[y * cols + x]) return true;
    }
  }
  return false;
}

/**
 * Kann die Spielfigur zu einem Standort so gelangen, dass dieselbe Bedingung wie im Spiel (`canInteractWith`:
 * Abstand ≤ PROVIDER_REACH und freie Sichtlinie im Fußgängerkanal) erfüllt ist? Gesucht wird eine erreichte Zelle in Reichweite.
 */
export function pedestrianCanInteractWith(map: WorldMap, reach: PedestrianReach, target: Vec2, reachDistance = PROVIDER_REACH): boolean {
  const { cell, cols, rows } = reach.grid;
  const span = Math.ceil(reachDistance / cell);
  const tcx = Math.floor(target.x / cell);
  const tcy = Math.floor(target.y / cell);
  for (let dy = -span; dy <= span; dy++) {
    for (let dx = -span; dx <= span; dx++) {
      const cx = tcx + dx;
      const cy = tcy + dy;
      if (cx < 0 || cy < 0 || cx >= cols || cy >= rows || !reach.reached[cy * cols + cx]) continue;
      const p = { x: (cx + 0.5) * cell, y: (cy + 0.5) * cell };
      if (Math.hypot(p.x - target.x, p.y - target.y) <= reachDistance && segmentClear(p, target, PLAYER.radius, map.sichtColliders ?? map.playerColliders)) return true;
    }
  }
  return false;
}

export interface PedestrianReport {
  /** Erreichte Zellen und Anteil der freien Zellen. */
  reachedCells: number;
  freeCells: number;
  /** Ziele (IDs), die nicht erreichbar sind. */
  unreachable: string[];
}

/** Fußgänger-Erreichbarkeit der Standorte: Spielerstart → alle Anbieter (Interaktionsreichweite) und weitere Ziele. */
export function analyzePedestrianReach(map: WorldMap, extraTargets: { id: string; x: number; y: number }[] = [], cell = 8): PedestrianReport {
  const grid = buildPedestrianGrid(map, cell);
  const reach = pedestrianReach(map, map.data.spawn, grid);
  const unreachable: string[] = [];
  for (const p of map.data.providers) if (!pedestrianCanInteractWith(map, reach, p)) unreachable.push(p.id);
  for (const t of extraTargets) if (!pedestrianCanStandAt(reach, t)) unreachable.push(t.id);
  return { reachedCells: reach.count, freeCells: grid.free.reduce((a, b) => a + b, 0), unreachable };
}
