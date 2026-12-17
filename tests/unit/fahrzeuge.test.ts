import { describe, expect, it } from 'vitest';
import { CAR, FAHRRAD, TRAKTOR, VEHICLE_PARAMS, vehicleOverlapsAny } from '../../src/entities/vehicle';
import { GameCore, NO_INPUT, type InputFrame } from '../../src/game/core';
import { trafficKind, TRAFFIC_KIND_MAX_SPEED } from '../../src/traffic/simulation';
import { MAP_REGISTRY } from '../../src/world/maps';
import { fahrzeugArtBild } from '../../src/scenes/pixelArt/frames';
import { readFileSync } from 'node:fs';

const DT = 1 / 60;
const zahlenheim = () => MAP_REGISTRY.find((e) => e.key === 'zahlenheim')!.load();

describe('F-1 neue Fahrzeuge', () => {
  it('Verkehr: von 20 Fahrzeugen 2 Busse, 3 Lieferwagen, 1 Traktor; Maße aus der Fahrzeugart', () => {
    const core = new GameCore(zahlenheim(), { traffic: true });
    const cars = core.traffic!.cars;
    expect(cars).toHaveLength(20);
    const count = (k: string) => cars.filter((c) => c.kind === k).length;
    expect([count('bus'), count('lieferwagen'), count('traktor'), count('kleinwagen')]).toEqual([2, 3, 1, 14]);
    for (const c of cars) expect(c.half * 2).toBe(VEHICLE_PARAMS[c.kind].length);
    expect(trafficKind(24)).toBe(trafficKind(4));
  });

  it('Verkehr: langsamere Arten halten ihre Höchstgeschwindigkeit ein, niemand fährt in ein anderes Fahrzeug', () => {
    const core = new GameCore(zahlenheim(), { traffic: true, trafficSeed: 'f1' });
    const cars = core.traffic!.cars;
    for (let i = 0; i < 120 * 60; i++) {
      core.step(DT, NO_INPUT);
      for (const c of cars) expect(c.speed).toBeLessThanOrEqual(TRAFFIC_KIND_MAX_SPEED[c.kind] + 1e-6);
    }
    // Mittelpunkte zweier Fahrzeuge nie näher als ihre halben Breiten (keine Durchdringung quer)
    for (const a of cars) for (const b of cars) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(a.halfW + b.halfW - 4);
  }, 60_000);

  it('fahrbar: Fahrrad an der Schule und Traktor am Bauernhof, frei abgestellt', () => {
    const core = new GameCore(zahlenheim());
    const rad = core.vehicles.find((v) => v.id === 'fahrrad-schule')!;
    const traktor = core.vehicles.find((v) => v.id === 'traktor-bauernhof')!;
    expect(rad.kind).toBe('fahrrad');
    expect(traktor.kind).toBe('traktor');
    for (const v of [rad, traktor]) expect(vehicleOverlapsAny(v.x, v.y, v.heading, core.map.vehicleColliders, VEHICLE_PARAMS[v.kind])).toBe(false);
  });

  it('fahrbar: eigene Fahrwerte (Fahrrad schneller als zu Fuß, langsamer als das Auto; Traktor am langsamsten)', () => {
    expect(FAHRRAD.maxSpeed).toBeGreaterThan(120);
    expect(FAHRRAD.maxSpeed).toBeLessThan(CAR.maxSpeed);
    expect(TRAKTOR.maxSpeed).toBeLessThan(FAHRRAD.maxSpeed);
    for (const id of ['fahrrad-schule', 'traktor-bauernhof']) {
      const core = new GameCore(zahlenheim());
      const v = core.vehicles.find((q) => q.id === id)!;
      const access = core.usableAccessPoints(v)[0]!;
      core.player.x = access.x;
      core.player.y = access.y;
      core.step(DT, { ...NO_INPUT, action1Pressed: true });
      expect(core.mode, id).toBe('driving');
      expect(core.activeVehicleId).toBe(id);
      core.step(DT, NO_INPUT);
      const gas: InputFrame = { ...NO_INPUT, action2Held: true };
      let top = 0;
      for (let i = 0; i < 180; i++) {
        core.step(DT, gas);
        top = Math.max(top, Math.abs(v.speed));
      }
      expect(top, id).toBeLessThanOrEqual(VEHICLE_PARAMS[v.kind].maxSpeed + 1e-6);
      expect(top, id).toBeGreaterThan(40);
    }
  });

  it('Grafik: je Art 32 Richtungen im Sprite-Atlas', () => {
    const atlas = JSON.parse(readFileSync(new URL('../../art/atlas/zh_vertikalschnitt_sprites.json', import.meta.url), 'utf8')) as { frames: Record<string, unknown> };
    for (const kind of ['lieferwagen', 'bus', 'traktor', 'fahrrad', 'fahrrad-leer'] as const) {
      for (let k = 0; k < 32; k++) expect(atlas.frames[fahrzeugArtBild(kind, (k * Math.PI * 2) / 32, 'blau')], `${kind} ${k}`).toBeDefined();
    }
    expect(fahrzeugArtBild('kleinwagen', 0, 'creme')).toBe('shared_veh_kleinwagen-creme_r00');
  });
});
