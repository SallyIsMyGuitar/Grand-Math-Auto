import type { Colliders } from '../world/collision';
import { segmentClear } from '../world/collision';
import { ROAD_CLASS_DRIVABLE, ROAD_CLASS_WIDTH, type WorldSpecV2 } from '../world/spec/types';
import type { Rect, Vec2 } from '../world/types';
import { makePath, type LaneGraph, type PathGeom } from './laneGraph';

/**
 * Gehweggraph der Fußgänger (LW-3, Z25). Abgeleitet aus dem Fahrspurgraphen: Jede Spur einer Straße mit Gehwegen hat rechts
 * neben sich einen Gehweg (Mitte des 16-px-Gehwegs); Gehwegenden an Kreuzungen werden über Ecken, über durchgehende
 * Gehwege (Einmündungen) und über Überwege quer über die Fahrbahn verbunden. Keine zusätzlichen Koordinaten.
 */

export interface WalkEdge extends PathGeom {
  index: number;
  a: number;
  b: number;
  /** Überweg über eine Fahrbahn (Fußgänger warten auf freie Fahrbahn, Fahrzeuge halten, Z18). */
  crossing: boolean;
}

export interface WalkGraph {
  nodes: Vec2[];
  edges: WalkEdge[];
  /** Kanten je Knoten. */
  adj: number[][];
  /** Fahrbahnflächen (befahrbare Straßen ohne Feldwege): Fußgänger darauf sind Hindernisse für den Verkehr. */
  carriage: Rect[];
}

/** Halbe Gehwegbreite (Gehweg 16 px). */
const SIDEWALK_HALF = 8;
/**
 * Fußgänger gehen 5 px außerhalb der Gehwegmitte (zur Bebauung hin): Die Straßenlaternen stehen auf der Gehwegmitte
 * (Kollisionskern 6 × 6 px) und bleiben so seitlich frei.
 */
const WALK_SHIFT = 5;
/** Größte Länge einer Verbindung über eine Kreuzung (Hauptstraße 96 px plus beidseitig Gehwegmitte). */
const MAX_LINK = 96 + 4 * SIDEWALK_HALF + 2 * WALK_SHIFT + 1;
/** Halbmesser für die Freiheitsprüfung der Laufwege (schlanker als die Spielfigur: Fußgänger gehen eng an Ausstattung vorbei). */
export const PEDESTRIAN_CLEARANCE = 2;
/** Mindestabstand eines Gehwegendes zur Fahrbahn (Fußgängerradius 6 plus 1). */
const CURB_MARGIN = 7;

