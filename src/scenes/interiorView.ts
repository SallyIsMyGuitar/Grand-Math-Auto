import Phaser from 'phaser';
import type { Door, Furniture, Interior, RoomTemplate } from '../interiors';
import { PALETTE_V2 as P } from './chunks/palette';
import { passantBild } from './pixelArt/passanten';
import { createPixelPassant } from './pixelArt/pixelLayer';
import { createPedestrianGraphic } from './worldRenderer';

// Darstellung der betretbaren Gebäude (GB-1/GB-2): Türblätter an den Außenwänden und die Innenräume außerhalb der
// Kartenfläche. Reine Darstellung in Palette v2; Kollision und Türen kommen aus `src/interiors`. Die Chunk-Darstellung
// der Karte bleibt unberührt (eigene Grafikobjekte über den Chunks).

/** Türen liegen über den Chunks (Tiefe 0) und unter Figuren und Fahrzeugen. */
export const DOOR_DEPTH = 1;
const ROOM_DEPTH = 1;
const NPC_DEPTH = 4;

/** Türblatt mit Rahmen, Klinke und Stufe auf der Gebäudekante. */
export function drawDoors(scene: Phaser.Scene, doors: readonly Door[]): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics().setDepth(DOOR_DEPTH);
  for (const d of doors) {
    const m = d.mark;
    const vertical = d.side === 'O' || d.side === 'W';
    // Stufe vor der Tür
    g.fillStyle(P.N5, 1);
    if (vertical) g.fillRect(d.side === 'O' ? m.x + m.w : m.x - 4, m.y - 2, 4, m.h + 4);
    else g.fillRect(m.x - 2, d.side === 'S' ? m.y + m.h : m.y - 4, m.w + 4, 4);
    g.fillStyle(P.N1, 1);
    g.fillRect(m.x - 1, m.y - 1, m.w + 2, m.h + 2);
    g.fillStyle(P.H2, 1);
    g.fillRect(m.x, m.y, m.w, m.h);
    g.fillStyle(P.H3, 1);
    if (vertical) g.fillRect(m.x + 1, m.y + 1, m.w - 2, 1);
    else g.fillRect(m.x + 1, m.y + 1, 1, m.h - 2);
    g.fillStyle(P.A1, 1);
    if (vertical) g.fillRect(m.x + Math.floor(m.w / 2) - 1, m.y + m.h - 6, 2, 2);
    else g.fillRect(m.x + m.w - 6, m.y + Math.floor(m.h / 2) - 1, 2, 2);
  }
  return g;
}

const FLOOR: Record<RoomTemplate, { base: number; line: number; alt: number }> = {
  laden: { base: P.E3, line: P.E2, alt: P.E4 },
  saal: { base: P.H3, line: P.H2, alt: P.H4 },
  halle: { base: P.N6, line: P.N5, alt: P.N7 },
  werkstatt: { base: P.N5, line: P.N4, alt: P.S2 },
  stall: { base: P.E4, line: P.E3, alt: P.N7 },
};

/** Boden mit Dielen (Holz), Fliesen (Halle) oder Estrich (Werkstatt, Stall). */
function drawFloor(g: Phaser.GameObjects.Graphics, room: Interior): void {
  const f = room.floor;
  const c = FLOOR[room.template];
  g.fillStyle(c.base, 1);
  g.fillRect(f.x, f.y, f.w, f.h);
  if (room.template === 'halle') {
    g.fillStyle(c.alt, 1);
    for (let y = 0; y < f.h; y += 16) for (let x = (y / 16) % 2 === 0 ? 0 : 16; x < f.w; x += 32) g.fillRect(f.x + x, f.y + y, 16, 16);
    return;
  }
  if (room.template === 'laden' || room.template === 'saal') {
    g.fillStyle(c.line, 1);
    for (let y = 8; y < f.h; y += 8) g.fillRect(f.x, f.y + y, f.w, 1);
    for (let y = 0, row = 0; y < f.h; y += 8, row++) for (let x = (row * 37) % 64; x < f.w; x += 64) g.fillRect(f.x + x, f.y + y, 1, 8);
    return;
  }
  // Estrich bzw. Stroh: fest verteilte Flecken (deterministisch).
  g.fillStyle(c.line, 1);
  for (let i = 0; i < 90; i++) {
    const x = (i * 73) % f.w;
    const y = (i * 41 + (i % 7) * 13) % f.h;
    g.fillRect(f.x + x, f.y + y, room.template === 'stall' ? 6 : 3, room.template === 'stall' ? 1 : 3);
  }
}

const FURNITURE: Record<Furniture['kind'], { top: number; side: number; light: number }> = {
  theke: { top: P.H2, side: P.H1, light: P.H3 },
  regal: { top: P.E2, side: P.E1, light: P.E3 },
  tisch: { top: P.H3, side: P.H2, light: P.H4 },
  bank: { top: P.H2, side: P.H1, light: P.H3 },
  pult: { top: P.E2, side: P.E1, light: P.E4 },
  werkbank: { top: P.N4, side: P.N2, light: P.N5 },
  heu: { top: P.E4, side: P.E3, light: P.N7 },
  kiste: { top: P.E3, side: P.E2, light: P.E4 },
};

const WAREN = [P.A2, P.A3, P.A4, P.A1, P.A5, P.A6, P.A7, P.W3];

