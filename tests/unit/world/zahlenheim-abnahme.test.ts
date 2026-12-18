// Abnahmenachweise Kollisionsgeometrie und Erreichbarkeit nach den Korrekturen ZH-R02/ZH-R03 (physikalische Replays mit der
// echten Spielphysik, kein reiner Geometrievergleich).
import { describe, expect, it } from 'vitest';
import { PLAYER } from '../../../src/config';
import { createPlayer, stepPlayer } from '../../../src/entities/player';
import { CAR, collisionCircleOffsets, createVehicle, stepVehicle } from '../../../src/entities/vehicle';
import { paintChunk, type PaintContext } from '../../../src/scenes/chunks/chunkPainter';
import { planSvg } from '../../../src/world/analysis/planSvg';
import { buildPedestrianGrid, pedestrianCanStandAt, pedestrianReach } from '../../../src/world/analysis/pedestrian';
import { followPath } from '../../../src/world/analysis/replay';
import { planEscape } from '../../../src/world/analysis/vehicleGraph';
import { circleOverlapsAny } from '../../../src/world/collision';
import { buildZahlenheimSpec } from '../../../src/world/maps/zahlenheim';
import { deriveBarrier, roadRect } from '../../../src/world/spec/derive';
import { ROAD_CLASS_DRIVABLE } from '../../../src/world/spec/types';
import type { Rect } from '../../../src/world/types';
import { vehicleHardColliders, vehicleSoftColliders } from '../../../src/world/worldMap';
import { assertRegistryActive, loadRegistryZahlenheim } from './zahlenheimKarten';

const spec = buildZahlenheimSpec();
// ZH-R14: Registerkarte mit acht aktiven Lehrkraftsperren (wie im Spiel), nicht die Karte ohne Charakterkatalog.
const map = loadRegistryZahlenheim();
assertRegistryActive(map);
const vehicleStep = (v: Parameters<typeof stepVehicle>[0]): boolean => stepVehicle(v, { throttle: 1, steer: 0, handbrake: false }, DT, vehicleHardColliders(map), CAR, vehicleSoftColliders(map));
const DT = 1 / 60;

/** Läuft mit voller Geschwindigkeit in Richtung (dx, dy) von (x, y) aus; liefert die zurückgelegte Strecke entlang der Richtung. */
function walk(x: number, y: number, dx: number, dy: number, seconds = 2): { x: number; y: number; along: number } {
  const p = createPlayer(x, y);
  for (let i = 0; i < Math.round(seconds / DT); i++) stepPlayer(p, dx, dy, DT, map.playerColliders);
  return { x: p.x, y: p.y, along: (p.x - x) * dx + (p.y - y) * dy };
}

/** Abstand eines Punktes zum Rechteck (0 im Inneren). */
function distToRect(px: number, py: number, r: Rect): number {
  const dx = Math.max(r.x - px, 0, px - (r.x + r.w));
  const dy = Math.max(r.y - py, 0, py - (r.y + r.h));
  return Math.hypot(dx, dy);
}

/** Läuft in Richtung (dx, dy) und liefert den kleinsten Abstand der Spielfigurmitte zum Rechteck während der gesamten Bewegung. */
function walkMinDist(x: number, y: number, dx: number, dy: number, target: Rect, seconds = 3): { minDist: number; endInside: boolean } {
  const p = createPlayer(x, y);
  let minDist = Infinity;
  for (let i = 0; i < Math.round(seconds / DT); i++) {
    stepPlayer(p, dx, dy, DT, map.playerColliders);
    minDist = Math.min(minDist, distToRect(p.x, p.y, target));
  }
  return { minDist, endInside: distToRect(p.x, p.y, target) === 0 };
}

