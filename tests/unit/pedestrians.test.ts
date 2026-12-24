import { describe, expect, it } from 'vitest';
import { CAR } from '../../src/entities/vehicle';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { buildLaneGraph } from '../../src/traffic/laneGraph';
import { HOME_RADIUS, MARKET_VISITORS, PEDESTRIAN_AREA_SHARE, PEDESTRIAN_COUNT, PEDESTRIAN_RADIUS, PedestrianSim } from '../../src/traffic/pedestrians';
import { buildWalkGraph } from '../../src/traffic/walkGraph';
import { circleOverlapsAny, segmentClear } from '../../src/world/collision';
import { MAP_REGISTRY } from '../../src/world/maps';
import {
  HAARE,
  HAUT,
  HOSEN,
  JACKEN,
  PASSANT_VARIANTEN,
  SPIELER_RAMPEN,
  farbenTauschen,
  passantBild,
  passantFarben,
} from '../../src/scenes/pixelArt/passanten';
import { readFileSync } from 'node:fs';

const DT = 1 / 60;
const zahlenheim = () => MAP_REGISTRY.find((e) => e.key === 'zahlenheim')!.load();
const map = zahlenheim();
const spec = map.spec!;
const lanes = buildLaneGraph(spec);
const walk = buildWalkGraph(lanes, spec, map.playerColliders);

/** Liegt der Mittelpunkt des Fußgängers in der Fahrzeugform (Rechteck 44 × 22)? */
function insideCar(p: { x: number; y: number }, c: { x: number; y: number; heading: number }): boolean {
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  const lx = Math.abs(dx * Math.cos(c.heading) + dy * Math.sin(c.heading));
  const ly = Math.abs(-dx * Math.sin(c.heading) + dy * Math.cos(c.heading));
  return lx < CAR.length / 2 && ly < CAR.width / 2;
}

describe('LW-3 Gehweggraph', () => {
  it('zusammenhängendes Gehwegnetz aus den Straßen mit Gehweg, mit Überwegen', () => {
    expect(walk.nodes.length).toBeGreaterThan(100);
    expect(walk.edges.filter((e) => e.crossing).length).toBeGreaterThan(50);
    // Größte Zusammenhangskomponente umfasst fast alle Knoten.
    const seen = new Set([0]);
    const todo = [0];
    while (todo.length) {
      const n = todo.pop()!;
      for (const k of walk.adj[n]!) {
        const e = walk.edges[k]!;
        const o = e.a === n ? e.b : e.a;
        if (!seen.has(o)) {
          seen.add(o);
          todo.push(o);
        }
      }
    }
    expect(seen.size).toBeGreaterThanOrEqual(walk.nodes.length - 2);
  });

  it('Laufwege frei von festen Hindernissen; Gehwegknoten liegen nicht auf der Fahrbahn', () => {
    for (const e of walk.edges) expect(segmentClear(e.pts[0]!, e.pts[e.pts.length - 1]!, 2, map.playerColliders)).toBe(true);
    const onCarriage = (p: { x: number; y: number }) =>
      walk.carriage.some((r) => p.x > r.x - PEDESTRIAN_RADIUS && p.x < r.x + r.w + PEDESTRIAN_RADIUS && p.y > r.y - PEDESTRIAN_RADIUS && p.y < r.y + r.h + PEDESTRIAN_RADIUS);
    for (const n of walk.nodes) expect(onCarriage(n)).toBe(false);
    for (const e of walk.edges.filter((x) => !x.crossing)) expect(onCarriage({ x: (e.pts[0]!.x + e.pts[e.pts.length - 1]!.x) / 2, y: (e.pts[0]!.y + e.pts[e.pts.length - 1]!.y) / 2 })).toBe(false);
  });
});

