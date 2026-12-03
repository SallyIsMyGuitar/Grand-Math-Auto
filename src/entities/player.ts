import { PLAYER } from '../config';
import { resolveCircle } from '../world/collision';
import type { Rect } from '../world/types';

export interface PlayerState {
  x: number;
  y: number;
  /** Blickrichtung in Radiant (0 = Osten). */
  facing: number;
}

export function createPlayer(x: number, y: number): PlayerState {
  return { x, y, facing: Math.PI / 2 };
}

/**
 * Bewegt die Spielfigur frei in alle Richtungen (analoge Achse, Länge ≤ 1) und löst Kollisionen.
 * Rückgabe: true, wenn ein Hindernis berührt wurde.
 */
export function stepPlayer(
  p: PlayerState,
  axisX: number,
  axisY: number,
  dt: number,
  colliders: readonly Rect[],
): boolean {
  const len = Math.hypot(axisX, axisY);
  if (len > 0.0001) {
    const scale = Math.min(1, len) / len;
    p.x += axisX * scale * PLAYER.speed * dt;
    p.y += axisY * scale * PLAYER.speed * dt;
    p.facing = Math.atan2(axisY, axisX);
  }
  const res = resolveCircle(p.x, p.y, PLAYER.radius, colliders);
  p.x = res.x;
  p.y = res.y;
  return res.collided;
}
