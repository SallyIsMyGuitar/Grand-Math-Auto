// Innenräume als begehbare Raumkarten (GB-1, G-E2). Jeder Innenraum liegt außerhalb der Kartenfläche in einem eigenen
// Feld; die Spielfigur wechselt beim Betreten dorthin und kollidiert nur noch mit Wänden und Einrichtung des Raums.
// Rein, ohne Phaser: Geometrie, Kollision, Türen und Standort des Aufgaben-NPCs. Die Einrichtung je Raum steht in
// `rooms.ts` (IR-1); die Innentür liegt auf derselben Seite wie die Außentür (IR-2).

import { PLAYER } from '../config';
import type { BuildingSpec, WorldSpecV2 } from '../world/spec/types';
import type { Provider, Rect, Vec2 } from '../world/types';
import { ENTERABLE_BUILDINGS, ENTERABLE_HAEUSER, ENTERABLE_WELTEN, type DoorSide, type EnterableBuildingSpec, type RoomTemplate } from './catalog';
import { LEERER_RAUM, NORM, ROOM_DESIGNS, type DecorKind, type FurnitureKind, type RoomDesign } from './rooms';

/** Innenmaß eines Raums im Normrahmen (Breite entlang der Türwand, Tiefe) und Wandstärke in Weltpixeln. */
export const ROOM_INNER = { w: NORM.w, h: NORM.d } as const;
export const ROOM_WALL = 16;
/** Breite der Türöffnung in der Türwand des Raums. */
export const ROOM_DOOR_W = 32;
/** Abstand der Innenraumfelder außerhalb der Karte (Platz für hochkant gedrehte Räume). */
const FIELD = { w: 640, h: 480, gap: 512, cols: 6 } as const;
/** Abstand des Außentürpunkts vom Berührpunkt der Tür (Spielfigur mit ihrem Radius an der Gebäudekante). */
export const DOOR_OUTSIDE_GAP = 4;
/** Abstand des Außentürpunkts von der Gebäudekante (Spielfigur steht frei vor der Wand). */
const DOOR_OUTSIDE = PLAYER.radius + DOOR_OUTSIDE_GAP;
/** Abstand des Startpunkts nach dem Betreten von der Innentür (Normrahmen). */
const ENTRY_STEP = 24;

export type { DecorKind, FurnitureKind } from './rooms';

/** Einrichtungsgegenstand (kollidierend, Darstellung je Art). */
export interface Furniture {
  readonly kind: FurnitureKind;
  readonly rect: Rect;
}

/** Deko ohne Kollision: Bodenflächen und Wandschmuck. */
export interface Decor {
  readonly kind: DecorKind;
  readonly rect: Rect;
}

/** Außentür eines Gebäudes. */
export interface Door {
  readonly id: string;
  readonly interiorId: string;
  readonly buildingId: string;
  readonly side: DoorSide;
  /** Punkt vor der Tür und Rückkehrposition beim Verlassen. */
  readonly outside: Vec2;
  /** Blickrichtung beim Verlassen (vom Gebäude weg). */
  readonly outsideFacing: number;
  /** Türblatt auf der Gebäudekante (Darstellung). */
  readonly mark: Rect;
}

export interface InteriorPerson {
  readonly provider: Provider;
  readonly look: number;
  readonly facing: number;
}

