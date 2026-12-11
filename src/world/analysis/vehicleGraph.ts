import { vehicleOverlapsAny } from '../../entities/vehicle';
import type { WorldMap } from '../worldMap';

/**
 * Begrenzter Fahrzeug-Zustandsgraph (Analyseprototyp, ZH-06).
 *
 * Zustand = (Zelle 16 px × Richtung 1/16 Kreis). Kanten = Vorwärtsprimitive (gerade, links, rechts) mit fester
 * Bogenlänge und Wenderadius `turnRadius`; eine Kante existiert, wenn die abgetastete Bahn im Fahrzeugkanal frei ist.
 * Fallen = erreichbare Zustände, von denen aus die Heimkomponente (Komponenten der `anchors`, sonst die größte stark
 * zusammenhängende Komponente) nicht mehr erreichbar ist. Anker sind nötig, wenn die Startzustände selbst in einer Sackgasse liegen. Es gibt keinen Rückwärtsgang (wie im Spiel).
 *
 * GRENZEN (bewusst, keine physikalische Verifikation):
 *  - Ein Knoten wird durch die zuerst erreichte kontinuierliche Pose vertreten (Hybrid-A*-Prinzip); andere Posen derselben
 *    Zelle/Richtung können abweichen (Positionsfehler bis ≈ 11 px, Winkelfehler bis ≈ 11°).
 *  - Konstanter Wenderadius und konstante Bogenlänge: Tempoabhängige Lenkung und Bremsen werden nicht modelliert.
 *    Ein kleiner Radius (≈ 28 px) entspricht Schleichfahrt, ≈ 48 px mittlerem Tempo.
 *  - Kollisionen werden nur an Abtastpunkten (≤ 4 px) geprüft; die Physik schiebt Fahrzeuge zusätzlich aus Hindernissen.
 *  - Bei `truncated` wurde das Knotenlimit erreicht: Ergebnisse gelten nur für den untersuchten Teil.
 * Ein Fund ist ein Hinweis, der per Replay (replay.ts) zu bestätigen ist; „keine Falle“ ist kein Beweis.
 */

export const HEADINGS = 16;
const TWO_PI = Math.PI * 2;

export interface VehicleGraphOptions {
  cell?: number;
  turnRadius?: number;
  /** Bogenlänge eines Primitivs in px. */
  stepLength?: number;
  maxNodes?: number;
  /** Zustände im offenen Gebiet, die als „zuhause“ gelten (Komponenten dieser Zustände). Ohne Angabe: größte Komponente. */
  anchors?: { x: number; y: number; heading: number }[];
}

export interface VehicleGraphReport {
  nodes: number;
  edges: number;
  sccCount: number;
  homeSize: number;
  /** Erreichbare Zustände, die nicht zur Heimkomponente zurückkehren können. */
  trapNodes: number;
  /** Beispielposen von Fallenzuständen (höchstens 8; Zellmitte, Richtung in Radiant). */
  trapSamples: { x: number; y: number; heading: number }[];
  /** Start-Zustände (Fahrzeugspawns/Vorgaben), die in einer Falle liegen. */
  trappedStarts: number;
  truncated: boolean;
  ms: number;
}

interface Pose {
  x: number;
  y: number;
  h: number;
}

const normAngle = (h: number): number => ((h % TWO_PI) + TWO_PI) % TWO_PI;

/** Pose nach einem Primitiv: curvature = −1/R (links), 0, +1/R (rechts) in Bildschirmrichtung (Heading wächst nach rechts). */
function advance(p: Pose, curvature: number, length: number): Pose {
  if (curvature === 0) return { x: p.x + Math.cos(p.h) * length, y: p.y + Math.sin(p.h) * length, h: p.h };
  const dh = curvature * length;
  return {
    x: p.x + (Math.sin(p.h + dh) - Math.sin(p.h)) / curvature,
    y: p.y - (Math.cos(p.h + dh) - Math.cos(p.h)) / curvature,
    h: p.h + dh,
  };
}

export interface PlannedPath {
  /** Posen am Ende jedes Primitivs, beginnend mit der Startpose. */
  poses: { x: number; y: number; heading: number }[];
  expanded: number;
}

/**
 * Sucht auf demselben Gitter eine kollisionsfreie Primitivfolge vom Start zu einem Zielkreis (Breitensuche, deterministisch).
 * Die Folge dient als Wegpunktliste für ein Physik-Replay (replay.ts → `followPath`): Erst das Replay bestätigt, ob die
 * diskrete Bahn mit der echten Fahrphysik tatsächlich fahrbar ist.
 */