export function buildWalkGraph(lanes: LaneGraph, spec: Pick<WorldSpecV2, 'roads'>, colliders: Colliders): WalkGraph {
  const nodes: Vec2[] = [];
  const nodeAt = (p: Vec2): number => {
    const k = nodes.findIndex((n) => Math.abs(n.x - p.x) < 1 && Math.abs(n.y - p.y) < 1);
    if (k >= 0) return k;
    nodes.push({ x: Math.round(p.x), y: Math.round(p.y) });
    return nodes.length - 1;
  };
  const edges: WalkEdge[] = [];
  const has = new Set<string>();
  const add = (a: number, b: number, crossing: boolean): void => {
    if (a === b) return;
    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (has.has(key)) return;
    const pa = nodes[a]!;
    const pb = nodes[b]!;
    if (!segmentClear(pa, pb, PEDESTRIAN_CLEARANCE, colliders)) return;
    has.add(key);
    edges.push({ index: edges.length, a, b, crossing, ...makePath([pa, pb]) });
  };

  // Fahrbahnflächen (Überwege erkennen, Gehwegenden von der Fahrbahn fernhalten).
  const carriage: Rect[] = (spec.roads ?? [])
    .filter((r) => ROAD_CLASS_DRIVABLE[r.roadClass] && r.roadClass !== 'feldweg')
    .map((r) => {
      const hw = (r.width ?? ROAD_CLASS_WIDTH[r.roadClass]) / 2;
      return r.axis === 'h' ? { x: r.from, y: r.at - hw, w: r.to - r.from, h: 2 * hw } : { x: r.at - hw, y: r.from, w: 2 * hw, h: r.to - r.from };
    });
  const onCarriage = (p: Vec2): boolean => carriage.some((r) => p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h);
  /** Abstand der Gehwegenden zur Fahrbahn (Fußgängerradius plus Reserve). */
  const nearCarriage = (p: Vec2): boolean =>
    carriage.some((r) => p.x > r.x - CURB_MARGIN && p.x < r.x + r.w + CURB_MARGIN && p.y > r.y - CURB_MARGIN && p.y < r.y + r.h + CURB_MARGIN);

  // Gehwegabschnitte rechts jeder Spur, zwischen den Ecken der Kreuzungsbereiche.
  for (const l of lanes.lanes) {
    if (!l.sidewalk) continue;
    const start = l.pts[0]!;
    const end = l.pts[l.pts.length - 1]!;
    const side = l.halfWidth / 2 + SIDEWALK_HALF + WALK_SHIFT;
    const right = { x: -l.dir.y * side, y: l.dir.x * side };
    const fromDead = lanes.nodes[l.fromNode]!.deadEnd;
    const toDead = lanes.nodes[l.toNode]!.deadEnd;
    const s0 = fromDead ? 0 : SIDEWALK_HALF + WALK_SHIFT;
    const s1 = toDead ? 0 : SIDEWALK_HALF + WALK_SHIFT;
    const a = { x: start.x + right.x + l.dir.x * s0, y: start.y + right.y + l.dir.y * s0 };
    const b = { x: end.x + right.x - l.dir.x * s1, y: end.y + right.y - l.dir.y * s1 };
    // Gehwegenden, die in eine andere Fahrbahn ragen (z. B. Einmündung einer Gasse ohne Gehweg), zurücknehmen.
    for (let k = 0; k < 64 && nearCarriage(a); k++) {
      a.x += l.dir.x;
      a.y += l.dir.y;
    }
    for (let k = 0; k < 64 && nearCarriage(b); k++) {
      b.x -= l.dir.x;
      b.y -= l.dir.y;
    }
    const along = (b.x - a.x) * l.dir.x + (b.y - a.y) * l.dir.y;
    if (along <= 0) {
      // Sehr kurzer Abschnitt (zwischen zwei nahen Kreuzungen): nur Eckpunkte abseits der Fahrbahn.
      if (!nearCarriage(a)) nodeAt(a);
      if (!nearCarriage(b)) nodeAt(b);
      continue;
    }
    add(nodeAt(a), nodeAt(b), false);
  }

  // Verbindungen über Kreuzungen: je Knoten und Achsenrichtung der nächste fluchtende Knoten.
  const dirs = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
  const count = nodes.length;
  for (let i = 0; i < count; i++) {
    const p = nodes[i]!;
    for (const d of dirs) {
      let best = -1;
      let bestDist = Infinity;
      for (let j = 0; j < count; j++) {
        if (j === i) continue;
        const q = nodes[j]!;
        const along = (q.x - p.x) * d.x + (q.y - p.y) * d.y;
        const across = Math.abs((q.x - p.x) * d.y - (q.y - p.y) * d.x);
        if (across > 0.5 || along <= 0 || along > MAX_LINK) continue;
        if (along < bestDist) {
          bestDist = along;
          best = j;
        }
      }
      if (best < 0) continue;
      const q = nodes[best]!;
      const crossing = [0.25, 0.5, 0.75].some((t) => onCarriage({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t }));
      add(i, best, crossing);
    }
  }

  const adj: number[][] = nodes.map(() => []);
  for (const e of edges) {
    adj[e.a]!.push(e.index);
    adj[e.b]!.push(e.index);
  }
  return { nodes, edges, adj, carriage };
}
