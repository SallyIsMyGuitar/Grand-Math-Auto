import { describe, expect, it } from 'vitest';
import diedorfTest from '../../src/world/maps/diedorf-test.json';
import type { MapData } from '../../src/world/types';
import { buildWorldMap } from '../../src/world/worldMap';

const data = diedorfTest as MapData;

describe('Testkarte Diedorf', () => {
  it('ist gültig und enthält Straßen, Gehwege, Gebäude, Hindernisse und Fahrzeuge', () => {
    const map = buildWorldMap(data);
    expect(data.placeholder).toBe(true);
    expect(data.roads.length).toBeGreaterThan(0);
    expect(data.sidewalks.length).toBeGreaterThan(0);
    expect(data.buildings.length).toBeGreaterThan(0);
    expect(data.obstacles.length).toBeGreaterThan(0);
    expect(data.vehicles.length).toBeGreaterThanOrEqual(1);
    expect(map.colliders.length).toBe(data.buildings.length + data.obstacles.length + 4);
  });

  it('Gebäude liegen weder auf Straßen noch auf Gehwegen und innerhalb der Karte', () => {
    const overlaps = (a: { x: number; y: number; w: number; h: number }, b: typeof a): boolean =>
      a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    for (const b of data.buildings) {
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.y).toBeGreaterThanOrEqual(0);
      expect(b.x + b.w).toBeLessThanOrEqual(data.width);
      expect(b.y + b.h).toBeLessThanOrEqual(data.height);
      for (const r of [...data.roads, ...data.sidewalks]) expect(overlaps(b, r), b.id).toBe(false);
    }
  });

  it('weist ungültige Karten ab', () => {
    expect(() => buildWorldMap({ ...data, spawn: { x: -50, y: 10 } })).toThrow(/Spawnpunkt/);
    expect(() => buildWorldMap({ ...data, buildings: [...data.buildings, data.buildings[0]!] })).toThrow(/doppelte/);
    expect(() => buildWorldMap({ ...data, width: 0 })).toThrow(/Kartengröße/);
  });
});