export interface Interior {
  readonly id: string;
  readonly label: string;
  readonly template: RoomTemplate;
  /**
   * IR-2: Wand mit der Innentür, gleich der Seite der Außentür. Wer z. B. auf der Nordseite nach unten in das Gebäude
   * geht, steht im Raum an der Nordwand und läuft weiter nach unten in den Raum; hinaus geht es wieder nach oben.
   */
  readonly exitSide: DoorSide;
  /** Richtung durch die Innentür hinaus (Einheitsvektor, zeigt aus dem Raum). */
  readonly exitDir: Vec2;
  /** Raum einschließlich Wänden (Kamerabegrenzung, Darstellung). */
  readonly bounds: Rect;
  /** Begehbare Innenfläche. */
  readonly floor: Rect;
  /** Wände und Einrichtung. */
  readonly colliders: readonly Rect[];
  readonly furniture: readonly Furniture[];
  readonly decor: readonly Decor[];
  /** Darstellung: Bodenbelag und Farben (Palettennamen). */
  readonly design: { readonly floor: RoomDesign['floor']; readonly wall: RoomDesign['wall'] };
  /** Startposition nach dem Betreten (vor der Innentür, ein Stück im Raum). */
  readonly entry: Vec2;
  /** Punkt vor der Innentür; wer von hier in Richtung `exitDir` läuft, verlässt den Raum (T-1). */
  readonly exit: Vec2;
  /** Türöffnung in der Türwand (Darstellung). */
  readonly exitMark: Rect;
  /** Haupt-NPC mit Auftrag. */
  readonly npc: Provider;
  /** Variante der Passantengrafik des Haupt-NPCs (nur Darstellung). */
  readonly npcLook: number;
  /** Alle Personen im Raum (Haupt-NPC zuerst, dann die weiteren, G-E5) mit Grafikvariante und Blickrichtung. */
  readonly people: readonly InteriorPerson[];
  readonly doors: readonly Door[];
}

const facingOf: Record<DoorSide, number> = { S: Math.PI / 2, N: -Math.PI / 2, O: 0, W: Math.PI };
const dirOf: Record<DoorSide, Vec2> = { S: { x: 0, y: 1 }, N: { x: 0, y: -1 }, O: { x: 1, y: 0 }, W: { x: -1, y: 0 } };

/** Außentür auf der angegebenen Gebäudeseite, mittig oder um `offset` entlang der Seite versetzt. */
export function doorFor(b: BuildingSpec, side: DoorSide, interiorId: string, offset = 0): Door {
  const r = b.rect;
  const vertical = side === 'O' || side === 'W';
  const cx = r.x + r.w / 2 + (vertical ? 0 : offset);
  const cy = r.y + r.h / 2 + (vertical ? offset : 0);
  const leaf = 20;
  const depth = 6;
  let outside: Vec2;
  let mark: Rect;
  switch (side) {
    case 'S':
      outside = { x: cx, y: r.y + r.h + DOOR_OUTSIDE };
      mark = { x: cx - leaf / 2, y: r.y + r.h - depth, w: leaf, h: depth };
      break;
    case 'N':
      outside = { x: cx, y: r.y - DOOR_OUTSIDE };
      mark = { x: cx - leaf / 2, y: r.y, w: leaf, h: depth };
      break;
    case 'O':
      outside = { x: r.x + r.w + DOOR_OUTSIDE, y: cy };
      mark = { x: r.x + r.w - depth, y: cy - leaf / 2, w: depth, h: leaf };
      break;
    case 'W':
      outside = { x: r.x - DOOR_OUTSIDE, y: cy };
      mark = { x: r.x, y: cy - leaf / 2, w: depth, h: leaf };
      break;
  }
  return { id: `tuer-${b.id}`, interiorId, buildingId: b.id, side, outside, outsideFacing: facingOf[side], mark };
}

/**
 * IR-2: Abbildung des Normrahmens (u entlang der Türwand, v von der Rückwand zur Tür) auf Weltkoordinaten, sodass die
 * Türwand auf der Seite `side` liegt. S: unverändert; N: gespiegelt; O/W: gedreht, der Raum steht hochkant.
 */
export function normToWorld(side: DoorSide, floor: Vec2): { point: (u: number, v: number) => Vec2; rect: (u: number, v: number, w: number, d: number) => Rect; dir: (du: number, dv: number) => Vec2 } {
  const D = NORM.d;
  const point = (u: number, v: number): Vec2 => {
    switch (side) {
      case 'S': return { x: floor.x + u, y: floor.y + v };
      case 'N': return { x: floor.x + u, y: floor.y + D - v };
      case 'O': return { x: floor.x + v, y: floor.y + u };
      case 'W': return { x: floor.x + D - v, y: floor.y + u };
    }
  };
  const dir = (du: number, dv: number): Vec2 => {
    switch (side) {
      case 'S': return { x: du, y: dv };
      case 'N': return { x: du, y: -dv };
      case 'O': return { x: dv, y: du };
      case 'W': return { x: -dv, y: du };
    }
  };
  const rect = (u: number, v: number, w: number, d: number): Rect => {
    const a = point(u, v);
    const b = point(u + w, v + d);
    return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
  };
  return { point, rect, dir };
}

