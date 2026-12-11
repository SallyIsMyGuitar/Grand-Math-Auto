import type { ColliderSet } from './spatialIndex';
import type { Rect, Vec2 } from './types';

/**
 * Collider-Quelle: reine Rechteckliste (lineare Iteration, ursprüngliche Semantik) oder indexierte Menge (ZH-04).
 * Beide liefern bitgleiche Ergebnisse (siehe `resolveCircle`); der Index beschleunigt nur die Auswahl.
 */
export type Colliders = readonly Rect[] | ColliderSet;

const isSet = (c: Colliders): c is ColliderSet => !Array.isArray(c);

/** Teilmenge der Rechtecke, die die Box berühren könnten, in Originalreihenfolge (Liste: unverändert alle). */
function candidateRects(c: Colliders, x0: number, y0: number, x1: number, y1: number): readonly Rect[] {
  if (!isSet(c)) return c;
  return c.query(x0, y0, x1, y1).map((i) => c.rects[i]!);
}

export interface PushResult {
  /** Verschiebung, die den Kreis aus dem Rechteck herausführt. */
  dx: number;
  dy: number;
  /** Normierte Kontaktnormale (zeigt vom Rechteck weg). */
  nx: number;
  ny: number;
}

/**
 * Prüft Kreis gegen achsenparalleles Rechteck. Gibt die minimale Herausschiebung zurück
 * oder null, wenn kein Überlapp besteht (reine Berührung gilt nicht als Kollision).
 */
export function pushCircleOutOfRect(cx: number, cy: number, r: number, rect: Rect): PushResult | null {
  const right = rect.x + rect.w;
  const bottom = rect.y + rect.h;
  const px = Math.min(Math.max(cx, rect.x), right);
  const py = Math.min(Math.max(cy, rect.y), bottom);
  const dx = cx - px;
  const dy = cy - py;
  const d2 = dx * dx + dy * dy;
  if (d2 >= r * r) return null;

  if (d2 > 0) {
    const d = Math.sqrt(d2);
    const push = r - d;
    const nx = dx / d;
    const ny = dy / d;
    return { dx: nx * push, dy: ny * push, nx, ny };
  }

  // Mittelpunkt liegt im Rechteck: über die nächstliegende Kante hinausschieben.
  const toLeft = cx - rect.x;
  const toRight = right - cx;
  const toTop = cy - rect.y;
  const toBottom = bottom - cy;
  const min = Math.min(toLeft, toRight, toTop, toBottom);
  if (min === toLeft) return { dx: -(toLeft + r), dy: 0, nx: -1, ny: 0 };
  if (min === toRight) return { dx: toRight + r, dy: 0, nx: 1, ny: 0 };
  if (min === toTop) return { dx: 0, dy: -(toTop + r), nx: 0, ny: -1 };
  return { dx: 0, dy: toBottom + r, nx: 0, ny: 1 };
}

export interface ResolveResult {
  x: number;
  y: number;
  collided: boolean;
  /** Summe der Kontaktnormalen (nicht normiert), (0,0) ohne Kontakt. */
  nx: number;
  ny: number;
}

/** Ein Auflösungsdurchlauf über die gegebenen Rechtecke; liefert zusätzlich die Hülle aller besuchten Mittelpunkte. */
function resolveOver(
  x: number,
  y: number,
  r: number,
  rects: readonly Rect[],
  indices: readonly number[] | null,
  iterations: number,
): ResolveResult & { minX: number; maxX: number; minY: number; maxY: number } {
  let cx = x;
  let cy = y;
  let collided = false;
  let nx = 0;
  let ny = 0;
  let minX = x;
  let maxX = x;
  let minY = y;
  let maxY = y;
  const count = indices ? indices.length : rects.length;
  for (let i = 0; i < iterations; i++) {
    let hitThisPass = false;
    for (let k = 0; k < count; k++) {
      const rect = rects[indices ? indices[k]! : k]!;
      const push = pushCircleOutOfRect(cx, cy, r, rect);
      if (push) {
        cx += push.dx;
        cy += push.dy;
        nx += push.nx;
        ny += push.ny;
        collided = true;
        hitThisPass = true;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;
      }
    }
    if (!hitThisPass) break;
  }
  return { x: cx, y: cy, collided, nx, ny, minX, maxX, minY, maxY };
}

