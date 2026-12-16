import { ROAD_CLASS_WIDTH, type RoadClass, type RoadSpec, type TurnAreaSpec, type WorldSpecV2 } from '../world/spec/types';
import type { Vec2 } from '../world/types';
import { TRAFFIC_ROAD_CLASSES } from './config';

/**
 * Fahrspurgraph des automatischen Verkehrs (LW-1, Z15–Z17). Er wird vollständig aus dem Straßennetz der semantischen
 * Kartenquelle (WorldSpec v2) abgeleitet; es gibt keine zweite Pflege von Koordinaten.
 *
 * - Rechtsverkehr: Jede befahrbare Straße erhält je Richtung eine Fahrspur, um ein Viertel der Straßenbreite neben der Mittellinie.
 * - Knoten: Kreuzungen und Einmündungen (Schnitt einer waagerechten mit einer senkrechten Straße) und Sackgassenenden.
 * - Verbinder: Bézierkurven durch den Kreuzungsbereich (geradeaus, links, rechts) und Wendebögen an Sackgassen (in der Wendefläche).
 *
 * Reine Datenfunktion ohne Phaser; deterministisch.
 */

export type TurnKind = 'straight' | 'left' | 'right' | 'uturn';

/** Abgetastete Bahn (Polylinie) mit Bogenlängen. */
export interface PathGeom {
  pts: Vec2[];
  /** Kumulierte Bogenlänge je Punkt (cum[0] = 0). */
  cum: number[];
  length: number;
}

export interface Lane extends PathGeom {
  kind: 'lane';
  index: number;
  roadId: string;
  roadClass: RoadClass;
  /** Einheitsvektor der Fahrtrichtung (achsenparallel). */
  dir: Vec2;
  /** Knoten am Anfang und Ende (Kreuzung oder Sackgasse). */
  fromNode: number;
  toNode: number;
  /** Gegenspur desselben Straßenabschnitts. */
  reverse: number;
  /** Halbe Straßenbreite (Abstand Mittellinie–Fahrbahnrand). */
  halfWidth: number;
  /** Die Straße hat beidseitig Gehwege. */
  sidewalk: boolean;
  /**
   * Nicht vom Verkehr befahren: Die Spur führt über einen Parkplatz (Parken am Fahrbahnrand, z. B. Westgasse) oder liegt
   * dadurch außerhalb des größten zusammenhängenden Netzes. Der Gehweg der Spur bleibt erhalten.
   */
  disabled: boolean;
}

export interface Connector extends PathGeom {
  kind: 'connector';
  index: number;
  fromLane: number;
  toLane: number;
  turn: TurnKind;
  /** Knoten, durch den der Verbinder führt. */
  node: number;
  /** Führt über einen Parkplatz und wird nicht befahren. */
  blocked?: boolean;
}

export interface LaneNode {
  index: number;
  x: number;
  y: number;
  /** Halbe Ausdehnung des Kreuzungsbereichs (bei Sackgassen 0). */
  halfX: number;
  halfY: number;
  /** Zahl der Straßenarme (Sackgasse 1, Kurve 2, Einmündung 3, Kreuzung 4). */
  arms: number;
  deadEnd: boolean;
  /** Höchste Straßenklasse der Arme (Vorfahrt: Hauptstraße vor Nebenstraße). */
  rank: number;
}

export interface LaneGraph {
  lanes: Lane[];
  connectors: Connector[];
  nodes: LaneNode[];
  /** Ausgehende Verbinder je Fahrspur (Index = Spur). */
  outgoing: number[][];
}

/** Rang einer Straßenklasse für die vereinfachte Vorfahrt (größer = Vorfahrt). */
export const ROAD_RANK: Readonly<Record<RoadClass, number>> = { haupt: 3, gewerbe: 2, quartier: 1, altstadt: 0, fussgaenger: -1, feldweg: -1 };

const roadWidth = (r: RoadSpec): number => r.width ?? ROAD_CLASS_WIDTH[r.roadClass];

/** Polylinie mit Bogenlängen. */
export function makePath(pts: Vec2[]): PathGeom {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1]! + Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y));
  return { pts, cum, length: cum[cum.length - 1]! };
}

/** Punkt und Richtung an Bogenlänge s (auf [0, length] begrenzt). */
export function pointAt(p: PathGeom, s: number): { x: number; y: number; heading: number } {
  const { pts, cum } = p;
  if (pts.length === 1) return { x: pts[0]!.x, y: pts[0]!.y, heading: 0 };
  const t = Math.max(0, Math.min(p.length, s));
  let i = 1;
  // Wenige Punkte je Bahn (≤ 17): lineare Suche genügt.
  while (i < pts.length - 1 && cum[i]! < t) i++;
  const a = pts[i - 1]!;
  const b = pts[i]!;
  const seg = cum[i]! - cum[i - 1]!;
  const u = seg > 0 ? (t - cum[i - 1]!) / seg : 0;
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, heading: Math.atan2(b.y - a.y, b.x - a.x) };
}