/** Blickrichtung als Winkel aus einer Richtung im Normrahmen. */
function facingFrom(map: ReturnType<typeof normToWorld>, du: number, dv: number): number {
  const d = map.dir(du, dv);
  return Math.atan2(d.y, d.x);
}

/** Wände eines Raums mit Türöffnung in der Wand `side`; hinter der Öffnung ein Riegel (geschlossener Raum, T-1). */
function wallsWithDoor(bounds: Rect, floor: Rect, side: DoorSide): Rect[] {
  const t = ROOM_WALL;
  const top: Rect = { x: bounds.x, y: bounds.y, w: bounds.w, h: t };
  const bottom: Rect = { x: bounds.x, y: floor.y + floor.h, w: bounds.w, h: t };
  const left: Rect = { x: bounds.x, y: bounds.y, w: t, h: bounds.h };
  const right: Rect = { x: floor.x + floor.w, y: bounds.y, w: t, h: bounds.h };
  const walls = { N: top, S: bottom, W: left, O: right };
  const out: Rect[] = (['N', 'S', 'W', 'O'] as const).filter((s) => s !== side).map((s) => walls[s]);
  const half = ROOM_DOOR_W / 2;
  if (side === 'N' || side === 'S') {
    const w = side === 'N' ? top : bottom;
    const doorX = floor.x + floor.w / 2 - half;
    out.push({ x: w.x, y: w.y, w: doorX - w.x, h: t });
    out.push({ x: doorX + ROOM_DOOR_W, y: w.y, w: w.x + w.w - doorX - ROOM_DOOR_W, h: t });
    out.push({ x: doorX, y: side === 'S' ? w.y + 6 : w.y, w: ROOM_DOOR_W, h: t - 6 });
  } else {
    const w = side === 'W' ? left : right;
    const doorY = floor.y + floor.h / 2 - half;
    out.push({ x: w.x, y: w.y, w: t, h: doorY - w.y });
    out.push({ x: w.x, y: doorY + ROOM_DOOR_W, w: t, h: w.y + w.h - doorY - ROOM_DOOR_W });
    out.push({ x: side === 'O' ? w.x + 6 : w.x, y: doorY, w: t - 6, h: ROOM_DOOR_W });
  }
  return out;
}

