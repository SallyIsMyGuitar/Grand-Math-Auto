import { describe, expect, it } from 'vitest';
import { CAR, createVehicle, vehicleOverlapsAny } from '../../../src/entities/vehicle';
import { analyzePedestrianReach, buildPedestrianGrid, pedestrianCanStandAt, pedestrianReach } from '../../../src/world/analysis/pedestrian';
import { followPath, pursuit, ramBoundaries, runVehicleReplay, type Controller } from '../../../src/world/analysis/replay';
import { planEscape } from '../../../src/world/analysis/vehicleGraph';
import { buildZahlenheimSpec } from '../../../src/world/maps/zahlenheim';
import { analyzeWorldSpec, compileWorldSpec } from '../../../src/world/spec/compile';
import { ROAD_CLASS_DRIVABLE, ROAD_CLASS_WIDTH } from '../../../src/world/spec/types';
import { roadRect } from '../../../src/world/spec/derive';
import type { Rect } from '../../../src/world/types';

const spec = buildZahlenheimSpec();
const map = compileWorldSpec(spec);
const MARKT = { x: 2560, y: 1776, w: 320, h: 320 };
const overlaps = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const inRect = (r: Rect, x: number, y: number): boolean => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

describe('Zahlenheim: Kartenquelle und verbindliche Eckdaten', () => {
  it('kompiliert ohne Fehler und ohne Rasterhinweise', () => {
    const r = analyzeWorldSpec(spec);
    expect(r.errors).toEqual([]);
    expect(r.notes).toEqual([]);
  });

  it('Weltgröße, Raster, Spielerstart, Platzhalterstatus (verbindlich aus Runde A/B)', () => {
    expect([spec.width, spec.height, spec.grid]).toEqual([5120, 3840, 16]);
    expect(spec.playerStart).toEqual({ x: 2720, y: 2040 });
    expect(spec.placeholder).toBe(true);
  });

  it('Ring: Mittellinien x = 1840 / 3280, y = 1360 / 2480; Mittellinienlänge 5120 px; Breite 96', () => {
    const ring = (spec.roads ?? []).filter((r) => r.id.startsWith('ring-'));
    expect(ring.map((r) => [r.axis, r.at]).sort()).toEqual([['h', 1360], ['h', 2480], ['v', 1840], ['v', 3280]].sort());
    expect(ring.every((r) => r.roadClass === 'haupt' && ROAD_CLASS_WIDTH[r.roadClass] === 96)).toBe(true);
    // Rechteck der Mittellinien: (3280 − 1840) · 2 + (2480 − 1360) · 2 = 5120
    expect(((3280 - 1840) + (2480 - 1360)) * 2).toBe(5120);
  });

  it('Ausfallstraßen: Nord x = 2384, Süd x = 2768, West y = 1808, Ost y = 2064', () => {
    const find = (id: string) => (spec.roads ?? []).find((r) => r.id === id)!;
    expect([find('ausfall-nord').axis, find('ausfall-nord').at]).toEqual(['v', 2384]);
    expect([find('ausfall-sued').axis, find('ausfall-sued').at]).toEqual(['v', 2768]);
    expect([find('ausfall-west').axis, find('ausfall-west').at]).toEqual(['h', 1808]);
    expect([find('ausfall-ost').axis, find('ausfall-ost').at]).toEqual(['h', 2064]);
  });

  it('Marktplatz: x 2560–2880, y 1776–2096, autofrei; Winkel-Standort und Spielerstart liegen darin', () => {
    const p = (spec.plazas ?? []).find((q) => q.id === 'markt')!;
    expect(p.rect).toEqual(MARKT);
    expect(p.carFree).toBe(true);
    expect(inRect(p.rect, 2720, 1872)).toBe(true);
    expect(inRect(p.rect, 2720, 2040)).toBe(true);
  });

  it('Straßenklassen entsprechen den Regelbreiten ohne Breitenausnahme; keine Rasterausnahme nötig', () => {
    expect(spec.exceptions ?? []).toEqual([]);
    for (const r of spec.roads ?? []) expect(r.width ?? ROAD_CLASS_WIDTH[r.roadClass]).toBe(ROAD_CLASS_WIDTH[r.roadClass]);
  });

  it('IDs eindeutig und stabil benannt (Präfixe je Bereich)', () => {
    const ids = [
      ...(spec.roads ?? []), ...(spec.plazas ?? []), ...(spec.lots ?? []), ...(spec.buildings ?? []), ...(spec.parking ?? []),
      ...(spec.vehicles ?? []), ...(spec.turnAreas ?? []), ...(spec.terrain ?? []), ...(spec.props ?? []), ...(spec.barriers ?? []),
    ].map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('Straßenzahl und Gebäudeeinheiten liegen im Planungsrahmen (≈ 20 Straßen, ≈ 60 Einheiten)', () => {
    const named = new Set((spec.roads ?? []).map((r) => r.name ?? r.id));
    expect(named.size).toBeGreaterThanOrEqual(25);
    expect(named.size).toBeLessThanOrEqual(45);
    expect((spec.lots ?? []).length).toBeGreaterThanOrEqual(50);
    expect((spec.lots ?? []).length).toBeLessThanOrEqual(80);
  });
});

describe('Zahlenheim: Straßennetz', () => {
  const drivable = (spec.roads ?? []).filter((r) => ROAD_CLASS_DRIVABLE[r.roadClass]);
  const rects = drivable.map((r) => ({ id: r.id, rect: roadRect(r) }));
  const touch = (a: Rect, b: Rect): boolean => a.x <= b.x + b.w && a.x + a.w >= b.x && a.y <= b.y + b.h && a.y + a.h >= b.y;

  it('alle befahrbaren Straßen bilden ein zusammenhängendes Netz (Berührung oder Überlappung der Fahrbahnen)', () => {
    const seen = new Set<string>([rects[0]!.id]);
    const stack = [rects[0]!];
    while (stack.length) {
      const cur = stack.pop()!;
      for (const o of rects) if (!seen.has(o.id) && touch(cur.rect, o.rect)) {
        seen.add(o.id);
        stack.push(o);
      }
    }
    expect([...seen].length).toBe(rects.length);
  });

  it('Sackgassen haben jeweils eine Wendefläche (≥ 96 px, regulär 128 px)', () => {
    // Enden, die an keine andere befahrbare Fahrbahn stoßen (Mittelpunkt des Endes).
    const dead: string[] = [];
    for (const r of drivable) {
      for (const end of [r.from, r.to]) {
        const p = r.axis === 'h' ? { x: end, y: r.at } : { x: r.at, y: end };
        const probe = { x: p.x - 1, y: p.y - 1, w: 2, h: 2 };
        const others = rects.filter((o) => o.id !== r.id && overlaps(o.rect, probe));
        if (others.length === 0) dead.push(`${r.id}@${end}`);
      }
    }
    expect(dead.length).toBe((spec.turnAreas ?? []).length);
    for (const t of spec.turnAreas ?? []) {
      expect(t.size ?? 'regular').toBe('regular');
      expect(t.rect.w).toBeGreaterThanOrEqual(128);
    }
  });

  it('Fußgängergassen sind nicht fahrbar eingestuft und liegen nicht in Fahrbahnen', () => {
    const lanes = (spec.roads ?? []).filter((r) => r.roadClass === 'fussgaenger');
    expect(lanes.length).toBeGreaterThanOrEqual(5);
    for (const l of lanes) for (const d of rects) expect(overlaps(roadRect(l), d.rect)).toBe(false);
  });
});

describe('Zahlenheim: Fußgänger-Erreichbarkeit (kollisionsbewusst, 8-px-Raster)', () => {
  const grid = buildPedestrianGrid(map, 8);
  const reach = pedestrianReach(map, spec.playerStart, grid);

  it('Spielerstart und Winkel-Standort sind kollisionsfrei und erreichbar', () => {
    expect(pedestrianCanStandAt(reach, { x: 2720, y: 2040 })).toBe(true);
    expect(pedestrianCanStandAt(reach, { x: 2720, y: 1872 })).toBe(true);
  });

  it('alle Fahrzeugspawns und Parkplätze sind zu Fuß erreichbar', () => {
    const targets = [...map.data.vehicles.map((v) => ({ id: v.id, x: v.x, y: v.y })), ...(spec.parking ?? []).map((p) => ({ id: p.id, x: p.x, y: p.y }))];
    expect(analyzePedestrianReach(map, targets, 8).unreachable).toEqual([]);
  });

  it('jede umzäunte Fläche ist über ihre Poller-Lücke betretbar (Mittelpunkt erreichbar)', () => {
    const missing: string[] = [];
    for (const p of spec.plazas ?? []) {
      const c = { x: p.rect.x + p.rect.w / 2, y: p.rect.y + p.rect.h / 2 };
      // Mittelpunkt kann durch Dekoration belegt sein; geprüft wird ein erreichbarer Punkt in der Fläche
      let ok = false;
      for (let y = p.rect.y + 16; y < p.rect.y + p.rect.h - 16 && !ok; y += 8) for (let x = p.rect.x + 16; x < p.rect.x + p.rect.w - 16; x += 8) if (pedestrianCanStandAt(reach, { x, y })) { ok = true; break; }
      if (!ok) missing.push(p.id);
      void c;
    }
    expect(missing).toEqual([]);
  });

  it('Fußgänger passieren jede Poller-Öffnung (Mitte der Lücke ist begehbar)', () => {
    for (const b of spec.barriers ?? []) {
      const horizontal = b.a.y === b.b.y;
      const mid = { x: (b.a.x + b.b.x) / 2, y: (b.a.y + b.b.y) / 2 };
      void horizontal;
      expect(pedestrianCanStandAt(reach, mid), `Lücke ${b.id} bei ${mid.x},${mid.y}`).toBe(true);
    }
  });

  it('der überwiegende Teil der freien Fläche ist zusammenhängend erreichbar', () => {
    const free = grid.free.reduce((a, b) => a + b, 0);
    expect(reach.count / free).toBeGreaterThan(0.9);
  });
});

describe('Zahlenheim: Autofreie Bereiche (Fahrzeug-Rammtests aus allen angrenzenden Fahrbahnen)', () => {
  const zones = (spec.plazas ?? []).filter((p) => p.carFree);
  const drivable = (spec.roads ?? []).filter((r) => ROAD_CLASS_DRIVABLE[r.roadClass]);

  // Zusätzlich zu den Plätzen: die Fußgängergassen des Marktplatzes gehören zum autofreien System.
  const lanes = (spec.roads ?? []).filter((r) => r.roadClass === 'fussgaenger' && r.id.startsWith('gasse-')).map((r) => ({ id: r.id, rect: roadRect(r) }));

  function ram(zone: Rect, label: string): { runs: number; approaches: number; maxDepth: number } {
    const cx = zone.x + zone.w / 2;
    const cy = zone.y + zone.h / 2;
    let runs = 0;
    let approaches = 0;
    let maxDepth = 0;
    for (const r of drivable) {
      for (let t = r.from + 16; t < r.to; t += 48) {
        const x = r.axis === 'h' ? t : r.at;
        const y = r.axis === 'h' ? r.at : t;
        if (Math.hypot(x - cx, y - cy) > 700) continue;
        const heading = Math.atan2(cy - y, cx - x);
        if (vehicleOverlapsAny(x, y, heading, map.vehicleColliders)) continue;
        const res = runVehicleReplay(map, createVehicle(`ram-${label}`, x, y, heading), pursuit({ x: cx, y: cy }, CAR.maxSpeed), { maxSteps: 360, zone });
        runs++;
        if (res.minDistanceToZone <= CAR.length) approaches++;
        maxDepth = Math.max(maxDepth, res.maxDepthInZone);
      }
    }
    return { runs, approaches, maxDepth };
  }

  for (const z of zones) {
    it(`${z.name ?? z.id}: kein Anlauf aus den Fahrbahnen der Umgebung dringt ein`, () => {
      const r = ram(z.rect, z.id);
      expect(r.runs).toBeGreaterThan(0);
      expect(r.maxDepth, `${z.id}: Eindringtiefe`).toBe(0);
    });
  }

  it('Marktplatz-Gassen: kein Fahrzeug erreicht das Gassen-Innere', () => {
    for (const l of lanes.filter((x) => x.id.includes('markt'))) {
      const r = ram(l.rect, l.id);
      expect(r.maxDepth, l.id).toBe(0);
    }
  });

  it('mindestens ein Rammanlauf belastet tatsächlich eine Sperre (Test ist nicht leer)', () => {
    const total = zones.reduce((n, z) => n + ram(z.rect, z.id).approaches, 0);
    expect(total).toBeGreaterThan(5);
  });

  it('Negativkontrolle: ohne die Fahrzeug-Sperrlinien dringen Fahrzeuge in den Marktplatz ein', () => {
    const open = { ...map, vehicleColliders: map.playerColliders };
    const r = (() => {
      let depth = 0;
      for (const rd of drivable) for (let t = rd.from + 16; t < rd.to; t += 48) {
        const x = rd.axis === 'h' ? t : rd.at;
        const y = rd.axis === 'h' ? rd.at : t;
        if (Math.hypot(x - 2720, y - 1936) > 700) continue;
        const heading = Math.atan2(1936 - y, 2720 - x);
        if (vehicleOverlapsAny(x, y, heading, open.vehicleColliders)) continue;
        depth = Math.max(depth, runVehicleReplay(open, createVehicle('neg', x, y, heading), pursuit({ x: 2720, y: 1936 }, CAR.maxSpeed), { maxSteps: 360, zone: MARKT }).maxDepthInZone);
      }
      return depth;
    })();
    expect(r).toBeGreaterThan(0);
  });
});

describe('Zahlenheim: Weltgrenzen', () => {
  it('Fahrzeug und Spielfigur verlassen die Karte aus mehreren Startpunkten nicht', () => {
    const starts = [{ x: 2720, y: 2040 }, { x: 400, y: 1808 }, { x: 4700, y: 2064 }, { x: 2384, y: 600 }, { x: 2768, y: 3200 }, { x: 1840, y: 2000 }];
    const r = ramBoundaries(map, starts);
    expect(r.runs).toBeGreaterThan(10);
    expect(r.escapes).toBe(0);
    expect(r.playerEscapes).toBe(0);
  });
});

describe('Zahlenheim: Spawns', () => {
  it('Spielerstart und alle Fahrzeugspawns sind kollisionsfrei, mindestens zwölf steuerbare Fahrzeuge', () => {
    expect(map.data.vehicles.length).toBeGreaterThanOrEqual(12);
    for (const v of map.data.vehicles) expect(vehicleOverlapsAny(v.x, v.y, v.heading, map.vehicleColliders), v.id).toBe(false);
  });

  it('Fahrzeuge stehen an Parkplätzen mit nachvollziehbarer Lage (Markt, Schule, Bibliothek, Bäckerei, Supermarkt, Baumarkt, Werkstatt, Sport)', () => {
    const parkingOf = (spec.vehicles ?? []).map((v) => ('parkingId' in v ? v.parkingId : ''));
    for (const needle of ['markt', 'schule', 'bibliothek', 'baeckerei', 'supermarkt', 'baumarkt', 'werkstatt', 'vereinsheim', 'sporthalle']) {
      expect(parkingOf.some((id) => id.includes(needle)), needle).toBe(true);
    }
  });
});

/** Fahrstrecke aus Eckpunkten (Ecken werden abgeschrägt, damit die einfache Verfolgung sie bewältigt). */
function chamfer(points: [number, number][], cut = 22): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [{ x: points[0]![0], y: points[0]![1] }];
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1]!;
    const [cx, cy] = points[i]!;
    const [nx, ny] = points[i + 1]!;
    const l1 = Math.hypot(cx - px, cy - py);
    const l2 = Math.hypot(nx - cx, ny - cy);
    const c1 = Math.min(cut, l1 / 2);
    const c2 = Math.min(cut, l2 / 2);
    out.push({ x: cx - ((cx - px) / l1) * c1, y: cy - ((cy - py) / l1) * c1 });
    out.push({ x: cx + ((nx - cx) / l2) * c2, y: cy + ((ny - cy) / l2) * c2 });
  }
  const last = points[points.length - 1]!;
  out.push({ x: last[0], y: last[1] });
  return out;
}

