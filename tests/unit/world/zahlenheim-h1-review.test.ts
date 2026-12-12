// ZH-24-Nachbesserung (ZH-R13 bis ZH-R15): gemischte harte/weiche Auflösung, Abnahmetests mit der tatsächlichen Registerkarte
// und Freifahren nach Sperrenkontakt mit echten GameCore-Spielinputs.
import { describe, expect, it } from 'vitest';
import { TEACHERS } from '../../../src/characters';
import { PLAYER } from '../../../src/config';
import { CAR, collisionCircleOffsets, createVehicle, stepVehicle, vehicleOverlapsAny, vehiclePenetrates, type VehicleState } from '../../../src/entities/vehicle';
import { GameCore, NO_INPUT } from '../../../src/game/core';
import { circleOverlapsAny } from '../../../src/world/collision';
import { buildZahlenheimSpec } from '../../../src/world/maps/zahlenheim';
import { roadRect } from '../../../src/world/spec/derive';
import { ROAD_CLASS_DRIVABLE } from '../../../src/world/spec/types';
import { FIGURE_BARRIER_HALF, figureBarrierRects } from '../../../src/world/softBarrier';
import { createColliderSet } from '../../../src/world/spatialIndex';
import type { Rect } from '../../../src/world/types';
import { vehicleHardColliders, vehicleSoftColliders } from '../../../src/world/worldMap';
import { assertRegistryActive, loadRegistryZahlenheim, rectsOf, withHardSet, withHardWalls } from './zahlenheimKarten';

const DT = 1 / 60;
const map = loadRegistryZahlenheim();
assertRegistryActive(map);
const spec = buildZahlenheimSpec();
const hard = vehicleHardColliders(map);
const soft = vehicleSoftColliders(map)!;
const bothFree = (v: VehicleState): boolean => !vehiclePenetrates(v.x, v.y, v.heading, hard) && !vehiclePenetrates(v.x, v.y, v.heading, soft);

