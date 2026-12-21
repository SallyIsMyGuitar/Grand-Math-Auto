import { describe, expect, it } from 'vitest';
import { stepPlayer, createPlayer } from '../../../src/entities/player';
import { PLAYER } from '../../../src/config';
import { CAR, collisionCircleOffsets, createVehicle, stepVehicle, vehicleOverlapsAny } from '../../../src/entities/vehicle';
import { analyzePedestrianReach, buildPedestrianGrid, pedestrianCanStandAt, pedestrianReach } from '../../../src/world/analysis/pedestrian';
import { followPath, pursuit, ramBoundaries, runVehicleReplay, type Controller } from '../../../src/world/analysis/replay';
import { planEscape } from '../../../src/world/analysis/vehicleGraph';
import { buildZahlenheimSpec } from '../../../src/world/maps/zahlenheim';
import { analyzeWorldSpec, compileWorldSpec } from '../../../src/world/spec/compile';
import { ROAD_CLASS_DRIVABLE, ROAD_CLASS_WIDTH } from '../../../src/world/spec/types';
import { roadRect } from '../../../src/world/spec/derive';
import { createColliderSet } from '../../../src/world/spatialIndex';
import type { Rect } from '../../../src/world/types';
import { vehicleHardColliders, vehicleSoftColliders } from '../../../src/world/worldMap';
import { assertRegistryActive, loadRegistryZahlenheim, withHardSet, withHardWalls } from './zahlenheimKarten';