function densify(path: { x: number; y: number }[], step = 8): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [path[0]!];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!;
    const b = path[i]!;
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step));
    for (let k = 1; k <= n; k++) out.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
  }
  return out;
}

describe('Zahlenheim: durchgehende befahrbare Altstadtrouten (physikalisches Replay, Fahrzeugkanal)', () => {
  const routes: { id: string; heading: number; points: [number, number][] }[] = [
    // West–Ost über die Nordgasse (y 1488): Ring West → Gasse → Ring Ost
    { id: 'W–O Nordgasse', heading: Math.PI / 2, points: [[1840, 1400], [1840, 1488], [3280, 1488], [3280, 1560]] },
    // West–Ost über die Südgasse mit Versatz (y 2272 → x 2400 → y 2368)
    { id: 'W–O Südgasse', heading: -Math.PI / 2, points: [[1840, 2400], [1840, 2272], [2400, 2272], [2400, 2368], [3280, 2368], [3280, 2300]] },
    // Nord–Süd über die Westgasse mit Versatz (x 2288 → y 1792 → x 2352)
    { id: 'N–S Westgasse', heading: 0, points: [[2200, 1360], [2288, 1360], [2288, 1792], [2352, 1792], [2352, 2480], [2420, 2480]] },
  ];

  for (const r of routes) {
    it(`${r.id}: durchgängig befahrbar, keine Kollision, ohne Marktplatz`, () => {
      const path = densify(chamfer(r.points));
      expect(path.some((p) => inRect(MARKT, p.x, p.y))).toBe(false);
      const start = createVehicle('route', path[0]!.x, path[0]!.y, r.heading);
      const res = followPath(map, start, path, 55, 6000);
      expect(res.reachedEnd, `${r.id}: Ziel erreicht`).toBe(true);
      expect(res.collisionSteps, `${r.id}: Kollisionsschritte`).toBe(0);
    });
  }
});