const BEZIER_SAMPLES = 16;

function bezier(p0: Vec2, p1: Vec2, p2: Vec2, p3: Vec2): Vec2[] {
  const out: Vec2[] = [];
  for (let i = 0; i <= BEZIER_SAMPLES; i++) {
    const t = i / BEZIER_SAMPLES;
    const m = 1 - t;
    const a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t;
    out.push({ x: a * p0.x + b * p1.x + c * p2.x + d * p3.x, y: a * p0.y + b * p1.y + c * p2.y + d * p3.y });
  }
  return out;
}

/** Kurve von `a` (Richtung `da`) nach `b` (Richtung `db`); gerade Strecke, wenn beide Richtungen gleich und fluchtend. */
function connectorPoints(a: Vec2, da: Vec2, b: Vec2, db: Vec2): Vec2[] {
  const cross = da.x * db.y - da.y * db.x;
  const dot = da.x * db.x + da.y * db.y;
  if (cross === 0 && dot > 0) {
    // Geradeaus (bei versetzten Spuren unterschiedlich breiter Straßen sanfter S-Bogen).
    const lateral = (b.x - a.x) * -da.y + (b.y - a.y) * da.x;
    if (Math.abs(lateral) < 0.5) return [a, b];
  }
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const k = dot < 0 ? dist * 0.9 + 8 : dist * 0.55;
  return bezier(a, { x: a.x + da.x * k, y: a.y + da.y * k }, { x: b.x - db.x * k, y: b.y - db.y * k }, b);
}

function classifyTurn(da: Vec2, db: Vec2): TurnKind {
  const cross = da.x * db.y - da.y * db.x;
  const dot = da.x * db.x + da.y * db.y;
  if (dot < -0.5) return 'uturn';
  if (Math.abs(cross) < 0.5) return 'straight';
  // Bildschirmkoordinaten (y nach unten): positives Kreuzprodukt = Drehung im Uhrzeigersinn = rechts.
  return cross > 0 ? 'right' : 'left';
}

/** Länge des Wendebereichs vor einem Sackgassenende, wenn keine Wendefläche das Ende abdeckt. */
const DEAD_END_RUNOUT = 96;
/** Sicherheitsabstand zwischen Wendebogen und Straßenende. */
const DEAD_END_MARGIN = 26;

interface RoadNodeRef {
  node: number;
  /** Position entlang der Straßenachse. */
  s: number;
}

/**
 * Baut den Fahrspurgraphen. `classes`: am Verkehr beteiligte Straßenklassen (Standard ohne Fußgängergassen und Feldwege).
 */
