import { CAR } from '../entities/vehicle';
import { createRandom, type RandomSource } from '../math/random';
import type { Rect } from '../world/types';
import {
  STRAIGHT_BONUS,
  TRAFFIC_ACCEL,
  TRAFFIC_BRAKE,
  TRAFFIC_CAR_COUNT,
  TRAFFIC_CLASS_WEIGHT,
  TRAFFIC_DEADLOCK_AFTER,
  TRAFFIC_GAP,
  TRAFFIC_GHOST_FOR,
  TRAFFIC_HARD_BRAKE,
  TRAFFIC_SPAWN_SPACING,
  TRAFFIC_SPEED,
  TRAFFIC_TURN_SPEED,
  TRAFFIC_UTURN_AFTER,
} from './config';
import { findSignals, signalColors, type Axis, type Signal, type SignalColor } from './signals';
import { ROAD_RANK, makePath, pointAt, type Connector, type Lane, type LaneGraph, type PathGeom } from './laneGraph';

/**
 * Automatischer Straßenverkehr (LW-1, Z15–Z20). Kinematisches Modell: Verkehrsfahrzeuge folgen den Bahnen des
 * Fahrspurgraphen mit einer Längsregelung (Wunschgeschwindigkeit, Abstand zum Hindernis). Es gibt keine Fahrphysik,
 * keine Schäden und keine Verletzungen: Fahrzeuge halten vor Hindernissen und warten (Z18, Z20).
 *
 * Kreuzungen (vereinfachte Vorfahrt, Z17): Ein Kreuzungsbereich (eng beieinanderliegende Knoten bilden eine Gruppe) wird
 * jeweils für eine Zufahrt freigegeben. Wartende Zufahrten werden nach Straßenrang (Hauptstraße vor Nebenstraße), dann
 * nach Wartezeit, dann nach Kennung bedient. Ein Fahrzeug fährt nur ein, wenn hinter der Kreuzung Platz ist.
 *
 * Reine Logik ohne Phaser, deterministisch bei gleichem Seed und gleicher Eingabe.
 */

/** Kreisförmiges Hindernis (Spielfigur, Fahrzeuge der Spielfigur, Lehrkräfte, später Fußgänger). */
export interface TrafficObstacle {
  x: number;
  y: number;
  r: number;
  /** Hindernis der Spielfigur oder ein abgestelltes Fahrzeug: nach längerer Blockade wendet das Verkehrsfahrzeug. */
  kind: 'player' | 'static';
}

type PathRef = { kind: 'lane'; index: number } | { kind: 'connector'; index: number } | { kind: 'uturn'; geom: PathGeom; toLane: number; toS: number };

export interface TrafficCar {
  readonly id: string;
  /** Lackvariante (Index für die Darstellung). */
  readonly look: number;
  x: number;
  y: number;
  heading: number;
  speed: number;
  /** Aktuelle Bahn und folgende Bahnen (mindestens drei vorausgeplant). */
  route: PathRef[];
  /** Bogenlänge auf `route[0]`. */
  s: number;
  /** Sekunden im Stillstand vor einem Hindernis (getrennt nach Ursache). */
  blockedByPlayer: number;
  blockedByTraffic: number;
  /** Restzeit, in der andere Verkehrsfahrzeuge ignoriert werden (Sicherheitsventil). */
  ghost: number;
  /** Freigegebene Kreuzungsgruppe und Zufahrt. */
  holding: number | null;
  /** Seit wann (Sekunden Spielzeit) das Fahrzeug an der Haltelinie wartet. */
  waitingSince: number | null;
}

const HALF_LEN = CAR.length / 2;
const HALF_W = CAR.width / 2;
/** Kreise der Fahrzeugform (wie `collisionCircleOffsets`). */
const BODY_OFFSETS = [-(HALF_LEN - HALF_W), 0, HALF_LEN - HALF_W];
const SCAN_STEP = 6;
/** Knoten, deren Kreuzungsbereiche über eine Spur kürzer als dieser Wert verbunden sind, bilden eine Gruppe. */
const GROUP_LINK = 2 * CAR.length;
/** Ab dieser Wartezeit (s) an einer Haltelinie hat eine Zufahrt Vorrang vor dem Straßenrang. */
const LONG_WAIT = 8;