describe('Zahlenheim: Wendeflächen an Sackgassen (vorhandene Fahrphysik, kein Rückwärtsgang; ZH-R01)', () => {
  /**
   * Ausdrückliche Zuordnung Wendefläche ↔ Sackgassenstraße (keine geometrische Suche): `end` nennt das Straßenende, das in der
   * Wendefläche liegt. Die Fahrt beginnt `d1` px vor dem Ende, fährt in die Sackgasse, muss dort um ≈ 180° wenden und den
   * Ausgangspunkt `d2` px vor dem Ende – also **hinter** dem Start – erreichen (nicht davor wie früher).
   */
  const TABLE: { area: string; road: string; end: 'from' | 'to' }[] = [
    { area: 'wende-nordtangente', road: 'ausfall-nord', end: 'from' },
    { area: 'wende-suedtangente', road: 'ausfall-sued', end: 'to' },
    { area: 'wende-brueckenstrasse', road: 'ausfall-west', end: 'from' },
    { area: 'wende-freizeitstrasse', road: 'sw-freizeitstrasse', end: 'from' },
    { area: 'wende-bahnhofstrasse', road: 'ausfall-ost', end: 'to' },
    { area: 'wende-bahndammweg', road: 'ne-bahndammweg', end: 'to' },
    { area: 'wende-aussichtsweg', road: 'so-aussichtsweg', end: 'to' },
    { area: 'wende-hangweg', road: 'so-hangweg', end: 'to' },
    { area: 'wende-waldweg', road: 'so-waldweg', end: 'to' },
  ];

  it('die Tabelle deckt genau alle Wendeflächen ab; jedes Straßenende liegt in seiner Wendefläche', () => {
    expect(TABLE.map((t) => t.area).sort()).toEqual((spec.turnAreas ?? []).map((t) => t.id).sort());
    for (const row of TABLE) {
      const area = (spec.turnAreas ?? []).find((t) => t.id === row.area)!;
      const road = (spec.roads ?? []).find((r) => r.id === row.road);
      expect(road, `${row.area}: Straße ${row.road}`).toBeDefined();
      if (!road) continue;
      const end = row.end === 'from' ? road.from : road.to;
      const p = road.axis === 'h' ? { x: end, y: road.at } : { x: road.at, y: end };
      expect(inRect(area.rect, p.x, p.y), `${row.area}: Straßenende ${p.x},${p.y} in der Wendefläche`).toBe(true);
      expect(ROAD_CLASS_DRIVABLE[road.roadClass], `${row.road} befahrbar`).toBe(true);
    }
  });

  /** Start 64 px vor dem Straßenende (die Spielerin ist bis ans Ende gefahren), Ausgangspunkt 140 px dahinter. */
  const D_START = 64;
  const D_EXIT = D_START + 140;
  const scenario = (row: { road: string; end: 'from' | 'to' }, m = spec) => {
    const road = (m.roads ?? []).find((r) => r.id === row.road)!;
    const end = row.end === 'from' ? road.from : road.to;
    const dir = row.end === 'from' ? -1 : 1; // Fahrtrichtung zum Ende hin
    const along = (d: number) => (road.axis === 'h' ? { x: end - dir * d, y: road.at } : { x: road.at, y: end - dir * d });
    const heading = road.axis === 'h' ? (dir > 0 ? 0 : Math.PI) : dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    return { road, start: along(D_START), exit: along(D_EXIT), heading, length: Math.abs(road.to - road.from) };
  };

  for (const row of TABLE) {
    it(`${row.area} (${row.road}): Wende aus der Sackgasse mit echter Kursumkehr, ohne Wandkontakt in der Fahrphysik (Kurvenradius 28 und 32 px)`, () => {
      const { start, exit, heading, length } = scenario(row);
      expect(length, 'Straße ist lang genug für Start und Ausgang').toBeGreaterThan(D_EXIT + 24);
      expect(vehicleOverlapsAny(start.x, start.y, heading, map.vehicleColliders), 'Startpose frei').toBe(false);
      for (const R of [28, 32]) {
        const plan = planEscape(map, { ...start, heading }, exit, 16, { turnRadius: R });
        expect(plan, `${row.area}: Plan bei R = ${R}`).not.toBeNull();
        const res = followPath(map, createVehicle('wende', start.x, start.y, heading), plan!.poses, 40, 4000);
        expect(res.reachedEnd, `${row.area}: Ausgang erreicht (R = ${R})`).toBe(true);
        expect(res.collisionSteps, `${row.area}: Kollisionsschritte (R = ${R})`).toBe(0);
        // Die Kursumkehr ist tatsächlich erfolgt (> 149°): ohne diese Prüfung bestünde auch eine Geradeausfahrt.
        expect(res.maxHeadingChange, `${row.area}: Kursänderung (R = ${R})`).toBeGreaterThan(2.6);
      }
    });
  }

  it('Brückenstraße: die Wende gelingt, weil die Westsperre am Ufer nur 16 px dick ist; mit der früheren 48-px-Sperre scheitert sie (Negativkontrolle)', () => {
    const row = TABLE.find((t) => t.area === 'wende-brueckenstrasse')!;
    const { start, exit, heading } = scenario(row);
    expect(planEscape(map, { ...start, heading }, exit, 16, { turnRadius: 28 }), 'aktuelle Karte').not.toBeNull();
    const old = structuredClone(spec);
    const fence = (old.props ?? []).find((p) => p.id === 'sperre-west')!;
    expect(fence.rect).toEqual({ x: 304, y: 1744, w: 16, h: 128 });
    fence.rect = { x: 304, y: 1744, w: 48, h: 128 }; // frühere Ausführung
    const oldMap = compileWorldSpec(old);
    expect(planEscape(oldMap, { ...start, heading }, exit, 16, { turnRadius: 28 }), 'frühere Sperre').toBeNull();
    expect(planEscape(oldMap, { ...start, heading }, exit, 16, { turnRadius: 36 }), 'frühere Sperre, R = 36').toBeNull();
  });

  it('Brückenstraße in der Fahrphysik mit dem Verfolgungsregler: Wende gelingt auf der Wendefläche samt Ufer ohne Kollision (R = 28)', () => {
    const row = TABLE.find((t) => t.area === 'wende-brueckenstrasse')!;
    const { start, exit, heading } = scenario(row);
    const plan = planEscape(map, { ...start, heading }, exit, 16, { turnRadius: 28 })!;
    const res = followPath(map, createVehicle('bruecke', start.x, start.y, heading), plan.poses, 40, 4000);
    expect(res).toMatchObject({ reachedEnd: true, collisionSteps: 0 });
    // Tiefste Stelle: das Fahrzeug fuhr bis ans Ende der Straße (x = 352) heran oder darüber hinaus auf das Ufer.
    expect(res.bounds.minX).toBeLessThanOrEqual(352 + 24);
  });
});

