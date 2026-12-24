// ZH-23 (H-1, G6): Fahrzeuge stoppen vor Lehrkräften – ohne Durchdringung, Rückprall, Verletzung oder Bestrafung.
// Weiche Sperren nur im Fahrzeugkanal, abgeleitet aus den Lehrkraftorten; harte Kollisionsantwort unverändert.
import { describe, expect, it } from 'vitest';
import { TEACHERS } from '../../../src/characters';
import { PLAYER } from '../../../src/config';
import { CAR, collisionCircleOffsets, createVehicle, stepVehicle, vehicleOverlapsAny, type VehicleState } from '../../../src/entities/vehicle';
import { GameCore, NO_INPUT } from '../../../src/game/core';
import { circleOverlapsAny, type Colliders } from '../../../src/world/collision';
import { loadWorld } from '../../../src/world/loadWorld';
import { MAP_REGISTRY } from '../../../src/world/maps';
import { buildZahlenheimSpec } from '../../../src/world/maps/zahlenheim';
import { FIGURE_BARRIER_HALF, figureBarrierRects } from '../../../src/world/softBarrier';
import { createColliderSet } from '../../../src/world/spatialIndex';
import type { Rect } from '../../../src/world/types';
import { vehicleHardColliders, vehicleSoftColliders } from '../../../src/world/worldMap';

const DT = 1 / 60;
const spec = buildZahlenheimSpec();
const places = (spec.places ?? []).filter((p) => p.kind === 'lehrkraft');
const loaded = (): ReturnType<(typeof MAP_REGISTRY)[number]['load']> => MAP_REGISTRY.find((e) => e.key === 'zahlenheim')!.load();
const map = loaded();
const bare = loadWorld(buildZahlenheimSpec()); // ohne Katalog: keine Lehrkraftanbieter, keine Sperren
const wall = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });
const GAS = { throttle: 1, steer: 0, handbrake: false };
const rectsOf = (c: Colliders | undefined): Rect[] => (c === undefined ? [] : 'rects' in c ? [...c.rects] : [...c]);

/** Kleinster Abstand der drei Kollisionskreis-Mittelpunkte zum Rechteck minus Radius (≥ 0: keine Durchdringung). */
function clearance(v: VehicleState, r: Rect): number {
  const { offsets, radius } = collisionCircleOffsets(CAR);
  return Math.min(
    ...offsets.map((o) => {
      const cx = v.x + Math.cos(v.heading) * o;
      const cy = v.y + Math.sin(v.heading) * o;
      const dx = Math.max(r.x - cx, 0, cx - (r.x + r.w));
      const dy = Math.max(r.y - cy, 0, cy - (r.y + r.h));
      return Math.hypot(dx, dy) - radius;
    }),
  );
}