export class TrafficSim {
  readonly cars: TrafficCar[] = [];
  /** Kreuzungsgruppe je Knoten. */
  readonly nodeGroup: number[];
  /** Gruppe benötigt eine Freigabe (mindestens ein Knoten mit drei oder mehr Armen). */
  readonly groupControlled: boolean[];
  /** Freigabe je Gruppe: Zufahrtsspur, die einfahren darf (null = frei). */
  readonly groupHolder: (number | null)[];
  /** Ampeln (LW-2). */
  readonly signals: Signal[];
  /** Ampelgeregelte Zufahrten: Spur → Ampel und Achse der Zufahrt. */
  readonly gates = new Map<number, { signal: Signal; axis: Axis }>();
  private readonly rng: RandomSource;
  private time = 0;

  constructor(readonly graph: LaneGraph, seed = 'zahlenheim-verkehr', count = TRAFFIC_CAR_COUNT) {
    this.rng = createRandom(seed);
    ({ group: this.nodeGroup, controlled: this.groupControlled } = groupNodes(graph));
    this.groupHolder = this.groupControlled.map(() => null);
    this.signals = findSignals(graph);
    for (const sig of this.signals) {
      const group = this.nodeGroup[sig.node]!;
      for (const l of graph.lanes) {
        if (this.isInternal(l) || this.nodeGroup[l.toNode] !== group || !sig.roads.includes(l.roadId)) continue;
        this.gates.set(l.index, { signal: sig, axis: l.dir.x !== 0 ? 'h' : 'v' });
      }
    }
    this.spawn(count);
  }

  /** Spielzeit der Simulation in Sekunden. */
  get clock(): number {
    return this.time;
  }

  /** Farbe der Ampel für eine geregelte Zufahrt (null = keine Ampel). */
  gateColor(lane: number): SignalColor | null {
    const g = this.gates.get(lane);
    return g ? signalColors(g.signal, this.time)[g.axis] : null;
  }

  /**
   * Signalgeber für die Darstellung: je geregelter Zufahrt einer am rechten Fahrbahnrand vor der Haltelinie, mit Fahrtrichtung
   * der Zufahrt und aktueller Farbe.
   */
  signalHeads(): { lane: number; x: number; y: number; dir: { x: number; y: number }; color: SignalColor }[] {
    const out: { lane: number; x: number; y: number; dir: { x: number; y: number }; color: SignalColor }[] = [];
    for (const [index] of this.gates) {
      const lane = this.graph.lanes[index]!;
      const end = lane.pts[lane.pts.length - 1]!;
      // Rechte Seite in Bildschirmkoordinaten: (−dy, dx). Von der Spur (¼ Breite) bis knapp hinter den Fahrbahnrand.
      // 14 px vor der Haltelinie, damit der Geber nicht auf der Eckausstattung (Laternen) liegt.
      const side = lane.halfWidth / 2 + 6;
      const back = 14;
      out.push({ lane: index, x: end.x - lane.dir.y * side - lane.dir.x * back, y: end.y + lane.dir.x * side - lane.dir.y * back, dir: lane.dir, color: this.gateColor(index)! });
    }
    return out;
  }

  /** Spuren, deren beide Enden in derselben Kreuzungsgruppe liegen (Verbindungsstücke innerhalb einer Kreuzung). */
  isInternal(lane: Lane): boolean {
    return this.nodeGroup[lane.fromNode] === this.nodeGroup[lane.toNode] && !this.graph.nodes[lane.fromNode]!.deadEnd;
  }