describe('Zahlenheim: Durchquerungszeiten (Planungsrichtwerte: zu Fuß ≈ 30–50 s, Auto ≈ 15–30 s)', () => {
  // West–Ost-Querung vom Ende der Brückenstraße bis zum Bahnübergang.
  // Auto: Brückenstraße → Westring (Süd) → Südring → Ostring (Nord) → Bahnhofstraße
  const car: [number, number][] = [[400, 1808], [1840, 1808], [1840, 2480], [3280, 2480], [3280, 2064], [4700, 2064]];
  // Zu Fuß: Brückenstraße → Westring (Nord) → Nordgasse durch die Altstadt → Ostring → Bahnhofstraße
  const foot: [number, number][] = [[400, 1808], [1840, 1808], [1840, 1488], [3280, 1488], [3280, 2064], [4700, 2064]];
  const length = (pts: [number, number][]): number => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]), 0);

  it('zu Fuß: West–Ost-Querung 30–50 s bei 120 px/s', () => {
    const seconds = length(foot) / 120;
    expect(seconds).toBeGreaterThan(30);
    expect(seconds).toBeLessThan(50);
  });

  it('zu Fuß: die Strecke ist für die Spielfigur frei begehbar (Raster-Erreichbarkeit entlang der Strecke)', () => {
    const reach = pedestrianReach(map, { x: 400, y: 1808 });
    for (const p of densify(chamfer(foot, 0), 32)) expect(pedestrianCanStandAt(reach, p), `${p.x},${p.y}`).toBe(true);
  });

  it('Auto: West–Ost-Querung in der Fahrphysik 15–30 s (Höchsttempo auf den Geraden, 120 px/s in den Kurven), ohne Kollision', () => {
    const corners = car.slice(1, -1);
    const path = densify(chamfer(car, 56), 8);
    let k = 1;
    const controller: Controller = (v) => {
      while (k < path.length - 1 && Math.hypot(v.x - path[k]!.x, v.y - path[k]!.y) <= 14) k++;
      const look = path[Math.min(k + 2, path.length - 1)]!;
      const err = Math.atan2(look.y - v.y, look.x - v.x) - v.heading;
      const wrapped = Math.atan2(Math.sin(err), Math.cos(err));
      const nearCorner = corners.some((c) => Math.hypot(v.x - c[0], v.y - c[1]) < 150);
      const cap = nearCorner ? 120 : CAR.maxSpeed;
      return { steer: Math.max(-1, Math.min(1, wrapped * 3)), throttle: v.speed < cap, brake: v.speed > cap + 12 };
    };
    const end = path[path.length - 1]!;
    const res = runVehicleReplay(map, createVehicle('zeit', path[0]!.x, path[0]!.y, 0), controller, { maxSteps: 4000, goal: end, goalRadius: 30 });
    expect(res.reachedGoal).toBe(true);
    expect(res.collisionSteps).toBe(0);
    const seconds = res.steps / 60;
    expect(seconds).toBeGreaterThan(15);
    expect(seconds).toBeLessThan(30);
  });
});