function drawFurniture(g: Phaser.GameObjects.Graphics, fu: Furniture, seed: number): void {
  const r = fu.rect;
  const c = FURNITURE[fu.kind];
  g.fillStyle(P.N0, 0.35);
  g.fillRect(r.x + 2, r.y + 3, r.w, r.h);
  g.fillStyle(c.side, 1);
  g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle(c.top, 1);
  g.fillRect(r.x + 1, r.y + 1, r.w - 2, r.h - 4);
  g.fillStyle(c.light, 1);
  g.fillRect(r.x + 1, r.y + 1, r.w - 2, 1);
  if (fu.kind === 'regal') {
    // Waren in den Fächern
    const vertical = r.h > r.w;
    const n = Math.floor((vertical ? r.h : r.w) / 8);
    for (let i = 0; i < n; i++) {
      g.fillStyle(WAREN[(i + seed) % WAREN.length]!, 1);
      if (vertical) g.fillRect(r.x + 4, r.y + 4 + i * 8, r.w - 8, 4);
      else g.fillRect(r.x + 3 + i * 8, r.y + 4, 4, r.h - 9);
    }
  } else if (fu.kind === 'kiste') {
    g.fillStyle(c.side, 1);
    g.fillRect(r.x + 2, r.y + Math.floor(r.h / 2) - 2, r.w - 4, 2);
    g.fillRect(r.x + Math.floor(r.w / 2) - 1, r.y + 2, 2, r.h - 6);
  } else if (fu.kind === 'heu') {
    g.fillStyle(c.side, 1);
    for (let y = 5; y < r.h - 4; y += 5) g.fillRect(r.x + 2 + ((y * 3) % 7), r.y + y, r.w - 8, 1);
  } else if (fu.kind === 'werkbank') {
    g.fillStyle(P.A2, 1);
    g.fillRect(r.x + 6, r.y + 5, 8, 3);
    g.fillStyle(P.N7, 1);
    g.fillRect(r.x + 18, r.y + 6, 10, 2);
  } else if (fu.kind === 'theke') {
    g.fillStyle(P.N8, 1);
    g.fillRect(r.x + 10, r.y + 4, 10, 6);
    g.fillStyle(P.A1, 1);
    g.fillRect(r.x + r.w - 26, r.y + 4, 14, 8);
  }
}

/** Ein Innenraum: Wände, Boden, Einrichtung, Ausgang und Raumname. */
function drawRoom(scene: Phaser.Scene, room: Interior, seed: number): Phaser.GameObjects.GameObject[] {
  const g = scene.add.graphics().setDepth(ROOM_DEPTH);
  const b = room.bounds;
  g.fillStyle(P.N2, 1);
  g.fillRect(b.x, b.y, b.w, b.h);
  g.fillStyle(P.N3, 1);
  g.fillRect(b.x + 2, b.y + 2, b.w - 4, 2);
  drawFloor(g, room);
  // Schatten der Nordwand auf dem Boden
  g.fillStyle(P.N0, 0.25);
  g.fillRect(room.floor.x, room.floor.y, room.floor.w, 4);
  room.furniture.forEach((fu, i) => drawFurniture(g, fu, seed + i));
  // Ausgang: Öffnung, Fußmatte, Pfeil nach unten
  const m = room.exitMark;
  g.fillStyle(P.N0, 1);
  g.fillRect(m.x, m.y, m.w, m.h);
  g.fillStyle(P.R2, 1);
  g.fillRect(m.x + 2, m.y - 10, m.w - 4, 8);
  g.fillStyle(P.R3, 1);
  g.fillRect(m.x + 4, m.y - 8, m.w - 8, 1);
  g.fillStyle(P.N8, 1);
  g.fillTriangle(m.x + m.w / 2 - 5, m.y + 4, m.x + m.w / 2 + 5, m.y + 4, m.x + m.w / 2, m.y + 10);
  const label = scene.add
    .text(b.x + b.w / 2, b.y + 4, room.label.toUpperCase(), { fontFamily: "'Press Start 2P', monospace", fontSize: '8px', color: '#fbf3de' })
    .setOrigin(0.5, 0)
    .setDepth(ROOM_DEPTH + 0.1)
    .setResolution(2);
  return [g, label];
}

/** Alle Innenräume samt Aufgaben-NPCs; einmal angelegt, die Kamera zeigt jeweils nur einen. */
export class InteriorView {
  private readonly objects: Phaser.GameObjects.GameObject[] = [];
  private readonly npcs: { gfx: Phaser.GameObjects.Image | Phaser.GameObjects.Graphics; facing: number }[] = [];

  constructor(
    scene: Phaser.Scene,
    interiors: readonly Interior[],
    doors: readonly Door[],
    passanten: boolean,
    /** OV-2: Figuren im glatten Stil (statt der umgefärbten Pixel-Spielfigur). */
    figur?: (look: number) => Phaser.GameObjects.Image,
  ) {
    if (interiors.length === 0) return;
    this.objects.push(drawDoors(scene, doors));
    interiors.forEach((room, i) => {
      this.objects.push(...drawRoom(scene, room, i * 3));
      for (const person of room.people) {
        const gfx = figur ? figur(person.look) : passanten ? createPixelPassant(scene, person.look) : createPedestrianGraphic(scene);
        gfx.setPosition(Math.round(person.provider.x), Math.round(person.provider.y)).setDepth(NPC_DEPTH);
        this.npcs.push({ gfx, facing: person.facing });
      }
    });
  }

  /** Leerlaufbewegung der NPCs (feste Blickrichtung je Person). */
  update(steps: number): void {
    for (const n of this.npcs) if (n.gfx instanceof Phaser.GameObjects.Image) n.gfx.setFrame(passantBild(n.facing, false, 0, steps));
  }

  destroy(): void {
    for (const o of this.objects.splice(0)) o.destroy();
    for (const n of this.npcs.splice(0)) n.gfx.destroy();
  }
}
