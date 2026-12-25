import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CAR, createVehicle, VEHICLE_PARAMS, vehicleOverlapsAny } from '../../../src/entities/vehicle';
import { analyzePedestrianReach, buildPedestrianGrid, pedestrianCanStandAt, pedestrianReach } from '../../../src/world/analysis/pedestrian';
import { followPath, pursuit, ramBoundaries, runVehicleReplay } from '../../../src/world/analysis/replay';
import { planSvg } from '../../../src/world/analysis/planSvg';
import { planEscape } from '../../../src/world/analysis/vehicleGraph';
import { MAP_REGISTRY } from '../../../src/world/maps';
import { buildTermstadtSpec, TERMSTADT_HEIGHT, TERMSTADT_WIDTH } from '../../../src/world/maps/termstadt';
import { TERMSTADT_MODULE } from '../../../src/world/maps/termstadt/bebauung';
import { OSTBRUECKE_X, STEINBRUECKE_X, WESTBRUECKE_X } from '../../../src/world/maps/termstadt/strassen';
import { analyzeWorldSpec } from '../../../src/world/spec/compile';
import { roadRect } from '../../../src/world/spec/derive';
import { FASSADE_JE_MODUL } from '../../../src/world/spec/fassaden';
import { ROAD_CLASS_DRIVABLE } from '../../../src/world/spec/types';
import type { Rect } from '../../../src/world/types';

const spec = buildTermstadtSpec();
const map = MAP_REGISTRY.find((m) => m.key === 'termstadt')!.load();
const drivable = spec.roads!.filter((r) => ROAD_CLASS_DRIVABLE[r.roadClass]);
const rects = drivable.map((r) => ({ id: r.id, rect: roadRect(r) }));
const touch = (a: Rect, b: Rect): boolean => a.x <= b.x + b.w && a.x + a.w >= b.x && a.y <= b.y + b.h && a.y + a.h >= b.y;
const drin = (r: Rect, x: number, y: number): boolean => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h;

describe('Termstadt: Kartenquelle', () => {
  it('kompiliert ohne Fehler und ohne Rasterhinweise', () => {
    const r = analyzeWorldSpec(spec);
    expect(r.errors).toEqual([]);
    expect(r.notes).toEqual([]);
  });

  it('hat Größe, sechs benannte Stadtbereiche und rund 90 oder mehr Gebäude', () => {
    expect([spec.width, spec.height]).toEqual([TERMSTADT_WIDTH, TERMSTADT_HEIGHT]);
    expect(spec.areas!.map((a) => a.name)).toEqual(['Burgberg', 'Altstadt', 'Bahnhofsviertel', 'Neubausiedlung', 'Sportpark und Badesee', 'Gewerbehafen']);
    expect(spec.buildings!.length).toBeGreaterThanOrEqual(90);
  });

  it('jedes eigene Gebäudemodul hat eine Fassadengestaltung', () => {
    expect(TERMSTADT_MODULE.filter((m) => !m || !FASSADE_JE_MODUL[m])).toEqual([]);
  });
});

describe('Termstadt: Straßennetz', () => {
  it('alle befahrbaren Straßen hängen zusammen', () => {
    const seen = new Set([rects[0]!.id]);
    const stack = [rects[0]!];
    while (stack.length) {
      const cur = stack.pop()!;
      for (const o of rects) if (!seen.has(o.id) && touch(cur.rect, o.rect)) {
        seen.add(o.id);
        stack.push(o);
      }
    }
    expect(rects.filter((r) => !seen.has(r.id)).map((r) => r.id)).toEqual([]);
  });

  it('jede Sackgasse endet in einer Wendefläche, in der ein Auto umkehren kann', () => {
    const offen: string[] = [];
    let sackgassen = 0;
    for (const r of drivable) for (const ende of ['from', 'to'] as const) {
      const at = r[ende];
      const p = r.axis === 'h' ? { x: at, y: r.at } : { x: r.at, y: at };
      if (rects.some((o) => o.id !== r.id && touch(o.rect, { x: p.x - 1, y: p.y - 1, w: 2, h: 2 }))) continue;
      sackgassen++;
      if (!spec.turnAreas!.some((t) => touch(t.rect, { ...p, w: 0, h: 0 }))) { offen.push(`${r.id}@${at}`); continue; }
      const dir = ende === 'from' ? -1 : 1;
      const vor = (d: number) => (r.axis === 'h' ? { x: at - dir * d, y: r.at } : { x: r.at, y: at - dir * d });
      const heading = r.axis === 'h' ? (dir > 0 ? 0 : Math.PI) : (dir * Math.PI) / 2;
      const start = vor(64);
      const plan = planEscape(map, { ...start, heading }, vor(180), 16, { turnRadius: 32 });
      const res = plan && followPath(map, createVehicle('wende', start.x, start.y, heading), plan.poses, 40, 4000);
      if (!res?.reachedEnd || res.maxHeadingChange < 2.6) offen.push(`${r.id}@${at}: keine Wende`);
    }
    expect(offen).toEqual([]);
    expect(sackgassen).toBe(spec.turnAreas!.length);
  });
});

