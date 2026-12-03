import { borderRects } from './collision';
import { circleOverlapsAny } from './collision';
import type { MapData, Rect } from './types';
import { PLAYER } from '../config';

export interface WorldMap {
  data: MapData;
  /** Alle kollidierenden Rechtecke: Gebäude, Hindernisse und Kartenbegrenzung. */
  colliders: Rect[];
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function validateRect(r: Rect, label: string, errors: string[]): void {
  if (![r.x, r.y, r.w, r.h].every(isFiniteNumber) || r.w <= 0 || r.h <= 0) {
    errors.push(`${label}: ungültiges Rechteck`);
  }
}

/** Baut die Laufzeitwelt aus den Kartendaten und prüft sie. Wirft bei Fehlern. */
export function buildWorldMap(data: MapData): WorldMap {
  const errors: string[] = [];
  if (!isFiniteNumber(data.width) || !isFiniteNumber(data.height) || data.width <= 0 || data.height <= 0) {
    errors.push('Kartengröße ungültig');
  }
  data.roads.forEach((r, i) => validateRect(r, `road[${i}]`, errors));
  data.sidewalks.forEach((r, i) => validateRect(r, `sidewalk[${i}]`, errors));
  data.buildings.forEach((r) => validateRect(r, `building ${r.id}`, errors));
  data.obstacles.forEach((r, i) => validateRect(r, `obstacle[${i}]`, errors));

  const ids = new Set<string>();
  for (const b of data.buildings) {
    if (ids.has(b.id)) errors.push(`doppelte Gebäude-ID ${b.id}`);
    ids.add(b.id);
  }
  const vehicleIds = new Set<string>();
  for (const v of data.vehicles) {
    if (vehicleIds.has(v.id)) errors.push(`doppelte Fahrzeug-ID ${v.id}`);
    vehicleIds.add(v.id);
  }

  const colliders: Rect[] = [
    ...data.buildings,
    ...data.obstacles,
    ...borderRects(data.width, data.height, data.borderThickness),
  ];

  const inside = (x: number, y: number): boolean => x >= 0 && y >= 0 && x <= data.width && y <= data.height;
  if (!inside(data.spawn.x, data.spawn.y) || circleOverlapsAny(data.spawn.x, data.spawn.y, PLAYER.radius, colliders)) {
    errors.push('Spawnpunkt liegt außerhalb der Karte oder in einem Kollisionsobjekt');
  }
  for (const v of data.vehicles) {
    if (!inside(v.x, v.y) || circleOverlapsAny(v.x, v.y, 11, colliders)) {
      errors.push(`Fahrzeug ${v.id} startet außerhalb der Karte oder in einem Kollisionsobjekt`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`Ungültige Karte "${data.id}":\n- ${errors.join('\n- ')}`);
  }
  return { data, colliders };
}