  private geom(ref: PathRef): PathGeom {
    if (ref.kind === 'lane') return this.graph.lanes[ref.index]!;
    if (ref.kind === 'connector') return this.graph.connectors[ref.index]!;
    return ref.geom;
  }

  private spawn(count: number): void {
    const lanes = this.graph.lanes.filter((l) => !this.isInternal(l) && l.length >= CAR.length + 8);
    const weightOf = (l: Lane): number => TRAFFIC_CLASS_WEIGHT[l.roadClass] * l.length;
    const used = new Map<number, number[]>();
    let attempts = 0;
    while (this.cars.length < count && attempts < count * 50) {
      attempts++;
      const lane = weightedPick(this.rng, lanes, weightOf);
      if (!lane) break;
      const s = HALF_LEN + this.rng.int(0, Math.max(0, Math.floor(lane.length - CAR.length)));
      const taken = used.get(lane.index) ?? [];
      if (taken.some((t) => Math.abs(t - s) < TRAFFIC_SPAWN_SPACING)) continue;
      taken.push(s);
      used.set(lane.index, taken);
      const p = pointAt(lane, s);
      const i = this.cars.length;
      const car: TrafficCar = {
        id: `verkehr-${String(i + 1).padStart(2, '0')}`, look: i, x: p.x, y: p.y, heading: p.heading, speed: 0,
        route: [{ kind: 'lane', index: lane.index }], s, blockedByPlayer: 0, blockedByTraffic: 0, ghost: 0, holding: null, waitingSince: null,
      };
      this.planAhead(car);
      this.cars.push(car);
    }
  }

  /** Ergänzt die Route um zufällig gewählte, nach Straßenklasse gewichtete Abzweigungen. */
  private planAhead(car: TrafficCar): void {
    while (car.route.length < 4) {
      const last = car.route[car.route.length - 1]!;
      if (last.kind === 'lane') {
        const options = this.graph.outgoing[last.index]!.map((c) => this.graph.connectors[c]!);
        const pick = weightedPick(this.rng, options, (c) => {
          const to = this.graph.lanes[c.toLane]!;
          return TRAFFIC_CLASS_WEIGHT[to.roadClass] * (c.turn === 'straight' ? STRAIGHT_BONUS : 1) + (c.turn === 'uturn' ? 1 : 0);
        });
        if (!pick) return;
        car.route.push({ kind: 'connector', index: pick.index });
      } else {
        const toLane = last.kind === 'connector' ? this.graph.connectors[last.index]!.toLane : last.toLane;
        car.route.push({ kind: 'lane', index: toLane });
      }
    }
  }

  /** Achsenparallele Hüllrechtecke der Verkehrsfahrzeuge (weiche Sperren für das gesteuerte Fahrzeug, Z20). */
  carRects(): Rect[] {
    return this.cars.map((c) => {
      const cos = Math.abs(Math.cos(c.heading));
      const sin = Math.abs(Math.sin(c.heading));
      const hw = HALF_LEN * cos + HALF_W * sin;
      const hh = HALF_LEN * sin + HALF_W * cos;
      return { x: c.x - hw, y: c.y - hh, w: 2 * hw, h: 2 * hh };
    });
  }

  /** Kreise der Fahrzeugformen aller Verkehrsfahrzeuge (Spielfigur zu Fuß wird herausgeschoben). */
  bodyCircles(): { x: number; y: number; r: number }[] {
    const out: { x: number; y: number; r: number }[] = [];
    for (const c of this.cars) {
      const cos = Math.cos(c.heading);
      const sin = Math.sin(c.heading);
      for (const o of BODY_OFFSETS) out.push({ x: c.x + cos * o, y: c.y + sin * o, r: HALF_W });
    }
    return out;
  }

