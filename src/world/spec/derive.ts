import { borderRects } from '../collision';
import type { Building, MapData, Obstacle, ObstacleKind, Provider, Rect, Road, VehicleSpawn } from '../types';
import {
  ROAD_CLASS_DRIVABLE,
  ROAD_CLASS_WIDTH,
  type BarrierSpec,
  type CollisionChannel,
  type PropSpec,
  type RoadSpec,
  type TerrainKind,
  type WorldSpecV2,
} from './types';

/** Standardwerte der Poller-Linie (Runde-B-/F2-Vorgaben: ≈ 32 px breite Fußgängerlücken). */
export const DEFAULT_POST_SIZE = 8;
export const DEFAULT_POST_GAP = 32;
/** Mindestdicke der unsichtbaren Fahrzeug-Sperrlinie (Durchdringungsschutz bei 4,33 px Schritt des Autos). */
export const MIN_LINE_THICKNESS = 8;
export const DEFAULT_SIDEWALK_WIDTH = 24;
/** Kleinste zulässige Fußgängerlücke zwischen Pollern (Spielfigur: Durchmesser 16 px). */
export const MIN_POST_GAP = 20;

export const effectiveRoadWidth = (r: RoadSpec): number => r.width ?? ROAD_CLASS_WIDTH[r.roadClass];

/** Fläche eines Straßensegments. */
export function roadRect(r: RoadSpec): Rect {
  const w = effectiveRoadWidth(r);
  return r.axis === 'h'
    ? { x: r.from, y: r.at - w / 2, w: r.to - r.from, h: w }
    : { x: r.at - w / 2, y: r.from, w, h: r.to - r.from };
}

/** Gehwegstreifen beidseitig der Straße (leer bei `sidewalks: 'none'`). */
export function sidewalkRects(r: RoadSpec, sidewalkWidth: number): Rect[] {
  if (r.sidewalks === 'none' || ROAD_CLASS_DRIVABLE[r.roadClass] === false) return [];
  const rr = roadRect(r);
  return r.axis === 'h'
    ? [
        { x: rr.x, y: rr.y - sidewalkWidth, w: rr.w, h: sidewalkWidth },
        { x: rr.x, y: rr.y + rr.h, w: rr.w, h: sidewalkWidth },
      ]
    : [
        { x: rr.x - sidewalkWidth, y: rr.y, w: sidewalkWidth, h: rr.h },
        { x: rr.x + rr.w, y: rr.y, w: sidewalkWidth, h: rr.h },
      ];
}

export interface DerivedBarrier {
  id: string;
  horizontal: boolean;
  posts: Rect[];
  /** Durchgehende, unsichtbare Sperrlinie (nur Fahrzeugkanal). */
  line: Rect;
  postSize: number;
  /** Tatsächliche lichte Weite zwischen zwei Pollern. */
  gap: number;
}

/** Rein arithmetische Planung einer Poller-Linie (ohne Erzeugung der Poller). */
export interface BarrierPlan {
  horizontal: boolean;
  /** Anfang der Linie entlang ihrer Achse. */
  start: number;
  length: number;
  /** Querkoordinate der Linienmitte. */
  across: number;
  postSize: number;
  /** Anzahl der Abschnitte; es gibt `n + 1` Poller. */
  n: number;
  /** Abstand zweier Pollerursprünge. */
  pitch: number;
  /** Tatsächliche lichte Weite zwischen zwei Pollern. */
  gap: number;
}

/**
 * Plant die Poller-Linie rein arithmetisch (kein Poller wird erzeugt). Wird von der Validierung VOR jeder Ableitung genutzt,
 * damit unsinnige Eingaben (winzige Maße, riesige Anzahl) nie zu einer Massenerzeugung führen (ZH-R06). Text = Fehler.
 */
