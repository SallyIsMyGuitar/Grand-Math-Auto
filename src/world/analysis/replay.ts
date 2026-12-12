import { FIXED_STEP_SECONDS } from '../../config';
import { stepPlayer, createPlayer } from '../../entities/player';
import { CAR, createVehicle, stepVehicle, vehicleOverlapsAny, type VehicleState } from '../../entities/vehicle';
import type { Rect, Vec2 } from '../types';
import { vehicleHardColliders, vehicleSoftColliders, type WorldMap } from '../worldMap';

/**
 * Deterministische physikalische Replays (ZH-06). Sie rufen dieselben Schrittfunktionen auf wie `GameCore.step`
 * (`stepVehicle` mit dem Fahrzeugkanal, `stepPlayer` mit dem Fußgängerkanal) und belegen damit Verhalten der echten Physik
 * für **konkrete Steuerstrategien**. Ein erfolgreiches Replay zeigt: „Es gibt eine Fahrweise, die gelingt“. Ein
 * gescheitertes Replay zeigt nur: „Diese Strategien gelingen nicht“ – kein Beweis der Unmöglichkeit.
 */

export interface DriveCommand {
  /** Entspricht „P gehalten“ (Gas). */
  throttle: boolean;
  /** Entspricht „L gehalten“ (Bremse, hat Vorrang vor Gas). */
  brake: boolean;
  /** −1 … +1. */
  steer: number;
}

export type Controller = (v: Readonly<VehicleState>, step: number) => DriveCommand;

const wrap = (a: number): number => {
  let r = a;
  while (r > Math.PI) r -= 2 * Math.PI;
  while (r < -Math.PI) r += 2 * Math.PI;
  return r;
};

/** Verfolgungsregler: Lenkung proportional zum Winkelfehler, Tempo wird auf `speed` geregelt. */
export function pursuit(target: Vec2, speed: number): Controller {
  return (v) => {
    const err = wrap(Math.atan2(target.y - v.y, target.x - v.x) - v.heading);
    return { steer: Math.max(-1, Math.min(1, err * 3)), throttle: v.speed < speed, brake: v.speed > speed + 12 };
  };
}

export interface ReplayResult {
  steps: number;
  final: VehicleState;
  collisionSteps: number;
  /** Kleinster beobachteter Abstand des Fahrzeugmittelpunkts zum Zielrechteck (falls angegeben). */
  minDistanceToZone: number;
  /** Tiefste Eindringtiefe des Fahrzeugmittelpunkts in das Zielrechteck (0 = nie drin). */
  maxDepthInZone: number;
  /** Wurde der Haltepunkt erreicht (falls angegeben)? */
  reachedGoal: boolean;
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
}

export interface ReplayOptions {
  maxSteps: number;
  zone?: Rect;
  goal?: Vec2;
  goalRadius?: number;
}

const rectDistance = (r: Rect, x: number, y: number): number => {
  const dx = Math.max(r.x - x, 0, x - (r.x + r.w));
  const dy = Math.max(r.y - y, 0, y - (r.y + r.h));
  return Math.hypot(dx, dy);
};

/** Führt ein Fahrzeug mit dem Regler über maximal `maxSteps` feste Schritte durch den Fahrzeugkanal der Karte. */
export function runVehicleReplay(map: WorldMap, start: VehicleState, controller: Controller, opts: ReplayOptions): ReplayResult {
  const v: VehicleState = { ...start };
  let collisionSteps = 0;
  let minDist = Infinity;
  let depth = 0;
  let reached = false;
  const bounds = { minX: v.x, maxX: v.x, minY: v.y, maxY: v.y };
  let steps = 0;
  for (; steps < opts.maxSteps; steps++) {
    const c = controller(v, steps);
    if (stepVehicle(v, { throttle: c.throttle ? 1 : 0, steer: c.steer, handbrake: c.brake }, FIXED_STEP_SECONDS, vehicleHardColliders(map), CAR, vehicleSoftColliders(map))) collisionSteps++;
    bounds.minX = Math.min(bounds.minX, v.x);
    bounds.maxX = Math.max(bounds.maxX, v.x);
    bounds.minY = Math.min(bounds.minY, v.y);
    bounds.maxY = Math.max(bounds.maxY, v.y);
    if (opts.zone) {
      const d = rectDistance(opts.zone, v.x, v.y);
      minDist = Math.min(minDist, d);
      if (d === 0) {
        const z = opts.zone;
        depth = Math.max(depth, Math.min(v.x - z.x, z.x + z.w - v.x, v.y - z.y, z.y + z.h - v.y));
      }
    }
    if (opts.goal && Math.hypot(v.x - opts.goal.x, v.y - opts.goal.y) <= (opts.goalRadius ?? 24)) {
      reached = true;
      steps++;
      break;
    }
  }
  return { steps, final: v, collisionSteps, minDistanceToZone: minDist, maxDepthInZone: depth, reachedGoal: reached, bounds };
}