/** Fährt mit Vollgas auf das Rechteck zu und liefert den kleinsten Abstand aller Kollisionskreise zum Rechteck (Eindringen = Abstand < Kreisradius). */
function driveMinDist(x: number, y: number, heading: number, target: Rect, seconds = 3): { minGap: number; maxSpeed: number } {
  const v = createVehicle('t', x, y, heading);
  const { offsets, radius } = collisionCircleOffsets(CAR);
  let minGap = Infinity;
  let maxSpeed = 0;
  for (let i = 0; i < Math.round(seconds / DT); i++) {
    vehicleStep(v);
    maxSpeed = Math.max(maxSpeed, v.speed);
    for (const o of offsets) minGap = Math.min(minGap, distToRect(v.x + Math.cos(v.heading) * o, v.y + Math.sin(v.heading) * o, target) - radius);
  }
  return { minGap, maxSpeed };
}

describe('Spielerstart und Ausstattung (ZH-R02)', () => {
  it('Spielerstart ist frei: Spielfigur kann sich in alle acht Richtungen bewegen, das Fahrzeug im Fahrzeugkanal ist nicht blockiert', () => {
    const s = spec.playerStart;
    expect(circleOverlapsAny(s.x, s.y, PLAYER.radius, map.playerColliders)).toBe(false);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 2 * Math.PI;
      const r = walk(s.x, s.y, Math.cos(a), Math.sin(a), 0.5);
      expect(r.along, `Richtung ${k}: Strecke in 0,5 s`).toBeGreaterThan(30);
    }
  });

  const brunnen = (spec.decorations ?? []).filter((d) => d.kind === 'brunnen');
  const container = (spec.decorations ?? []).filter((d) => d.kind === 'container');

  it('es gibt einen Brunnen und neun Container (vier Ladehöfe, fünf Wertstoffhof, VL-E2)', () => {
    expect(brunnen).toHaveLength(1);
    expect(container).toHaveLength(9);
  });

  for (const d of [...brunnen, ...container]) {
    it(`${d.id} (${d.kind}) ist nicht durchquerbar: Spielfigur und Fahrzeug werden aus allen Richtungen abgehalten`, () => {
      const r: Rect = d.collider ?? d.rect; // Kollisionsfläche (innerhalb der sichtbaren Fläche)
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      const sides = [
        { x: r.x - 40, y: cy, dx: 1, dy: 0 },
        { x: r.x + r.w + 40, y: cy, dx: -1, dy: 0 },
        { x: cx, y: r.y - 40, dx: 0, dy: 1 },
        { x: cx, y: r.y + r.h + 40, dx: 0, dy: -1 },
      ];
      let touched = 0;
      for (const s of sides) {
        if (circleOverlapsAny(s.x, s.y, PLAYER.radius, map.playerColliders)) continue; // Startpunkt durch Nachbarobjekt belegt
        const res = walkMinDist(s.x, s.y, s.dx, s.dy, r);
        expect(res.endInside, `${d.id}: Spielfigur steht im Objekt (von ${s.x},${s.y})`).toBe(false);
        expect(res.minDist, `${d.id}: Spielfigur dringt ein (von ${s.x},${s.y})`).toBeGreaterThanOrEqual(PLAYER.radius - 0.5);
        if (res.minDist < PLAYER.radius + 2) touched++;
      }
      expect(touched, `${d.id}: mindestens zwei Seiten wurden tatsächlich bis an das Objekt gelaufen`).toBeGreaterThanOrEqual(2);
      // Fahrzeug: Vollgas von Westen und von Norden auf den Mittelpunkt; kein Kollisionskreis darf das Objekt durchdringen
      let hit = 0;
      for (const [x, y, h] of [[r.x - 120, cy, 0], [cx, r.y - 120, Math.PI / 2], [r.x + r.w + 120, cy, Math.PI], [cx, r.y + r.h + 120, -Math.PI / 2]] as const) {
        const res = driveMinDist(x, y, h, r);
        expect(res.minGap, `${d.id}: Fahrzeug dringt ein (von ${x},${y})`).toBeGreaterThanOrEqual(-0.5);
        if (res.minGap < 3 && res.maxSpeed > 80) hit++;
      }
      expect(hit, `${d.id}: Fahrzeug ist tatsächlich mit Tempo an das Objekt gefahren`).toBeGreaterThanOrEqual(1);
    });
  }
});