  step(dt: number, obstacles: readonly TrafficObstacle[]): void {
    this.time += dt;
    this.releaseGroups();
    const requests: { car: TrafficCar; group: number; entry: number; rank: number }[] = [];
    // Phase 1: Freiraum und Wunschgeschwindigkeit (auf Grundlage der Positionen zu Beginn des Schritts).
    const plans = this.cars.map((car) => {
      const scan = this.scanAhead(car, obstacles);
      const stop = this.junctionStop(car);
      if (stop && stop.request) requests.push({ car, group: stop.group, entry: stop.entry, rank: stop.rank });
      return { scan, stop };
    });
    this.grant(requests);
    // Phase 2: Bewegung.
    this.cars.forEach((car, i) => {
      const { scan } = plans[i]!;
      const stopNow = this.junctionStop(car);
      let free = scan.free;
      if (stopNow && !stopNow.granted) free = Math.min(free, stopNow.distance);
      const limit = this.speedLimit(car);
      const brakeTarget = Math.sqrt(2 * TRAFFIC_BRAKE * Math.max(0, free - TRAFFIC_GAP));
      const target = Math.min(limit, brakeTarget);
      if (target > car.speed) car.speed = Math.min(target, car.speed + TRAFFIC_ACCEL * dt);
      else car.speed = Math.max(target, car.speed - TRAFFIC_HARD_BRAKE * dt);
      // Schleichfahrt vermeiden: knapp vor der Haltelinie bzw. dem Hindernis steht das Fahrzeug.
      if (free <= TRAFFIC_GAP + 2) car.speed = 0;
      this.advance(car, car.speed * dt);
      car.ghost = Math.max(0, car.ghost - dt);
      if (car.speed === 0 && scan.cause === 'traffic') car.blockedByTraffic += dt;
      else car.blockedByTraffic = 0;
      if (car.speed === 0 && scan.cause === 'player') car.blockedByPlayer += dt;
      else car.blockedByPlayer = 0;
      // Sicherheitsventil nur bei echter gegenseitiger Blockade (Kreis in der Blockadekette), nie bei einer Warteschlange.
      if (car.blockedByTraffic >= TRAFFIC_DEADLOCK_AFTER && inBlockCycle(car, plans.map((p) => p.scan), this.cars)) {
        car.ghost = TRAFFIC_GHOST_FOR;
        car.blockedByTraffic = 0;
      }
      if (car.blockedByPlayer >= TRAFFIC_UTURN_AFTER) this.tryUturn(car);
    });
  }

  /** Wunschgeschwindigkeit der aktuellen und der nächsten Bahn (rechtzeitig vor Kurven bremsen). */
  private speedLimit(car: TrafficCar): number {
    const here = this.refLimit(car.route[0]!);
    const next = car.route[1];
    if (!next) return here;
    const remaining = this.geom(car.route[0]!).length - car.s;
    const nextLimit = this.refLimit(next);
    const approach = Math.sqrt(nextLimit * nextLimit + 2 * TRAFFIC_BRAKE * Math.max(0, remaining - 4));
    return Math.min(here, approach);
  }

  private refLimit(ref: PathRef): number {
    if (ref.kind === 'lane') return TRAFFIC_SPEED[this.graph.lanes[ref.index]!.roadClass];
    if (ref.kind === 'uturn') return TRAFFIC_TURN_SPEED.uturn;
    const c = this.graph.connectors[ref.index]!;
    return Math.min(TRAFFIC_TURN_SPEED[c.turn], TRAFFIC_SPEED[this.graph.lanes[c.toLane]!.roadClass]);
  }

  /** Bewegt das Fahrzeug entlang der Route und aktualisiert Pose und Planung. */
  private advance(car: TrafficCar, ds: number): void {
    car.s += ds;
    for (;;) {
      const g = this.geom(car.route[0]!);
      if (car.s < g.length || car.route.length < 2) break;
      car.s -= g.length;
      const done = car.route.shift()!;
      if (done.kind === 'uturn') car.s += done.toS;
      this.planAhead(car);
    }
    const p = pointAt(this.geom(car.route[0]!), car.s);
    car.x = p.x;
    car.y = p.y;
    if (this.geom(car.route[0]!).length > 0) car.heading = p.heading;
  }

