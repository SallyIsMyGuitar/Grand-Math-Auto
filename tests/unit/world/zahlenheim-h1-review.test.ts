// ZH-24-Nachbesserung (ZH-R13 bis ZH-R15): gemischte harte/weiche Auflösung, Abnahmetests mit der tatsächlichen Registerkarte
// und Freifahren nach Sperrenkontakt mit echten GameCore-Spielinputs.
import { describe, expect, it } from 'vitest';
import { TEACHERS } from '../../../src/characters';
import { CAR, collisionCircleOffsets, createVehicle, stepVehicle, vehicleOverlapsAny, vehiclePenetrates, VEHICLE_PARAMS, type VehicleState } from '../../../src/entities/vehicle';
import { GameCore, NO_INPUT } from '../../../src/game/core';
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

  it('Voraussetzung: acht aktive Sperren, 497 harte Collider; die Sperre von Frau Kubik liegt bei (3800 | 1490)', () => {
    expect(rectsOf(soft)).toHaveLength(8);
    expect(rectsOf(hard)).toHaveLength(497);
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

  it('exakt neun Wendeflächen und genau 16 Fahrzeugspawns (F-1: plus Fahrrad und Traktor) in der Quelle und in der Registerkarte', () => {
    expect(spec.turnAreas ?? []).toHaveLength(9);
    expect(new Set((spec.turnAreas ?? []).map((t) => t.id)).size).toBe(9);
    expect(spec.vehicles ?? []).toHaveLength(16);
    expect(map.data.vehicles).toHaveLength(16);
    expect(map.data.vehicles.every((v) => !vehicleOverlapsAny(v.x, v.y, v.heading, map.vehicleColliders, VEHICLE_PARAMS[v.kind ?? 'kleinwagen']))).toBe(true);
  });

  it('wirksame Mengen: eine zusätzliche Wand muss in `vehicleHard` liegen, sonst ist sie für Physik und Replays wirkungslos', () => {
    const wallRect: Rect = { x: 900, y: 1700, w: 16, h: 216 }; // quer über die Westausfahrt (y = 1808)
    const eff = withHardWalls(map, [wallRect]);
    expect(rectsOf(vehicleHardColliders(eff))).toHaveLength(498); // 497 (seit VL-E2) + 1
    expect(rectsOf(vehicleSoftColliders(eff))).toHaveLength(8);
    expect(rectsOf(eff.vehicleColliders)).toHaveLength(506);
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
// Stand der Spielinputs: Gas (P), Bremse bzw. Rückwärtsgang (L; nach Stillstand und `REVERSE_HOLD_SECONDS` weiter gehalten), Aussteigen (E)
// und Lenken. Der Rückwärtsgang (EXT-01, ZD-30) nutzt die vorhandene Physik (`stepVehicle`, `throttle < 0`, `maxReverse`); `GameCore.driveInput`
// setzt ihn aus gehaltenem L. Die Messreihe unten weist nach, dass alle 203 Sperrenkontakte (darunter die 16 ohne Rückwärtsgang
// unlösbaren) mit realen Spielinputs lösbar sind; der Block ändert nichts an der Fahrzeugmechanik.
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

  /** Zwilling ohne weiche Sperren (nur harte Wände): derselbe Input, Zustand je Schritt vom Original übernommen (Zuordnung der Ursache). */
  const twins = new WeakMap<GameCore, GameCore>();
  function setup(index: number, angle: number, dist: number, offset: number): { core: GameCore; v: VehicleState; p: { x: number; y: number }; barrier: Rect } | null {
    const core = new GameCore(loadRegistryZahlenheim());
    const twin = new GameCore({ ...loadRegistryZahlenheim(), vehicleSoft: undefined });
    twin.mode = 'driving';
    twin.activeVehicleId = twin.vehicles[0]!.id;
    twins.set(core, twin);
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

  /** Phasenzähler: jede neue Phase beginnt mit vollständig losgelassenen Tasten (neue bewusste Betätigung, EXT-01). */
  const phaseKey = { n: 0 };
  function run(core: GameCore, v: VehicleState, p: { x: number; y: number }, barrier: Rect, frames: number, input: Partial<typeof NO_INPUT>): Frame[] {
    phaseKey.n++;
    const out: Frame[] = [];
    for (let i = 0; i < frames; i++) {
      // Zuordnung: Ein negatives Tempo ist nur dann zulässig, wenn derselbe Schritt ohne Sperren (nur harte Wand) es ebenfalls erzeugt.
      const twin = twins.get(core)!;
      const frame = { ...NO_INPUT, ...input, throttleReleaseCount: phaseKey.n, brakeReleaseCount: phaseKey.n };
      Object.assign(twin.vehicles[0]!, v);
      twin.step(DT, frame);
      const alone = { ...twin.vehicles[0]! };
      core.step(DT, frame);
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

  /**
   * Freifahr-Strategien mit realen Spielinputs (EXT-01): L gehalten (nach Stillstand Rückwärtsgang), dann P mit Lenkung.
   * Ein Eintrag ist eine Folge von Phasen [Schritte, Input]; jede Phase beginnt mit neu gedrückten Tasten.
   */
  type Phase = [number, Partial<typeof NO_INPUT>];
  const STRATEGIES: [string, Phase[]][] = [];
  for (const back of [60, 120]) {
    for (const steerBack of [0, -1, 1]) {
      for (const steerFwd of [-1, 1, 0]) {
        STRATEGIES.push([`rückwärts ${back} (${steerBack}), Gas (${steerFwd})`, [[back, { action1Held: true, steer: steerBack }], [300, { action2Held: true, steer: steerFwd }]]]);
      }
    }
  }
  /** Abstand zur Sperre (px), bis zu dem Kontakt-, Tempo- und Gültigkeitsprüfungen der Sperre zugerechnet werden. */
  const NEAR = 30;
  const isFree = (f: Frame): boolean => !f.touch && f.dist > 60;

  /** Prüft Durchdringung (Sperre und harter Collider) und Rückprall; L-Phasen dürfen bewusst rückwärts fahren (EXT-01). */
  function checkFrames(frames: Frame[], lPhase: boolean, prevSpeed: number, label: string): void {
    let prev = prevSpeed;
    for (const f of frames) {
      expect(f.gap, `${label}: Durchdringung der Sperre`).toBeGreaterThanOrEqual(-1e-6);
      if (f.gap <= NEAR) {
        // Kein Rückprall durch die Sperre: ohne L darf die Geschwindigkeit nicht unter den Wert von vor dem Schritt sinken, soweit negativ
        if (!lPhase && !f.hardOnlyNegative) expect(f.speed, `${label}: Rückprall`).toBeGreaterThanOrEqual(Math.min(prev, 0) - 1e-9);
        if (!f.hardOnlyPenetrates) expect(f.hardFree, `${label}: harter Collider`).toBe(true);
      }
      prev = f.speed;
    }
  }

  it('schrittweise: Anfahrt (215 seit VL-E1, vorher 230) und Freifahren mit L/P und Lenkung aller acht Lehrkräfte – alle Kontakte lösbar, keine Durchdringung, kein Rückprall', () => {
    let scenarios = 0;
    let stuck = 0;
    let freed = 0;
    const blocked: string[] = [];
    let squeezed = 0;
    let usedReverse = 0;
    for (const [ti, t] of TEACHERS.entries()) {
      for (let a = 0; a < 16; a++) {
        for (const offset of [-0.15, 0, 0.15]) {
          const s0 = setup(ti, (a / 16) * Math.PI * 2, 60, offset);
          if (!s0) continue;
          scenarios++;
          const { core, v, p, barrier } = s0;
          const approach = run(core, v, p, barrier, 180, { action2Held: true });
          checkFrames(approach, false, 0, `${t.id} a${a} Anfahrt`);
          if (!(approach[approach.length - 1]!.touch && v.speed === 0)) continue; // Streifen: bereits vorbeigefahren
          stuck++;
          const snap = { x: v.x, y: v.y, heading: v.heading };
          if (vehicleOverlapsAny(snap.x, snap.y, snap.heading, vehicleHardColliders(core.map), { ...CAR, width: CAR.width + 16 })) squeezed++;
          let ok = false;
          for (const [name, phases] of STRATEGIES) {
            v.x = snap.x; v.y = snap.y; v.heading = snap.heading; v.speed = 0;
            let prev = 0;
            let free = false;
            let minSpeed = 0;
            for (const [n, input] of phases) {
              const frames = run(core, v, p, barrier, n, input);
              checkFrames(frames, input.action1Held === true, prev, `${t.id} a${a} o${offset} ${name}`);
              prev = frames[frames.length - 1]!.speed;
              minSpeed = Math.min(minSpeed, ...frames.map((f) => f.speed));
              if (frames.some(isFree)) free = true;
            }
            if (minSpeed < 0) usedReverse++;
            if (free) { ok = true; break; }
          }
          if (ok) freed++;
          else blocked.push(`${t.id} a${a} o${offset}`);
        }
      }
    }
    // LW-5 (16.12.2026): Trainingsfeld samt Zaun entfernt; um Frau Zufall (Sportbereich) sind dadurch mehr Anfahrten möglich.
    // VL-E1 (17.12.2026): Frau Maß steht auf dem engeren Bauernhof; dort sind weniger Anfahrten möglich.
    expect(scenarios, 'Messreihe: 215 Anfahrten (vor VL-E1: 230, vor LW-5: 223)').toBe(215);
    expect(stuck, 'tatsächliche Sperrenkontakte (vor EXT-01: 203; seit LW-5: 210; seit VL-E1: 199)').toBe(199);
    expect(blocked, 'ZH-R15: alle Kontakte (auch die 16 bisher blockierten) sind mit realen Spielinputs lösbar').toEqual([]);
    expect(freed).toBe(stuck);
    expect(squeezed, 'die Messreihe enthält die Engstellen (dicht an einem harten Collider)').toBeGreaterThanOrEqual(10);
    expect(usedReverse, 'der Rückwärtsgang wird tatsächlich gebraucht und genutzt').toBeGreaterThan(0);
  }, 300000);

  it('die bisher blockierten Szenarien (ZH-R15 vor EXT-01; 16, seit LW-5 15) sind mit dem Rückwärtsgang lösbar; ohne Rückwärtsgang (nur P und Lenken) bleiben sie blockiert', () => {
    const forwardOnly: Phase[][] = [-1, 0, 1].map((st) => [[600, { action2Held: true, steer: st }] as Phase]);
    let blockedBefore = 0;
    let solvedNow = 0;
    for (const [ti] of TEACHERS.entries()) {
      for (let a = 0; a < 16; a++) {
        for (const offset of [-0.15, 0, 0.15]) {
          const s0 = setup(ti, (a / 16) * Math.PI * 2, 60, offset);
          if (!s0) continue;
          const { core, v, p, barrier } = s0;
          const approach = run(core, v, p, barrier, 180, { action2Held: true });
          if (!(approach[approach.length - 1]!.touch && v.speed === 0)) continue;
          const snap = { x: v.x, y: v.y, heading: v.heading };
          const tryPhases = (phases: Phase[]): boolean => {
            v.x = snap.x; v.y = snap.y; v.heading = snap.heading; v.speed = 0;
            let free = false;
            for (const [n, input] of phases) if (run(core, v, p, barrier, n, input).some(isFree)) free = true;
            return free;
          };
          if (forwardOnly.some(tryPhases)) continue; // damals (ohne Rückwärtsgang) bereits lösbar
          blockedBefore++;
          if (STRATEGIES.some(([, ph]) => tryPhases(ph))) solvedNow++;
        }
      }
    }
    // LW-5: mit dem entfernten Trainingsfeldzaun entfällt eines der damals blockierten Szenarien (16 → 15).
    expect(blockedBefore, 'die (seit LW-5) 15 blockierten Szenarien der Messung vor EXT-01').toBe(15);
    expect(solvedNow, 'alle 15 sind mit dem Rückwärtsgang lösbar').toBe(15);
  }, 300000);

  it('Vergleich: dasselbe Hindernis als harter Collider lässt das Fahrzeug frei (Rückprall); der weiche Stopp braucht dafür den Rückwärtsgang (EXT-01)', () => {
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
    // Negativkontrolle zur Messung: ohne L (nur P und Lenken) bleibt dieser Kontakt festgefahren; erst L (Rückwärts) löst ihn
    const tail = run(s1.core, s1.v, s1.p, s1.barrier, 600, { action2Held: true });
    expect(tail.some(isFree), 'nur P (geradeaus): kein Freifahren aus dem Frontalkontakt').toBe(false);
    const back = run(s1.core, s1.v, s1.p, s1.barrier, 150, { action1Held: true });
    expect(back.some(isFree), 'L gehalten: Rückwärtsgang führt frei').toBe(true);
    expect(early.slice(-60).every((f) => f.gap > 0), 'Kontrolle: kein Kontakt bei frühem Ausweichen').toBe(true);
  });

  it('Engstelle Frau Kubik (Sperre nahe Wand): Kubik-Fall mit realen Inputs, schrittweise gültig; kein Durchrutschen in die Wand', () => {
    const idx = TEACHERS.findIndex((t) => t.id === 'frau-kubik');
    const core = new GameCore(loadRegistryZahlenheim());
    const twin = new GameCore({ ...loadRegistryZahlenheim(), vehicleSoft: undefined });
    twin.mode = 'driving';
    twin.activeVehicleId = twin.vehicles[0]!.id;
    twins.set(core, twin);
    const p = core.providers[idx]!;
    const barrier = figureBarrierRects(core.map.figureBarriers!, 'fahrzeug')[idx]!;
    const v = core.vehicles[0]!;
    v.x = 3822.5; v.y = 1483.5; v.heading = (55 * Math.PI) / 180; v.speed = 260;
    core.mode = 'driving';
    core.activeVehicleId = v.id;
    for (const input of [{ action2Held: true, steer: -1 }, { action2Held: true, steer: 1 }, { action2Held: true }, { action1Held: true }, { action1Held: true, steer: -1 }] as Partial<typeof NO_INPUT>[]) {
      v.x = 3822.5; v.y = 1483.5; v.heading = (55 * Math.PI) / 180; v.speed = 260;
      const frames = run(core, v, p, barrier, 600, input);
      for (const [i, f] of frames.entries()) {
        expect(f.hardFree, `Schritt ${i}: harter Collider`).toBe(true);
        expect(f.gap, `Schritt ${i}: Sperre`).toBeGreaterThanOrEqual(-1e-6);
        const lim = input.action1Held ? Math.max(0.25 * 260, CAR.maxReverse) : 0.25 * 260;
        expect(f.speed, `Schritt ${i}: höchstens der unveränderte harte Rückprall (−25 % von 260 px/s) bzw. maxReverse`).toBeGreaterThanOrEqual(-lim - 1e-6);
      }
    }
  });

  it('EXT-01: Rückwärtsfahrt aus dem Sperrenkontakt über GameCore-Input: begrenzt auf maxReverse, ohne Durchdringung; P allein erzeugt nie negatives Tempo', () => {
    const idx = TEACHERS.findIndex((t) => t.id === 'herr-komma');
    const s0 = setup(idx, 0, 90, 0)!;
    run(s0.core, s0.v, s0.p, s0.barrier, 240, { action2Held: true });
    expect(s0.v.speed).toBe(0);
    let minP = Infinity;
    for (const input of [{ action2Held: true }, { action2Held: true, action1Held: true }, { axisY: 1, steer: 1 }] as Partial<typeof NO_INPUT>[]) {
      for (const f of run(s0.core, s0.v, s0.p, s0.barrier, 200, input)) minP = Math.min(minP, f.speed);
    }
    expect(minP, 'P (auch mit L zusammen) und Joystick-Lenken erzeugen kein negatives Tempo').toBeGreaterThanOrEqual(0);
    const x0 = s0.v.x;
    const frames = run(s0.core, s0.v, s0.p, s0.barrier, 120, { action1Held: true });
    expect(s0.v.x).toBeLessThan(x0);
    expect(Math.min(...frames.map((f) => f.speed))).toBeGreaterThanOrEqual(-CAR.maxReverse - 1e-9);
    for (const f of frames) expect(f.gap).toBeGreaterThanOrEqual(-1e-6);
  });
});
