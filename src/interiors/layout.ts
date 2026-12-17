// Innenräume als begehbare Raumkarten (GB-1, G-E2). Jeder Innenraum liegt außerhalb der Kartenfläche in einem eigenen
// Feld; die Spielfigur wechselt beim Betreten dorthin und kollidiert nur noch mit Wänden und Einrichtung des Raums.
// Rein, ohne Phaser: Geometrie, Kollision, Türen und Standort des Aufgaben-NPCs.

import { PLAYER } from '../config';
import type { BuildingSpec, WorldSpecV2 } from '../world/spec/types';
import type { Provider, Rect, Vec2 } from '../world/types';
import { ENTERABLE_BUILDINGS, type DoorSide, type EnterableBuildingSpec, type RoomTemplate } from './catalog';

/** Innenmaß eines Raums (begehbare Fläche ohne Wände) und Wandstärke in Weltpixeln. */
export const ROOM_INNER = { w: 320, h: 192 } as const;
export const ROOM_WALL = 16;
/** Breite der Türöffnung in der Südwand des Raums. */
export const ROOM_DOOR_W = 32;
/** Abstand der Innenraumfelder außerhalb der Karte. */
const FIELD = { w: 640, h: 480, gap: 512, cols: 6 } as const;
/** Abstand des Außentürpunkts vom Berührpunkt der Tür (Spielfigur mit ihrem Radius an der Gebäudekante). */
export const DOOR_OUTSIDE_GAP = 4;
/** Abstand des Außentürpunkts von der Gebäudekante (Spielfigur steht frei vor der Wand). */
const DOOR_OUTSIDE = PLAYER.radius + DOOR_OUTSIDE_GAP;

/** Einrichtungsgegenstand (kollidierend, Darstellung je Art). */
export type FurnitureKind = 'theke' | 'regal' | 'tisch' | 'werkbank' | 'heu' | 'kiste' | 'bank' | 'pult';