  /**
   * Haltelinie vor der nächsten Kreuzungsgruppe. Liefert den Abstand der Fahrzeugfront zur Haltelinie und ob die
   * Gruppe für die Zufahrt des Fahrzeugs freigegeben ist.
   */
  private junctionStop(car: TrafficCar): { group: number; entry: number; distance: number; granted: boolean; request: boolean; rank: number } | null {
    const cur = car.route[0]!;
    if (cur.kind !== 'lane') return null;
    const lane = this.graph.lanes[cur.index]!;
    if (this.isInternal(lane)) return null;
    const group = this.nodeGroup[lane.toNode]!;
    if (!this.groupControlled[group]) return null;
    const distance = lane.length - car.s - HALF_LEN;
    const granted = car.holding === group;
    // Anmeldung erst in Haltelinien-Nähe (Bremsweg plus Reserve).
    const request = !granted && distance <= (car.speed * car.speed) / (2 * TRAFFIC_BRAKE) + 40;
    return { group, entry: lane.index, distance, granted, request, rank: ROAD_RANK[lane.roadClass] };
  }

  /** Vergibt freie Kreuzungsgruppen (Rang, Wartezeit, Kennung) und gibt Nachfolgern derselben Zufahrt frei. */
  private grant(requests: { car: TrafficCar; group: number; entry: number; rank: number }[]): void {
    for (const r of requests) if (r.car.waitingSince === null) r.car.waitingSince = this.time;
    // Lange Wartende rücken vor (keine dauerhafte Benachteiligung der Nebenstraßen).
    const eff = (r: { car: TrafficCar; rank: number }): number => r.rank + (this.time - r.car.waitingSince! > LONG_WAIT ? 10 : 0);
    requests.sort((a, b) => eff(b) - eff(a) || a.car.waitingSince! - b.car.waitingSince! || (a.car.id < b.car.id ? -1 : 1));
    for (const r of requests) {
      const holder = this.groupHolder[r.group];
      if (holder !== null && holder !== r.entry) continue;
      // Ampel (LW-2): Einfahrt nur bei Grün.
      const color = this.gateColor(r.entry);
      if (color !== null && color !== 'green') continue;
      if (!this.exitClear(r.car)) continue;
      this.groupHolder[r.group] = r.entry;
      r.car.holding = r.group;
      r.car.waitingSince = null;
    }
  }

  /** Gibt Gruppen frei, in denen kein Fahrzeug mehr eine Freigabe hält. */
  private releaseGroups(): void {
    for (const car of this.cars) {
      if (car.holding === null) continue;
      const cur = car.route[0]!;
      // Freigabe endet, wenn das Fahrzeug die Gruppe auf einer äußeren Spur vollständig verlassen hat.
      if (cur.kind === 'lane') {
        const lane = this.graph.lanes[cur.index]!;
        const inGroupLane = this.isInternal(lane) || this.nodeGroup[lane.toNode] === car.holding;
        const leftGroup = !this.isInternal(lane) && this.nodeGroup[lane.fromNode] === car.holding && car.s > CAR.length;
        if (leftGroup || (!inGroupLane && this.nodeGroup[lane.fromNode] !== car.holding)) car.holding = null;
      } else if (cur.kind === 'uturn') car.holding = null;
    }
    for (let g = 0; g < this.groupHolder.length; g++) {
      if (this.groupHolder[g] === null) continue;
      if (!this.cars.some((c) => c.holding === g)) this.groupHolder[g] = null;
    }
  }