describe('LW-3 Fußgänger', () => {
  it('Zielanzahl auf Gehwegen und autofreien Plätzen, deterministisch', () => {
    const a = new PedestrianSim(walk, spec.plazas ?? [], spec.areas ?? [], map.playerColliders, 'fest');
    const b = new PedestrianSim(walk, spec.plazas ?? [], spec.areas ?? [], map.playerColliders, 'fest');
    expect(a.people.filter((p) => p.mode === 'sidewalk')).toHaveLength(PEDESTRIAN_COUNT.sidewalk);
    expect(a.people.filter((p) => p.mode === 'plaza')).toHaveLength(PEDESTRIAN_COUNT.plaza);
    for (let t = 0; t < 60 * 60; t++) {
      a.step(DT, null, []);
      b.step(DT, null, []);
    }
    expect(a.people.map((p) => [p.x, p.y])).toEqual(b.people.map((p) => [p.x, p.y]));
  });

  it('Spielkern: zehn Minuten mit 20 Autos – kein Fußgänger in einem Auto oder Hindernis, Verkehr fließt, Sicherheitsventil höchstens vereinzelt', () => {
    const core = new GameCore(zahlenheim(), { traffic: true, trafficSeed: 'lw3' });
    const tr = core.traffic!;
    const peds = core.pedestrians!;
    let inCar = 0;
    let inWall = 0;
    let valves = 0;
    let carDist = 0;
    let pedDist = 0;
    for (let t = 0; t < 60 * 600; t++) {
      const before = tr.cars.map((c) => ({ x: c.x, y: c.y, ghost: c.ghost }));
      const pb = peds.people.map((p) => ({ x: p.x, y: p.y }));
      core.step(DT, NO_INPUT);
      tr.cars.forEach((c, i) => {
        carDist += Math.hypot(c.x - before[i]!.x, c.y - before[i]!.y);
        if (c.ghost > before[i]!.ghost) valves++;
      });
      peds.people.forEach((p, i) => (pedDist += Math.hypot(p.x - pb[i]!.x, p.y - pb[i]!.y)));
      if (t % 10) continue;
      for (const p of peds.people) {
        if (tr.cars.some((c) => insideCar(p, c))) inCar++;
        if (circleOverlapsAny(p.x, p.y, 1, map.playerColliders)) inWall++;
      }
    }
    expect(inCar).toBe(0);
    expect(inWall).toBe(0);
    // Sicherheitsventil: seltene Ausnahme (in 8 × 15 min Messläufen kein Einsatz; je nach Startlage höchstens vereinzelt).
    expect(valves).toBeLessThanOrEqual(1);
    // Durchschnittstempo der Autos wie ohne Fußgänger (rund 85 px/s), Fußgänger gehen überwiegend.
    expect(carDist / tr.cars.length / 600).toBeGreaterThan(70);
    expect(pedDist / peds.people.length / 600).toBeGreaterThan(20);
  }, 30_000);

  it('Altstadt belebter als das Gewerbegebiet (Z29, Dichte je Viertel)', () => {
    const sim = new PedestrianSim(walk, spec.plazas ?? [], spec.areas ?? [], map.playerColliders, 'dichte', { sidewalk: 60, plaza: 0 });
    const kindAt = (p: { x: number; y: number }) =>
      (spec.areas ?? []).find((a) => a.rects.some((r) => p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h))?.kind;
    const len: Record<string, number> = {};
    for (const e of walk.edges) {
      const k = kindAt(e.pts[0]!) ?? '-';
      len[k] = (len[k] ?? 0) + e.length;
    }
    const time: Record<string, number> = {};
    for (let t = 0; t < 60 * 300; t++) {
      sim.step(DT, null, []);
      if (t % 30) continue;
      for (const p of sim.people) {
        const k = kindAt(p) ?? '-';
        time[k] = (time[k] ?? 0) + 1;
      }
    }
    expect((time.altstadt ?? 0) / len.altstadt!).toBeGreaterThan((time.gewerbegebiet ?? 0) / len.gewerbegebiet!);
  }, 20_000);

  it('Fußgänger bleiben vor der Spielfigur stehen und kehren um, ohne sie zu berühren', () => {
    const sim = new PedestrianSim(walk, [], spec.areas ?? [], map.playerColliders, 'halt', { sidewalk: 1, plaza: 0 });
    const p = sim.people[0]!;
    sim.step(DT, null, []);
    const e = walk.edges[p.edge]!;
    const forward = p.from === e.a;
    const dir = forward ? 1 : -1;
    const ux = (e.pts[e.pts.length - 1]!.x - e.pts[0]!.x) / e.length;
    const uy = (e.pts[e.pts.length - 1]!.y - e.pts[0]!.y) / e.length;
    const player = { x: p.x + ux * dir * 24, y: p.y + uy * dir * 24, r: 12 };
    let minDist = Infinity;
    const start = { x: p.x, y: p.y };
    for (let t = 0; t < 60 * 4; t++) {
      sim.step(DT, player, []);
      minDist = Math.min(minDist, Math.hypot(p.x - player.x, p.y - player.y));
    }
    expect(minDist).toBeGreaterThanOrEqual(player.r + PEDESTRIAN_RADIUS);
    // Umgekehrt: weiter von der Spielfigur entfernt als am Anfang.
    expect(Math.hypot(p.x - player.x, p.y - player.y)).toBeGreaterThan(Math.hypot(start.x - player.x, start.y - player.y));
  });

  it('das gesteuerte Fahrzeug fährt nicht in Fußgänger (weiche Sperre wie bei Lehrkräften, Vorschlag L-E4)', () => {
    const core = new GameCore(zahlenheim(), { traffic: false, pedestrians: true, trafficSeed: 'sperre', pedestrianCount: { sidewalk: 0, plaza: 1 } });
    const q = core.pedestrians!.people[0]!;
    const mine = core.vehicles[0]!;
    core.mode = 'driving';
    core.activeVehicleId = mine.id;
    Object.assign(mine, { x: q.x - 120, y: q.y, heading: 0, speed: 0 });
    let hit = 0;
    for (let t = 0; t < 60 * 3; t++) {
      core.step(DT, { ...NO_INPUT, action2Held: true });
      if (insideCar(q, mine) || Math.hypot(q.x - mine.x, q.y - mine.y) < 10) hit++;
    }
    expect(hit).toBe(0);
  });
});