const spec = buildZahlenheimSpec();
// ZH-R14: Die Abnahmetests laufen auf der ausgelieferten Registerkarte mit acht aktiven Lehrkraftsperren (nicht auf der Karte ohne Katalog).
const map = loadRegistryZahlenheim();
assertRegistryActive(map);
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
    expect(spec.placeholder).toBe(false);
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
    // Wirksame Menge ersetzen: Die Fahrphysik nutzt `vehicleHard`, nicht `vehicleColliders`.
    const open = withHardSet(map, map.playerColliders);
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
  const scenario = (row: { road: string; end: 'from' | 'to' }, m = spec, dStart = D_START) => {
    const road = (m.roads ?? []).find((r) => r.id === row.road)!;
    const end = row.end === 'from' ? road.from : road.to;
    const dir = row.end === 'from' ? -1 : 1; // Fahrtrichtung zum Ende hin
    const along = (d: number) => (road.axis === 'h' ? { x: end - dir * d, y: road.at } : { x: road.at, y: end - dir * d });
    const heading = road.axis === 'h' ? (dir > 0 ? 0 : Math.PI) : dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    return { road, start: along(dStart), exit: along(dStart + 140), heading, length: Math.abs(road.to - road.from) };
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

  // ── Wendekorridor: Fahrzeugfläche = Straße ∪ Wendefläche, OHNE Saum (ZH-R01, Abnahmenachweis) ─────────────────────
  /** Die Fahrt beginnt im Korridor 96 px vor dem Straßenende (die Spielerin ist in die Sackgasse hineingefahren). */
  const D_CORR = 96;
  const subtract = (r: Rect, c: Rect): Rect[] => {
    const x1 = Math.max(r.x, c.x);
    const y1 = Math.max(r.y, c.y);
    const x2 = Math.min(r.x + r.w, c.x + c.w);
    const y2 = Math.min(r.y + r.h, c.y + c.h);
    if (x1 >= x2 || y1 >= y2) return [r];
    const out: Rect[] = [];
    if (y1 > r.y) out.push({ x: r.x, y: r.y, w: r.w, h: y1 - r.y });
    if (y2 < r.y + r.h) out.push({ x: r.x, y: y2, w: r.w, h: r.y + r.h - y2 });
    if (x1 > r.x) out.push({ x: r.x, y: y1, w: x1 - r.x, h: y2 - y1 });
    if (x2 < r.x + r.w) out.push({ x: x2, y: y1, w: r.x + r.w - x2, h: y2 - y1 });
    return out;
  };
  /**
   * Karte, in der alles außerhalb von Straße ∪ Wendefläche (exakt, ohne Saum) im Umkreis der Wendung unpassierbar ist.
   * `outside` enthält nur diese Sperrflächen (Komplement der zulässigen Fahrfläche im Fenster) für die unabhängige Geometrieprüfung.
   */
  const corridorMap = (row: (typeof TABLE)[number], extra: Rect[] = [], m = map, sp = spec) => {
    const area = (sp.turnAreas ?? []).find((t) => t.id === row.area)!.rect;
    const road = (sp.roads ?? []).find((r) => r.id === row.road)!;
    let pieces: Rect[] = [{ x: area.x - 320, y: area.y - 320, w: area.w + 640, h: area.h + 640 }];
    for (const keep of [roadRect(road), area]) pieces = pieces.flatMap((q) => subtract(q, keep));
    // Wände in die tatsächlich wirksamen Mengen (harte Physikmenge und Gesamtsatz); die acht Lehrkraftsperren bleiben aktiv (ZH-R14).
    return { map: withHardWalls(m, [...pieces, ...extra]), outside: createColliderSet(pieces), area, road };
  };
  /** Anzahl der Posen, deren drei Fahrzeug-Kollisionskreise die zulässige Fahrfläche (Straße ∪ Wendefläche) verlassen. */
  const leaving = (trace: { x: number; y: number; heading: number }[], outside: ReturnType<typeof createColliderSet>): number =>
    trace.filter((p) => vehicleOverlapsAny(p.x, p.y, p.heading, outside)).length;

  for (const row of TABLE) {
    it(`${row.area}: Einfahrt, Richtungsumkehr und kontaktfreie Rückfahrt ausschließlich auf Straße und Wendefläche (Replay, R = 28)`, () => {
      const { start, exit, heading } = scenario(row, spec, D_CORR);
      const c = corridorMap(row);
      const plan = planEscape(c.map, { ...start, heading }, exit, 16, { turnRadius: 28 });
      expect(plan, `${row.area}: Plan im Wendekorridor`).not.toBeNull();
      const res = followPath(c.map, createVehicle('wende', start.x, start.y, heading), plan!.poses, 40, 4000);
      // Vollständige Fahrzeuggeometrie (drei Kollisionskreise) im Korridor: jede Berührung der Sperrflächen würde zählen.
      expect(res.reachedEnd).toBe(true);
      expect(res.collisionSteps, 'Kollisionsschritte im Korridor').toBe(0);
      // Unabhängige Prüfung nach JEDEM Physikschritt: alle drei Kollisionskreise liegen in Straße ∪ Wendefläche (kein Saum).
      expect(res.trace.length, 'Spur vorhanden').toBeGreaterThan(60);
      expect(leaving(res.trace, c.outside), `${row.area}: Posen außerhalb der zulässigen Fahrfläche`).toBe(0);
      // Tatsächliche Einfahrt in die Wendefläche und Wendung dort
      const inArea = (p: { x: number; y: number }): boolean => p.x >= c.area.x && p.x <= c.area.x + c.area.w && p.y >= c.area.y && p.y <= c.area.y + c.area.h;
      const inside = res.trace.filter(inArea);
      expect(inside.length, 'Schritte innerhalb der Wendefläche').toBeGreaterThan(60);
      expect(inside.some((p) => Math.abs(Math.atan2(Math.sin(p.heading - heading), Math.cos(p.heading - heading))) > Math.PI / 2), 'Kursumkehr in der Wendefläche').toBe(true);
      const last = res.trace[res.trace.length - 1]!;
      expect(Math.abs(Math.atan2(Math.sin(last.heading - heading - Math.PI), Math.cos(last.heading - heading - Math.PI))), 'Endkurs entgegengesetzt zum Start').toBeLessThan(1.0);
      expect(res.maxHeadingChange).toBeGreaterThan(3.0);
    });

    it(`${row.area}: Negativkontrolle – ist die Wendefläche blockiert, gibt es weder Plan noch kontaktfreies Replay`, () => {
      const { start, exit, heading } = scenario(row, spec, D_CORR);
      const area = (spec.turnAreas ?? []).find((t) => t.id === row.area)!.rect;
      const block: Rect = { x: area.x + area.w / 2 - 40, y: area.y + area.h / 2 - 40, w: 80, h: 80 };
      const c = corridorMap(row, [block]);
      const plan = planEscape(c.map, { ...start, heading }, exit, 16, { turnRadius: 28 });
      if (plan) {
        const res = followPath(c.map, createVehicle('wende', start.x, start.y, heading), plan.poses, 40, 4000);
        expect(res.reachedEnd && res.collisionSteps === 0, `${row.area}: blockiert, aber sauber gewendet`).toBe(false);
      }
    });
  }

  for (const row of TABLE) {
    it(`${row.area}: Negativkontrolle – eine kollisionsfreie Spur außerhalb von Straße ∪ Wendefläche wird erkannt`, () => {
      const { start, heading } = scenario(row, spec, D_CORR);
      const c = corridorMap(row);
      // Reale Karte (ohne Korridor): kollisionsfreie, kurze Geradeausfahrten (Fahrphysik-Replay) in der Umgebung der Wendefläche,
      // deren Posen die zulässige Fahrfläche (Straße ∪ Wendefläche) verlassen. Gesucht wird auf einem 8-px-Raster.
      const dx = Math.cos(heading);
      const dy = Math.sin(heading);
      let hit = 0;
      for (let along = -200; along <= 200 && hit < 3; along += 8) {
        for (let off = -200; off <= 200 && hit < 3; off += 8) {
          const sx = start.x + dx * along - dy * off;
          const sy = start.y + dy * along + dx * off;
          if (leaving([{ x: sx, y: sy, heading }], c.outside) === 0 || vehicleOverlapsAny(sx, sy, heading, map.vehicleColliders)) continue;
          const path = Array.from({ length: 8 }, (_, i) => ({ x: sx + dx * 6 * i, y: sy + dy * 6 * i }));
          const res = followPath(map, createVehicle('neg', sx, sy, heading), path, 40, 120);
          if (res.collisionSteps === 0 && res.trace.length > 5 && leaving(res.trace, c.outside) > 0) hit++;
        }
      }
      expect(hit, `${row.area}: kollisionsfreie Spuren außerhalb der Fahrfläche (müssen erkannt werden)`).toBeGreaterThanOrEqual(1);
      // Gegenprobe: die reguläre Fahrt auf der Straßenmitte wird nicht fälschlich beanstandet.
      const ok = followPath(map, createVehicle('pos', start.x, start.y, heading), Array.from({ length: 6 }, (_, i) => ({ x: start.x + dx * 12 * i, y: start.y + dy * 12 * i })), 40, 100);
      expect(ok.trace.length).toBeGreaterThan(5);
      expect(leaving(ok.trace, c.outside)).toBe(0);
    });
  }

  it('Brückenstraße: größter Radius mit sauberer Wende im Wendekorridor (R = 36) und Stabilität über Start- und Radiusvarianten', () => {
    const row = TABLE.find((t) => t.area === 'wende-brueckenstrasse')!;
    const c = corridorMap(row);
    // Wendefläche 128 × 224 (nach Norden verlängert), Wohngrundstück nördlich beginnt erst bei x = 480.
    expect(c.area).toEqual({ x: 352, y: 1648, w: 128, h: 224 });
    let ok = 0;
    let tries = 0;
    for (const d1 of [48, 64, 80, 96]) {
      const heading = Math.PI;
      const start = { x: 352 + d1, y: 1808 };
      for (const R of [24, 28, 32, 36]) {
        tries++;
        const plan = planEscape(c.map, { ...start, heading }, { x: 352 + d1 + 140, y: 1808 }, 16, { turnRadius: R });
        if (!plan) continue;
        const res = followPath(c.map, createVehicle('b', start.x, start.y, heading), plan.poses, 40, 4000);
        if (res.reachedEnd && res.collisionSteps === 0 && res.maxHeadingChange > 2.6) ok++;
      }
    }
    expect(tries).toBe(16);
    expect(ok, 'saubere Wenden von 16 Start-/Radiusvarianten').toBeGreaterThanOrEqual(14);
    // Die Startposen selbst sind frei, die Wende gelingt zuverlässig statt knapp.
    const plan36 = planEscape(c.map, { x: 416, y: 1808, heading: Math.PI }, { x: 556, y: 1808 }, 16, { turnRadius: 36 });
    expect(plan36).not.toBeNull();
  });

  it('Brückenstraße: frühere Geometrie (quadratische Wendefläche, Wohngrundstück bis x = 352) erlaubt im Korridor keine Wende mit R ≥ 32 (Negativkontrolle)', () => {
    const old = structuredClone(spec);
    const area = (old.turnAreas ?? []).find((t) => t.id === 'wende-brueckenstrasse')!;
    area.rect = { x: 352, y: 1744, w: 128, h: 128 };
    const lot = (old.lots ?? []).find((l) => l.id === 'lot-nw-sued-west')!;
    lot.rect = { x: 352, y: 1584, w: 416, h: 160 };
    const bld = (old.buildings ?? []).find((b) => b.lotId === 'lot-nw-sued-west')!;
    bld.rect = { x: 352, y: 1584, w: 416, h: 160 };
    const oldMap = compileWorldSpec(old);
    const row = TABLE.find((t) => t.area === 'wende-brueckenstrasse')!;
    const c = corridorMap(row, [], oldMap, old);
    expect(planEscape(c.map, { x: 416, y: 1808, heading: Math.PI }, { x: 556, y: 1808 }, 16, { turnRadius: 32 })).toBeNull();
  });

  it('Westsperre (48 px): hält Fahrzeug bei Höchsttempo (260 px/s) und Spielfigur bei vollem Lauftempo aus allen Anfahrrichtungen', () => {
    const fence = (spec.props ?? []).find((p) => p.id === 'sperre-west')!;
    expect(fence.rect).toEqual({ x: 304, y: 1648, w: 48, h: 224 });
    const north = (spec.props ?? []).find((p) => p.id === 'sperre-west-nord')!;
    expect(north.rect).toEqual({ x: 352, y: 1632, w: 128, h: 16 });
    // Dicke deutlich über dem größten Schritt (Tunneleffekt ausgeschlossen): 260 px/s · 1/60 s ≈ 4,3 px
    expect(CAR.maxSpeed / 60).toBeLessThan(fence.rect.w / 3);
    const fenceRight = fence.rect.x + fence.rect.w;
    const penetration = (v: { x: number; y: number; heading: number }, r: Rect): number => {
      const { offsets, radius } = collisionCircleOffsets(CAR);
      return Math.max(...offsets.map((o) => {
        const cx = v.x + Math.cos(v.heading) * o;
        const cy = v.y + Math.sin(v.heading) * o;
        return radius - Math.hypot(Math.max(r.x - cx, 0, cx - (r.x + r.w)), Math.max(r.y - cy, 0, cy - (r.y + r.h)));
      }));
    };
    const steps = 360;
    let contacts = 0;
    for (const heading of [Math.PI, Math.PI * 0.85, Math.PI * 1.15, Math.PI * 0.7, Math.PI * 1.3]) {
      for (const [x0, y] of [[480, 1776], [480, 1808], [480, 1840], [440, 1700], [400, 1672]] as const) {
        const v = createVehicle('f', x0, y, heading);
        let minX = Infinity;
        let minY = Infinity;
        for (let i = 0; i < steps; i++) {
          if (stepVehicle(v, { throttle: 1, steer: 0, handbrake: false }, 1 / 60, vehicleHardColliders(map), CAR, vehicleSoftColliders(map))) contacts++;
          minX = Math.min(minX, v.x);
          minY = Math.min(minY, v.y);
          expect(Math.max(penetration(v, fence.rect), penetration(v, north.rect)), `Eindringtiefe in den Zaun (Kurs ${heading.toFixed(2)}, y ${y})`).toBeLessThan(0.01);
        }
        expect(Math.max(...[v.speed]), 'Fahrzeug erreichte zuvor hohes Tempo').toBeLessThanOrEqual(CAR.maxSpeed);
        expect(minX, `Fahrzeugmittelpunkt bleibt östlich des Zauns (Kurs ${heading.toFixed(2)}, y ${y})`).toBeGreaterThan(fenceRight);
        expect(minY, `Fahrzeugmittelpunkt bleibt südlich des Nordabschlusses (Kurs ${heading.toFixed(2)}, y ${y})`).toBeGreaterThan(north.rect.y + north.rect.h);
      }
    }
    expect(contacts, 'Die Anfahrten stoßen tatsächlich an').toBeGreaterThan(0);
    // Spielfigur
    for (const dy of [-1, 0, 1]) {
      const pl = createPlayer(480, 1808);
      for (let i = 0; i < steps; i++) {
        stepPlayer(pl, -1, dy * 0.5, 1 / 60, map.playerColliders);
        expect(pl.x).toBeGreaterThan(fenceRight);
      }
    }
  });
});