/** Raumgeometrie eines Innenraums mit Ursprung (linke obere Ecke einschließlich Wand). */
export function buildRoom(spec: EnterableBuildingSpec, origin: Vec2, doors: Door[]): Interior {
  const t = ROOM_WALL;
  const side: DoorSide = doors[0]?.side ?? spec.doors[0]?.side ?? 'S';
  const upright = side === 'O' || side === 'W';
  const fw = upright ? NORM.d : NORM.w;
  const fh = upright ? NORM.w : NORM.d;
  const bounds: Rect = { x: origin.x, y: origin.y, w: fw + 2 * t, h: fh + 2 * t };
  const floor: Rect = { x: origin.x + t, y: origin.y + t, w: fw, h: fh };
  const map = normToWorld(side, floor);
  const design = spec.design ?? ROOM_DESIGNS[spec.id] ?? LEERER_RAUM;
  const furniture: Furniture[] = design.furniture.map(([kind, u, v, w, d]) => ({ kind, rect: map.rect(u, v, w, d) }));
  const decor: Decor[] = design.decor.map(([kind, u, v, w, d]) => ({ kind, rect: map.rect(u, v, w, d) }));
  const exit = map.point(NORM.w / 2, NORM.d - PLAYER.radius - 2);
  const entry = map.point(NORM.w / 2, NORM.d - PLAYER.radius - 2 - ENTRY_STEP);
  const exitMark = map.rect(NORM.w / 2 - ROOM_DOOR_W / 2, NORM.d, ROOM_DOOR_W, t);
  const at = (p: readonly [number, number]): Vec2 => map.point(p[0], p[1]);
  const npcPos = at(design.npc);
  const npc: Provider = {
    id: spec.npc.id,
    kind: 'npc',
    displayName: spec.npc.displayName,
    greeting: spec.npc.greeting,
    x: npcPos.x,
    y: npcPos.y,
    interiorId: spec.id,
  };
  // Haupt-NPC sowie Kollegin bzw. Kollege blicken zur Tür, Besuch zur Rückwand.
  const people: InteriorPerson[] = [{ provider: npc, look: spec.npc.look, facing: facingFrom(map, 0, 1) }];
  (spec.extras ?? []).slice(0, design.extras.length).forEach((e, i) => {
    const pos = at(design.extras[i]!);
    people.push({
      provider: { id: e.id, kind: 'npc', displayName: e.displayName, greeting: e.greeting, x: pos.x, y: pos.y, interiorId: spec.id },
      look: e.look,
      facing: facingFrom(map, 0, i === 0 ? 1 : -1),
    });
  });
  return {
    id: spec.id,
    label: spec.label,
    template: spec.template,
    exitSide: side,
    exitDir: dirOf[side],
    bounds,
    floor,
    colliders: [...wallsWithDoor(bounds, floor, side), ...furniture.map((fu) => fu.rect)],
    furniture,
    decor,
    design: { floor: design.floor, wall: design.wall },
    entry,
    exit,
    exitMark,
    npc,
    npcLook: spec.npc.look,
    people,
    doors,
  };
}

export interface InteriorDerivation {
  readonly interiors: Interior[];
  readonly errors: string[];
}

/**
 * Innenräume einer Karte ableiten: je Katalogeintrag, dessen Gebäude auf der Karte existieren, ein Raum außerhalb der
 * Kartenfläche (rechts neben der Karte, zeilenweise). Karten ohne passende Gebäude (Diedorf-Fixture) erhalten keine.
 */
export function deriveInteriors(spec: WorldSpecV2 | undefined, catalog: readonly EnterableBuildingSpec[] = [...ENTERABLE_BUILDINGS, ...ENTERABLE_WELTEN, ...ENTERABLE_HAEUSER]): InteriorDerivation {
  if (!spec) return { interiors: [], errors: [] };
  const byId = new Map((spec.buildings ?? []).map((b) => [b.id, b]));
  const interiors: Interior[] = [];
  const errors: string[] = [];
  let index = 0;
  const vergeben = new Set<string>();
  for (const entry of catalog) {
    if (entry.welt !== undefined && entry.welt !== spec.id) continue;
    const found = entry.doors.map((d) => ({ d, b: byId.get(d.buildingId) }));
    if (found.every((x) => !x.b)) continue;
    const missing = found.filter((x) => !x.b).map((x) => x.d.buildingId);
    if (missing.length > 0) errors.push(`Innenraum ${entry.id}: Gebäude fehlt (${missing.join(', ')})`);
    const doors = found.filter((x) => x.b).map((x) => {
      const door = doorFor(x.b!, x.d.side, entry.id, x.d.offset);
      // Zweiter Zugang am selben Gebäude (Burgverlies, Wurzelgang): eigene Türkennung
      const id = vergeben.has(door.id) ? `${door.id}-${x.d.side.toLowerCase()}` : door.id;
      vergeben.add(id);
      return { ...door, id };
    });
    const origin: Vec2 = {
      x: spec.width + FIELD.gap + (index % FIELD.cols) * FIELD.w,
      y: FIELD.gap + Math.floor(index / FIELD.cols) * FIELD.h,
    };
    interiors.push(buildRoom(entry, origin, doors));
    index++;
  }
  return { interiors, errors };
}