describe('W-1 Weltdichte (W-E1, „deutlich ruhiger“)', () => {
  const areaOf = (x: number, y: number) => spec.areas!.find((a) => a.rects.some((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h))?.kind ?? null;

  it('35 Personen: 23 Gehweg, 6 Platz, 6 Markt; Gehweg nach festen Anteilen je Viertel', () => {
    expect(PEDESTRIAN_COUNT.sidewalk + PEDESTRIAN_COUNT.plaza + MARKET_VISITORS).toBe(35);
    expect(Object.values(PEDESTRIAN_AREA_SHARE).reduce((a, b) => a + b, 0)).toBe(PEDESTRIAN_COUNT.sidewalk);
    const core = new GameCore(zahlenheim(), { traffic: true });
    const side = core.pedestrians!.people.filter((p) => p.mode === 'sidewalk');
    for (const [kind, n] of Object.entries(PEDESTRIAN_AREA_SHARE)) expect(side.filter((p) => p.home === kind), kind).toHaveLength(n);
    // Platzfußgänger verteilt: höchstens einer je Platz außerhalb des Markts
    const plaza = core.pedestrians!.people.filter((p) => p.mode === 'plaza');
    const byPlaza = new Map<number, number>();
    for (const p of plaza) byPlaza.set(p.plaza, (byPlaza.get(p.plaza) ?? 0) + 1);
    const markt = Math.max(...byPlaza.values());
    expect(markt).toBe(MARKET_VISITORS);
    expect([...byPlaza.values()].filter((v) => v !== markt).every((v) => v === 1)).toBe(true);
  });

  it('über fünf Minuten: Fußgänger bleiben meist nahe ihrem Startpunkt, kein Bildschirm überfüllt, jedes Viertel belebt', () => {
    const core = new GameCore(zahlenheim(), { traffic: true });
    const side = core.pedestrians!.people.filter((q) => q.mode === 'sidewalk');
    // Umkehr erst an der nächsten Ecke: Spielraum eine Kantenlänge (lange Gehwege) über den Radius hinaus
    // und noch einmal ein Viertel davon (sechs weitere Seeds ohne ZB-2: 1700 bis 2167 px)
    const longest = 1.25 * Math.max(...core.pedestrians!.walk.edges.map((e) => e.length));
    let nearSum = 0;
    let samples = 0;
    let maxCell = 0;
    for (let t = 1; t <= 10; t++) {
      for (let i = 0; i < 30 * 60; i++) core.step(DT, NO_INPUT);
      for (const p of side) expect(Math.hypot(p.x - p.homePt!.x, p.y - p.homePt!.y), p.id).toBeLessThan(HOME_RADIUS + longest);
      nearSum += side.filter((p) => Math.hypot(p.x - p.homePt!.x, p.y - p.homePt!.y) <= HOME_RADIUS).length / side.length;
      samples++;
      // Bildschirm 480 × 360 Weltpixel
      const cells = new Map<string, number>();
      for (const p of core.pedestrians!.people) {
        const k = `${Math.floor(p.x / 480)},${Math.floor(p.y / 360)}`;
        cells.set(k, (cells.get(k) ?? 0) + 1);
      }
      maxCell = Math.max(maxCell, ...cells.values());
    }
    console.log(`W-1: im Mittel ${(100 * nearSum / samples).toFixed(0)} % nahe dem Startpunkt, höchstens ${maxCell} je Bildschirm`);
    expect(nearSum / samples).toBeGreaterThanOrEqual(0.5);
    // Markt: 6 Besucher plus Vorbeigehende
    expect(maxCell).toBeLessThanOrEqual(9);
    const kinds = new Set(core.pedestrians!.people.map((p) => areaOf(p.x, p.y)));
    for (const k of ['altstadt', 'schul_wohnviertel', 'freizeit_sport', 'gewerbegebiet']) expect(kinds.has(k as never), k).toBe(true);
  }, 60_000);
});

describe('LW-3 Erscheinungsbild (Spielfigur umgefärbt, Vorschlag L-E5)', () => {
  const palette = new Set(
    readFileSync('art/palette/zahlenheim.gpl', 'utf8')
      .split('\n')
      .map((l) => /#([0-9A-Fa-f]{6})/.exec(l)?.[1]?.toLowerCase())
      .filter((x): x is string => !!x)
      .map((x) => `#${x}`),
  );

  it('nur Farben der Palette v2, nie die rote Jacke der Spielfigur und keine Akzentfarben', () => {
    const akzente = ['#f8b425', '#dc3132', '#3fbf6f', '#3a70c2', '#8e5cc4', '#f2902a', '#e77fa6'];
    for (const ramp of [...JACKEN, ...HAARE, ...HAUT]) for (const c of ramp) expect(palette.has(c)).toBe(true);
    for (const c of HOSEN) expect(palette.has(c)).toBe(true);
    for (const ramp of JACKEN) for (const c of ramp) expect(akzente).not.toContain(c);
    for (let v = 0; v < PASSANT_VARIANTEN; v++) {
      const m = passantFarben(v);
      for (const c of SPIELER_RAMPEN.jacke) expect(m.get(c)).not.toBe('#dc3132');
      expect([...m.values()].every((c) => palette.has(c))).toBe(true);
    }
  });

  it('Varianten unterscheiden sich und sind deterministisch', () => {
    const keys = new Set(Array.from({ length: PASSANT_VARIANTEN }, (_, v) => JSON.stringify([...passantFarben(v)])));
    expect(keys.size).toBe(PASSANT_VARIANTEN);
    expect([...passantFarben(3)]).toEqual([...passantFarben(3 + PASSANT_VARIANTEN)]);
  });

  it('Farbtausch ändert nur deckende Pixel der getauschten Farben', () => {
    const data = new Uint8ClampedArray([0xdc, 0x31, 0x32, 255, 0xdc, 0x31, 0x32, 89, 0x16, 0x14, 0x1b, 255]);
    farbenTauschen(data, new Map([['#dc3132', '#556070']]));
    expect([...data]).toEqual([0x55, 0x60, 0x70, 255, 0xdc, 0x31, 0x32, 89, 0x16, 0x14, 0x1b, 255]);
  });

  it('Bildwahl: vier Richtungen, Laufbilder nach Weg, Ruhebilder nach Schritten', () => {
    expect(passantBild(0, true, 0, 0)).toBe('lauf-o-0');
    expect(passantBild(Math.PI / 2, true, 17, 0)).toBe('lauf-s-1');
    expect(passantBild(Math.PI, false, 0, 40)).toBe('idle-w-1');
    expect(passantBild(-Math.PI / 2, false, 0, 0)).toBe('idle-n-0');
  });
});
