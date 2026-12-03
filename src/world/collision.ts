import type { Rect, Vec2 } from './types';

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

/** Löst Überlappungen eines Kreises mit allen Rechtecken auf (iterativ, damit Ecken stabil bleiben). */
export function resolveCircle(
  x: number,
  y: number,
  r: number,
  rects: readonly Rect[],
  iterations = 4,
): ResolveResult {
  let cx = x;
  let cy = y;
  let collided = false;
  let nx = 0;
  let ny = 0;
  for (let i = 0; i < iterations; i++) {
    let hitThisPass = false;
    for (const rect of rects) {
      const push = pushCircleOutOfRect(cx, cy, r, rect);
      if (push) {
        cx += push.dx;
        cy += push.dy;
        nx += push.nx;
        ny += push.ny;
        collided = true;
        hitThisPass = true;
      }
    }
    if (!hitThisPass) break;
  }
  return { x: cx, y: cy, collided, nx, ny };
}

export function circleOverlapsAny(x: number, y: number, r: number, rects: readonly Rect[]): boolean {
  return rects.some((rect) => pushCircleOutOfRect(x, y, r, rect) !== null);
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
export function segmentClear(a: Vec2, b: Vec2, r: number, rects: readonly Rect[]): boolean {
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