  /** Ist hinter der Kreuzungsgruppe auf der Route Platz für ein Fahrzeug („Kreuzung nicht blockieren“)? */
  private exitClear(car: TrafficCar): boolean {
    // Erste äußere Spur nach der Gruppe.
    let k = 1;
    while (k < car.route.length) {
      const ref = car.route[k]!;
      if (ref.kind === 'lane' && !this.isInternal(this.graph.lanes[ref.index]!)) break;
      k++;
    }
    const ref = car.route[k];
    if (!ref || ref.kind !== 'lane') return true;
    const lane = this.graph.lanes[ref.index]!;
    const need = CAR.length + TRAFFIC_GAP + HALF_LEN;
    for (const other of this.cars) {
      if (other === car) continue;
      const o = other.route[0]!;
      if (o.kind === 'lane' && o.index === lane.index && other.s - HALF_LEN < need) return false;
      // Fahrzeug, das gerade in dieselbe Ausfahrt abbiegt (Verbinder mit gleichem Ziel).
      if (o.kind === 'connector' && this.graph.connectors[o.index]!.toLane === lane.index && other !== car) return false;
    }
    return true;
  }

  /**
   * Freier Weg vor dem Fahrzeug entlang der Route (Abstand der Front zum ersten Hindernis), begrenzt auf den Bremsweg plus
   * Reserve. Hindernisse: andere Verkehrsfahrzeuge (außer im Sicherheitsventil) und die übergebenen Hindernisse.
   */
  scanAhead(car: TrafficCar, obstacles: readonly TrafficObstacle[]): ScanResult {
    const look = 24 + (car.speed * car.speed) / (2 * TRAFFIC_BRAKE) + TRAFFIC_GAP + 40;
    const reach = look + HALF_LEN + 30;
    const near = this.cars.filter((o) => o !== car && Math.abs(o.x - car.x) < reach + HALF_LEN && Math.abs(o.y - car.y) < reach + HALF_LEN);
    const nearObs = obstacles.filter((o) => Math.abs(o.x - car.x) < reach + o.r && Math.abs(o.y - car.y) < reach + o.r);
    const circles: { x: number; y: number; r: number; cause: 'traffic' | 'player'; by: TrafficCar | null }[] = [];
    if (car.ghost <= 0) {
      for (const o of near) {
        const cos = Math.cos(o.heading);
        const sin = Math.sin(o.heading);
        for (const off of BODY_OFFSETS) circles.push({ x: o.x + cos * off, y: o.y + sin * off, r: HALF_W, cause: 'traffic', by: o });
      }
    }
    for (const o of nearObs) circles.push({ x: o.x, y: o.y, r: o.r, cause: 'player', by: null });
    if (circles.length === 0) return { free: Infinity, cause: 'none', by: null };
    // Abtastung entlang der Route ab der Fahrzeugfront.
    let refIdx = 0;
    let s = car.s + HALF_LEN;
    let travelled = 0;
    while (travelled <= look) {
      let g = this.geom(car.route[refIdx]!);
      while (s > g.length && refIdx + 1 < car.route.length) {
        s -= g.length;
        refIdx++;
        g = this.geom(car.route[refIdx]!);
      }
      if (s > g.length) break;
      const p = pointAt(g, s);
      for (const c of circles) {
        const lim = c.r + HALF_W - 2;
        if ((p.x - c.x) ** 2 + (p.y - c.y) ** 2 < lim * lim) return { free: travelled, cause: c.cause, by: c.by };
      }
      s += SCAN_STEP;
      travelled += SCAN_STEP;
    }
    return { free: Infinity, cause: 'none', by: null };
  }