describe('weiche Sperren: Daten und Ableitung', () => {
  it('acht Sperren, je eine an der Position des Lehrkraftortes (keine zweite Positionsquelle), nur Fahrzeugkanal', () => {
    expect(map.figureBarriers).toHaveLength(8);
    expect(map.figureBarriers!.map((b) => b.id)).toEqual(places.map((p) => p.ref));
    for (const [i, b] of map.figureBarriers!.entries()) {
      expect({ x: b.x, y: b.y }).toEqual({ x: places[i]!.x, y: places[i]!.y });
      expect(b.channels).toEqual(['fahrzeug']);
    }
    const rects = figureBarrierRects(map.figureBarriers!, 'fahrzeug');
    expect(rects).toHaveLength(8);
    for (const [i, r] of rects.entries()) expect(r).toEqual({ x: places[i]!.x - FIGURE_BARRIER_HALF, y: places[i]!.y - FIGURE_BARRIER_HALF, w: 16, h: 16 });
    expect(figureBarrierRects(map.figureBarriers!, 'fussgaenger')).toEqual([]); // Wiederverwendung später: Kanalwahl
  });

  it('Fahrzeugkanal: 495 harte Collider + 8 Sperren = 503; Fußgängerkanal 477 (ZB-2: Stadtparkteich statt dreier Bäume)', () => {
    expect(rectsOf(vehicleHardColliders(map))).toHaveLength(495);
    expect(rectsOf(vehicleSoftColliders(map))).toHaveLength(8);
    expect(rectsOf(map.vehicleColliders)).toHaveLength(503);
    expect(rectsOf(map.playerColliders)).toHaveLength(477);
    // ohne Katalog (keine Lehrkräfte): Zustand wie vor ZH-23
    expect(rectsOf(bare.vehicleColliders)).toHaveLength(495);
    expect(bare.vehicleSoft).toBeUndefined();
    expect(rectsOf(bare.playerColliders)).toHaveLength(477);
  });

  it('harte Collider und Fußgängerkanal sind exakt die der Karte ohne Katalog (Sperren verändern sie nicht)', () => {
        expect(rectsOf(vehicleHardColliders(map))).toEqual(rectsOf(bare.vehicleColliders));
    expect(rectsOf(map.playerColliders)).toEqual(rectsOf(bare.playerColliders));
  });

  it('keine Sperre überlappt eine Wendefläche, einen Fahrzeugspawn oder die Straßenfläche (Analysen nutzen den Gesamtsatz)', () => {
    const soft = figureBarrierRects(map.figureBarriers!, 'fahrzeug');
    for (const t of spec.turnAreas ?? []) for (const r of soft) expect(r.x < t.rect.x + t.rect.w && r.x + r.w > t.rect.x && r.y < t.rect.y + t.rect.h && r.y + r.h > t.rect.y, t.id).toBe(false);
    for (const v of map.data.vehicles) expect(vehicleOverlapsAny(v.x, v.y, v.heading, vehicleSoftColliders(map)!), v.id).toBe(false);
  });
});