export function planEscape(
  map: WorldMap,
  start: { x: number; y: number; heading: number },
  goal: { x: number; y: number },
  goalRadius: number,
  options: VehicleGraphOptions = {},
): PlannedPath | null {
  const cell = options.cell ?? 16;
  const R = options.turnRadius ?? 26;
  const L = options.stepLength ?? 18;
  const maxNodes = options.maxNodes ?? 400_000;
  const cols = Math.ceil(map.data.width / cell);
  const curvatures = [0, 1 / R, -1 / R];
  const keyOf = (p: Pose): number => (Math.floor(p.y / cell) * cols + Math.floor(p.x / cell)) * HEADINGS + (Math.round((normAngle(p.h) / TWO_PI) * HEADINGS) % HEADINGS);
  const poses: Pose[] = [{ x: start.x, y: start.y, h: start.heading }];
  const parent: number[] = [-1];
  const seen = new Set<number>([keyOf(poses[0]!)]);
  for (let i = 0; i < poses.length && poses.length < maxNodes; i++) {
    const p = poses[i]!;
    if (Math.hypot(p.x - goal.x, p.y - goal.y) <= goalRadius) {
      const chain: Pose[] = [];
      for (let k = i; k >= 0; k = parent[k]!) chain.push(poses[k]!);
      return { poses: chain.reverse().map((q) => ({ x: q.x, y: q.y, heading: normAngle(q.h) })), expanded: i };
    }
    for (const c of curvatures) {
      if (!primitiveFree(map, p, c, L)) continue;
      const q = advance(p, c, L);
      const k = keyOf(q);
      if (seen.has(k)) continue;
      seen.add(k);
      poses.push(q);
      parent.push(i);
    }
  }
  return null;
}

function primitiveFree(map: WorldMap, p: Pose, c: number, L: number): boolean {
  const samples = Math.max(1, Math.ceil(L / 4));
  for (let i = 1; i <= samples; i++) {
    const q = advance(p, c, (L * i) / samples);
    if (q.x < 0 || q.y < 0 || q.x > map.data.width || q.y > map.data.height) return false;
    if (vehicleOverlapsAny(q.x, q.y, q.h, map.vehicleColliders)) return false;
  }
  return true;
}