export interface RamReport {
  /** Gestartete (kollisionsfreie) Anläufe. */
  runs: number;
  /** Anläufe, bei denen der Fahrzeugmittelpunkt in die Zone gelangte. */
  intrusions: number;
  /** Anläufe, die sich der Zone bis auf Fahrzeuglänge näherten (Beleg, dass der Test die Sperre tatsächlich belastet). */
  approaches: number;
  maxDepth: number;
}

/**
 * Rammtest einer (autofreien) Zone: Anläufe aus `count` Richtungen auf einem Ring um die Zone, jeweils mit Zielpunkt Zonenmitte
 * bei Höchstgeschwindigkeit. Anläufe, deren Startpose belegt oder außerhalb der Karte ist, werden übersprungen.
 */
export function ramZone(map: WorldMap, zone: Rect, count = 16, ringDistance = 260, maxSteps = 480): RamReport {
  const cx = zone.x + zone.w / 2;
  const cy = zone.y + zone.h / 2;
  const radius = Math.hypot(zone.w, zone.h) / 2 + ringDistance;
  const report: RamReport = { runs: 0, intrusions: 0, approaches: 0, maxDepth: 0 };
  for (let i = 0; i < count; i++) {
    const a = (i / count) * 2 * Math.PI;
    const x = cx + Math.cos(a) * radius;
    const y = cy + Math.sin(a) * radius;
    const heading = Math.atan2(cy - y, cx - x);
    if (x < 32 || y < 32 || x > map.data.width - 32 || y > map.data.height - 32) continue;
    if (vehicleOverlapsAny(x, y, heading, map.vehicleColliders)) continue;
    const res = runVehicleReplay(map, createVehicle(`ram-${i}`, x, y, heading), pursuit({ x: cx, y: cy }, CAR.maxSpeed), { maxSteps, zone });
    report.runs++;
    if (res.maxDepthInZone > 0) report.intrusions++;
    if (res.minDistanceToZone <= CAR.length) report.approaches++;
    report.maxDepth = Math.max(report.maxDepth, res.maxDepthInZone);
  }
  return report;
}

export interface BoundaryReport {
  runs: number;
  /** Anläufe, bei denen der Mittelpunkt die Karte verließ. */
  escapes: number;
  playerEscapes: number;
}

/**
 * Weltgrenzen: Fahrzeug (Höchsttempo) und Spielfigur laufen aus mehreren Startpunkten auf Ziele weit außerhalb der Karte zu.
 * Der Mittelpunkt muss innerhalb von [0, Breite] × [0, Höhe] bleiben.
 */
export function ramBoundaries(map: WorldMap, starts: Vec2[], maxSteps = 900): BoundaryReport {
  const { width, height } = map.data;
  const out: Vec2[] = [
    { x: -2000, y: height / 2 }, { x: width + 2000, y: height / 2 }, { x: width / 2, y: -2000 }, { x: width / 2, y: height + 2000 },
    { x: -2000, y: -2000 }, { x: width + 2000, y: height + 2000 },
  ];
  const report: BoundaryReport = { runs: 0, escapes: 0, playerEscapes: 0 };
  const inside = (x: number, y: number): boolean => x >= 0 && y >= 0 && x <= width && y <= height;
  for (const s of starts) {
    for (const t of out) {
      const heading = Math.atan2(t.y - s.y, t.x - s.x);
      if (!vehicleOverlapsAny(s.x, s.y, heading, map.vehicleColliders)) {
        const r = runVehicleReplay(map, createVehicle('rand', s.x, s.y, heading), pursuit(t, CAR.maxSpeed), { maxSteps });
        report.runs++;
        if (!inside(r.bounds.minX, r.bounds.minY) || !inside(r.bounds.maxX, r.bounds.maxY)) report.escapes++;
      }
      const p = createPlayer(s.x, s.y);
      const len = Math.hypot(t.x - s.x, t.y - s.y);
      let escaped = false;
      for (let i = 0; i < maxSteps * 2; i++) {
        stepPlayer(p, (t.x - s.x) / len, (t.y - s.y) / len, FIXED_STEP_SECONDS, map.playerColliders);
        if (!inside(p.x, p.y)) escaped = true;
      }
      if (escaped) report.playerEscapes++;
    }
  }
  return report;
}