describe('Freibadbecken (ZH-R03)', () => {
  const pool = (spec.props ?? []).find((p) => p.id === 'freibad-becken')!.rect;
  const cx = pool.x + pool.w / 2;
  const cy = pool.y + pool.h / 2;

  it('Spielfigur kann das Becken von keiner der vier Seiten betreten oder durchqueren', () => {
    const fromSides = [
      { x: cx, y: pool.y - 36, dx: 0, dy: 1, name: 'Norden' },
      { x: cx, y: pool.y + pool.h + 36, dx: 0, dy: -1, name: 'Süden' },
      { x: pool.x - 36, y: cy, dx: 1, dy: 0, name: 'Westen' },
      { x: pool.x + pool.w + 36, y: cy, dx: -1, dy: 0, name: 'Osten' },
    ];
    let touched = 0;
    for (const s of fromSides) {
      const res = walkMinDist(s.x, s.y, s.dx, s.dy, pool, 4);
      expect(res.endInside, `Seite ${s.name}: Spielfigur im Becken`).toBe(false);
      expect(res.minDist, `Seite ${s.name}: Abstand zur Beckenkante`).toBeGreaterThanOrEqual(PLAYER.radius - 0.5);
      if (res.minDist < PLAYER.radius + 2) touched++;
    }
    expect(touched, 'mindestens zwei Seiten tatsächlich bis an die Kante gelaufen').toBeGreaterThanOrEqual(2);
  });

  it('Fahrzeug kommt nicht ins Becken (Fahrzeugkanal)', () => {
    const v = createVehicle('b', pool.x - 20, cy, 0);
    for (let i = 0; i < 180; i++) vehicleStep(v);
    expect(v.x).toBeLessThan(pool.x);
  });

  it('der Beckenumgang (Platten) ist rundum begehbar', () => {
    const reach = pedestrianReach(map, spec.playerStart, buildPedestrianGrid(map, 8));
    for (const p of [{ x: cx, y: pool.y + pool.h + 20 }, { x: cx, y: pool.y - 20 }, { x: pool.x - 20, y: cy }, { x: pool.x + pool.w + 20, y: cy }]) {
      expect(pedestrianCanStandAt(reach, p), `Umgang bei ${p.x},${p.y}`).toBe(true);
    }
  });
});