describe('ZH-R13: gemischte harte/weiche Auflösung (echte Registerkarte)', () => {
  const kubik = TEACHERS.findIndex((t) => t.id === 'frau-kubik');

  it('Voraussetzung: acht aktive Sperren, 460 harte Collider; die Sperre von Frau Kubik liegt bei (3800 | 1490)', () => {
    expect(rectsOf(soft)).toHaveLength(8);
    expect(rectsOf(hard)).toHaveLength(460);
    expect(map.figureBarriers![kubik]).toMatchObject({ id: 'frau-kubik', x: 3800, y: 1490 });
  });

  it('Kubik-Fall (3822,5 | 1483,5; 55°; 260 px/s; dt 1/60; Vollgas; steer −1): Endpose gegen hart und weich gültig', () => {
    const v = createVehicle('r13', 3822.5, 1483.5, (55 * Math.PI) / 180);
    v.speed = 260;
    expect(bothFree(v), 'Startpose gültig').toBe(true);
    const touched = stepVehicle(v, { throttle: 1, steer: -1, handbrake: false }, DT, hard, CAR, soft);
    expect(touched).toBe(true);
    expect(vehiclePenetrates(v.x, v.y, v.heading, hard), 'Endpose steckt nicht in einem harten Collider').toBe(false);
    expect(vehiclePenetrates(v.x, v.y, v.heading, soft), 'Endpose steckt nicht in der Sperre').toBe(false);
    expect(v.speed).toBeGreaterThanOrEqual(0); // kein Rückprall
    expect(v.speed).toBe(0); // eingeklemmt: Stopp
  });

  it('Folgeschritte aus dem Kubik-Fall bleiben gültig (kein Durchrutschen in die Wand)', () => {
    const v = createVehicle('r13b', 3822.5, 1483.5, (55 * Math.PI) / 180);
    v.speed = 260;
    for (let i = 0; i < 240; i++) {
      stepVehicle(v, { throttle: 1, steer: i < 30 ? -1 : 0, handbrake: false }, DT, hard, CAR, soft);
      expect(bothFree(v), `Schritt ${i}`).toBe(true);
    }
  });

  it('Rasterprüfung (feines Raster um alle acht Sperren): aus jeder gültigen Ausgangspose bleibt die Endpose gegen beide Mengen gültig', () => {
    // Am HEAD `8c902ba` (ohne Endposenprüfung) liefert dieses Raster 153 ungültige Endposen (Ziffer 16, Bruchmann 43, Komma 12, Maß 12, Winkel 24, Kubik 22, Unbekannt 8, Zufall 16).
    let steps = 0;
    let touchedSteps = 0;
    let skippedBaseline = 0;
    const invalid: string[] = [];
    for (const b of map.figureBarriers!) {
      for (let a = 0; a < 32; a++) {
        const ang = (a / 32) * Math.PI * 2;
        for (let dist = 18; dist <= 54; dist += 3) {
          for (const speed of [0, 60, 120, 200, 260]) {
            for (const steer of [-1, 0, 1]) {
              for (let hh = 0; hh < 12; hh++) {
                const v = createVehicle('g', b.x + Math.cos(ang) * dist, b.y + Math.sin(ang) * dist, (hh / 12) * Math.PI * 2);
                v.speed = speed;
                if (!bothFree(v)) continue;
                // Vorbestehende Restüberlappung der harten Antwort (3 Durchläufe, Ecken bei hohem Tempo) ist nicht Gegenstand von ZH-R13:
                // Fälle, in denen schon die rein harte Auflösung eine harte Überlappung hinterlässt, werden ausgelassen.
                const base = { ...v };
                stepVehicle(base, { throttle: 1, steer, handbrake: false }, DT, hard, CAR);
                if (vehiclePenetrates(base.x, base.y, base.heading, hard)) {
                  skippedBaseline++;
                  continue;
                }
                const touched = stepVehicle(v, { throttle: 1, steer, handbrake: false }, DT, hard, CAR, soft);
                steps++;
                if (touched) touchedSteps++;
                if (!bothFree(v)) invalid.push(`${b.id} Winkel ${a} Abstand ${dist} Tempo ${speed} steer ${steer} Kurs ${hh}`);
              }
            }
          }
        }
      }
    }
    expect(invalid.slice(0, 5), `ungültige Endposen: ${invalid.length}`).toEqual([]);
    expect(skippedBaseline, 'ausgelassene Fälle mit vorbestehender Restüberlappung bleiben die Ausnahme').toBeLessThan(steps / 20);
    expect(steps).toBeGreaterThan(200_000);
    expect(touchedSteps, 'das Raster berührt tatsächlich Sperren oder Wände').toBeGreaterThan(5000);
  }, 120000);

  it('reiner Hartkontakt bleibt bitgleich: ohne Sperre, mit leerer Menge und mit entfernter Sperre identische Zustände', () => {
    const far = createColliderSet([{ x: -9000, y: -9000, w: 16, h: 16 }]); // berührt nie
    const none = createColliderSet([]);
    let contacts = 0;
    for (const sp of map.data.vehicles) {
      for (let a = 0; a < 8; a++) {
        for (const steer of [-1, 0, 1]) {
          const mk = (): VehicleState => {
            const v = createVehicle('b', sp.x, sp.y, sp.heading + (a * Math.PI) / 4);
            v.speed = 200;
            return v;
          };
          const ref = mk();
          const withNone = mk();
          const withFar = mk();
          const withReal = mk();
          for (let i = 0; i < 120; i++) {
            const inp = { throttle: 1, steer, handbrake: false };
            if (stepVehicle(ref, inp, DT, hard, CAR)) contacts++;
            stepVehicle(withNone, inp, DT, hard, CAR, none);
            stepVehicle(withFar, inp, DT, hard, CAR, far);
            // echte Sperren: Zustand bitgleich, solange keine Sperre berührt wird (Fahrzeug weit weg)
            const nearBarrier = map.figureBarriers!.some((b) => Math.hypot(b.x - ref.x, b.y - ref.y) < 80);
            if (!nearBarrier) {
              stepVehicle(withReal, inp, DT, hard, CAR, soft);
              expect(withReal).toEqual(ref);
            } else Object.assign(withReal, ref);
            expect(withNone).toEqual(ref);
            expect(withFar).toEqual(ref);
          }
        }
      }
    }
    expect(contacts, 'das Szenario enthält echten Hartkontakt (Wände)').toBeGreaterThan(50);
  });

  it('Negativkontrolle: ohne die Gültigkeitsprüfung wäre die Endpose ungültig – der Prüfer erkennt harte Überlappung', () => {
    // Dieselbe Pose ohne weiche Auflösung ist frei; die Überlappungsprüfung selbst schlägt an einer künstlich ergänzten Wand an.
    const v = createVehicle('nk', 3822.5, 1483.5, (55 * Math.PI) / 180);
    v.speed = 260;
    stepVehicle(v, { throttle: 1, steer: -1, handbrake: false }, DT, hard, CAR, soft);
    const extra = createColliderSet([...rectsOf(hard), { x: v.x - 6, y: v.y - 6, w: 12, h: 12 }]);
    expect(vehicleOverlapsAny(v.x, v.y, v.heading, extra)).toBe(true);
    expect(vehicleOverlapsAny(v.x, v.y, v.heading, hard)).toBe(false);
  });
});