describe('Termstadt: zu Fuß', () => {
  const grid = buildPedestrianGrid(map, 8);
  const reach = pedestrianReach(map, spec.playerStart, grid);
  const steht = (x: number, y: number): boolean => pedestrianCanStandAt(reach, { x, y });

  it('Start, alle drei Brücken und jeder Stadtbereich sind erreichbar', () => {
    expect(steht(spec.playerStart.x, spec.playerStart.y)).toBe(true);
    for (const x of [WESTBRUECKE_X, STEINBRUECKE_X, OSTBRUECKE_X]) expect(steht(x, 2312), `Brücke ${x}`).toBe(true);
    for (const [name, x, y] of [
      ['Sternwarte', 824, 528], ['Burghof', 976, 680], ['Bahnsteig', 6040, 1400], ['Bauplatz', 896, 3660], ['Strand', 3232, 3400], ['Kai', 5784, 2900],
    ] as const) expect(steht(x, y), name).toBe(true);
  });

  it('der Fluss lässt sich nur über die drei Brücken queren', () => {
    const querungen: number[] = [];
    for (let x = 8; x < TERMSTADT_WIDTH; x += 8) if (steht(x, 2312)) querungen.push(x);
    const fern = querungen.filter((x) => ![WESTBRUECKE_X, STEINBRUECKE_X, OSTBRUECKE_X].some((b) => Math.abs(b - x) <= 64));
    expect(fern).toEqual([]);
  });

  it('alle Fahrzeuge, Parkplätze, Lehrkraftstandorte, Poller-Öffnungen und Plätze sind erreichbar', () => {
    const ziele = [...map.data.vehicles, ...spec.parking!, ...spec.places!].map(({ id, x, y }) => ({ id, x, y }));
    expect(analyzePedestrianReach(map, ziele, 8).unreachable).toEqual([]);
    for (const b of spec.barriers!) expect(steht((b.a.x + b.b.x) / 2, (b.a.y + b.b.y) / 2), b.id).toBe(true);
    for (const { id, rect } of spec.plazas!) {
      let frei = false;
      for (let y = rect.y + 16; y < rect.y + rect.h - 16 && !frei; y += 8) for (let x = rect.x + 16; x < rect.x + rect.w - 16; x += 8) frei ||= steht(x, y);
      expect(frei, id).toBe(true);
    }
  });

  it('über 90 % der freien Fläche hängen zusammen', () => {
    expect(reach.count / grid.free.reduce((a, b) => a + b, 0)).toBeGreaterThan(0.9);
  });
});

describe('Termstadt: Fahrzeuge und Weltgrenzen', () => {
  it('Fahrzeuge stehen kollisionsfrei, mindestens zwölf sind steuerbar', () => {
    expect(map.data.vehicles.length).toBeGreaterThanOrEqual(12);
    for (const v of map.data.vehicles) expect(vehicleOverlapsAny(v.x, v.y, v.heading, map.vehicleColliders, VEHICLE_PARAMS[v.kind ?? 'kleinwagen']), v.id).toBe(false);
  });

  it('kein Auto dringt in autofreie Plätze oder auf die Steinbrücke vor', () => {
    const zonen = [
      ...spec.plazas!.filter((p) => p.carFree).map((p) => ({ id: p.id, rect: p.rect })),
      { id: 'steinbruecke', rect: { x: STEINBRUECKE_X - 24, y: 2144, w: 48, h: 336 } },
    ];
    for (const { id, rect } of zonen) {
      const ziel = { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
      let laeufe = 0;
      let tiefe = 0;
      for (const r of drivable) for (let t = r.from + 16; t < r.to; t += 64) {
        const p = r.axis === 'h' ? { x: t, y: r.at } : { x: r.at, y: t };
        if (Math.hypot(p.x - ziel.x, p.y - ziel.y) > 800 || drin(rect, p.x, p.y)) continue;
        const heading = Math.atan2(ziel.y - p.y, ziel.x - p.x);
        if (vehicleOverlapsAny(p.x, p.y, heading, map.vehicleColliders)) continue;
        laeufe++;
        tiefe = Math.max(tiefe, runVehicleReplay(map, createVehicle('ramm', p.x, p.y, heading), pursuit(ziel, CAR.maxSpeed), { maxSteps: 360, zone: rect }).maxDepthInZone);
      }
      expect(laeufe, id).toBeGreaterThan(0);
      expect(tiefe, id).toBe(0);
    }
  }, 60_000);

  it('Fahrzeug und Spielfigur verlassen die Karte nicht', () => {
    const r = ramBoundaries(map, [spec.playerStart, { x: 420, y: 2000 }, { x: 5900, y: 2000 }, { x: 3056, y: 420 }, { x: 1552, y: 4240 }, { x: 5700, y: 4240 }]);
    expect(r.runs).toBeGreaterThan(10);
    expect([r.escapes, r.playerEscapes]).toEqual([0, 0]);
  }, 60_000);
});

describe('Termstadt: Gesamtplan', () => {
  it('erzeugt einen vollständigen Plan (mit GMA_PLAN_DIR zusätzlich als Datei)', () => {
    const svg = planSvg(map, { scale: 0.25, labels: true });
    expect(svg).toContain('Rathaus');
    const dir = process.env['GMA_PLAN_DIR'];
    if (dir) {
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'termstadt-plan.svg'), svg);
    }
  });
});