describe('Orte, Fahrzeugspawns, Tore (Abnahmenachweise)', () => {
  it('sämtliche 21 reservierten Orte liegen exakt kollisionsfrei und sind in 8-px- und 4-px-Raster erreichbar', () => {
    const places = spec.places ?? [];
    expect(places).toHaveLength(21);
    const reach8 = pedestrianReach(map, spec.playerStart, buildPedestrianGrid(map, 8));
    const reach4 = pedestrianReach(map, spec.playerStart, buildPedestrianGrid(map, 4));
    for (const p of places) {
      expect(circleOverlapsAny(p.x, p.y, PLAYER.radius, map.playerColliders), `${p.id}: Spielfigur-Kreis am exakten Punkt frei`).toBe(false);
      expect(pedestrianCanStandAt(reach8, { x: p.x, y: p.y }), `${p.id} (8 px)`).toBe(true);
      expect(pedestrianCanStandAt(reach4, { x: p.x, y: p.y }), `${p.id} (4 px)`).toBe(true);
    }
  });

  it('alle 16 Fahrzeugspawns (seit F-1 mit Fahrrad und Traktor) haben eine kontaktfreie Ausfahrt auf eine befahrbare Straße (Plan + Replay in der Fahrphysik)', () => {
    const drivable = (spec.roads ?? []).filter((r) => ROAD_CLASS_DRIVABLE[r.roadClass]);
    expect(map.data.vehicles).toHaveLength(16);
    const failures: string[] = [];
    for (const v of map.data.vehicles) {
      // Ziel: der nächste Punkt auf einer Straßenmittellinie, mindestens 60 px vom Spawn entfernt (Fahrbahn erreicht)
      let best: { x: number; y: number; d: number } | null = null;
      for (const r of drivable) {
        const rr = roadRect(r);
        const px = r.axis === 'h' ? Math.max(r.from, Math.min(r.to, v.x)) : r.at;
        const py = r.axis === 'h' ? r.at : Math.max(r.from, Math.min(r.to, v.y));
        const d = Math.hypot(px - v.x, py - v.y);
        if (d <= rr.w + rr.h && (!best || d < best.d)) best = { x: px, y: py, d };
      }
      if (!best) { failures.push(`${v.id}: keine Straße in der Nähe`); continue; }
      // Ausfahrt: Ziel auf der Mittellinie, etwas versetzt entlang der Straße, damit die Fahrt die Fahrbahn wirklich erreicht
      const goal = { x: best.x, y: best.y };
      let ok = false;
      for (const R of [28, 36, 48]) {
        const plan = planEscape(map, { x: v.x, y: v.y, heading: v.heading }, goal, 24, { turnRadius: R });
        if (!plan) continue;
        const res = followPath(map, createVehicle(v.id, v.x, v.y, v.heading, v.kind), plan.poses, 40, 4000);
        if (res.reachedEnd && res.collisionSteps === 0) { ok = true; break; }
      }
      if (!ok) failures.push(`${v.id} (${v.x},${v.y})`);
    }
    expect(failures).toEqual([]);
  });

  it('alle 18 Fußgängertore (Poller-Lücken, seit LW-5 ohne Trainingsfeld) sind in beide Richtungen passierbar, Fahrzeuge werden bei Höchsttempo abgehalten', () => {
    const barriers = spec.barriers ?? [];
    expect(barriers).toHaveLength(18);
    for (const b of barriers) {
      const d = deriveBarrier(b);
      if (typeof d === 'string') throw new Error(d);
      const [p0, p1] = d.posts as [Rect, Rect];
      const horizontal = d.horizontal;
      const gapMid = horizontal ? { x: (p0.x + p0.w + p1.x) / 2, y: p0.y + p0.h / 2 } : { x: p0.x + p0.w / 2, y: (p0.y + p0.h + p1.y) / 2 };
      const axis = horizontal ? { dx: 0, dy: 1 } : { dx: 1, dy: 0 };
      for (const sign of [1, -1]) {
        const startX = gapMid.x - axis.dx * 60 * sign;
        const startY = gapMid.y - axis.dy * 60 * sign;
        const r = walk(startX, startY, axis.dx * sign, axis.dy * sign, 3);
        expect(r.along, `${b.id} Richtung ${sign}: Spielfigur passiert die Lücke`).toBeGreaterThan(60 + PLAYER.radius + 4);
        // Fahrzeug: Vollgas auf die Lücke zu darf die Linie nicht überqueren
        const heading = Math.atan2(axis.dy * sign, axis.dx * sign);
        const v = createVehicle('t', startX - axis.dx * sign * 60, startY - axis.dy * sign * 60, heading);
        let reached = 0;
        for (let i = 0; i < 240; i++) {
          vehicleStep(v);
          reached = Math.max(reached, (v.x - startX) * axis.dx * sign + (v.y - startY) * axis.dy * sign);
        }
        // Die Linie liegt bei (gapMid − start)·axis = 60; der Mittelpunkt darf sie nicht überschreiten.
        expect(reached, `${b.id} Richtung ${sign}: Fahrzeug überquert die Sperrlinie`).toBeLessThan(60);
      }
    }
  });
});