export function planBarrier(b: BarrierSpec): BarrierPlan | string {
  const postSize = b.postSize ?? DEFAULT_POST_SIZE;
  const targetGap = b.gap ?? DEFAULT_POST_GAP;
  if (!(postSize > 0) || !(targetGap > 0)) return `${b.id}: postSize und gap müssen größer als 0 sein`;
  const horizontal = b.a.y === b.b.y;
  if (!horizontal && b.a.x !== b.b.x) return `${b.id}: Poller-Linie muss achsenparallel sein`;
  const start = horizontal ? Math.min(b.a.x, b.b.x) : Math.min(b.a.y, b.b.y);
  const length = horizontal ? Math.abs(b.b.x - b.a.x) : Math.abs(b.b.y - b.a.y);
  if (length < 2 * postSize) return `${b.id}: Poller-Linie ist zu kurz (${length} px)`;
  const n = Math.max(1, Math.round((length - postSize) / (postSize + targetGap)));
  const pitch = (length - postSize) / n;
  const across = horizontal ? b.a.y : b.a.x;
  return { horizontal, start, length, across, postSize, n, pitch, gap: pitch - postSize };
}

/** Grundriss des k-ten Pollers (0 … n) einer geplanten Linie – einzige Formel für Ableitung UND Vorabprüfung. */
export function barrierPostRect(plan: BarrierPlan, k: number): Rect {
  const at = plan.start + k * plan.pitch;
  const { postSize, across } = plan;
  return plan.horizontal ? { x: at, y: across - postSize / 2, w: postSize, h: postSize } : { x: across - postSize / 2, y: at, w: postSize, h: postSize };
}

/** Grundriss der Fahrzeug-Sperrlinie einer geplanten Linie (tatsächliche Dicke) – einzige Formel für Ableitung UND Vorabprüfung. */
export function barrierLineRect(plan: BarrierPlan): Rect {
  const t = Math.max(MIN_LINE_THICKNESS, plan.postSize);
  return plan.horizontal
    ? { x: plan.start, y: plan.across - t / 2, w: plan.length, h: t }
    : { x: plan.across - t / 2, y: plan.start, w: t, h: plan.length };
}

/** Leitet Poller und Sperrlinie ab. `null` + Fehlertext, wenn die Linie nicht ableitbar ist. */
export function deriveBarrier(b: BarrierSpec): DerivedBarrier | string {
  const plan = planBarrier(b);
  if (typeof plan === 'string') return plan;
  const posts: Rect[] = [];
  for (let k = 0; k <= plan.n; k++) posts.push(barrierPostRect(plan, k));
  return { id: b.id, horizontal: plan.horizontal, posts, line: barrierLineRect(plan), postSize: plan.postSize, gap: plan.gap };
}

const channelOf = (p: PropSpec): CollisionChannel => p.channel ?? 'beide';

/** v1-Hindernisart eines Geländeflecks (nur für feste Flächen). */
const TERRAIN_OBSTACLE: Partial<Record<TerrainKind, ObstacleKind>> = { wald: 'tree', wasser: 'water', bahn: 'fence' };

export interface DerivedGeometry {
  roads: { spec: RoadSpec; rect: Rect }[];
  sidewalks: Rect[];
  barriers: DerivedBarrier[];
  /** Pose-aufgelöste Fahrzeugspawns (Parkplatz → Pose). `error`-Einträge hat nur die Semantikprüfung. */
  vehicles: VehicleSpawn[];
  /** Kanal „beide“. */
  shared: Rect[];
  /** Nur Fahrzeuge. */
  vehicleOnly: Rect[];
  /** Nur Fußgänger. */
  pedestrianOnly: Rect[];
  /** Sichtbare feste Objekte für die v1-Sicht. */
  obstacles: Obstacle[];
  barrierErrors: string[];
}

