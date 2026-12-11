import { describe, expect, it } from 'vitest';
import { CAR, collisionCircleOffsets } from '../../src/entities/vehicle';
import diedorfTest from '../../src/testing/fixtures/diedorf-test.json';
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
    expect(() => buildWorldMap({ ...data, width: 0 })).toThrow(/"width" muss größer als 0/);
  });
});

const clone = (): MapData => structuredClone(data);
const withVehicle = (x: number, y: number, heading: number): MapData => ({
  ...clone(),
  vehicles: [{ id: 'test', type: 'car', x, y, heading }],
});

describe('Kartenvalidierung: Fahrzeugspawn nutzt die Fahrzeuggeometrie der Physik', () => {
  it('verwendet dieselben Kollisionskreise wie die Laufzeitphysik (Länge 44 → Front/Heck 22 px)', () => {
    const { offsets, radius } = collisionCircleOffsets(CAR);
    expect(Math.max(...offsets) + radius).toBe(CAR.length / 2);
  });

  it('lehnt eine Fahrzeugfront ab, die in die rechte Randbegrenzung ragt', () => {
    // Mittelpunkt 20 px vom Rand: der alte Kreis (r=11) passte, die Front (22 px) ragt hinein.
    expect(() => buildWorldMap(withVehicle(data.width - 20, 600, 0))).toThrow(/Fahrzeug test/);
    expect(() => buildWorldMap(withVehicle(data.width - 22, 600, 0))).not.toThrow();
  });

  it('lehnt ein Fahrzeugheck ab, das in die linke Randbegrenzung ragt', () => {
    expect(() => buildWorldMap(withVehicle(20, 600, 0))).toThrow(/Fahrzeug test/);
    expect(() => buildWorldMap(withVehicle(22, 600, 0))).not.toThrow();
  });

  it('berücksichtigt die Drehung: gedrehtes Fahrzeug am unteren und oberen Rand', () => {
    const south = Math.PI / 2;
    expect(() => buildWorldMap(withVehicle(300, data.height - 20, south))).toThrow(/Fahrzeug test/);
    expect(() => buildWorldMap(withVehicle(300, data.height - 20, 0))).not.toThrow(); // quer: nur Breite 22
    expect(() => buildWorldMap(withVehicle(300, 20, -south))).toThrow(/Fahrzeug test/);
    // 45°: Eckkreise liegen diagonal – knapp am Rand ungültig, mit Abstand gültig
    expect(() => buildWorldMap(withVehicle(15, 15, Math.PI / 4))).toThrow(/Fahrzeug test/);
    expect(() => buildWorldMap(withVehicle(60, 60, Math.PI / 4))).not.toThrow();
  });

  it('lehnt ein Fahrzeug in einem Gebäude ab', () => {
    const b = data.buildings[0]!;
    expect(() => buildWorldMap(withVehicle(b.x + b.w / 2, b.y + b.h / 2, 0))).toThrow(/Fahrzeug test/);
  });
});

describe('Kartenvalidierung: Pflichtfelder und Zahlen', () => {
  it('lehnt ungültige Randdicken ab (0, negativ, NaN, fehlt)', () => {
    for (const t of [0, -4, Number.NaN, Number.POSITIVE_INFINITY, undefined]) {
      expect(() => buildWorldMap({ ...clone(), borderThickness: t }), String(t)).toThrow(/borderThickness/);
    }
  });

  it('lehnt nicht positive Kartenabmessungen ab', () => {
    expect(() => buildWorldMap({ ...clone(), width: 0 })).toThrow(/width/);
    expect(() => buildWorldMap({ ...clone(), height: -10 })).toThrow(/height/);
    expect(() => buildWorldMap({ ...clone(), width: Number.NaN })).toThrow(/width/);
  });

  it('meldet fehlende Arrays und Pflichtfelder verständlich, ohne abzustürzen', () => {
    for (const key of ['roads', 'sidewalks', 'buildings', 'obstacles', 'vehicles']) {
      const broken: Record<string, unknown> = { ...clone() };
      delete broken[key];
      expect(() => buildWorldMap(broken), key).toThrow(new RegExp(`"${key}" fehlt`));
    }
    for (const key of ['id', 'displayName', 'placeholder', 'spawn', 'width', 'height', 'borderThickness']) {
      const broken: Record<string, unknown> = { ...clone() };
      delete broken[key];
      expect(() => buildWorldMap(broken), key).toThrow(/Ungültige Karte/);
    }
    expect(() => buildWorldMap(null)).toThrow(/Objekt/);
    expect(() => buildWorldMap({ ...clone(), roads: 'x' })).toThrow(/"roads"/);
  });

  it('sammelt mehrere Fehler in einer Meldung', () => {
    const broken = { ...clone(), width: 0, buildings: [{ id: '', x: 1, y: 1, w: 0, h: 5 }] };
    expect(() => buildWorldMap(broken)).toThrow(/width[\s\S]*buildings\[0\]/);
  });

  it('lehnt nicht endliche Koordinaten, Rechtecke und Fahrzeugwinkel ab', () => {
    expect(() => buildWorldMap({ ...clone(), spawn: { x: Number.NaN, y: 5 } })).toThrow(/spawn/);
    expect(() => buildWorldMap({ ...clone(), spawn: { x: 5, y: Number.POSITIVE_INFINITY } })).toThrow(/spawn/);
    expect(() => buildWorldMap(withVehicle(Number.NaN, 600, 0))).toThrow(/vehicles\[0\]/);
    expect(() => buildWorldMap(withVehicle(700, Number.POSITIVE_INFINITY, 0))).toThrow(/vehicles\[0\]/);
    expect(() => buildWorldMap(withVehicle(700, 600, Number.NaN))).toThrow(/heading/);
    expect(() => buildWorldMap(withVehicle(700, 600, Number.NEGATIVE_INFINITY))).toThrow(/heading/);
    const rect = { x: Number.NaN, y: 0, w: 5, h: 5 };
    expect(() => buildWorldMap({ ...clone(), obstacles: [{ ...rect, kind: 'tree' }] })).toThrow(/obstacles\[0\]/);
    expect(() => buildWorldMap({ ...clone(), obstacles: [{ x: 1, y: 1, w: 5, h: 5, kind: 'lava' }] })).toThrow(/kind/);
  });

  it('akzeptiert die vorhandene Diedorf-Testkarte (inklusive aller Fahrzeuge)', () => {
    const map = buildWorldMap(data);
    expect(map.data.id).toBe('diedorf-testkarte');
    expect(map.data.vehicles.length).toBeGreaterThanOrEqual(2);
  });
});