export interface TurnAroundResult {
  /** Wende ohne jeden Wandkontakt gelungen. */
  clean: boolean;
  /** Wende gelungen, aber mit Wandkontakten (Schaben/Anstoßen): physikalisch möglich, für Spieler unkomfortabel. */
  scraped: boolean;
  speedCap: number;
  /** Abstand der Umschaltung vor dem Wendepunkt (px). */
  switchOffset: number;
  steps: number;
  collisionSteps: number;
  /** Größte Kursabweichung gegenüber der Startrichtung (rad, 0 … π); ≈ π heißt: das Fahrzeug hat tatsächlich gewendet. */
  maxHeadingChange: number;
  /** Das Fahrzeug war mindestens einmal im Wendepunkt-Umkreis (20 px um `via`). */
  reachedVia: boolean;
  /** Anzahl der Schritte außerhalb des erlaubten Korridors (nur mit `corridor`, sonst 0). */
  outsideSteps: number;
  /** Umgebende Box aller Fahrzeugmittelpunkte der gewählten Fahrt. */
  pathBounds: { minX: number; maxX: number; minY: number; maxY: number };
}

/**
 * Wendeversuch in einer Sackgasse. Das Fahrzeug fährt (Verfolgungsregler, Tempolimit) auf den Wendepunkt `via` zu und folgt dann den Wegpunkten
 * `route` (letzter Punkt = Ausgang; Wegpunkt gilt bei 20 px als erreicht). Probiert werden Tempolimits × Umschaltabstände vor `via`. Ergebnis:
 *  - `clean`: mindestens eine Strategie erreicht den Ausgang ohne jeden Wandkontakt;
 *  - `scraped`: nur Strategien mit Wandkontakten gelingen.
 * Misserfolg ist **kein** Beweis der Unmöglichkeit, sondern „keine der probierten Fahrweisen gelingt“. Es gibt keinen Rückwärtsgang;
 * ein Rückprall bei frontalem Aufprall (Tempo × −0,25 laut Physik) ist nur Teil der vorhandenen Kollisionsbehandlung.
 */
export function turnAroundReplay(
  map: WorldMap,
  start: VehicleState,
  via: Vec2,
  route: Vec2[],
  opts: {
    exitRadius?: number;
    speedCaps?: number[];
    switchOffsets?: number[];
    maxSteps?: number;
    /** Mindest-Kursänderung (rad) gegenüber dem Start; ohne Angabe wird nur der Ausgang verlangt (alte Semantik). */
    minHeadingChange?: number;
    /** Erlaubter Fahrraum (z. B. Wendefläche und zugehörige Straße); jeder Schritt außerhalb wird gezählt und verwirft den Versuch. */
    corridor?: Rect[];
  } = {},
): TurnAroundResult {
  const exit = route[route.length - 1] ?? via;
  const exitRadius = opts.exitRadius ?? 24;
  const speedCaps = opts.speedCaps ?? [30, 40, 50, 60, 70, 85, 100];
  const offsets = opts.switchOffsets ?? [-24, -12, 0, 12, 24, 36];
  const maxSteps = opts.maxSteps ?? 1800;
  const minTurn = opts.minHeadingChange ?? 0;
  let best: TurnAroundResult = { clean: false, scraped: false, speedCap: 0, switchOffset: 0, steps: maxSteps, collisionSteps: Infinity, maxHeadingChange: 0, reachedVia: false, outsideSteps: 0, pathBounds: { minX: 0, maxX: 0, minY: 0, maxY: 0 } };
  for (const cap of speedCaps) {
    for (const off of offsets) {
      const dir = Math.atan2(via.y - start.y, via.x - start.x);
      const switchPoint = { x: via.x - Math.cos(dir) * off, y: via.y - Math.sin(dir) * off };
      const toVia = pursuit(via, cap);
      const legs = route.map((r) => pursuit(r, cap));
      let phase2 = false;
      let leg = 0;
      let maxTurn = 0;
      let viaSeen = false;
      let outside = 0;
      const controller: Controller = (v, step) => {
        maxTurn = Math.max(maxTurn, Math.abs(wrap(v.heading - start.heading)));
        if (Math.hypot(v.x - via.x, v.y - via.y) <= 20) viaSeen = true;
        if (opts.corridor && !opts.corridor.some((c) => v.x >= c.x && v.x <= c.x + c.w && v.y >= c.y && v.y <= c.y + c.h)) outside++;
        if (!phase2 && Math.hypot(v.x - switchPoint.x, v.y - switchPoint.y) <= 6) phase2 = true;
        if (!phase2) return toVia(v, step);
        const wp = route[leg]!;
        if (leg < route.length - 1 && Math.hypot(v.x - wp.x, v.y - wp.y) <= 20) leg++;
        return legs[leg]!(v, step);
      };
      const r = runVehicleReplay(map, start, controller, { maxSteps, goal: exit, goalRadius: exitRadius });
      if (!r.reachedGoal || maxTurn < minTurn || outside > 0) continue;
      const clean = r.collisionSteps === 0;
      const cand: TurnAroundResult = { clean, scraped: !clean, speedCap: cap, switchOffset: off, steps: r.steps, collisionSteps: r.collisionSteps, maxHeadingChange: maxTurn, reachedVia: viaSeen, outsideSteps: outside, pathBounds: r.bounds };
      if (clean) return cand;
      if (!best.scraped || cand.collisionSteps < best.collisionSteps) best = cand;
    }
  }
  return best;
}