export function buildLaneGraph(spec: Pick<WorldSpecV2, 'roads' | 'turnAreas' | 'parking'>, classes: readonly RoadClass[] = TRAFFIC_ROAD_CLASSES): LaneGraph {
  const roads = (spec.roads ?? []).filter((r) => classes.includes(r.roadClass));
  const turnAreas: readonly TurnAreaSpec[] = spec.turnAreas ?? [];
  const nodes: LaneNode[] = [];
  const perRoad = new Map<string, RoadNodeRef[]>();
  for (const r of roads) perRoad.set(r.id, []);

  const nodeAt = (x: number, y: number, halfX: number, halfY: number, rank: number): number => {
    const found = nodes.find((n) => !n.deadEnd && n.x === x && n.y === y);
    if (found) {
      found.halfX = Math.max(found.halfX, halfX);
      found.halfY = Math.max(found.halfY, halfY);
      found.rank = Math.max(found.rank, rank);
      return found.index;
    }
    nodes.push({ index: nodes.length, x, y, halfX, halfY, arms: 0, deadEnd: false, rank });
    return nodes.length - 1;
  };

  // Kreuzungen und Einmündungen: jede waagerechte mit jeder senkrechten Straße.
  const hs = roads.filter((r) => r.axis === 'h');
  const vs = roads.filter((r) => r.axis === 'v');
  for (const h of hs) {
    for (const v of vs) {
      const hw = roadWidth(h) / 2;
      const vw = roadWidth(v) / 2;
      if (v.at < h.from - vw || v.at > h.to + vw) continue;
      if (h.at < v.from - hw || h.at > v.to + hw) continue;
      const n = nodeAt(v.at, h.at, vw, hw, Math.max(ROAD_RANK[h.roadClass], ROAD_RANK[v.roadClass]));
      perRoad.get(h.id)!.push({ node: n, s: v.at });
      perRoad.get(v.id)!.push({ node: n, s: h.at });
    }
  }

  // Sackgassen: Straßenenden, die nicht in einem Kreuzungsbereich liegen.
  for (const r of roads) {
    const refs = perRoad.get(r.id)!;
    for (const end of [r.from, r.to]) {
      const covered = refs.some((ref) => {
        const n = nodes[ref.node]!;
        const half = r.axis === 'h' ? n.halfX : n.halfY;
        return Math.abs(ref.s - end) <= half + 0.5;
      });
      if (covered) continue;
      const x = r.axis === 'h' ? end : r.at;
      const y = r.axis === 'h' ? r.at : end;
      nodes.push({ index: nodes.length, x, y, halfX: 0, halfY: 0, arms: 0, deadEnd: true, rank: ROAD_RANK[r.roadClass] });
      refs.push({ node: nodes.length - 1, s: end });
    }
    refs.sort((a, b) => a.s - b.s);
  }

  const lanes: Lane[] = [];
  for (const r of roads) {
    const refs = perRoad.get(r.id)!;
    const offset = roadWidth(r) / 4;
    for (let i = 0; i + 1 < refs.length; i++) {
      const a = refs[i]!;
      const b = refs[i + 1]!;
      const na = nodes[a.node]!;
      const nb = nodes[b.node]!;
      na.arms++;
      nb.arms++;
      const halfAlong = (n: LaneNode): number => (r.axis === 'h' ? n.halfX : n.halfY);
      const runout = (n: LaneNode, end: number, inward: number): number =>
        n.deadEnd ? end + inward * deadEndRunout(r, end, turnAreas) : end + inward * halfAlong(n);
      // Spurabschnitt zwischen den Kreuzungsbereichen bzw. vor dem Wendebereich.
      const s0 = runout(na, a.s, 1);
      const s1 = runout(nb, b.s, -1);
      const fwdIndex = lanes.length;
      const mk = (from: number, to: number, sign: 1 | -1, fromNode: number, toNode: number, reverse: number): Lane => {
        // Rechtsverkehr: waagerecht nach Osten → südliche Spur (+y); senkrecht nach Süden → westliche Spur (−x).
        const dir: Vec2 = r.axis === 'h' ? { x: sign, y: 0 } : { x: 0, y: sign };
        const lat = r.axis === 'h' ? { x: 0, y: sign * offset } : { x: -sign * offset, y: 0 };
        const p = (s: number): Vec2 => (r.axis === 'h' ? { x: s + lat.x, y: r.at + lat.y } : { x: r.at + lat.x, y: s + lat.y });
        const geom = makePath([p(from), p(to)]);
        return { kind: 'lane', index: lanes.length, roadId: r.id, roadClass: r.roadClass, dir, fromNode, toNode, reverse, halfWidth: roadWidth(r) / 2, sidewalk: r.sidewalks !== 'none', disabled: false, ...geom };
      };
      lanes.push(mk(s0, Math.max(s0, s1), 1, a.node, b.node, fwdIndex + 1));
      lanes.push(mk(Math.max(s0, s1), s0, -1, b.node, a.node, fwdIndex));
    }
  }

  const connectors: Connector[] = [];
  const outgoing: number[][] = lanes.map(() => []);
  for (const inLane of lanes) {
    const node = nodes[inLane.toNode]!;
    const end = inLane.pts[inLane.pts.length - 1]!;
    for (const outLane of lanes) {
      if (outLane.fromNode !== node.index) continue;
      const isReverse = outLane.index === inLane.reverse;
      if (node.deadEnd !== isReverse) continue; // Wenden nur an Sackgassen, dort nur in die Gegenspur.
      const start = outLane.pts[0]!;
      const pts = connectorPoints(end, inLane.dir, start, outLane.dir);
      const geom = makePath(pts);
      const c: Connector = { kind: 'connector', index: connectors.length, fromLane: inLane.index, toLane: outLane.index, turn: classifyTurn(inLane.dir, outLane.dir), node: node.index, ...geom };
      connectors.push(c);
    }
  }
  disableBlocked(lanes, connectors, parkingRects(spec.parking ?? []));
  for (const c of connectors) if (!c.blocked && !lanes[c.fromLane]!.disabled && !lanes[c.toLane]!.disabled) outgoing[c.fromLane]!.push(c.index);
  return { lanes, connectors, nodes, outgoing };
}