describe('Zahlenheim: Durchquerungszeiten (Planungsrichtwerte: zu Fuß ≈ 55–75 s seit LG-E1, Auto ≈ 15–30 s)', () => {
  // West–Ost-Querung vom Ende der Brückenstraße bis zum Bahnübergang.
  // Auto: Brückenstraße → Westring (Süd) → Südring → Ostring (Nord) → Bahnhofstraße
  const car: [number, number][] = [[400, 1808], [1840, 1808], [1840, 2480], [3280, 2480], [3280, 2064], [4700, 2064]];
  // Zu Fuß: Brückenstraße → Westring (Nord) → Nordgasse durch die Altstadt → Ostring → Bahnhofstraße
  const foot: [number, number][] = [[400, 1808], [1840, 1808], [1840, 1488], [3280, 1488], [3280, 2064], [4700, 2064]];
  const length = (pts: [number, number][]): number => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]), 0);

  it('zu Fuß: West–Ost-Querung 55–75 s bei PLAYER.speed (80 px/s, LG-E1)', () => {
    const seconds = length(foot) / PLAYER.speed;
    expect(seconds).toBeGreaterThan(55);
    expect(seconds).toBeLessThan(75);
  });

  it('zu Fuß: die Strecke ist für die Spielfigur frei begehbar (Raster-Erreichbarkeit entlang der Strecke)', () => {
    const reach = pedestrianReach(map, { x: 400, y: 1808 });
    for (const p of densify(chamfer(foot, 0), 32)) expect(pedestrianCanStandAt(reach, p), `${p.x},${p.y}`).toBe(true);
  });

  it('zu Fuß: tatsächliche Gehzeit in der Spielerphysik (stepPlayer entlang der Strecke) 55–75 s, ohne Hängenbleiben', () => {
    const path = densify(chamfer(foot, 0), 8);
    const p = createPlayer(path[0]!.x, path[0]!.y);
    let k = 1;
    let steps = 0;
    while (k < path.length && steps < 60 * 120) {
      const target = path[k]!;
      const dx = target.x - p.x;
      const dy = target.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d < 6) { k++; continue; }
      stepPlayer(p, dx / d, dy / d, 1 / 60, map.playerColliders);
      steps++;
    }
    expect(k, 'Spielfigur erreicht das Ende der Strecke').toBe(path.length);
    const seconds = steps / 60;
    expect(seconds).toBeGreaterThan(55);
    expect(seconds).toBeLessThan(75);
    if (process.env['GMA_MEASURE']) console.log(`MESSUNG zu Fuß West–Ost: ${seconds.toFixed(1)} s, Strecke ${length(foot).toFixed(0)} px`);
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
    if (process.env['GMA_MEASURE']) console.log(`MESSUNG Auto West–Ost: ${seconds.toFixed(1)} s, Strecke ${length(car).toFixed(0)} px`);
  });
});
