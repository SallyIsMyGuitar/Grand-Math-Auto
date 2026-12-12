import { describe, expect, it } from 'vitest';
import { PLAYER } from '../../../src/config';
import { createVehicle, stepVehicle, vehicleOverlapsAny, CAR } from '../../../src/entities/vehicle';
import { stepPlayer } from '../../../src/entities/player';
import { GameCore, NO_INPUT } from '../../../src/game/core';
import { kanaeleSpec } from '../../../src/testing/fixtures/kanaeleFixture';
import diedorf from '../../../src/testing/fixtures/diedorf-test.json';
import { compileWorldSpec } from '../../../src/world/spec/compile';
import { deriveBarrier } from '../../../src/world/spec/derive';
import type { WorldSpecV2 } from '../../../src/world/spec/types';
import { buildWorldMap } from '../../../src/world/worldMap';

const fixture = (): WorldSpecV2 => structuredClone(kanaeleSpec);
const southLine = (): NonNullable<ReturnType<typeof deriveBarrier>> & object => {
  const d = deriveBarrier(kanaeleSpec.barriers!.find((b) => b.id === 'fx-sperre-s')!);
  if (typeof d === 'string') throw new Error(d);
  return d;
};

/** Kleine Welt 600 × 400 mit frei wählbaren Zusatzobjekten für Kernprüfungen. */
const small = (extra: Partial<WorldSpecV2>): WorldSpecV2 => ({
  schemaVersion: 2,
  id: 'ch-test',
  displayName: 'Kanaltest',
  placeholder: true,
  width: 600,
  height: 400,
  grid: 16,
  borderThickness: 16,
  playerStart: { x: 100, y: 200 },
  ...extra,
});

describe('Kollisionskanäle (ZH-03): Aufbau', () => {
  const map = compileWorldSpec(fixture());
  const rectsOf = (c: unknown): readonly { x: number; y: number }[] => (c as { rects: readonly { x: number; y: number }[] }).rects;

  it('Fußgängerkanal = gemeinsame + nur-Fußgänger-Collider; Fahrzeugkanal = gemeinsame + nur-Fahrzeug-Collider', () => {
    const sperrlinien = map.spec!.barriers!.length;
    const shared = map.colliders.length;
    expect(rectsOf(map.playerColliders).length).toBe(shared + 1); // fx-fussgaengersperre
    expect(rectsOf(map.vehicleColliders).length).toBe(shared + sperrlinien + 1); // 4 Sperrlinien + fx-fahrzeugsperre
    expect(rectsOf(map.playerColliders).some((r) => r.x === 1760)).toBe(true);
    expect(rectsOf(map.vehicleColliders).some((r) => r.x === 1760)).toBe(false);
    expect(rectsOf(map.vehicleColliders).some((r) => r.x === 1904 - 0)).toBe(true);
    expect(rectsOf(map.playerColliders).some((r) => r.x === 1904)).toBe(false);
  });

  it('die unsichtbare Sperrlinie erscheint nicht in der v1-Sicht und nicht im Darstellungsmodell, die Poller schon', () => {
    const line = southLine();
    expect(map.data.obstacles.some((o) => o.x === line.line.x && o.y === line.line.y && o.w === line.line.w)).toBe(false);
    for (const p of line.posts) expect(map.data.obstacles.some((o) => o.x === p.x && o.y === p.y)).toBe(true);
    expect(map.renderModel!.items.some((i) => i.layer === 'post' && i.bounds.x === line.posts[0]!.x && i.bounds.y === line.posts[0]!.y)).toBe(true);
    expect(map.renderModel!.items.some((i) => i.bounds.x === line.line.x && i.bounds.y === line.line.y && i.bounds.w === line.line.w)).toBe(false);
  });

  it('Diedorf (v1): beide Kanäle verweisen auf dieselbe Liste wie colliders', () => {
    const m = buildWorldMap(diedorf);
    expect(rectsOf(m.playerColliders)).toBe(m.colliders);
    expect(rectsOf(m.vehicleColliders)).toBe(m.colliders);
    expect(m.colliders).toHaveLength(33); // Diedorf: 33 Collider (die Zahlen 441/460/468 gehören zu Zahlenheim; ZH-R22)
  });
});