export interface Furniture {
  readonly kind: FurnitureKind;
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
  /** Raum einschließlich Wänden (Kamerabegrenzung, Darstellung). */
  readonly bounds: Rect;
  /** Begehbare Innenfläche. */
  readonly floor: Rect;
  /** Wände und Einrichtung. */
  readonly colliders: readonly Rect[];
  readonly furniture: readonly Furniture[];
  /** Startposition nach dem Betreten (vor der Innentür). */
  readonly entry: Vec2;
  /** Punkt vor der Innentür (Südwand); wer von hier nach unten läuft, verlässt den Raum (T-1). */
  readonly exit: Vec2;
  /** Türöffnung der Südwand (Darstellung). */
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

/** Einrichtung je Raumvorlage, relativ zur linken oberen Ecke der Innenfläche. NPC-Standort ebenfalls relativ. */
function templateLayout(t: RoomTemplate): { furniture: Furniture[]; npc: Vec2; extras: [Vec2, Vec2] } {
  const { w } = ROOM_INNER;
  const f = (kind: FurnitureKind, x: number, y: number, rw: number, rh: number): Furniture => ({ kind, rect: { x, y, w: rw, h: rh } });
  switch (t) {
    case 'laden':
      return {
        furniture: [
          f('regal', 0, 0, w, 20),
          f('theke', 96, 52, 128, 20),
          f('regal', 0, 40, 20, 96),
          f('regal', w - 20, 40, 20, 96),
          f('kiste', 40, 132, 24, 24),
        ],
        npc: { x: w / 2, y: 90 },
        extras: [{ x: 60, y: 100 }, { x: 252, y: 150 }],
      };
    case 'halle':
      return {
        furniture: [
          f('regal', 32, 24, 88, 16),
          f('regal', w - 120, 24, 88, 16),
          f('regal', 32, 88, 88, 16),
          f('regal', w - 120, 88, 88, 16),
          f('kiste', 8, 152, 24, 24),
          f('kiste', w - 32, 152, 24, 24),
        ],
        npc: { x: w / 2, y: 64 },
        extras: [{ x: 76, y: 64 }, { x: w - 76, y: 140 }],
      };
    case 'saal':
      return {
        furniture: [
          f('pult', w / 2 - 40, 12, 80, 20),
          f('tisch', 24, 72, 80, 20),
          f('tisch', w - 104, 72, 80, 20),
          f('bank', 24, 120, 80, 14),
          f('bank', w - 104, 120, 80, 14),
        ],
        npc: { x: w / 2, y: 52 },
        extras: [{ x: 64, y: 56 }, { x: 60, y: 168 }],
      };
    case 'werkstatt':
      return {
        furniture: [
          f('werkbank', 0, 0, 120, 24),
          f('regal', w - 100, 0, 100, 20),
          f('werkbank', 0, 72, 24, 80),
          f('kiste', w - 44, 112, 28, 28),
          f('kiste', w - 44, 144, 28, 28),
        ],
        npc: { x: w / 2, y: 60 },
        extras: [{ x: 90, y: 120 }, { x: 236, y: 150 }],
      };
    case 'stall':
      return {
        furniture: [
          f('heu', 0, 0, 72, 40),
          f('heu', w - 72, 0, 72, 40),
          f('heu', 0, 96, 48, 40),
          f('kiste', w - 40, 120, 28, 28),
          f('werkbank', w / 2 - 48, 0, 96, 20),
        ],
        npc: { x: w / 2, y: 64 },
        extras: [{ x: 110, y: 110 }, { x: 232, y: 84 }],
      };
  }
}

/** Raumgeometrie eines Innenraums mit Ursprung (linke obere Ecke einschließlich Wand). */
export function buildRoom(spec: EnterableBuildingSpec, origin: Vec2, doors: Door[]): Interior {
  const t = ROOM_WALL;
  const { w, h } = ROOM_INNER;
  const bounds: Rect = { x: origin.x, y: origin.y, w: w + 2 * t, h: h + 2 * t };
  const floor: Rect = { x: origin.x + t, y: origin.y + t, w, h };
  const doorX = floor.x + w / 2 - ROOM_DOOR_W / 2;
  const walls: Rect[] = [
    { x: bounds.x, y: bounds.y, w: bounds.w, h: t },
    { x: bounds.x, y: bounds.y, w: t, h: bounds.h },
    { x: bounds.x + bounds.w - t, y: bounds.y, w: t, h: bounds.h },
    // Südwand mit Türöffnung, dahinter ein Türblatt-Riegel: der Raum ist geschlossen, verlassen wird durch Hineinlaufen in die Öffnung (T-1).
    { x: bounds.x, y: floor.y + h, w: doorX - bounds.x, h: t },
    { x: doorX + ROOM_DOOR_W, y: floor.y + h, w: bounds.x + bounds.w - doorX - ROOM_DOOR_W, h: t },
    { x: doorX, y: floor.y + h + 6, w: ROOM_DOOR_W, h: t - 6 },
  ];
  const layout = templateLayout(spec.template);
  const furniture = layout.furniture.map((fu) => ({ kind: fu.kind, rect: { ...fu.rect, x: fu.rect.x + floor.x, y: fu.rect.y + floor.y } }));
  const exit: Vec2 = { x: floor.x + w / 2, y: floor.y + h - PLAYER.radius - 2 };
  const npc: Provider = {
    id: spec.npc.id,
    kind: 'npc',
    displayName: spec.npc.displayName,
    greeting: spec.npc.greeting,
    x: floor.x + layout.npc.x,
    y: floor.y + layout.npc.y,
    interiorId: spec.id,
  };
  const people: InteriorPerson[] = [{ provider: npc, look: spec.npc.look, facing: Math.PI / 2 }];
  (spec.extras ?? []).slice(0, layout.extras.length).forEach((e, i) => {
    const pos = layout.extras[i]!;
    people.push({
      provider: { id: e.id, kind: 'npc', displayName: e.displayName, greeting: e.greeting, x: floor.x + pos.x, y: floor.y + pos.y, interiorId: spec.id },
      look: e.look,
      // Kollegin bzw. Kollege blickt in den Raum, Besuch zur Theke bzw. nach oben.
      facing: i === 0 ? Math.PI / 2 : -Math.PI / 2,
    });
  });
  return {
    id: spec.id,
    label: spec.label,
    template: spec.template,
    bounds,
    floor,
    colliders: [...walls, ...furniture.map((fu) => fu.rect)],
    furniture,
    entry: { x: exit.x, y: exit.y - 24 },
    exit,
    exitMark: { x: doorX, y: floor.y + h, w: ROOM_DOOR_W, h: t },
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
export function deriveInteriors(spec: WorldSpecV2 | undefined, catalog: readonly EnterableBuildingSpec[] = ENTERABLE_BUILDINGS): InteriorDerivation {
  if (!spec) return { interiors: [], errors: [] };
  const byId = new Map((spec.buildings ?? []).map((b) => [b.id, b]));
  const interiors: Interior[] = [];
  const errors: string[] = [];
  let index = 0;
  for (const entry of catalog) {
    const found = entry.doors.map((d) => ({ d, b: byId.get(d.buildingId) }));
    if (found.every((x) => !x.b)) continue;
    const missing = found.filter((x) => !x.b).map((x) => x.d.buildingId);
    if (missing.length > 0) errors.push(`Innenraum ${entry.id}: Gebäude fehlt (${missing.join(', ')})`);
    const doors = found.filter((x) => x.b).map((x) => doorFor(x.b!, x.d.side, entry.id, x.d.offset));
    const origin: Vec2 = {
      x: spec.width + FIELD.gap + (index % FIELD.cols) * FIELD.w,
      y: FIELD.gap + Math.floor(index / FIELD.cols) * FIELD.h,
    };
    interiors.push(buildRoom(entry, origin, doors));
    index++;
  }
  return { interiors, errors };
}