/** Leitet alle Geometrien deterministisch aus der Spec ab (Reihenfolge = Reihenfolge der Spec). */
export function deriveGeometry(spec: WorldSpecV2): DerivedGeometry {
  const sw = spec.sidewalkWidth ?? DEFAULT_SIDEWALK_WIDTH;
  const roads = (spec.roads ?? []).map((r) => ({ spec: r, rect: roadRect(r) }));
  const sidewalks = (spec.roads ?? []).flatMap((r) => sidewalkRects(r, sw));
  const barrierErrors: string[] = [];
  const barriers: DerivedBarrier[] = [];
  for (const b of spec.barriers ?? []) {
    const d = deriveBarrier(b);
    if (typeof d === 'string') barrierErrors.push(d);
    else barriers.push(d);
  }

  const parking = new Map((spec.parking ?? []).map((p) => [p.id, p]));
  const vehicles: VehicleSpawn[] = [];
  for (const v of spec.vehicles ?? []) {
    if ('parkingId' in v) {
      const p = parking.get(v.parkingId);
      if (p) vehicles.push({ id: v.id, type: 'car', ...(v.kind ? { kind: v.kind } : {}), x: p.x, y: p.y, heading: p.heading });
    } else vehicles.push({ id: v.id, type: 'car', ...(v.kind ? { kind: v.kind } : {}), x: v.x, y: v.y, heading: v.heading });
  }

  const shared: Rect[] = [];
  const vehicleOnly: Rect[] = [];
  const pedestrianOnly: Rect[] = [];
  const obstacles: Obstacle[] = [];
  const add = (channel: CollisionChannel, rect: Rect): void => {
    if (channel === 'beide') shared.push(rect);
    else if (channel === 'fahrzeug') vehicleOnly.push(rect);
    else if (channel === 'fussgaenger') pedestrianOnly.push(rect);
  };
  for (const b of spec.buildings ?? []) shared.push({ ...b.rect });
  for (const t of spec.terrain ?? []) {
    if (!t.solid) continue;
    shared.push({ ...t.rect });
    obstacles.push({ kind: TERRAIN_OBSTACLE[t.kind] ?? 'fence', ...t.rect });
  }
  for (const p of spec.props ?? []) {
    add(channelOf(p), { ...p.rect });
    obstacles.push({ kind: p.kind, ...p.rect });
  }
  // Ausstattung (Paket 3): Standard reine Darstellung; ein ausdrücklich gesetzter Kanal wirkt wie bei Objekten.
  // Die Kollisionsfläche (`collider`) kann kleiner sein als die sichtbare Fläche (z. B. Baumstamm statt Krone).
  for (const d of spec.decorations ?? []) add(d.channel ?? 'keiner', { ...(d.collider ?? d.rect) });
  for (const b of barriers) {
    for (const post of b.posts) {
      shared.push(post);
      obstacles.push({ kind: 'fence', ...post });
    }
    vehicleOnly.push(b.line);
  }
  shared.push(...borderRects(spec.width, spec.height, spec.borderThickness));
  return { roads, sidewalks, barriers, vehicles, shared, vehicleOnly, pedestrianOnly, obstacles, barrierErrors };
}

/** v1-kompatible Sicht (`MapData`) für Spielkern, Minimap und HUD. */
export function deriveV1View(spec: WorldSpecV2, g: DerivedGeometry, derivedProviders: readonly Provider[] = []): MapData {
  const buildings: Building[] = (spec.buildings ?? []).map((b) => ({ id: b.id, ...b.rect }));
  const roads: Road[] = g.roads
    .filter((r) => ROAD_CLASS_DRIVABLE[r.spec.roadClass])
    .map((r) => ({ ...r.rect, horizontal: r.spec.axis === 'h' }));
  const pedestrian: Rect[] = [
    ...g.sidewalks,
    ...g.roads.filter((r) => !ROAD_CLASS_DRIVABLE[r.spec.roadClass]).map((r) => r.rect),
    ...(spec.plazas ?? []).map((p) => ({ ...p.rect })),
  ];
  return {
    id: spec.id,
    displayName: spec.displayName,
    ...(spec.hudTitle !== undefined ? { hudTitle: spec.hudTitle } : {}),
    placeholder: spec.placeholder,
    width: spec.width,
    height: spec.height,
    borderThickness: spec.borderThickness,
    spawn: { x: spec.playerStart.x, y: spec.playerStart.y },
    roads,
    sidewalks: pedestrian,
    buildings,
    obstacles: g.obstacles,
    vehicles: g.vehicles,
    providers: [...(spec.providers ?? []), ...derivedProviders].map((p) => ({ ...p })),
  };
}