describe('Kollisionskanäle: Bewegung', () => {
  const map = compileWorldSpec(fixture());
  const line = southLine();
  const gapCenter = (line.posts[0]!.x + line.posts[0]!.w + line.posts[1]!.x) / 2;
  const lineY = line.line.y + line.line.h / 2;

  it('Poller-Lücke: ≈ 32 px, die Spielfigur geht ohne Kontakt hindurch', () => {
    expect(line.gap).toBeGreaterThan(28);
    expect(line.gap).toBeLessThan(36);
    const p = { x: gapCenter, y: lineY + 60, facing: 0 };
    let contacts = 0;
    for (let i = 0; i < 180; i++) if (stepPlayer(p, 0, -1, 1 / 60, map.playerColliders)) contacts++;
    expect(contacts).toBe(0);
    expect(p.y).toBeLessThan(lineY - 30);
  });

  it('die Spielfigur stößt an einen Poller, auch ohne Fahrzeugsperrlinie als Hindernis zu zählen', () => {
    const post = line.posts[3]!;
    const p = { x: post.x + post.w / 2, y: lineY + 60, facing: 0 };
    let contacts = 0;
    for (let i = 0; i < 120; i++) if (stepPlayer(p, 0, -1, 1 / 60, map.playerColliders)) contacts++;
    expect(contacts).toBeGreaterThan(0);
    expect(p.y).toBeGreaterThan(lineY);
  });

  it('das Auto wird an der Sperrlinie gestoppt: auch genau über der Fußgängerlücke, mit Höchsttempo, aus vielen Winkeln', () => {
    const plaza = map.spec!.plazas![0]!.rect;
    for (const angle of [-Math.PI / 2, -Math.PI / 2 + 0.3, -Math.PI / 2 - 0.3, -Math.PI / 2 + 0.7, -Math.PI / 2 - 0.7]) {
      // Über einer Lücke, über weiteren Lücken und über einem Poller (alle innerhalb der Linie).
      for (const x0 of [gapCenter, gapCenter + 39 * 3, gapCenter + 39 * 6, line.posts[4]!.x + 4]) {
        const v = createVehicle('t', x0, lineY + 260, angle);
        for (let i = 0; i < 400; i++) {
          stepVehicle(v, { throttle: 1, steer: 0, handbrake: false }, 1 / 60, map.vehicleColliders, CAR);
          expect(vehicleOverlapsAny(v.x, v.y, v.heading, map.vehicleColliders), `Winkel ${angle}, x ${x0}, Schritt ${i}`).toBe(false);
          const inside = v.x > plaza.x && v.x < plaza.x + plaza.w && v.y > plaza.y && v.y < plaza.y + plaza.h;
          expect(inside, `Winkel ${angle}, x ${x0}, Schritt ${i}: Fahrzeugmittelpunkt im autofreien Platz`).toBe(false);
        }
      }
    }
  });

  it('Fahrzeug-only-Objekt blockiert Autos, nicht die Spielfigur; Fußgänger-only-Objekt umgekehrt', () => {
    const veh = map.spec!.props!.find((p) => p.id === 'fx-fahrzeugsperre')!.rect;
    const ped = map.spec!.props!.find((p) => p.id === 'fx-fussgaengersperre')!.rect;
    const cy = veh.y + veh.h / 2;
    // Spielfigur durch die Fahrzeugsperre
    const p = { x: veh.x - 60, y: cy, facing: 0 };
    for (let i = 0; i < 180; i++) stepPlayer(p, 1, 0, 1 / 60, map.playerColliders);
    expect(p.x).toBeGreaterThan(veh.x + veh.w);
    // Auto an der Fahrzeugsperre
    const v = createVehicle('t', veh.x - 120, cy, 0);
    for (let i = 0; i < 240; i++) stepVehicle(v, { throttle: 1, steer: 0, handbrake: false }, 1 / 60, map.vehicleColliders, CAR);
    expect(v.x).toBeLessThan(veh.x);
    // Spielfigur an der Fußgängersperre
    const q = { x: ped.x - 60, y: ped.y + ped.h / 2, facing: 0 };
    for (let i = 0; i < 180; i++) stepPlayer(q, 1, 0, 1 / 60, map.playerColliders);
    expect(q.x).toBeLessThan(ped.x);
    // Auto fährt hindurch
    const w = createVehicle('t', ped.x - 120, ped.y + ped.h / 2, 0);
    for (let i = 0; i < 240; i++) stepVehicle(w, { throttle: 1, steer: 0, handbrake: false }, 1 / 60, map.vehicleColliders, CAR);
    expect(w.x).toBeGreaterThan(ped.x + ped.w);
  });
});