export function analyzeVehicleGraph(map: WorldMap, starts: { x: number; y: number; heading: number }[], options: VehicleGraphOptions = {}): VehicleGraphReport {
  const t0 = performance.now();
  const cell = options.cell ?? 16;
  const R = options.turnRadius ?? 48;
  const L = options.stepLength ?? 18;
  const maxNodes = options.maxNodes ?? 400_000;
  const cols = Math.ceil(map.data.width / cell);
  const rows = Math.ceil(map.data.height / cell);
  const curvatures = [0, 1 / R, -1 / R];
  const keyOf = (x: number, y: number, h: number): number => {
    const cx = Math.floor(x / cell);
    const cy = Math.floor(y / cell);
    if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) return -1;
    return (cy * cols + cx) * HEADINGS + (Math.round((normAngle(h) / TWO_PI) * HEADINGS) % HEADINGS);
  };

  const index = new Map<number, number>();
  const poses: Pose[] = [];
  const edgeTo: number[] = [];
  let truncated = false;
  const intern = (p: Pose): number => {
    const k = keyOf(p.x, p.y, p.h);
    if (k < 0) return -1;
    const known = index.get(k);
    if (known !== undefined) return known;
    if (poses.length >= maxNodes) {
      truncated = true;
      return -1;
    }
    index.set(k, poses.length);
    poses.push(p);
    return poses.length - 1;
  };

  const freePath = (p: Pose, c: number): boolean => primitiveFree(map, p, c, L);

  const startIds: number[] = [];
  for (const s of starts) {
    if (vehicleOverlapsAny(s.x, s.y, s.heading, map.vehicleColliders)) continue;
    const id = intern({ x: s.x, y: s.y, h: s.heading });
    if (id >= 0) startIds.push(id);
  }
  const anchorIds: number[] = [];
  for (const a of options.anchors ?? []) {
    if (vehicleOverlapsAny(a.x, a.y, a.heading, map.vehicleColliders)) continue;
    const id = intern({ x: a.x, y: a.y, h: a.heading });
    if (id >= 0) anchorIds.push(id);
  }

  // Breitensuche über die Zustände; Kanten in fester Reihenfolge (deterministisch). edgeTo[3*i + j] = Ziel oder −1.
  for (let i = 0; i < poses.length; i++) {
    const p = poses[i]!;
    for (let j = 0; j < 3; j++) {
      const c = curvatures[j]!;
      if (!freePath(p, c)) {
        edgeTo[i * 3 + j] = -1;
        continue;
      }
      edgeTo[i * 3 + j] = intern(advance(p, c, L));
    }
  }
  const n = poses.length;
  for (let i = 0; i < n * 3; i++) if (edgeTo[i] === undefined) edgeTo[i] = -1;

  // Iterativer Tarjan.
  const comp = new Int32Array(n).fill(-1);
  const low = new Int32Array(n);
  const idx = new Int32Array(n).fill(-1);
  const onStack = new Uint8Array(n);
  const stack: number[] = [];
  const callNode: number[] = [];
  const callEdge: number[] = [];
  let counter = 0;
  let sccCount = 0;
  const sccSize: number[] = [];
  for (let root = 0; root < n; root++) {
    if (idx[root] !== -1) continue;
    callNode.push(root);
    callEdge.push(0);
    idx[root] = low[root] = counter++;
    stack.push(root);
    onStack[root] = 1;
    while (callNode.length > 0) {
      const v = callNode[callNode.length - 1]!;
      const e = callEdge[callEdge.length - 1]!;
      if (e < 3) {
        callEdge[callEdge.length - 1] = e + 1;
        const w = edgeTo[v * 3 + e]!;
        if (w < 0) continue;
        if (idx[w] === -1) {
          idx[w] = low[w] = counter++;
          stack.push(w);
          onStack[w] = 1;
          callNode.push(w);
          callEdge.push(0);
        } else if (onStack[w]) low[v] = Math.min(low[v]!, idx[w]!);
      } else {
        callNode.pop();
        callEdge.pop();
        if (low[v] === idx[v]) {
          let size = 0;
          for (;;) {
            const w = stack.pop()!;
            onStack[w] = 0;
            comp[w] = sccCount;
            size++;
            if (w === v) break;
          }
          sccSize.push(size);
          sccCount++;
        }
        const parent = callNode[callNode.length - 1];
        if (parent !== undefined) low[parent] = Math.min(low[parent]!, low[v]!);
      }
    }
  }

  const homeComps = new Set<number>();
  if (anchorIds.length > 0) for (const a of anchorIds) homeComps.add(comp[a]!);
  else {
    let best = -1;
    let bestSize = 0;
    for (let c = 0; c < sccCount; c++) if (sccSize[c]! > bestSize) { bestSize = sccSize[c]!; best = c; }
    if (best >= 0) homeComps.add(best);
  }
  let homeSize = 0;
  for (const c of homeComps) homeSize += sccSize[c]!;

  // Rückwärtssuche von der Heimkomponente: Knoten, die zurückkehren können.
  const revStart = new Int32Array(n + 1);
  for (let i = 0; i < n * 3; i++) { const w = edgeTo[i]!; if (w >= 0) revStart[w + 1]!++; }
  for (let i = 0; i < n; i++) revStart[i + 1]! += revStart[i]!;
  const fill = revStart.slice(0, n);
  const revEdges = new Int32Array(revStart[n]!);
  let edges = 0;
  for (let i = 0; i < n * 3; i++) { const w = edgeTo[i]!; if (w >= 0) { revEdges[fill[w]!++] = Math.floor(i / 3); edges++; } }
  const canReturn = new Uint8Array(n);
  const q: number[] = [];
  for (let i = 0; i < n; i++) if (homeComps.has(comp[i]!)) { canReturn[i] = 1; q.push(i); }
  for (let h = 0; h < q.length; h++) {
    const w = q[h]!;
    for (let k = revStart[w]!; k < revStart[w + 1]!; k++) {
      const u = revEdges[k]!;
      if (!canReturn[u]) { canReturn[u] = 1; q.push(u); }
    }
  }
  let trapNodes = 0;
  const trapSamples: VehicleGraphReport['trapSamples'] = [];
  for (let i = 0; i < n; i++) {
    if (canReturn[i]) continue;
    trapNodes++;
    if (trapSamples.length < 8 && trapNodes % 7 === 1) trapSamples.push({ x: poses[i]!.x, y: poses[i]!.y, heading: normAngle(poses[i]!.h) });
  }
  const trappedStarts = startIds.filter((s) => !canReturn[s]).length;
  return { nodes: n, edges, sccCount, homeSize, trapNodes, trapSamples, trappedStarts, truncated, ms: performance.now() - t0 };
}

