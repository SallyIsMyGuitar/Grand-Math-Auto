import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GameCore, type InputFrame } from '../../../src/game/core';
import { loadWorld } from '../../../src/world/loadWorld';
import diedorf from '../../../src/testing/fixtures/diedorf-test.json';
import { buildWorldMap, type WorldMap } from '../../../src/world/worldMap';
import { rng } from './helpers';

/** SHA-256 der Diedorf-Testfixture auf `main` @ 2c7bfce (vor Paket 1). Die Fixture bleibt byteidentisch. */
const DIEDORF_SHA256 = 'c9d75c34aa81c1d7a3f513ca0b241726385b2765022734e3dc853a6c423b3739';

describe('Diedorf-Testfixture (Regression Paket 1)', () => {
  it('die Kartendatei ist byteidentisch zum Stand vor Paket 1', () => {
    const bytes = readFileSync(new URL('../../../src/testing/fixtures/diedorf-test.json', import.meta.url));
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(DIEDORF_SHA256);
  });

  it('loadWorld liefert dieselbe Welt wie der v1-Aufbau; beide Kanäle sind identisch', () => {
    const a = loadWorld(diedorf);
    const b = buildWorldMap(diedorf);
    expect(a.data).toEqual(b.data);
    expect(a.colliders).toEqual(b.colliders);
    expect(a.colliders).toHaveLength(diedorf.buildings.length + diedorf.obstacles.length + 4);
    expect((a.playerColliders as { rects: unknown }).rects).toBe(a.colliders);
    expect((a.vehicleColliders as { rects: unknown }).rects).toBe(a.colliders);
    expect(a.notes).toEqual([]);
  });

  /** Skript: zufällige Eingaben inkl. Ein-/Aussteigen und Fahren; Zustand je Schritt aufzeichnen. */
  function trace(map: WorldMap, seed: number, steps: number): number[] {
    const r = rng(seed);
    const core = new GameCore(map);
    const start = core.accessPoints(core.vehicles[0]!)[0]!;
    core.player.x = start.x; // Spielfigur startet am Fahrzeug, damit das Skript tatsächlich ein- und aussteigt
    core.player.y = start.y;
    const out: number[] = [];
    let ax = 0;
    let ay = 0;
    let steer = 0;
    let gas = false;
    let brake = false;
    for (let i = 0; i < steps; i++) {
      if (i % 50 === 0) {
        ax = r() < 0.3 ? 0 : r() * 2 - 1;
        ay = r() < 0.3 ? 0 : r() * 2 - 1;
        steer = r() * 2 - 1;
        gas = r() < 0.7;
        brake = r() < 0.1;
      }
      const v = core.vehicles[0]!;
      const frame: InputFrame = {
        axisX: ax,
        axisY: ay,
        steer,
        action1Pressed: i % 211 === 5 || (core.mode === 'onFoot' && Math.hypot(v.x - core.player.x, v.y - core.player.y) < 44 && i % 7 === 0),
        action1Held: brake,
        action2Held: gas,
        action3Pressed: core.mode === 'driving' && i % 400 === 399,
        throttleReleaseCount: Math.floor(i / 100),
        brakeReleaseCount: Math.floor(i / 100),
      };
      core.step(1 / 60, frame);
      core.takeInteraction();
      out.push(core.player.x, core.player.y, core.mode === 'driving' ? 1 : 0, core.touchingObstacle ? 1 : 0);
      for (const veh of core.vehicles) out.push(veh.x, veh.y, veh.heading, veh.speed);
    }
    return out;
  }

  it('Spielverlauf mit Spatial Index ist bitgleich zur ursprünglichen linearen Kollisionsiteration', () => {
    for (const seed of [1, 2, 3, 4]) {
      const indexed = buildWorldMap(diedorf);
      const linear = buildWorldMap(diedorf);
      linear.playerColliders = linear.colliders; // reine Liste = ursprüngliches Verfahren
      linear.vehicleColliders = linear.colliders;
      const a = trace(indexed, seed, 4000);
      const b = trace(linear, seed, 4000);
      expect(a).toEqual(b);
      const drivingSteps = a.filter((_, i) => i % 12 === 2 && a[i] === 1).length;
      const contacts = a.filter((_, i) => i % 12 === 3 && a[i] === 1).length;
      expect(drivingSteps, `Seed ${seed}`).toBeGreaterThan(300); // das Skript fährt tatsächlich Auto
      expect(contacts, `Seed ${seed}`).toBeGreaterThan(20); // und berührt Hindernisse
    }
  });
});