  /** Wenden auf der Strecke, wenn die Spielfigur oder ein abgestelltes Fahrzeug die Spur dauerhaft blockiert. */
  private tryUturn(car: TrafficCar): void {
    const cur = car.route[0]!;
    if (cur.kind !== 'lane') return;
    const lane = this.graph.lanes[cur.index]!;
    // Nur auf einer Zufahrt vor der Kreuzung bzw. auf freier Strecke wenden, nicht innerhalb eines Kreuzungsbereichs.
    if (this.isInternal(lane)) return;
    if (car.holding !== null && this.nodeGroup[lane.toNode] !== car.holding) return;
    const rev = this.graph.lanes[lane.reverse]!;
    // Position auf der Gegenspur (gleiche Stelle der Straße), etwas weiter zurück für den Wendebogen.
    const toS = Math.max(0, Math.min(rev.length, rev.length - car.s + 24));
    const a = pointAt(lane, car.s);
    const b = pointAt(rev, toS);
    const sep = Math.hypot(b.x - a.x, b.y - a.y);
    const k = Math.max(16, sep * 0.9);
    const da = lane.dir;
    const db = rev.dir;
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const m = 1 - t;
      const p1 = { x: a.x + da.x * k, y: a.y + da.y * k };
      const p2 = { x: b.x - db.x * k, y: b.y - db.y * k };
      pts.push({
        x: m * m * m * a.x + 3 * m * m * t * p1.x + 3 * m * t * t * p2.x + t * t * t * b.x,
        y: m * m * m * a.y + 3 * m * m * t * p1.y + 3 * m * t * t * p2.y + t * t * t * b.y,
      });
    }
    // Nur wenden, wenn der Wendebogen frei von anderen Verkehrsfahrzeugen ist.
    const blocked = this.cars.some((o) => o !== car && pts.some((p) => Math.hypot(p.x - o.x, p.y - o.y) < CAR.length));
    if (blocked) return;
    car.holding = null; // eine noch nicht genutzte Kreuzungsfreigabe verfällt
    car.waitingSince = null;
    car.route = [{ kind: 'uturn', geom: makePath(pts), toLane: rev.index, toS }];
    car.s = 0;
    car.blockedByPlayer = 0;
    this.planAhead(car);
  }
}

/** Liegt das Fahrzeug in einem Kreis gegenseitiger Blockaden (A wartet auf B, …, wartet auf A)? */
function inBlockCycle(car: TrafficCar, scans: readonly ScanResult[], cars: readonly TrafficCar[]): boolean {
  let cur: TrafficCar | null = car;
  for (let i = 0; i <= cars.length && cur; i++) {
    const next: TrafficCar | null = scans[cars.indexOf(cur)]?.by ?? null;
    if (next === car) return true;
    cur = next;
  }
  return false;
}

function weightedPick<T>(rng: RandomSource, items: readonly T[], weight: (t: T) => number): T | undefined {
  const ws = items.map(weight);
  const total = ws.reduce((a, b) => a + b, 0);
  if (!(total > 0)) return undefined;
  let r = (rng.int(0, 999_999) / 1_000_000) * total;
  for (let i = 0; i < items.length; i++) {
    r -= ws[i]!;
    if (r < 0) return items[i];
  }
  return items[items.length - 1];
}

/** Fasst Knoten zu Kreuzungsgruppen zusammen, die über sehr kurze Spuren verbunden sind. */
export function groupNodes(graph: LaneGraph): { group: number[]; controlled: boolean[] } {
  const parent = graph.nodes.map((n) => n.index);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i]!)));
  for (const l of graph.lanes) {
    const a = graph.nodes[l.fromNode]!;
    const b = graph.nodes[l.toNode]!;
    if (a.deadEnd || b.deadEnd) continue;
    if (l.length < GROUP_LINK) parent[find(a.index)] = find(b.index);
  }
  const ids = new Map<number, number>();
  const group = graph.nodes.map((n) => {
    const root = find(n.index);
    if (!ids.has(root)) ids.set(root, ids.size);
    return ids.get(root)!;
  });
  const controlled = Array.from({ length: ids.size }, () => false);
  for (const n of graph.nodes) if (!n.deadEnd && n.arms >= 3) controlled[group[n.index]!] = true;
  return { group, controlled };
}

export interface ScanResult {
  /** Freier Weg vor der Fahrzeugfront in px (Infinity = frei im Vorausschaubereich). */
  free: number;
  cause: 'none' | 'traffic' | 'player';
  /** Blockierendes Verkehrsfahrzeug (nur bei `traffic`). */
  by: TrafficCar | null;
}

export type { Connector, Lane };