/** Parkplatzumrisse wie in der Ausstattung (52 × 30 px quer bzw. 30 × 52 px längs). */
function parkingRects(parking: readonly { x: number; y: number; heading: number }[]): { x: number; y: number; w: number; h: number }[] {
  return parking.map((p) => {
    const horizontal = Math.abs(Math.cos(p.heading)) >= Math.abs(Math.sin(p.heading));
    const w = horizontal ? 52 : 30;
    const h = horizontal ? 30 : 52;
    return { x: p.x - w / 2, y: p.y - h / 2, w, h };
  });
}

/** Halbe Fahrzeugbreite für die Parkplatzprüfung (Kleinwagen 22 px). */
const HALF_CAR_W = 11;

/**
 * Sperrt Spuren, deren Fahrzeugkörper einen Parkplatz schneiden würde, und danach alle Spuren außerhalb der größten
 * stark zusammenhängenden Komponente (sonst gäbe es Spuren ohne Fortsetzung).
 */
function disableBlocked(lanes: Lane[], connectors: Connector[], parking: readonly { x: number; y: number; w: number; h: number }[]): void {
  const hits = (p: PathGeom): boolean => {
    for (let s = 0; s <= p.length; s += 4) {
      const q = pointAt(p, s);
      if (parking.some((r) => q.x + HALF_CAR_W > r.x && q.x - HALF_CAR_W < r.x + r.w && q.y + HALF_CAR_W > r.y && q.y - HALF_CAR_W < r.y + r.h)) return true;
    }
    return false;
  };
  for (const l of lanes) if (hits(l)) l.disabled = true;
  const blockedConn = new Set(connectors.filter((c) => hits(c)).map((c) => c.index));
  // Größte stark zusammenhängende Komponente der übrigen Spuren (Tarjan, iterativ genug für ~200 Spuren).
  const succ = lanes.map(() => [] as number[]);
  for (const c of connectors) {
    if (blockedConn.has(c.index) || lanes[c.fromLane]!.disabled || lanes[c.toLane]!.disabled) continue;
    succ[c.fromLane]!.push(c.toLane);
  }
  const index = lanes.map(() => -1);
  const low = lanes.map(() => 0);
  const onStack = lanes.map(() => false);
  const stack: number[] = [];
  const comp = lanes.map(() => -1);
  let counter = 0;
  let comps = 0;
  const strong = (v: number): void => {
    index[v] = low[v] = counter++;
    stack.push(v);
    onStack[v] = true;
    for (const w of succ[v]!) {
      if (index[w] === -1) {
        strong(w);
        low[v] = Math.min(low[v]!, low[w]!);
      } else if (onStack[w]) low[v] = Math.min(low[v]!, index[w]!);
    }
    if (low[v] === index[v]) {
      let w: number;
      do {
        w = stack.pop()!;
        onStack[w] = false;
        comp[w] = comps;
      } while (w !== v);
      comps++;
    }
  };
  for (const l of lanes) if (!l.disabled && index[l.index] === -1) strong(l.index);
  const size = new Map<number, number>();
  for (const l of lanes) if (!l.disabled) size.set(comp[l.index]!, (size.get(comp[l.index]!) ?? 0) + 1);
  let best = -1;
  for (const [c, n] of size) if (best < 0 || n > size.get(best)!) best = c;
  for (const l of lanes) if (!l.disabled && comp[l.index] !== best) l.disabled = true;
  // Gesperrte Verbinder: Ziel- oder Startspur gesperrt wird beim Aufbau von `outgoing` gefiltert; Verbinder über Parkplätze hier.
  for (const k of blockedConn) {
    const c = connectors[k]!;
    // Verbinder ohne Fahrbahn: Zielspur bleibt befahrbar, aber dieser Weg dorthin nicht.
    c.blocked = true;
  }
}

/** Abstand vom Sackgassenende bis zum Beginn des Wendebogens (Wendefläche, sonst Standard). */
function deadEndRunout(r: RoadSpec, end: number, turnAreas: readonly TurnAreaSpec[]): number {
  for (const t of turnAreas) {
    const { x, y, w, h } = t.rect;
    const across = r.axis === 'h' ? r.at >= y && r.at <= y + h : r.at >= x && r.at <= x + w;
    if (!across) continue;
    const lo = r.axis === 'h' ? x : y;
    const hi = r.axis === 'h' ? x + w : y + h;
    if (end >= lo - 1 && end <= hi + 1) return Math.max(DEAD_END_MARGIN + 24, Math.min(hi - lo, 160) - DEAD_END_MARGIN);
  }
  return DEAD_END_RUNOUT;
}