/** Sortierte Vereinigung zweier aufsteigender Indexlisten. */
function mergeSorted(a: readonly number[], b: readonly number[]): number[] {
  const out: number[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    const av = i < a.length ? a[i]! : Infinity;
    const bv = j < b.length ? b[j]! : Infinity;
    if (av === bv) {
      out.push(av);
      i++;
      j++;
    } else if (av < bv) {
      out.push(av);
      i++;
    } else {
      out.push(bv);
      j++;
    }
  }
  return out;
}

/**
 * Löst Überlappungen eines Kreises mit allen Rechtecken auf (iterativ, damit Ecken stabil bleiben).
 *
 * Bei einer indexierten Menge wird nur über Kandidaten iteriert. Das Ergebnis ist **exakt** das der linearen
 * Iteration: Nach dem Lauf wird geprüft, ob ein nicht berücksichtigtes Rechteck den Kreis an irgendeiner
 * besuchten Position hätte berühren können (Abfrage über die Hülle aller Positionen, erweitert um r). Ist das
 * der Fall, wird mit der erweiterten Kandidatenliste neu gerechnet. Ausgelassene Rechtecke liefern an allen
 * besuchten Positionen `null`, ändern also nichts (Reihenfolge der Kandidaten = Originalreihenfolge).
 */
export function resolveCircle(
  x: number,
  y: number,
  r: number,
  colliders: Colliders,
  iterations = 4,
): ResolveResult {
  if (!isSet(colliders)) {
    const { x: rx, y: ry, collided, nx, ny } = resolveOver(x, y, r, colliders, null, iterations);
    return { x: rx, y: ry, collided, nx, ny };
  }
  let indices = colliders.query(x - r, y - r, x + r, y + r);
  for (;;) {
    const run = resolveOver(x, y, r, colliders.rects, indices, iterations);
    const check = colliders.query(run.minX - r, run.minY - r, run.maxX + r, run.maxY + r);
    const merged = mergeSorted(indices, check);
    if (merged.length === indices.length) return { x: run.x, y: run.y, collided: run.collided, nx: run.nx, ny: run.ny };
    indices = merged;
  }
}

export function circleOverlapsAny(x: number, y: number, r: number, colliders: Colliders): boolean {
  return candidateRects(colliders, x - r, y - r, x + r, y + r).some((rect) => pushCircleOutOfRect(x, y, r, rect) !== null);
}

/** Vier Begrenzungsrechtecke um die Karte (liegen außen an der Karte, Innenkante = Kartenrand). */
export function borderRects(width: number, height: number, thickness: number): Rect[] {
  return [
    { x: -thickness, y: -thickness, w: width + 2 * thickness, h: thickness },
    { x: -thickness, y: height, w: width + 2 * thickness, h: thickness },
    { x: -thickness, y: 0, w: thickness, h: height },
    { x: width, y: 0, w: thickness, h: height },
  ];
}

/**
 * Prüft, ob ein Kreis (Radius r) entlang der Strecke a→b frei von Rechtecken bleibt.
 * Einfache geometrische Prüfung ohne Wegfindung: die Strecke wird in Schritten von höchstens
 * r/2 abgetastet (dünne Zäune ab 1 Pixel Dicke werden dadurch sicher erkannt, solange r ≥ 2).
 */
export function segmentClear(a: Vec2, b: Vec2, r: number, colliders: Colliders): boolean {
  const rects = candidateRects(
    colliders,
    Math.min(a.x, b.x) - r,
    Math.min(a.y, b.y) - r,
    Math.max(a.x, b.x) + r,
    Math.max(a.y, b.y) + r,
  );
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const steps = Math.max(1, Math.ceil(len / (r / 2)));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    if (circleOverlapsAny(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, r, rects)) return false;
  }
  return true;
}

export function distance(a: Vec2, b: Vec2): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