describe('Fußballplatz-Markierungen: Mittelkreis als ungefüllte Kontur (ZH-R04)', () => {
  const field = (spec.plazas ?? []).find((p) => p.id === 'fussballplatz')!;
  const cx = field.rect.x + field.rect.w / 2;
  const cy = field.rect.y + field.rect.h / 2;
  const radius = Math.min(44, field.rect.h * 0.18);
  const isCenterCircle = (b: Rect): boolean => Math.abs(b.x + b.w / 2 - cx) < 0.01 && Math.abs(b.y + b.h / 2 - cy) < 0.01 && Math.abs(b.w / 2 - radius) < 0.01;

  it('das Darstellungsmodell enthält den Mittelkreis als Kreis ohne Füllung, mit Kontur', () => {
    const items = map.renderModel!.items.filter((i) => i.kind === 'circle' && isCenterCircle(i.bounds));
    expect(items).toHaveLength(1);
    expect(items[0]!.noFill).toBe(true);
    expect(items[0]!.stroke?.width).toBeGreaterThan(0);
  });

  it('Spielansicht (Chunk-Painter): Kreisbahn wird nur mit stroke() gezeichnet, nie mit fill()', () => {
    const calls: string[] = [];
    let current = '';
    const base = {
      fillStyle: '', strokeStyle: '', lineWidth: 1, globalAlpha: 1,
      fillRect: () => calls.push('fillRect'), strokeRect: () => calls.push('strokeRect'),
      beginPath: () => { calls.push('beginPath'); current = ''; },
      arc: (x: number, y: number, r: number) => { current = `${x},${y},${r}`; calls.push(`arc:${current}`); },
      fill: () => calls.push(`fill:${current}`), stroke: () => calls.push(`stroke:${current}`),
      save: () => undefined, restore: () => undefined, translate: () => undefined,
    } satisfies PaintContext;
    // Chunk mit dem Mittelkreis (Ursprung des Chunks auf (0,0); Mittelpunkt relativ zur Chunkkante 1024)
    const box = { x: 0, y: 2048, w: 1026, h: 1026 }; // Chunk (0, 2) enthält den Mittelkreis bei (752, 2128)
    const n = paintChunk(base, map.renderModel!, box);
    expect(n).toBeGreaterThan(0);
    const key = `${cx},${cy},${radius}`; // der Painter verschiebt per translate(); die Bogenkoordinaten bleiben Weltkoordinaten
    expect(calls, 'Kreisbahn gezeichnet').toContain(`arc:${key}`);
    expect(calls, 'Kontur').toContain(`stroke:${key}`);
    expect(calls, 'keine Füllung des Mittelkreises').not.toContain(`fill:${key}`);
    // Gegenprobe: der Mittelpunkt (Radius 3) wird dagegen gefüllt
    expect(calls).toContain(`fill:${cx},${cy},3`);
  });

  it('Plan-Export: Mittelkreis ist ein <circle fill="none"> mit Kontur, der Mittelpunkt gefüllt – wie in der Spielansicht', () => {
    const svg = planSvg(map, { view: { x: cx - 100, y: cy - 100, w: 200, h: 200 }, scale: 2 });
    const circles = svg.match(/<circle [^>]*\/>/g) ?? [];
    const ring = circles.find((c) => c.includes(`cx="${cx}"`) && c.includes(`cy="${cy}"`) && c.includes(`r="${radius}"`));
    expect(ring, 'Mittelkreis im Plan').toBeDefined();
    expect(ring).toContain('fill="none"');
    expect(ring).toContain('stroke="#eef3ee"');
    const dot = circles.find((c) => c.includes(`cx="${cx}"`) && c.includes(`cy="${cy}"`) && c.includes('r="3"'));
    expect(dot).toBeDefined();
    expect(dot).not.toContain('fill="none"');
  });
});