const overlaps = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

describe('ZH-R14: Abnahmebasis ist die Registerkarte mit acht aktiven Sperren', () => {
  it('Wächter: ohne aktive Sperren oder mit anderer Collider-Zahl schlägt der Wächter an (Negativkontrolle)', () => {
    expect(() => assertRegistryActive(map)).not.toThrow();
    const stripped = { ...map, figureBarriers: undefined, vehicleSoft: undefined, vehicleHard: undefined } as unknown as typeof map;
    expect(() => assertRegistryActive(stripped)).toThrow(/acht aktive/);
  });

  it('Straßenüberlappung: keine der acht Sperren überlappt eine Straßenfläche (befahrbar oder nicht), eine Wendefläche oder einen Fahrzeugspawn', () => {
    const roads = (spec.roads ?? []).map((r) => ({ id: r.id, drivable: ROAD_CLASS_DRIVABLE[r.roadClass], rect: roadRect(r) }));
    const rects = figureBarrierRects(map.figureBarriers!, 'fahrzeug');
    expect(rects).toHaveLength(8);
    for (const [i, r] of rects.entries()) {
      const id = map.figureBarriers![i]!.id;
      expect(roads.filter((rd) => overlaps(rd.rect, r)).map((rd) => rd.id), `${id}: überlappte Straßen`).toEqual([]);
      for (const t of spec.turnAreas ?? []) expect(overlaps(t.rect, r), `${id} ↔ ${t.id}`).toBe(false);
    }
  });

  it('Negativkontrolle Straßenüberlappung: eine auf die Fahrbahn verschobene Sperre wird vom Prüfer erkannt, und sie blockiert die Fahrbahn tatsächlich', () => {
    const road = (spec.roads ?? []).find((r) => ROAD_CLASS_DRIVABLE[r.roadClass] && r.axis === 'h')!;
    const rr = roadRect(road);
    const x = (road.from + road.to) / 2;
    const onRoad: Rect = { x: x - FIGURE_BARRIER_HALF, y: road.at - FIGURE_BARRIER_HALF, w: 16, h: 16 };
    expect(overlaps(rr, onRoad)).toBe(true);
    // Fahrt auf der Mittellinie, Vollgas auf die Sperre zu: Stopp vor der Sperre statt Durchfahrt
    const v = createVehicle('ro', x - 120, road.at, 0);
    const set = createColliderSet([onRoad]);
    for (let i = 0; i < 360; i++) stepVehicle(v, { throttle: 1, steer: 0, handbrake: false }, DT, createColliderSet([]), CAR, set);
    expect(v.x).toBeLessThan(onRoad.x);
  });

  it('exakt neun Wendeflächen und genau 14 Fahrzeugspawns in der Quelle und in der Registerkarte', () => {
    expect(spec.turnAreas ?? []).toHaveLength(9);
    expect(new Set((spec.turnAreas ?? []).map((t) => t.id)).size).toBe(9);
    expect(spec.vehicles ?? []).toHaveLength(14);
    expect(map.data.vehicles).toHaveLength(14);
    expect(map.data.vehicles.every((v) => !vehicleOverlapsAny(v.x, v.y, v.heading, map.vehicleColliders))).toBe(true);
  });

  it('wirksame Mengen: eine zusätzliche Wand muss in `vehicleHard` liegen, sonst ist sie für Physik und Replays wirkungslos', () => {
    const wallRect: Rect = { x: 900, y: 1700, w: 16, h: 216 }; // quer über die Westausfahrt (y = 1808)
    const eff = withHardWalls(map, [wallRect]);
    expect(rectsOf(vehicleHardColliders(eff))).toHaveLength(461);
    expect(rectsOf(vehicleSoftColliders(eff))).toHaveLength(8);
    expect(rectsOf(eff.vehicleColliders)).toHaveLength(469);
    const run = (m: typeof map): number => {
      const v = createVehicle('w', 520, 1808, 0);
      for (let i = 0; i < 240; i++) stepVehicle(v, { throttle: 1, steer: 0, handbrake: false }, DT, vehicleHardColliders(m), CAR, vehicleSoftColliders(m));
      return v.x;
    };
    expect(run(eff), 'wirksame Wand hält das Fahrzeug').toBeLessThan(wallRect.x);
    // Negativkontrolle: nur den Gesamtsatz zu ergänzen (alte Testtechnik) ist für die Physik wirkungslos – das Fahrzeug fährt durch.
    const ineffective = { ...map, vehicleColliders: createColliderSet([...rectsOf(map.vehicleColliders), wallRect]) };
    expect(run(ineffective), 'unwirksame Wand: Fahrzeug fährt hindurch').toBeGreaterThan(wallRect.x + wallRect.w);
    // Ersatz der harten Menge: wirksam
    expect(rectsOf(vehicleHardColliders(withHardSet(map, createColliderSet([wallRect]))))).toHaveLength(1);
  });
});