describe('stepVehicle mit weicher Sperre (synthetisch): Stopp ohne Rückprall', () => {
  const barrier = wall(500, 392, 16, 16);
  const soft = createColliderSet([barrier]);
  const none = createColliderSet([]);

  it('Volllast frontal: kein Durchdringen, Geschwindigkeit nie negativ, Endgeschwindigkeit 0, Kurs unverändert', () => {
    const v = createVehicle('t', 300, 400, 0);
    let minClear = Infinity;
    let minSpeed = Infinity;
    for (let i = 0; i < 300; i++) {
      stepVehicle(v, GAS, DT, none, CAR, soft);
      minClear = Math.min(minClear, clearance(v, barrier));
      minSpeed = Math.min(minSpeed, v.speed);
    }
    expect(minClear).toBeGreaterThanOrEqual(-1e-6);
    expect(minSpeed).toBeGreaterThanOrEqual(0); // Rückprallgrenzwert: 0 px/s
    expect(v.speed).toBe(0);
    expect(v.heading).toBe(0);
    expect(v.x).toBeLessThan(barrier.x); // vor der Sperre
    expect(clearance(v, barrier)).toBeLessThan(1); // nahe an der Sperre, nicht Meter davor
  });

  it('Negativkontrolle: dasselbe Hindernis als harter Collider erzeugt den bekannten Rückprall (unveränderte harte Antwort)', () => {
    const v = createVehicle('t', 300, 400, 0);
    let minSpeed = Infinity;
    for (let i = 0; i < 300; i++) {
      stepVehicle(v, GAS, DT, createColliderSet([barrier]), CAR);
      minSpeed = Math.min(minSpeed, v.speed);
    }
    expect(minSpeed).toBeLessThan(-20); // −25 % von ≈ 260 px/s: deutlich negativ
  });

  it('leere weiche Menge oder fehlender Parameter ändern die harte Antwort nicht (bitgleich)', () => {
    const walls = createColliderSet([wall(500, 300, 16, 200)]);
    const run = (s?: typeof soft): VehicleState[] => {
      const v = createVehicle('t', 300, 400, 0.1);
      const out: VehicleState[] = [];
      for (let i = 0; i < 240; i++) {
        stepVehicle(v, { throttle: 1, steer: Math.sin(i / 20) * 0.3, handbrake: i % 200 > 150 }, DT, walls, CAR, s);
        out.push({ ...v });
      }
      return out;
    };
    expect(run(none)).toEqual(run(undefined));
  });

  it('Rückwärtsfahrt über die Physik-API (`throttle < 0`) führt von der Sperre weg; danach erneuter Anlauf stoppt wieder', () => {
    const v = createVehicle('t', 300, 400, 0);
    for (let i = 0; i < 200; i++) stepVehicle(v, GAS, DT, none, CAR, soft);
    expect(v.speed).toBe(0);
    const stoppedX = v.x;
    for (let i = 0; i < 60; i++) stepVehicle(v, { throttle: -1, steer: 0, handbrake: false }, DT, none, CAR, soft);
    expect(v.x).toBeLessThan(stoppedX - 10);
    expect(v.speed).toBeLessThan(0);
    for (let i = 0; i < 400; i++) stepVehicle(v, GAS, DT, none, CAR, soft);
    expect(v.speed).toBe(0);
    expect(clearance(v, barrier)).toBeGreaterThanOrEqual(-1e-6);
  });

  it('streifende Vorbeifahrt: wird seitlich herausgeschoben, nicht gestoppt und nicht zurückgeworfen', () => {
    // Fahrzeugachse 17 px neben der Sperrenmitte: die Kreise (r = 11) überlappen die Sperrenkante um 2 px (flacher Kontakt)
    const v = createVehicle('t', 300, 400 + 8 + 11 - 2, 0);
    v.speed = 200;
    let minSpeed = Infinity;
    let maxHeadingChange = 0;
    for (let i = 0; i < 90; i++) {
      stepVehicle(v, { throttle: 1, steer: 0, handbrake: false }, DT, none, CAR, soft);
      minSpeed = Math.min(minSpeed, v.speed);
      maxHeadingChange = Math.max(maxHeadingChange, Math.abs(v.heading));
    }
    expect(minSpeed).toBeGreaterThan(150);
    expect(v.x).toBeGreaterThan(barrier.x + barrier.w + 10); // vorbei
    expect(maxHeadingChange).toBe(0); // keine Drehung („Wegschleudern“)
  });

  it('keine Durchdringung bei jedem Anfahrwinkel und Tempo, auch bei sehr großen Schritten (Tunnelschutz)', () => {
    for (let a = 0; a < 16; a++) {
      const heading = (a / 16) * Math.PI * 2;
      for (const dt of [1 / 120, 1 / 60, 1 / 30]) {
        const v = createVehicle('t', 508 - Math.cos(heading) * 120, 400 - Math.sin(heading) * 120, heading);
        for (let i = 0; i < Math.round(3 / dt); i++) {
          stepVehicle(v, GAS, dt, none, CAR, soft);
          expect(clearance(v, barrier), `Winkel ${a} dt ${dt}`).toBeGreaterThanOrEqual(-1e-6);
          expect(v.speed).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });
});

describe('Zahlenheim: Fahrzeug stoppt vor jeder der acht Lehrkräfte (GameCore, echte Fahrphysik)', () => {
  /** Fährt aus `dist` px Entfernung mit Volllast auf die Lehrkraft zu; liefert null, wenn die Anfahrt durch harte Hindernisse versperrt ist. */
  function drive(index: number, angle: number, dist = 90): { minClear: number; minSpeed: number; endSpeed: number; heading0: number; heading1: number; startGap: number; teacherFree: boolean } | null {
    const core = new GameCore(loaded());
    const t = core.providers[index]!;
    const barrier = figureBarrierRects(core.map.figureBarriers!, 'fahrzeug')[index]!;
    const v = core.vehicles[0]!;
    v.x = t.x - Math.cos(angle) * dist;
    v.y = t.y - Math.sin(angle) * dist;
    v.heading = angle;
    v.speed = 0;
    const hard = vehicleHardColliders(core.map);
    // Anfahrt frei von harten Hindernissen (Sperre ausgenommen)?
    for (let s = 0; s <= dist; s += 4) if (vehicleOverlapsAny(t.x - Math.cos(angle) * (dist - s), t.y - Math.sin(angle) * (dist - s), angle, hard)) return null;
    // Einsteigen: Spielfigur an einem nutzbaren Zugangspunkt
    const access = core.usableAccessPoints(v);
    if (access.length === 0) return null;
    core.player.x = access[0]!.x;
    core.player.y = access[0]!.y;
    for (let i = 0; i < 3 && core.mode !== 'driving'; i++) core.step(DT, { ...NO_INPUT, action1Pressed: true });
    if (core.mode !== 'driving') return null;
    core.takeInteraction();
    const heading0 = v.heading;
    let minClear = Infinity;
    let minSpeed = Infinity;
    for (let i = 0; i < 6 * 60; i++) {
      core.step(DT, { ...NO_INPUT, action2Held: true });
      minClear = Math.min(minClear, clearance(v, barrier));
      minSpeed = Math.min(minSpeed, v.speed);
    }
    return { minClear, minSpeed, endSpeed: v.speed, heading0, heading1: v.heading, startGap: dist, teacherFree: !circleOverlapsAny(t.x, t.y, PLAYER.radius, vehicleHardColliders(core.map)) };
  }

  it.each(TEACHERS.map((t, i) => [t.id, i] as const))('%s: Stopp ohne Durchdringung, ohne Rückprall und ohne Drehung', (id, index) => {
    const results = Array.from({ length: 16 }, (_, k) => drive(index, (k / 16) * Math.PI * 2)).filter((r) => r !== null);
    expect(results.length, `${id}: mindestens eine freie Anfahrt`).toBeGreaterThanOrEqual(1);
    for (const r of results) {
      expect(r!.minClear).toBeGreaterThanOrEqual(-1e-6);
      expect(r!.minSpeed).toBeGreaterThanOrEqual(0);
      expect(r!.endSpeed).toBe(0);
      expect(r!.heading1).toBeCloseTo(r!.heading0, 9);
    }
  });

  it('Negativkontrolle: ohne weiche Sperre fährt das Fahrzeug durch die Lehrkraft (altes Verhalten H-0)', () => {
    const core = new GameCore(loaded());
    const i = TEACHERS.findIndex((t) => t.id === 'herr-komma');
    const t = core.providers[i]!;
    const v = core.vehicles[0]!;
    v.x = t.x - 90;
    v.y = t.y;
    v.heading = 0;
    v.speed = 0;
    const hard = vehicleHardColliders(core.map);
    let reached = false;
    for (let s = 0; s < 6 * 60; s++) {
      stepVehicle(v, GAS, DT, hard, CAR); // ohne `soft`
      if (Math.hypot(v.x - t.x, v.y - t.y) < 3) reached = true;
    }
    expect(vehicleOverlapsAny(t.x - 90, t.y, 0, hard), 'Anfahrt frei').toBe(false);
    expect(reached).toBe(true);
  });
});

describe('Fußgänger und Interaktion bleiben unberührt', () => {
  it('die Spielfigur erreicht jede Lehrkraft weiterhin (Fußgängerkanal ohne Sperren) und kann sie ansprechen', () => {
    for (const p of map.data.providers) {
      expect(circleOverlapsAny(p.x, p.y, PLAYER.radius, map.playerColliders), p.id).toBe(false);
      const core = new GameCore(loaded());
      core.player.x = p.x + 20;
      core.player.y = p.y;
      expect(core.getContextActions().map((a) => a.label), p.id).toEqual(['Sprechen']);
    }
  });
});