export interface PathReplayResult {
  reachedEnd: boolean;
  collisionSteps: number;
  steps: number;
  /** Größte Kursabweichung gegenüber der Startrichtung (rad, 0 … π). */
  maxHeadingChange: number;
  /** Umgebende Box aller Fahrzeugmittelpunkte. */
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
  /** Pose nach jedem Schritt (Mittelpunkt und Kurs) für Geometrieprüfungen der Fahrt. */
  trace: { x: number; y: number; heading: number }[];
}

/**
 * Folgt einer geplanten Wegpunktkette (z. B. aus `planEscape`) mit Verfolgungsregler und konstantem Tempo in der echten Physik.
 * Dient dem Abgleich diskrete Planung ↔ Fahrphysik: gelingt das Replay ohne Kollision, ist die Bahn für diese Fahrweise bestätigt.
 */
export function followPath(map: WorldMap, start: VehicleState, path: { x: number; y: number }[], speed: number, maxSteps = 3000): PathReplayResult {
  let k = 1;
  const v: VehicleState = { ...start };
  let collisionSteps = 0;
  let steps = 0;
  let maxTurn = 0;
  const trace: { x: number; y: number; heading: number }[] = [];
  const bounds = { minX: v.x, maxX: v.x, minY: v.y, maxY: v.y };
  const last = path[path.length - 1];
  for (; steps < maxSteps && last; steps++) {
    while (k < path.length - 1 && Math.hypot(v.x - path[k]!.x, v.y - path[k]!.y) <= 9) k++;
    const look = path[Math.min(k, path.length - 1)]!;
    const err = wrap(Math.atan2(look.y - v.y, look.x - v.x) - v.heading);
    if (stepVehicle(v, { throttle: v.speed < speed ? 1 : 0, steer: Math.max(-1, Math.min(1, err * 3)), handbrake: v.speed > speed + 12 }, FIXED_STEP_SECONDS, vehicleHardColliders(map), CAR, vehicleSoftColliders(map))) collisionSteps++;
    maxTurn = Math.max(maxTurn, Math.abs(wrap(v.heading - start.heading)));
    trace.push({ x: v.x, y: v.y, heading: v.heading });
    bounds.minX = Math.min(bounds.minX, v.x);
    bounds.maxX = Math.max(bounds.maxX, v.x);
    bounds.minY = Math.min(bounds.minY, v.y);
    bounds.maxY = Math.max(bounds.maxY, v.y);
    if (k >= path.length - 1 && Math.hypot(v.x - last.x, v.y - last.y) <= 12) {
      steps++;
      return { reachedEnd: true, collisionSteps, steps, maxHeadingChange: maxTurn, bounds, trace };
    }
  }
  return { reachedEnd: false, collisionSteps, steps, maxHeadingChange: maxTurn, bounds, trace };
}