// ── ZH-R15: Freifahren nach Sperrenkontakt mit echten GameCore-Spielinputs ────────────────────────────────────────────────
// Die Spielinputs kennen nur Gas (P), Bremse (Aktion 1) und Lenken; es gibt keinen Rückwärtsgang. `throttle < 0` ist eine Eigenschaft der
// Physik-API (`stepVehicle`), die `GameCore` nicht anspricht. Dieser Block ändert nichts an der Fahrzeugmechanik, er dokumentiert das Verhalten.
describe('ZH-R15: Freifahren nach Sperrenkontakt (GameCore, reale Inputs, schrittweise erfasst)', () => {
  interface Frame { touch: boolean; gap: number; speed: number; hardFree: boolean; dist: number; hardOnlyNegative: boolean; hardOnlyPenetrates: boolean }
  const gapTo = (v: VehicleState, r: Rect): number => {
    const { offsets, radius } = collisionCircleOffsets(CAR);
    return Math.min(...offsets.map((o) => {
      const cx = v.x + Math.cos(v.heading) * o;
      const cy = v.y + Math.sin(v.heading) * o;
      return Math.hypot(Math.max(r.x - cx, 0, cx - (r.x + r.w)), Math.max(r.y - cy, 0, cy - (r.y + r.h))) - radius;
    }));
  };

  function setup(index: number, angle: number, dist: number, offset: number): { core: GameCore; v: VehicleState; p: { x: number; y: number }; barrier: Rect } | null {
    const core = new GameCore(loadRegistryZahlenheim());
    const p = core.providers[index]!;
    const barrier = figureBarrierRects(core.map.figureBarriers!, 'fahrzeug')[index]!;
    const v = core.vehicles[0]!;
    v.x = p.x - Math.cos(angle) * dist;
    v.y = p.y - Math.sin(angle) * dist;
    v.heading = angle + offset;
    v.speed = 0;
    const h = vehicleHardColliders(core.map);
    if (vehicleOverlapsAny(v.x, v.y, v.heading, core.map.vehicleColliders)) return null;
    for (let s = 0; s <= dist - 30; s += 4) if (vehicleOverlapsAny(p.x - Math.cos(angle) * (dist - s), p.y - Math.sin(angle) * (dist - s), v.heading, h)) return null;
    core.mode = 'driving'; // Fahrmodus direkt gesetzt (öffentliche Felder); alle Eingaben danach über `core.step`
    core.activeVehicleId = v.id;
    return { core, v, p, barrier };
  }

  function run(core: GameCore, v: VehicleState, p: { x: number; y: number }, barrier: Rect, frames: number, input: Partial<typeof NO_INPUT>): Frame[] {
    const out: Frame[] = [];
    for (let i = 0; i < frames; i++) {
      // Zuordnung: Ein negatives Tempo ist nur dann zulässig, wenn derselbe Schritt ohne Sperren (nur harte Wand) es ebenfalls erzeugt.
      const alone = { ...v };
      stepVehicle(alone, { throttle: input.action2Held ? 1 : 0, steer: input.steer ?? 0, handbrake: input.action1Held === true }, DT, vehicleHardColliders(core.map), CAR);
      core.step(DT, { ...NO_INPUT, ...input });
      out.push({
        touch: core.touchingObstacle,
        gap: gapTo(v, barrier),
        speed: v.speed,
        hardFree: !vehiclePenetrates(v.x, v.y, v.heading, vehicleHardColliders(core.map)),
        dist: Math.hypot(v.x - p.x, v.y - p.y),
        hardOnlyNegative: alone.speed < 0,
        hardOnlyPenetrates: vehiclePenetrates(alone.x, alone.y, alone.heading, vehicleHardColliders(core.map)),
      });
    }
    return out;
  }

  const STRATEGIES: [string, Partial<typeof NO_INPUT>][] = [
    ['Gas geradeaus', { action2Held: true }],
    ['Gas, links', { action2Held: true, steer: -1 }],
    ['Gas, rechts', { action2Held: true, steer: 1 }],
    ['Gas los, Bremse', { action1Held: true }],
  ];
  /** Abstand zur Sperre (px), bis zu dem Kontakt-, Tempo- und Gültigkeitsprüfungen der Sperre zugerechnet werden. */
  const NEAR = 30;
  const isFree = (f: Frame): boolean => !f.touch && f.dist > 60;

  it('schrittweise: Kontakt, Abstand und Geschwindigkeit über Anfahrt und Freifahrversuche aller acht Lehrkräfte bleiben physikalisch gültig', () => {
    let scenarios = 0;
    let stuck = 0;
    let freed = 0;
    const blocked: string[] = [];
    let squeezed = 0;
    for (const [ti, t] of TEACHERS.entries()) {
      for (let a = 0; a < 16; a++) {
        for (const offset of [-0.15, 0, 0.15]) {
          const s0 = setup(ti, (a / 16) * Math.PI * 2, 60, offset);
          if (!s0) continue;
          scenarios++;
          const { core, v, p, barrier } = s0;
          const approach = run(core, v, p, barrier, 180, { action2Held: true });
          for (const f of approach) {
            expect(f.gap, `${t.id} a${a}: Durchdringung`).toBeGreaterThanOrEqual(-1e-6);
            if (f.gap > NEAR) continue; // fern der Sperre gilt die unveränderte harte Wandphysik (Rückprall an Wänden ist dort zulässig)
            if (!f.hardOnlyNegative) expect(f.speed).toBeGreaterThanOrEqual(0); // kein Rückprall an der Sperre
            if (!f.hardOnlyPenetrates) expect(f.hardFree, `${t.id} a${a}: harter Collider`).toBe(true); // Restüberlappung der unveränderten harten Antwort ist vorbestehend
          }
          if (!(approach[approach.length - 1]!.touch && v.speed === 0)) continue; // Streifen: bereits vorbeigefahren
          stuck++;
          const snap = { x: v.x, y: v.y, heading: v.heading };
          let ok = false;
          for (const [, input] of STRATEGIES) {
            v.x = snap.x; v.y = snap.y; v.heading = snap.heading; v.speed = 0;
            const frames = run(core, v, p, barrier, 600, input);
            for (const f of frames) {
              expect(f.gap).toBeGreaterThanOrEqual(-1e-6);
              if (f.gap > NEAR) continue;
              if (!f.hardOnlyNegative) expect(f.speed).toBeGreaterThanOrEqual(0);
              if (!f.hardOnlyPenetrates) expect(f.hardFree).toBe(true);
            }
            if (frames.some(isFree)) { ok = true; break; }
          }
          if (ok) freed++;
          else {
            blocked.push(`${t.id} a${a} o${offset}`);
            // Engstelle: das festsitzende Fahrzeug liegt zugleich dicht an einem harten Collider (≤ 8 px Abstand der Kollisionskreise)
            squeezed += vehicleOverlapsAny(snap.x, snap.y, snap.heading, vehicleHardColliders(core.map), { ...CAR, width: CAR.width + 16 }) ? 1 : 0;
            // Rückfall im Spiel: Aussteigen mit der echten Eingabe (Aktion 1), danach zu Fuß
            v.x = snap.x; v.y = snap.y; v.heading = snap.heading; v.speed = 0;
            core.step(DT, { ...NO_INPUT, action1Pressed: true });
            expect(core.mode, `${t.id} a${a}: Aussteigen aus der Blockade`).toBe('onFoot');
            expect(circleOverlapsAny(core.player.x, core.player.y, PLAYER.radius, core.map.playerColliders), `${t.id} a${a}: Spielfigur frei`).toBe(false);
          }
        }
      }
    }
    expect(scenarios, 'Szenarien über alle Lehrkräfte').toBeGreaterThan(150);
    expect(stuck, 'tatsächliche Sperrenkontakte').toBeGreaterThan(100);
    // Dokumentierter Befund (ZH-R15, offen, Entscheidung beim Game Director): Ohne Rückwärtsgang bleibt ein Teil der Kontakte ein
    // dauerhafter Festsitz; das Fahrzeug lässt sich nur durch Aussteigen verlassen. Gemessen: überwiegend in Engstellen (Sperre dicht an
    // einer Wand), vereinzelt im freien Gelände bei Anfahrt genau auf eine Sperrenecke; sonst kommen die Kontakte durch Lenken wieder frei.
    expect(blocked.length, `Blockaden (nur Aussteigen): ${blocked.length} von ${stuck}`).toBeGreaterThan(0);
    expect(blocked.length, 'Obergrenze der dokumentierten Blockaden (Regressionsschutz)').toBeLessThanOrEqual(Math.ceil(stuck * 0.15));
    expect(squeezed, 'die meisten Blockaden liegen in Engstellen (dicht an einem harten Collider)').toBeGreaterThanOrEqual(Math.floor(blocked.length / 2));
    expect(freed, 'die Mehrzahl der Kontakte kommt mit Lenken wieder frei').toBeGreaterThan(stuck * 0.8);
    expect(freed + blocked.length).toBe(stuck);
  }, 120000);

  it('Vergleich (offener Befund ZH-R15): dasselbe Hindernis als harter Collider lässt das Fahrzeug frei – die Blockade ist eine Eigenschaft des weichen Stopps', () => {
    const hardRects = rectsOf(hard);
    let contacts = 0;
    let freedHard = 0;
    for (const [ti] of TEACHERS.entries()) {
      const b = map.figureBarriers![ti]!;
      const wallSet = createColliderSet([...hardRects, figureBarrierRects(map.figureBarriers!, 'fahrzeug')[ti]!]);
      for (let a = 0; a < 16; a++) {
        for (const offset of [-0.15, 0, 0.15]) {
          const ang = (a / 16) * Math.PI * 2;
          const v = createVehicle('h', b.x - Math.cos(ang) * 60, b.y - Math.sin(ang) * 60, ang + offset);
          if (vehicleOverlapsAny(v.x, v.y, v.heading, wallSet)) continue;
          let clear = true;
          for (let s = 0; s <= 30; s += 4) if (vehicleOverlapsAny(b.x - Math.cos(ang) * (60 - s), b.y - Math.sin(ang) * (60 - s), v.heading, hard)) clear = false;
          if (!clear) continue;
          let contact = false;
          for (let i = 0; i < 180; i++) if (stepVehicle(v, { throttle: 1, steer: 0, handbrake: false }, DT, wallSet, CAR)) contact = true;
          if (!contact) continue;
          contacts++;
          const snap = { x: v.x, y: v.y, heading: v.heading, speed: v.speed };
          let free = false;
          for (const steer of [0, -1, 1]) {
            Object.assign(v, snap);
            for (let i = 0; i < 600 && !free; i++) free = !stepVehicle(v, { throttle: 1, steer, handbrake: false }, DT, wallSet, CAR) && Math.hypot(v.x - b.x, v.y - b.y) > 60;
            if (free) break;
          }
          if (free) freedHard++;
        }
      }
    }
    expect(contacts).toBeGreaterThan(150);
    expect(freedHard, 'harter Collider: jeder Kontakt kommt über Rückprall und Lenken wieder frei').toBe(contacts);
  }, 120000);

  it('Negativkontrolle: die Freifahr-Messung erkennt ein freies Fahrzeug (Lenken vor dem Kontakt) und ein festgefahrenes (Frontalkontakt)', () => {
    const idx = TEACHERS.findIndex((t) => t.id === 'herr-komma');
    const s0 = setup(idx, 0, 90, 0)!;
    const early = run(s0.core, s0.v, s0.p, s0.barrier, 240, { action2Held: true, steer: -1 }); // lenkt von Anfang an weg
    const s1 = setup(idx, 0, 90, 0)!;
    const head = run(s1.core, s1.v, s1.p, s1.barrier, 240, { action2Held: true });
    expect(head[head.length - 1]).toMatchObject({ touch: true, speed: 0 });
    expect(head.slice(-60).some(isFree), 'nach dem Kontakt nie frei').toBe(false);
    expect(early.slice(-60).every((f) => f.gap > 0), 'Kontrolle: kein Kontakt bei frühem Ausweichen').toBe(true);
  });

  it('Engstelle Frau Kubik (Sperre nahe Wand): Kubik-Fall mit realen Inputs, schrittweise gültig; kein Durchrutschen in die Wand', () => {
    const idx = TEACHERS.findIndex((t) => t.id === 'frau-kubik');
    const core = new GameCore(loadRegistryZahlenheim());
    const p = core.providers[idx]!;
    const barrier = figureBarrierRects(core.map.figureBarriers!, 'fahrzeug')[idx]!;
    const v = core.vehicles[0]!;
    v.x = 3822.5; v.y = 1483.5; v.heading = (55 * Math.PI) / 180; v.speed = 260;
    core.mode = 'driving';
    core.activeVehicleId = v.id;
    for (const input of [{ action2Held: true, steer: -1 }, { action2Held: true, steer: 1 }, { action2Held: true }, { action1Held: true }] as Partial<typeof NO_INPUT>[]) {
      v.x = 3822.5; v.y = 1483.5; v.heading = (55 * Math.PI) / 180; v.speed = 260;
      const frames = run(core, v, p, barrier, 600, input);
      for (const [i, f] of frames.entries()) {
        expect(f.hardFree, `Schritt ${i}: harter Collider`).toBe(true);
        expect(f.gap, `Schritt ${i}: Sperre`).toBeGreaterThanOrEqual(-1e-6);
        expect(f.speed, `Schritt ${i}: höchstens der unveränderte harte Rückprall (−25 % von 260 px/s)`).toBeGreaterThanOrEqual(-0.25 * 260 - 1e-6);
      }
    }
  });

  it('Rückwärtsfahrt ist nur eine Eigenschaft der Physik-API: GameCore übergibt nie negatives Gas (kein Rückwärtsgang im Spiel)', () => {
    const s0 = setup(TEACHERS.findIndex((t) => t.id === 'herr-komma'), 0, 90, 0)!;
    let minSpeed = Infinity;
    for (const input of [{ action2Held: true }, { action1Held: true }, { action2Held: true, action1Held: true }, { axisY: 1, steer: 1 }] as Partial<typeof NO_INPUT>[]) {
      s0.v.speed = 0;
      for (let i = 0; i < 300; i++) {
        s0.core.step(DT, { ...NO_INPUT, ...input });
        minSpeed = Math.min(minSpeed, s0.v.speed);
      }
    }
    expect(minSpeed).toBeGreaterThanOrEqual(0);
    // Physik-API: mit negativem Gas fährt das Fahrzeug von der Sperre weg (Dokumentation der Eigenschaft, keine Spielmechanik)
    const { v } = setup(TEACHERS.findIndex((t) => t.id === 'herr-komma'), 0, 90, 0)!;
    const set = vehicleSoftColliders(map)!;
    for (let i = 0; i < 180; i++) stepVehicle(v, { throttle: 1, steer: 0, handbrake: false }, DT, hard, CAR, set);
    const x0 = v.x;
    for (let i = 0; i < 60; i++) stepVehicle(v, { throttle: -1, steer: 0, handbrake: false }, DT, hard, CAR, set);
    expect(v.x).toBeLessThan(x0);
  });
});
