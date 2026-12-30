import { PLAYER } from '../config';
import { resolveCircle, seitlichAusweichen, type Colliders } from '../world/collision';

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
 * An kleinen Hindernissen (Poller, Tisch, Baum, Zelt) gleitet sie bei versetztem Auftreffen seitlich vorbei (P1).
 * Rückgabe: true, wenn ein Hindernis berührt wurde.
 */
export function stepPlayer(
  p: PlayerState,
  axisX: number,
  axisY: number,
  dt: number,
  colliders: Colliders,
): boolean {
  const len = Math.hypot(axisX, axisY);
  const x0 = p.x;
  const y0 = p.y;
  if (len > 0.0001) {
    const scale = Math.min(1, len) / len;
    p.x += axisX * scale * PLAYER.speed * dt;
    p.y += axisY * scale * PLAYER.speed * dt;
    p.facing = Math.atan2(axisY, axisX);
  }
  const res = resolveCircle(p.x, p.y, PLAYER.radius, colliders);
  p.x = res.x;
  p.y = res.y;
  if (res.collided && len > 0.0001) {
    // Nicht schneller als beim freien Gehen: Seitlich steht nur der Weg zur Verfügung, den das Hindernis gekostet hat.
    const rest = Math.min(1, len) * PLAYER.speed * dt - Math.hypot(res.x - x0, res.y - y0);
    const neben = seitlichAusweichen(res.x, res.y, PLAYER.radius, axisX / len, axisY / len, rest, colliders);
    if (neben) {
      const frei = resolveCircle(neben.x, neben.y, PLAYER.radius, colliders);
      p.x = frei.x;
      p.y = frei.y;
    }
  }
  return res.collided;
}