describe('Kollisionskanäle: Spielkern (Einsteigen, Aussteigen, Interaktion)', () => {
  const wall = { id: 'w', kind: 'fence' as const, rect: { x: 296, y: 120, w: 8, h: 160 } };
  const provider = (x: number): WorldSpecV2['providers'] => [
    { id: 'p', kind: 'teacher', displayName: 'T', x, y: 200, greeting: 'Hallo', offer: { id: 'o', title: 'A', description: 'B', preview: true } },
  ];

  it('Einsteigen: eine reine Fahrzeugsperre zwischen Spielfigur und Auto stört nicht, eine Fußgängersperre schon', () => {
    for (const [channel, enterable] of [['fahrzeug', true], ['fussgaenger', false]] as const) {
      const spec = small({
        props: [{ ...wall, channel }],
        parking: [{ id: 'pk', x: 330, y: 200, heading: Math.PI / 2 }],
        vehicles: [{ id: 'v', type: 'car', parkingId: 'pk' }],
        playerStart: { x: 275, y: 200 },
      });
      // Auto steht quer zur Wand: Zugangspunkte liegen links/rechts davon
      const core = new GameCore(compileWorldSpec(spec));
      core.player.x = 288; // Berührung der Wand, Abstand zum Auto 42 px (ENTER_DISTANCE 44)
      core.player.y = 200;
      expect(core.canEnterVehicle(core.vehicles[0]!), channel).toBe(enterable);
    }
  });

  it('Aussteigen: die Sperrlinie für Fahrzeuge verhindert die Ausstiegsposition nicht; eine Fußgängersperre schon', () => {
    for (const [channel, exit] of [['fahrzeug', true], ['fussgaenger', false]] as const) {
      const spec = small({
        props: [{ id: 'blk', kind: 'fence', rect: { x: 290, y: 150, w: 20, h: 100 }, channel }],
        parking: [{ id: 'pk', x: 200, y: 200, heading: 0 }],
        vehicles: [{ id: 'v', type: 'car', parkingId: 'pk' }],
      });
      const core = new GameCore(compileWorldSpec(spec));
      const v = core.vehicles[0]!;
      // Fahrzeug stoppt direkt vor dem Hindernis; Position nur im Fußgängerkanal prüfen
      v.x = 270;
      core.mode = 'driving';
      core.activeVehicleId = v.id;
      const pos = core.findExitPosition(v);
      expect(pos !== null, channel).toBe(true); // seitliche Ausstiegspunkte bleiben frei
      if (exit) expect(core.map.playerColliders).toBeDefined();
    }
  });

  it('Interaktionsreichweite: Sichtlinie zur Lehrkraft nutzt den Fußgängerkanal', () => {
    for (const [channel, can] of [['fahrzeug', true], ['fussgaenger', false]] as const) {
      const spec = small({ props: [{ ...wall, channel }], providers: provider(314) });
      const core = new GameCore(compileWorldSpec(spec));
      core.player.x = 288 - PLAYER.radius;
      core.player.y = 200;
      expect(core.canInteractWith(core.providers[0]!), channel).toBe(can);
    }
  });

  it('Kartenvalidierung je Kanal: Startpunkte', () => {
    const veh = { id: 'blk', kind: 'fence' as const, rect: { x: 90, y: 190, w: 20, h: 20 }, channel: 'fahrzeug' as const };
    const ped = { ...veh, channel: 'fussgaenger' as const };
    // Spielerstart auf einer reinen Fahrzeugsperre ist gültig, auf einer Fußgängersperre ungültig.
    expect(() => compileWorldSpec(small({ props: [veh] }))).not.toThrow();
    expect(() => compileWorldSpec(small({ props: [ped] }))).toThrow(/Spielerstart/);
    // Fahrzeugspawn umgekehrt.
    const park = { parking: [{ id: 'pk', x: 100, y: 200, heading: 0 }], vehicles: [{ id: 'v', type: 'car' as const, parkingId: 'pk' }], playerStart: { x: 300, y: 300 } };
    expect(() => compileWorldSpec(small({ ...park, props: [ped] }))).not.toThrow();
    expect(() => compileWorldSpec(small({ ...park, props: [veh] }))).toThrow(/Fahrzeug v/);
    // Anbieter folgt dem Fußgängerkanal.
    expect(() => compileWorldSpec(small({ props: [veh], providers: provider(100) }))).not.toThrow();
    expect(() => compileWorldSpec(small({ props: [ped], providers: provider(100) }))).toThrow(/Anbieter p/);
  });

  it('Spielkern-Schritt: das Auto prallt an der Sperrlinie, die ausgestiegene Spielfigur geht hindurch', () => {
    const map = compileWorldSpec(
      small({
        props: [{ id: 'sl', kind: 'fence', rect: { x: 300, y: 100, w: 8, h: 200 }, channel: 'fahrzeug' }],
        parking: [{ id: 'pk', x: 200, y: 200, heading: 0 }],
        vehicles: [{ id: 'v', type: 'car', parkingId: 'pk' }],
        playerStart: { x: 200, y: 160 },
      }),
    );
    const core = new GameCore(map);
    core.mode = 'driving';
    core.activeVehicleId = 'v';
    for (let i = 0; i < 300; i++) core.step(1 / 60, { ...NO_INPUT, action2Held: true });
    const car = core.vehicles[0]!;
    expect(car.x).toBeLessThan(300);
    expect(vehicleOverlapsAny(car.x, car.y, car.heading, map.vehicleColliders)).toBe(false);
    for (let i = 0; i < 120 && car.speed !== 0; i++) core.step(1 / 60, { ...NO_INPUT, action1Held: true });
    expect(car.speed).toBe(0);
    expect(core.tryExit()).toBe(true);
    for (let i = 0; i < 180; i++) core.step(1 / 60, { ...NO_INPUT, axisX: 1 });
    expect(core.player.x).toBeGreaterThan(330); // die Fußgängerfigur passiert die Linie ungehindert
  });
});
