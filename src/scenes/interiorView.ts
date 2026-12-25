import Phaser from 'phaser';
import type { Decor, Door, Furniture, Interior } from '../interiors';
import type { Rect } from '../world/types';
import { PALETTE_V2 as P, stufe } from './chunks/palette';
import { passantBild } from './pixelArt/passanten';
import { createPixelPassant } from './pixelArt/pixelLayer';
import { createPedestrianGraphic } from './worldRenderer';
import { nurImAusschnitt, umkreis } from './sichtpruefung';
import { istBetriebsmoebel, zeichneBetriebsmoebel } from './moebelBetriebe34';
import { MATTE, TUER_FORM, mattenLeuchten, tuerRechteck } from './tuerOptik';

// Darstellung der betretbaren Gebäude: Türblätter an den Außenwänden und die Innenräume außerhalb der Kartenfläche.
// IR-1: Jeder Raum zeigt Boden, Wandfarbe, Einrichtung und Wandschmuck seines Gebäudes (Daten in `src/interiors/rooms.ts`),
// dazu ein Namensschild an der Rückwand. Reine Darstellung in Palette v2; Kollision und Türen kommen aus `src/interiors`.

/** Türen liegen über den Chunks (Tiefe 0) und unter Figuren und Fahrzeugen. */
export const DOOR_DEPTH = 1;
const ROOM_DEPTH = 1;
const NPC_DEPTH = 4;

type G = Phaser.GameObjects.Graphics;

/** TG-1: Außentüren im Handheld-Stil (Form in `tuerOptik.ts`), je Türseite gedreht. */
export function drawDoors(scene: Phaser.Scene, doors: readonly Door[]): G[] {
  // ST-1: eine Grafik je Tür, damit nur die Türen im Bild gezeichnet werden.
  return doors.map((d) => {
    const g = scene.add.graphics().setDepth(DOOR_DEPTH);
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const t of TUER_FORM) {
      const r = tuerRechteck(d, t.u0, t.v0, t.u1, t.v1);
      g.fillStyle(t.farbe, 1);
      g.fillRect(r.x, r.y, r.w, r.h);
      [x0, y0, x1, y1] = [Math.min(x0, r.x), Math.min(y0, r.y), Math.max(x1, r.x + r.w), Math.max(y1, r.y + r.h)];
    }
    return nurImAusschnitt(g, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
  });
}

/** TG-1: weißer Leuchtrahmen um die Fußmatten; eine Grafik, nur neu gezeichnet, wenn eine Tür in Spielernähe ist. */
class MattenLeuchten {
  private readonly g: G;
  private readonly matten: { r: Rect; mitte: { x: number; y: number }; raum: string }[];
  private aktiv = false;

  constructor(scene: Phaser.Scene, doors: readonly Door[]) {
    this.g = scene.add.graphics().setDepth(DOOR_DEPTH + 0.1);
    this.matten = doors.map((d) => {
      const r = tuerRechteck(d, MATTE.u0 - 2, MATTE.v0 - 2, MATTE.u1 + 2, MATTE.v1 + 2);
      return { r, mitte: { x: r.x + r.w / 2, y: r.y + r.h / 2 }, raum: d.interiorId };
    });
  }

  update(steps: number, spieler: { x: number; y: number } | null, gesperrt: ReadonlySet<string>): void {
    if (this.aktiv) this.g.clear();
    this.aktiv = false;
    if (!spieler) return;
    for (const m of this.matten) {
      // Verschlossene besondere Räume (SM-E1) leuchten nicht, sie öffnen sich ja nicht.
      if (gesperrt.has(m.raum)) continue;
      const a = mattenLeuchten(steps, Math.hypot(spieler.x - m.mitte.x, spieler.y - m.mitte.y));
      if (a <= 0) continue;
      this.aktiv = true;
      const r = m.r;
      this.g.fillStyle(P.N8, a);
      this.g.fillRect(r.x, r.y, r.w, 2);
      this.g.fillRect(r.x, r.y + r.h - 2, r.w, 2);
      this.g.fillRect(r.x, r.y + 2, 2, r.h - 4);
      this.g.fillRect(r.x + r.w - 2, r.y + 2, 2, r.h - 4);
    }
  }

  destroy(): void {
    this.g.destroy();
  }
}

const col = (name: string): number => (P as Record<string, number>)[name] ?? P.N5;

// ---------------------------------------------------------------- Boden

function drawFloor(g: G, room: Interior): void {
  const f = room.floor;
  const base = col(room.design.floor.base);
  const mu = col(room.design.floor.muster);
  g.fillStyle(base, 1);
  g.fillRect(f.x, f.y, f.w, f.h);
  g.fillStyle(mu, 1);
  switch (room.design.floor.art) {
    case 'dielen': {
      // Dielen quer zur längeren Raumseite, versetzte Stöße
      const horiz = f.w >= f.h;
      const len = horiz ? f.w : f.h;
      const across = horiz ? f.h : f.w;
      for (let a = 8, row = 0; a <= across; a += 8, row++) {
        if (horiz) g.fillRect(f.x, f.y + a - 1, len, 1);
        else g.fillRect(f.x + a - 1, f.y, 1, len);
        for (let b = (row * 37) % 64; b < len; b += 64) {
          if (horiz) g.fillRect(f.x + b, f.y + a - 8, 1, 7);
          else g.fillRect(f.x + a - 8, f.y + b, 7, 1);
        }
      }
      break;
    }
    case 'fliesen':
      for (let y = 0; y < f.h; y += 16) for (let x = (y / 16) % 2 === 0 ? 0 : 16; x < f.w; x += 32) g.fillRect(f.x + x, f.y + y, 16, 16);
      break;
    case 'kacheln':
      for (let y = 0; y < f.h; y += 8) g.fillRect(f.x, f.y + y, f.w, 1);
      for (let x = 0; x < f.w; x += 8) g.fillRect(f.x + x, f.y, 1, f.h);
      break;
    case 'stein':
      // Große Steinplatten im Verband
      for (let y = 0, row = 0; y < f.h; y += 24, row++) {
        g.fillRect(f.x, f.y + y, f.w, 1);
        for (let x = row % 2 === 0 ? 0 : 20; x < f.w; x += 40) g.fillRect(f.x + x, f.y + y, 1, 24);
      }
      break;
    case 'hallenboden':
      for (let y = 0; y < f.h; y += 6) g.fillRect(f.x, f.y + y, f.w, 1);
      break;
    case 'teppichboden':
      for (let y = 2; y < f.h; y += 4) for (let x = (y % 8) === 2 ? 0 : 2; x < f.w; x += 4) g.fillRect(f.x + x, f.y + y, 1, 1);
      break;
    case 'estrich':
      for (let i = 0; i < Math.floor((f.w * f.h) / 600); i++) {
        const x = (i * 73) % f.w;
        const y = (i * 41 + (i % 7) * 13) % f.h;
        g.fillRect(f.x + x, f.y + y, 3, 2);
      }
      break;
    case 'stroh':
      for (let i = 0; i < Math.floor((f.w * f.h) / 180); i++) {
        const x = (i * 73) % (f.w - 6);
        const y = (i * 41 + (i % 7) * 13) % f.h;
        if (i % 2 === 0) g.fillRect(f.x + x, f.y + y, 6, 1);
        else g.fillRect(f.x + x + 2, f.y + y, 1, 4);
      }
      break;
  }
}

// ---------------------------------------------------------------- Bausteine

/** Möbelkörper mit Schlagschatten, Seitenfläche, Deckfläche und Lichtkante. */
function box(g: G, r: Rect, side: number, top: number, light?: number): void {
  g.fillStyle(P.N0, 0.35);
  g.fillRect(r.x + 2, r.y + 3, r.w, r.h);
  g.fillStyle(side, 1);
  g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle(top, 1);
  g.fillRect(r.x + 1, r.y + 1, r.w - 2, Math.max(1, r.h - 4));
  if (light !== undefined) {
    g.fillStyle(light, 1);
    g.fillRect(r.x + 1, r.y + 1, r.w - 2, 1);
  }
}

/** Reihe kleiner Rechtecke entlang der längeren Seite (Waren, Bücher, Brote …). */
function reihe(g: G, r: Rect, farben: readonly number[], step: number, dicke: number, rand = 3, seed = 0): void {
  const horiz = r.w >= r.h;
  const len = horiz ? r.w : r.h;
  const tiefe = horiz ? r.h : r.w;
  const n = Math.floor((len - 2 * rand) / step);
  for (let i = 0; i < n; i++) {
    g.fillStyle(farben[(i + seed) % farben.length]!, 1);
    const a = rand + i * step;
    const t = Math.min(dicke, tiefe - 2 * rand);
    if (horiz) g.fillRect(r.x + a, r.y + rand, step - 2, t);
    else g.fillRect(r.x + rand, r.y + a, t, step - 2);
  }
}

const WAREN = [P.A2, P.A3, P.A4, P.A1, P.A5, P.A6, P.A7, P.W3];
const BUECHER = [P.R2, P.A4, P.G3, P.A1, P.R3, P.B2, P.A5, P.E2, P.W2];

function streifen(g: G, r: Rect, farbe: number, abstand: number): void {
  g.fillStyle(farbe, 1);
  if (r.w >= r.h) for (let x = r.x + abstand; x < r.x + r.w - 1; x += abstand) g.fillRect(x, r.y + 1, 1, r.h - 2);
  else for (let y = r.y + abstand; y < r.y + r.h - 1; y += abstand) g.fillRect(r.x + 1, y, r.w - 2, 1);
}

function kreis(g: G, cx: number, cy: number, rad: number, farbe: number, alpha = 1): void {
  g.fillStyle(farbe, alpha);
  g.fillCircle(cx, cy, rad);
}

// ---------------------------------------------------------------- Einrichtung

function drawFurniture(g: G, fu: Furniture, seed: number): void {
  const r = fu.rect;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const horiz = r.w >= r.h;
  if (istBetriebsmoebel(fu.kind)) {
    zeichneBetriebsmoebel(g, fu.kind, r);
    return;
  }
  switch (fu.kind) {
    case 'theke':
      box(g, r, P.H1, P.H2, P.H3);
      g.fillStyle(P.N8, 1);
      g.fillRect(r.x + 6, r.y + 4, 8, 5);
      g.fillStyle(P.A1, 1);
      g.fillRect(r.x + r.w - 16, r.y + 4, 10, 6);
      break;
    case 'regal':
      box(g, r, P.E1, P.E2, P.E3);
      reihe(g, r, WAREN, 8, 6, 3, seed);
      break;
    case 'tisch':
    case 'lesetisch':
    case 'esstisch':
      box(g, r, P.H2, fu.kind === 'lesetisch' ? P.E2 : P.H3, P.H4);
      // Stühle an den Längsseiten
      g.fillStyle(P.E2, 1);
      for (let i = 0; i < 2; i++) {
        if (horiz) {
          g.fillRect(r.x + r.w / 4 + i * (r.w / 2) - 4, r.y - 6, 8, 5);
          g.fillRect(r.x + r.w / 4 + i * (r.w / 2) - 4, r.y + r.h + 1, 8, 5);
        } else {
          g.fillRect(r.x - 6, r.y + r.h / 4 + i * (r.h / 2) - 4, 5, 8);
          g.fillRect(r.x + r.w + 1, r.y + r.h / 4 + i * (r.h / 2) - 4, 5, 8);
        }
      }
      if (fu.kind === 'lesetisch') {
        // Leselampe und aufgeschlagenes Buch
        kreis(g, r.x + 6, r.y + 6, 3, P.A1);
        g.fillStyle(P.N8, 1);
        g.fillRect(cx - 6, cy - 3, 12, 7);
        g.fillStyle(P.N5, 1);
        g.fillRect(cx, cy - 3, 1, 7);
      } else if (fu.kind === 'esstisch') {
        kreis(g, cx, cy, 4, P.N8);
        kreis(g, cx, cy, 2, P.A2);
        g.fillStyle(P.N8, 1);
        g.fillRect(r.x + 6, r.y + 5, 6, 6);
        g.fillRect(r.x + r.w - 12, r.y + r.h - 12, 6, 6);
      } else {
        kreis(g, cx, cy, 3, P.A6);
      }
      break;
    case 'tischrund':
      g.fillStyle(P.N0, 0.35);
      g.fillCircle(cx + 2, cy + 3, r.w / 2);
      g.fillStyle(P.E2, 1);
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]] as const) g.fillCircle(cx + dx * (r.w / 2 + 2), cy + dy * (r.h / 2 + 2), 4);
      kreis(g, cx, cy, r.w / 2, P.N8);
      kreis(g, cx, cy, r.w / 2 - 2, P.N7);
      kreis(g, cx - 3, cy - 2, 2, P.A7);
      break;
    case 'bank':
    case 'kirchenbank':
      box(g, r, P.H1, P.H2, P.H3);
      streifen(g, r, P.H1, 12);
      break;
    case 'pult':
    case 'lehrerpult':
      box(g, r, P.E1, P.E2, P.E4);
      g.fillStyle(P.N8, 1);
      g.fillRect(r.x + 6, r.y + 3, 10, 7);
      g.fillStyle(P.A4, 1);
      g.fillRect(r.x + r.w - 14, r.y + 4, 8, 3);
      kreis(g, cx, cy - 1, 3, P.A2);
      break;
    case 'werkbank':
      box(g, r, P.N2, P.N4, P.N5);
      g.fillStyle(P.A2, 1);
      g.fillRect(r.x + 6, r.y + 5, 8, 3);
      g.fillStyle(P.N7, 1);
      g.fillRect(r.x + 18, r.y + 6, 10, 2);
      g.fillStyle(P.A1, 1);
      g.fillRect(r.x + r.w - 14, r.y + 4, 4, 8);
      break;
    case 'heu':
      box(g, r, P.E3, P.E4, P.N7);
      g.fillStyle(P.E3, 1);
      for (let y = 5; y < r.h - 4; y += 5) g.fillRect(r.x + 2 + ((y * 3) % 7), r.y + y, r.w - 8, 1);
      g.fillStyle(P.E2, 1);
      if (horiz) for (let x = r.x + 12; x < r.x + r.w; x += 20) g.fillRect(x, r.y, 2, r.h);
      else for (let y = r.y + 12; y < r.y + r.h; y += 20) g.fillRect(r.x, y, r.w, 2);
      break;
    case 'kiste':
    case 'kartoffelkiste':
      box(g, r, P.E2, P.E3, P.E4);
      g.fillStyle(P.E2, 1);
      g.fillRect(r.x + 2, r.y + Math.floor(r.h / 2) - 1, r.w - 4, 2);
      g.fillRect(r.x + Math.floor(r.w / 2) - 1, r.y + 2, 2, r.h - 6);
      if (fu.kind === 'kartoffelkiste') {
        for (let i = 0; i < 8; i++) kreis(g, r.x + 5 + ((i * 7) % (r.w - 8)), r.y + 5 + ((i * 5) % (r.h - 9)), 2.5, i % 2 ? P.E4 : P.S3);
      }
      break;
    case 'ofen':
      // Gemauerter Backofen mit Glut
      box(g, r, P.R1, P.R2, P.R3);
      g.fillStyle(P.R1, 1);
      for (let y = r.y + 6; y < r.y + r.h - 4; y += 6) g.fillRect(r.x + 1, y, r.w - 2, 1);
      g.fillStyle(P.N1, 1);
      g.fillRect(cx - 14, r.y + r.h - 16, 28, 12);
      g.fillStyle(P.R4, 1);
      g.fillRect(cx - 12, r.y + r.h - 10, 24, 5);
      g.fillStyle(P.A1, 1);
      g.fillRect(cx - 8, r.y + r.h - 8, 16, 2);
      break;
    case 'brotregal':
      box(g, r, P.E1, P.E2, P.E3);
      for (let x = r.x + 4, i = 0; x < r.x + r.w - 10; x += 12, i++) {
        g.fillStyle(i % 3 === 0 ? P.H2 : i % 3 === 1 ? P.E4 : P.H3, 1);
        g.fillEllipse(x + 5, cy - 1, 10, 7);
        g.fillStyle(P.H4, 1);
        g.fillRect(x + 3, cy - 3, 4, 1);
      }
      break;
    case 'vitrine':
    case 'eistheke':
    case 'kiosk':
      // Theke mit Glasaufsatz und Auslage
      box(g, r, P.H1, P.H2, P.H3);
      g.fillStyle(P.W4, 1);
      g.fillRect(r.x + 3, r.y + 3, r.w - 6, r.h - 9);
      if (fu.kind === 'eistheke') {
        const eis = [P.A7, P.N8, P.H2, P.A3, P.A1, P.R4, P.A5, P.E4];
        for (let i = 0, x = r.x + 5; x < r.x + r.w - 14; x += 14, i++) {
          g.fillStyle(P.B3, 1);
          g.fillRect(x, r.y + 5, 12, r.h - 13);
          g.fillStyle(eis[i % eis.length]!, 1);
          g.fillRect(x + 1, r.y + 6, 10, r.h - 15);
        }
      } else if (fu.kind === 'kiosk') {
        reihe(g, { x: r.x + 3, y: r.y + 3, w: r.w - 6, h: r.h - 9 }, [P.A1, P.A2, P.A6, P.A3], 10, 6, 2, seed);
      } else {
        for (let i = 0, x = r.x + 6; x < r.x + r.w - 12; x += 14, i++) {
          g.fillStyle(i % 2 === 0 ? P.A7 : P.H2, 1);
          g.fillCircle(x + 5, cy - 2, 5);
          g.fillStyle(P.N8, 1);
          g.fillRect(x + 3, cy - 5, 4, 2);
        }
      }
      g.fillStyle(P.N8, 0.5);
      g.fillRect(r.x + 4, r.y + 4, r.w - 8, 1);
      break;
    case 'eistruhe':
    case 'kuehlregal':
      box(g, r, P.B2, P.W4, P.N8);
      g.fillStyle(P.W3, 1);
      g.fillRect(r.x + 3, r.y + 3, r.w - 6, r.h - 8);
      reihe(g, { x: r.x + 3, y: r.y + 3, w: r.w - 6, h: r.h - 8 }, fu.kind === 'eistruhe' ? [P.A7, P.N8, P.A1, P.A3] : [P.N8, P.A1, P.A2, P.A3, P.W2], 8, 4, 2, seed);
      break;
    case 'saecke':
      for (let i = 0; i < 3; i++) {
        const y = r.y + i * (r.h / 3);
        g.fillStyle(P.N0, 0.3);
        g.fillEllipse(cx + 2, y + r.h / 6 + 3, r.w, r.h / 3);
        g.fillStyle(P.N7, 1);
        g.fillEllipse(cx, y + r.h / 6, r.w, r.h / 3);
        g.fillStyle(P.N5, 1);
        g.fillRect(cx - 4, y + r.h / 6 - 1, 8, 2);
      }
      break;
    case 'altar':
      box(g, r, P.N5, P.N8, P.N8);
      g.fillStyle(P.A1, 1);
      g.fillRect(r.x + 2, r.y + r.h - 6, r.w - 4, 2);
      g.fillRect(cx - 1, r.y + 3, 2, 9);
      g.fillRect(cx - 4, r.y + 5, 8, 2);
      break;
    case 'kerze':
      g.fillStyle(P.A1, 1);
      g.fillRect(cx - 3, cy + 1, 6, 4);
      g.fillStyle(P.N8, 1);
      g.fillRect(cx - 1, cy - 3, 3, 6);
      kreis(g, cx, cy - 5, 2, P.A6);
      kreis(g, cx, cy - 5, 4, P.A1, 0.3);
      break;
    case 'orgel':
      box(g, r, P.H1, P.H2, P.H3);
      for (let i = 0, x = r.x + 3; x < r.x + r.w - 3; x += 5, i++) {
        const h = 8 + ((i * 5) % 12);
        g.fillStyle(P.N6, 1);
        g.fillRect(x, r.y + 2, 3, h);
        g.fillStyle(P.N8, 1);
        g.fillRect(x, r.y + 2, 1, h);
      }
      g.fillStyle(P.N8, 1);
      g.fillRect(r.x + 4, r.y + r.h - 8, r.w - 8, 3);
      break;
    case 'taufstein':
      kreis(g, cx + 2, cy + 3, r.w / 2, P.N0, 0.35);
      kreis(g, cx, cy, r.w / 2, P.N5);
      kreis(g, cx, cy, r.w / 2 - 3, P.W3);
      kreis(g, cx - 2, cy - 2, 2, P.W4);
      break;
    case 'schulbank':
      box(g, r, P.E2, P.E4, P.N7);
      // zwei Plätze mit Heften, Stühle davor
      g.fillStyle(P.B2, 1);
      if (horiz) for (const x of [r.x + r.w / 4, r.x + (3 * r.w) / 4]) g.fillRect(x - 5, r.y + r.h + 2, 10, 5);
      else for (const y of [r.y + r.h / 4, r.y + (3 * r.h) / 4]) g.fillRect(r.x + r.w + 2, y - 5, 5, 10);
      g.fillStyle(P.N8, 1);
      if (horiz) for (const x of [r.x + r.w / 4, r.x + (3 * r.w) / 4]) g.fillRect(x - 4, r.y + 4, 8, 6);
      else for (const y of [r.y + r.h / 4, r.y + (3 * r.h) / 4]) g.fillRect(r.x + 4, y - 4, 6, 8);
      break;
    case 'buecherregal':
      box(g, r, P.E1, P.E2, P.E3);
      reihe(g, r, BUECHER, 4, r.w >= r.h ? r.h - 7 : r.w - 7, 2, seed);
      break;
    case 'globus':
      kreis(g, cx + 2, cy + 3, r.w / 2, P.N0, 0.35);
      kreis(g, cx, cy, r.w / 2, P.W2);
      g.fillStyle(P.G3, 1);
      g.fillRect(cx - 4, cy - 3, 5, 4);
      g.fillRect(cx + 1, cy + 1, 4, 3);
      g.lineStyle(1, P.A1, 1);
      g.strokeCircle(cx, cy, r.w / 2);
      break;
    case 'schalter':
      // Amtsschalter: Tresen mit Glasscheibe und Nummernanzeige
      box(g, r, P.B1, P.B2, P.B3);
      g.fillStyle(P.W4, 0.8);
      if (horiz) g.fillRect(r.x + 4, r.y + 2, r.w - 8, 4);
      else g.fillRect(r.x + 2, r.y + 4, 4, r.h - 8);
      g.fillStyle(P.N0, 1);
      g.fillRect(cx - 7, cy, 14, 6);
      g.fillStyle(P.R4, 1);
      g.fillRect(cx - 5, cy + 2, 3, 2);
      g.fillRect(cx - 1, cy + 2, 3, 2);
      g.fillRect(cx + 3, cy + 2, 3, 2);
      break;
    case 'aktenschrank':
      box(g, r, P.S1, P.S2, P.S3);
      streifen(g, r, P.S1, 10);
      reihe(g, r, [P.A1, P.A4, P.A3], 10, 3, 4, seed);
      break;
    case 'pflanze':
      g.fillStyle(P.H2, 1);
      g.fillRect(cx - 4, cy, 8, 7);
      kreis(g, cx, cy - 1, r.w / 2 - 1, P.G2);
      kreis(g, cx - 2, cy - 3, 3, P.G3);
      kreis(g, cx + 3, cy, 3, P.G4);
      break;
    case 'gondel':
    case 'snackregal':
    case 'hofregal':
      box(g, r, P.N4, P.N6, P.N8);
      if (fu.kind === 'hofregal') {
        reihe(g, r, [P.N8, P.E4, P.S3, P.A2, P.G3], 8, 6, 3, seed);
      } else {
        reihe(g, r, fu.kind === 'snackregal' ? [P.A2, P.A1, P.A6, P.A4] : WAREN, 6, 4, 2, seed);
        g.fillStyle(P.N4, 1);
        if (horiz) g.fillRect(r.x + 1, cy, r.w - 2, 1);
        else g.fillRect(cx, r.y + 1, 1, r.h - 2);
        reihe(g, horiz ? { x: r.x, y: cy, w: r.w, h: r.h / 2 } : { x: cx, y: r.y, w: r.w / 2, h: r.h }, WAREN, 6, 4, 2, seed + 3);
      }
      break;
    case 'kasse':
      // Kassentisch mit Band und Kasse
      box(g, r, P.N2, P.N4, P.N5);
      g.fillStyle(P.N1, 1);
      if (horiz) g.fillRect(r.x + 3, r.y + 4, r.w * 0.6, r.h - 10);
      else g.fillRect(r.x + 4, r.y + 3, r.w - 10, r.h * 0.6);
      g.fillStyle(P.N6, 1);
      g.fillRect(r.x + r.w - 12, r.y + r.h - 12, 9, 8);
      g.fillStyle(P.A3, 1);
      g.fillRect(r.x + r.w - 10, r.y + r.h - 11, 5, 2);
      break;
    case 'obststand':
      box(g, r, P.E2, P.E3, P.E4);
      for (let i = 0; i < 18; i++) {
        const fx = r.x + 5 + ((i * 11) % (r.w - 10));
        const fy = r.y + 5 + Math.floor(i / 6) * ((r.h - 10) / 3);
        kreis(g, fx, fy + 2, 3, [P.A2, P.A3, P.A1, P.A6][i % 4]!);
      }
      break;
    case 'einkaufswagen':
      g.lineStyle(1, P.N5, 1);
      g.strokeRect(r.x + 1, r.y + 1, r.w - 6, r.h - 4);
      g.fillStyle(P.N6, 0.6);
      g.fillRect(r.x + 2, r.y + 2, r.w - 8, r.h - 6);
      g.fillStyle(P.A2, 1);
      g.fillRect(r.x + r.w - 5, r.y + 2, 4, r.h - 6);
      break;
    case 'hochregal':
      // Schwerlastregal mit orangen Stützen und Paletten
      box(g, r, P.B1, P.B2, P.B3);
      reihe(g, r, [P.E3, P.E4, P.H3, P.A4], 14, horiz ? r.h - 8 : r.w - 8, 3, seed);
      g.fillStyle(P.A6, 1);
      if (horiz) for (let x = r.x; x < r.x + r.w; x += 28) g.fillRect(x, r.y, 2, r.h);
      else for (let y = r.y; y < r.y + r.h; y += 28) g.fillRect(r.x, y, r.w, 2);
      break;
    case 'bretter':
      box(g, r, P.H1, P.H3, P.H4);
      g.fillStyle(P.H2, 1);
      if (horiz) for (let y = r.y + 4; y < r.y + r.h - 3; y += 4) g.fillRect(r.x + 1, y, r.w - 2, 1);
      else for (let x = r.x + 4; x < r.x + r.w - 3; x += 4) g.fillRect(x, r.y + 1, 1, r.h - 2);
      break;
    case 'farben':
      box(g, r, P.N2, P.N4, P.N5);
      for (let i = 0, x = r.x + 4; x < r.x + r.w - 8; x += 10, i++) {
        kreis(g, x + 4, cy, 4, P.N6);
        kreis(g, x + 4, cy, 3, [P.A2, P.A4, P.A3, P.A1, P.A5, P.N8][i % 6]!);
      }
      break;
    case 'palette':
      box(g, r, P.E2, P.E3, P.E4);
      g.fillStyle(P.H4, 1);
      g.fillRect(r.x + 3, r.y + 3, r.w - 6, r.h - 8);
      g.fillStyle(P.H3, 1);
      g.fillRect(r.x + 3, cy - 1, r.w - 6, 1);
      g.fillRect(cx - 1, r.y + 3, 1, r.h - 8);
      g.fillStyle(P.N1, 1);
      g.fillRect(r.x + 3, r.y + 8, r.w - 6, 1);
      break;
    case 'stapler':
      box(g, r, P.N1, P.A1, P.A1);
      g.fillStyle(P.N1, 1);
      g.fillRect(r.x + 4, r.y + 6, r.w - 8, r.h * 0.4);
      g.fillStyle(P.N5, 1);
      g.fillRect(r.x + 6, r.y + r.h - 4, 3, 6);
      g.fillRect(r.x + r.w - 9, r.y + r.h - 4, 3, 6);
      break;
    case 'hebebuehne': {
      // Hebebühne mit Auto darauf
      g.fillStyle(P.A1, 1);
      g.fillRect(r.x, r.y + 4, 6, r.h - 8);
      g.fillRect(r.x + r.w - 6, r.y + 4, 6, r.h - 8);
      g.fillStyle(P.N1, 1);
      g.fillRect(r.x + 1, r.y + 6, 4, 4);
      g.fillRect(r.x + r.w - 5, r.y + 6, 4, 4);
      const car: Rect = horiz ? { x: r.x + 10, y: r.y + 8, w: r.w - 20, h: r.h - 16 } : { x: r.x + 8, y: r.y + 10, w: r.w - 16, h: r.h - 20 };
      box(g, car, P.R1, P.R3, P.R4);
      g.fillStyle(P.W4, 1);
      if (horiz) {
        g.fillRect(car.x + car.w * 0.3, car.y + 4, car.w * 0.12, car.h - 10);
        g.fillRect(car.x + car.w * 0.62, car.y + 4, car.w * 0.1, car.h - 10);
      } else {
        g.fillRect(car.x + 4, car.y + car.h * 0.3, car.w - 8, car.h * 0.12);
        g.fillRect(car.x + 4, car.y + car.h * 0.62, car.w - 8, car.h * 0.1);
      }
      g.fillStyle(P.N1, 1);
      for (const [fx, fy] of [[0.15, 0], [0.85, 0], [0.15, 1], [0.85, 1]] as const) {
        if (horiz) g.fillRect(car.x + car.w * fx - 5, car.y + fy * car.h - 2, 10, 4);
        else g.fillRect(car.x + fy * car.w - 2, car.y + car.h * fx - 5, 4, 10);
      }
      break;
    }
    case 'reifen':
      for (let i = 0; i < 3; i++) {
        const y = r.y + 4 + i * ((r.h - 8) / 2);
        kreis(g, cx + 2, y + 3, r.w / 2 - 2, P.N0, 0.35);
        kreis(g, cx, y, r.w / 2 - 2, P.N1);
        kreis(g, cx, y, r.w / 4, P.N4);
      }
      break;
    case 'oelfass':
    case 'fass':
      kreis(g, cx + 2, cy + 3, r.w / 2, P.N0, 0.35);
      kreis(g, cx, cy, r.w / 2, fu.kind === 'fass' ? P.H2 : P.A4);
      kreis(g, cx, cy, r.w / 2 - 3, fu.kind === 'fass' ? P.H3 : P.W2);
      g.lineStyle(1, fu.kind === 'fass' ? P.N2 : P.N8, 1);
      g.strokeCircle(cx, cy, r.w / 2 - 1);
      break;
    case 'werkzeugwagen':
      box(g, r, P.R1, P.R2, P.R3);
      g.fillStyle(P.N5, 1);
      g.fillRect(r.x + 3, r.y + 4, r.w - 6, 2);
      g.fillRect(r.x + 3, r.y + 9, r.w - 6, 2);
      break;
    case 'kaffeeautomat':
    case 'automat':
      box(g, r, P.N1, fu.kind === 'automat' ? P.A2 : P.N2, P.N4);
      g.fillStyle(P.W4, 1);
      g.fillRect(r.x + 3, r.y + 3, r.w - 10, r.h - 10);
      reihe(g, { x: r.x + 3, y: r.y + 3, w: r.w - 10, h: r.h - 10 }, [P.A1, P.A2, P.A3, P.H1], 4, 3, 1, seed);
      g.fillStyle(P.A1, 1);
      g.fillRect(r.x + r.w - 6, r.y + 4, 3, 3);
      break;
    case 'zeitungsstand':
      box(g, r, P.N2, P.N4, P.N5);
      reihe(g, r, [P.N8, P.N7, P.A2, P.N8], 6, 4, 2, seed);
      break;
    case 'bar':
      // Tresen mit Zapfhahn und Gläsern
      box(g, r, P.H1, P.H2, P.H3);
      g.fillStyle(P.N6, 1);
      g.fillRect(cx - 2, r.y + 3, 4, 8);
      g.fillStyle(P.A1, 1);
      for (let x = r.x + 8; x < r.x + r.w - 8; x += 18) g.fillRect(x, r.y + r.h - 9, 4, 5);
      // Barhocker davor
      g.fillStyle(P.R2, 1);
      if (horiz) for (let x = r.x + 10; x < r.x + r.w - 6; x += 24) g.fillCircle(x, r.y + r.h + 6, 4);
      else for (let y = r.y + 10; y < r.y + r.h - 6; y += 24) g.fillCircle(r.x + r.w + 6, y, 4);
      break;
    case 'pokalvitrine':
      box(g, r, P.H1, P.W4, P.N8);
      for (let i = 0, x = r.x + 6; x < r.x + r.w - 6; x += 12, i++) {
        g.fillStyle(i % 2 === 0 ? P.A1 : P.N6, 1);
        g.fillRect(x, r.y + 4, 6, 4);
        g.fillRect(x + 2, r.y + 8, 2, 4);
        g.fillRect(x + 1, r.y + 12, 4, 2);
      }
      break;
    case 'turnkasten':
      box(g, r, P.H2, P.N8, P.N8);
      g.fillStyle(P.H3, 1);
      g.fillRect(r.x + 1, r.y + 6, r.w - 2, r.h - 10);
      streifen(g, { x: r.x, y: r.y + 6, w: r.w, h: r.h - 10 }, P.H1, 6);
      break;
    case 'ballwagen':
      box(g, r, P.N2, P.N4, P.N5);
      kreis(g, r.x + 7, r.y + 7, 5, P.A6);
      kreis(g, r.x + r.w - 7, r.y + 8, 5, P.N8);
      kreis(g, cx, r.y + r.h - 7, 5, P.A6);
      break;
    case 'spinde':
      box(g, r, P.B1, P.A4, P.W3);
      streifen(g, r, P.B1, 10);
      g.fillStyle(P.N8, 1);
      if (horiz) for (let x = r.x + 7; x < r.x + r.w; x += 10) g.fillRect(x, cy - 1, 1, 3);
      break;
    case 'drehkreuz':
      kreis(g, cx, cy, 3, P.N5);
      g.lineStyle(2, P.N6, 1);
      g.lineBetween(cx - 7, cy, cx + 7, cy);
      g.lineBetween(cx, cy - 7, cx, cy + 7);
      break;
    case 'traktor': {
      // Traktor von oben: grüne Haube, Kabine, große Hinterräder
      const front = horiz;
      g.fillStyle(P.N1, 1);
      if (front) {
        g.fillRect(r.x + 6, r.y, 22, 10);
        g.fillRect(r.x + 6, r.y + r.h - 10, 22, 10);
        g.fillRect(r.x + r.w - 20, r.y + 4, 14, 8);
        g.fillRect(r.x + r.w - 20, r.y + r.h - 12, 14, 8);
      } else {
        g.fillRect(r.x, r.y + 6, 10, 22);
        g.fillRect(r.x + r.w - 10, r.y + 6, 10, 22);
        g.fillRect(r.x + 4, r.y + r.h - 20, 8, 14);
        g.fillRect(r.x + r.w - 12, r.y + r.h - 20, 8, 14);
      }
      const body: Rect = front ? { x: r.x + 4, y: r.y + 10, w: r.w - 8, h: r.h - 20 } : { x: r.x + 10, y: r.y + 4, w: r.w - 20, h: r.h - 8 };
      box(g, body, P.G2, P.G3, P.G4);
      g.fillStyle(P.N1, 1);
      if (front) g.fillRect(body.x + 4, body.y + 3, 26, body.h - 8);
      else g.fillRect(body.x + 3, body.y + 4, body.w - 8, 26);
      g.fillStyle(P.W4, 0.8);
      if (front) g.fillRect(body.x + 6, body.y + 5, 22, body.h - 12);
      else g.fillRect(body.x + 5, body.y + 6, body.w - 12, 22);
      break;
    }
    case 'kuh': {
      g.fillStyle(P.N0, 0.3);
      g.fillEllipse(cx + 2, cy + 3, r.w, r.h);
      g.fillStyle(P.N8, 1);
      g.fillEllipse(cx, cy, r.w - 6, r.h);
      g.fillStyle(P.N1, 1);
      g.fillEllipse(cx - 4, cy - 3, 9, 6);
      g.fillEllipse(cx + 6, cy + 3, 7, 5);
      const kopf = horiz ? { x: r.x + r.w - 6, y: cy } : { x: cx, y: r.y + r.h - 6 };
      kreis(g, kopf.x, kopf.y, 5, P.N8);
      kreis(g, kopf.x + (horiz ? 3 : 0), kopf.y + (horiz ? 0 : 3), 2.5, P.A7);
      break;
    }
    case 'trog':
      box(g, r, P.E1, P.E2, P.E3);
      g.fillStyle(P.G4, 1);
      g.fillRect(r.x + 3, r.y + 3, r.w - 6, r.h - 8);
      break;
    case 'herd':
      box(g, r, P.N2, P.N5, P.N6);
      for (const [dx, dy] of [[0.3, 0.35], [0.7, 0.35], [0.3, 0.7], [0.7, 0.7]] as const) kreis(g, r.x + r.w * dx, r.y + r.h * dy, 4, P.N1);
      kreis(g, r.x + r.w * 0.3, r.y + r.h * 0.35, 2, P.R4);
      break;
    case 'kuechenzeile':
      box(g, r, P.N5, P.N7, P.N8);
      g.fillStyle(P.W3, 1);
      g.fillRect(cx - 8, r.y + 3, 16, r.h - 8);
      reihe(g, { x: r.x, y: r.y, w: r.w / 3, h: r.h }, [P.A2, P.A3, P.A1], 7, 5, 3, seed);
      break;
    // GZ-E2: Einrichtung der Gebäude, die vorher keinen Zweck hatten.
    case 'feuerwehrauto':
    case 'bus': {
      // Fahrzeug von oben: Karosserie, Fahrerhaus bzw. Dachfenster, Räder an den Seiten
      const feuer = fu.kind === 'feuerwehrauto';
      g.fillStyle(P.N1, 1);
      if (horiz) for (const fx of [0.18, 0.78]) { g.fillRect(r.x + r.w * fx - 6, r.y - 2, 12, 4); g.fillRect(r.x + r.w * fx - 6, r.y + r.h - 2, 12, 4); }
      else for (const fy of [0.18, 0.78]) { g.fillRect(r.x - 2, r.y + r.h * fy - 6, 4, 12); g.fillRect(r.x + r.w - 2, r.y + r.h * fy - 6, 4, 12); }
      box(g, r, feuer ? P.R2 : P.A6, feuer ? P.R3 : P.A1, feuer ? P.R5 : P.N8);
      g.fillStyle(P.W4, 0.9);
      if (horiz) g.fillRect(r.x + r.w - 14, r.y + 4, 10, r.h - 8);
      else g.fillRect(r.x + 4, r.y + r.h - 14, r.w - 8, 10);
      if (feuer) {
        // Leiter auf dem Dach und Blaulicht
        g.fillStyle(P.N6, 1);
        if (horiz) { g.fillRect(r.x + 6, cy - 5, r.w - 26, 2); g.fillRect(r.x + 6, cy + 3, r.w - 26, 2); for (let x = r.x + 8; x < r.x + r.w - 20; x += 6) g.fillRect(x, cy - 5, 1, 10); }
        else { g.fillRect(cx - 5, r.y + 6, 2, r.h - 26); g.fillRect(cx + 3, r.y + 6, 2, r.h - 26); for (let y = r.y + 8; y < r.y + r.h - 20; y += 6) g.fillRect(cx - 5, y, 10, 1); }
        g.fillStyle(P.W2, 1);
        if (horiz) g.fillRect(r.x + r.w - 18, cy - 3, 3, 6);
        else g.fillRect(cx - 3, r.y + r.h - 18, 6, 3);
      } else {
        // Fensterband und Liniennummer
        g.fillStyle(P.W3, 1);
        if (horiz) { g.fillRect(r.x + 6, r.y + 2, r.w - 24, 3); g.fillRect(r.x + 6, r.y + r.h - 5, r.w - 24, 3); }
        else { g.fillRect(r.x + 2, r.y + 6, 3, r.h - 24); g.fillRect(r.x + r.w - 5, r.y + 6, 3, r.h - 24); }
        g.fillStyle(P.A4, 1);
        g.fillRect(cx - 4, cy - 4, 8, 8);
      }
      break;
    }
    case 'fahrrad': {
      // Fahrrad im Ständer von oben: zwei Reifen, Rahmen, Lenker
      const a = horiz ? { x: r.x + 6, y: cy } : { x: cx, y: r.y + 6 };
      const b = horiz ? { x: r.x + r.w - 6, y: cy } : { x: cx, y: r.y + r.h - 6 };
      g.fillStyle(P.N0, 0.3);
      g.fillRect(r.x + 2, r.y + 3, r.w, r.h);
      g.lineStyle(3, P.N1, 1);
      g.lineBetween(a.x, a.y, a.x + (b.x - a.x) * 0.3, a.y + (b.y - a.y) * 0.3);
      g.lineBetween(b.x, b.y, b.x - (b.x - a.x) * 0.3, b.y - (b.y - a.y) * 0.3);
      g.lineStyle(2, [P.A2, P.A4, P.A3, P.A6][seed % 4]!, 1);
      g.lineBetween(a.x, a.y, b.x, b.y);
      g.lineStyle(2, P.N2, 1);
      if (horiz) g.lineBetween(b.x - 8, r.y + 1, b.x - 8, r.y + r.h - 1);
      else g.lineBetween(r.x + 1, b.y - 8, r.x + r.w - 1, b.y - 8);
      break;
    }
    case 'pflanzentisch':
      box(g, r, P.E1, P.E2, P.E3);
      for (let i = 0, n = Math.floor((horiz ? r.w : r.h) / 12); i < n; i++) {
        const px = horiz ? r.x + 6 + i * 12 : cx;
        const py = horiz ? cy - 1 : r.y + 6 + i * 12;
        kreis(g, px, py, 4, P.H2);
        kreis(g, px, py - 1, 4, [P.G3, P.G4, P.G2][(i + seed) % 3]!);
        if ((i + seed) % 3 === 0) kreis(g, px + 1, py - 2, 1.5, [P.A7, P.A1, P.A2][i % 3]!);
      }
      break;
    case 'mischpult':
      box(g, r, P.N1, P.N2, P.N3);
      for (let i = 0, n = Math.floor((horiz ? r.w : r.h) / 8); i < n; i++) {
        g.fillStyle(P.N5, 1);
        if (horiz) g.fillRect(r.x + 4 + i * 8, r.y + 4, 2, r.h - 10);
        else g.fillRect(r.x + 4, r.y + 4 + i * 8, r.w - 10, 2);
        g.fillStyle([P.A3, P.A1, P.A2][(i + seed) % 3]!, 1);
        if (horiz) g.fillRect(r.x + 3 + i * 8, r.y + 5 + ((i * 5) % Math.max(1, r.h - 12)), 4, 2);
        else g.fillRect(r.x + 5 + ((i * 5) % Math.max(1, r.w - 12)), r.y + 3 + i * 8, 2, 4);
      }
      break;
    case 'druckmaschine':
      box(g, r, P.B1, P.B2, P.B3);
      g.fillStyle(P.N1, 1);
      if (horiz) for (let x = r.x + 10; x < r.x + r.w - 10; x += 18) g.fillRect(x, r.y + 4, 8, r.h - 10);
      else for (let y = r.y + 10; y < r.y + r.h - 10; y += 18) g.fillRect(r.x + 4, y, r.w - 10, 8);
      g.fillStyle(P.N8, 1);
      if (horiz) g.fillRect(r.x + r.w - 14, r.y + 5, 10, r.h - 12);
      else g.fillRect(r.x + 5, r.y + r.h - 14, r.w - 12, 10);
      g.fillStyle(P.A2, 1);
      g.fillRect(r.x + 4, r.y + 4, 3, 3);
      break;
    case 'solarmodul':
      box(g, r, P.N2, P.W1, P.W2);
      g.fillStyle(P.W2, 1);
      for (let x = r.x + 2; x < r.x + r.w - 2; x += 10) g.fillRect(x, r.y + 2, 1, r.h - 6);
      for (let y = r.y + 2; y < r.y + r.h - 4; y += 8) g.fillRect(r.x + 2, y, r.w - 4, 1);
      break;
    case 'getraenkekisten':
      box(g, r, P.N1, P.N2);
      for (let i = 0, n = Math.floor((horiz ? r.w : r.h) / 14); i < n; i++) {
        const k: Rect = horiz ? { x: r.x + 1 + i * 14, y: r.y + 1, w: 13, h: r.h - 4 } : { x: r.x + 1, y: r.y + 1 + i * 14, w: r.w - 4, h: 13 };
        g.fillStyle([P.A4, P.A2, P.A3, P.A1][(i + seed) % 4]!, 1);
        g.fillRect(k.x, k.y, k.w, k.h);
        g.fillStyle(P.N0, 0.35);
        for (let yy = k.y + 2; yy < k.y + k.h - 1; yy += 4) for (let xx = k.x + 2; xx < k.x + k.w - 1; xx += 4) g.fillRect(xx, yy, 2, 2);
      }
      break;
    case 'postfach':
      box(g, r, P.A6, P.A1, P.N8);
      g.fillStyle(P.E1, 1);
      if (horiz) for (let x = r.x + 4; x < r.x + r.w - 4; x += 10) { g.fillRect(x, r.y + 3, 7, 3); g.fillRect(x, r.y + r.h - 8, 7, 3); }
      else for (let y = r.y + 4; y < r.y + r.h - 4; y += 10) { g.fillRect(r.x + 3, y, 3, 7); g.fillRect(r.x + r.w - 8, y, 3, 7); }
      break;
    case 'angel':
      box(g, r, P.E1, P.E2, P.E3);
      g.lineStyle(1, P.N1, 1);
      for (let i = 0, n = Math.floor((horiz ? r.w : r.h) / 10); i < n; i++) {
        if (horiz) g.lineBetween(r.x + 5 + i * 10, r.y + 1, r.x + 8 + i * 10, r.y + r.h - 2);
        else g.lineBetween(r.x + 1, r.y + 5 + i * 10, r.x + r.w - 2, r.y + 8 + i * 10);
        kreis(g, horiz ? r.x + 5 + i * 10 : cx, horiz ? cy : r.y + 5 + i * 10, 1.5, P.R3);
      }
      break;
    case 'spiegel':
      box(g, r, P.A1, P.W3, P.N8);
      g.fillStyle(P.W4, 0.9);
      if (horiz) for (let x = r.x + 6; x < r.x + r.w - 10; x += 22) g.fillRect(x, r.y + 2, 8, r.h - 5);
      else for (let y = r.y + 6; y < r.y + r.h - 10; y += 22) g.fillRect(r.x + 2, y, r.w - 4, 8);
      break;
    case 'ritter':
      kreis(g, cx + 2, cy + 6, r.w / 2, P.N0, 0.35);
      g.fillStyle(P.B2, 1);
      g.fillRoundedRect(r.x + 1, cy - 2, r.w - 2, r.h / 2 + 2, 3);
      g.fillStyle(P.N6, 1);
      g.fillRect(cx - 3, cy, 6, r.h / 2 - 2);
      kreis(g, cx, r.y + 5, 5, P.B3);
      g.fillStyle(P.N0, 1);
      g.fillRect(cx - 3, r.y + 4, 6, 2);
      g.fillStyle(P.A2, 1);
      g.fillRect(cx - 1, r.y - 4, 2, 5);
      break;
    case 'wurzel': {
      // Verschlungene Stränge entlang der längeren Seite
      const l = horiz ? r.w : r.h;
      const q = horiz ? r.h : r.w;
      for (let i = 0; i < l; i += 5) {
        for (const [k, farbe] of [[0, P.H1], [2.1, P.E2], [4.2, P.H2]] as const) {
          const v = q / 2 + Math.sin(i / 13 + k + seed) * (q / 2 - 5);
          kreis(g, horiz ? r.x + i + 2 : r.x + v, horiz ? r.y + v : r.y + i + 2, 5, farbe);
        }
      }
      break;
    }
    case 'tropfstein':
      kreis(g, cx + 2, cy + 3, r.w / 2, P.N0, 0.35);
      kreis(g, cx, cy, r.w / 2, P.S2);
      kreis(g, cx - 1, cy - 1, r.w / 3, P.S3);
      kreis(g, cx - 2, cy - 2, r.w / 6, P.N7);
      break;
    case 'fernrohr':
      g.lineStyle(3, P.E1, 1);
      g.lineBetween(cx, cy, r.x + 4, r.y + r.h);
      g.lineBetween(cx, cy, r.x + r.w - 4, r.y + r.h);
      g.lineStyle(10, P.B1, 1);
      g.lineBetween(r.x + 6, r.y + r.h * 0.7, r.x + r.w - 6, r.y + 6);
      g.lineStyle(4, P.B3, 1);
      g.lineBetween(r.x + 6, r.y + r.h * 0.66, r.x + r.w - 6, r.y + 3);
      kreis(g, r.x + r.w - 5, r.y + 5, 6, P.A1);
      kreis(g, r.x + r.w - 5, r.y + 5, 4, P.W4);
      break;
    case 'schaltschrank':
      box(g, r, P.B1, P.B2, P.B3);
      reihe(g, r, [P.A3, P.A2, P.A1, P.N8], 9, 5, 4, seed);
      break;
    case 'kessel':
      // Liegender Dampf- oder Wasserkessel mit Spannringen und Druckanzeige
      box(g, r, P.N3, P.N4, P.N6);
      g.fillStyle(P.R2, 1);
      for (let t = 0.12; t < 0.95; t += 0.19) g.fillRect(r.x + r.w * t, r.y + 1, 4, r.h - 4);
      kreis(g, cx, cy, 7, P.N8);
      g.lineStyle(2, P.R2, 1);
      g.lineBetween(cx, cy, cx + 4, cy - 4);
      break;
    case 'tresor':
      box(g, r, P.N3, P.N5, P.N7);
      kreis(g, cx, cy - 1, 9, P.N3);
      kreis(g, cx, cy - 1, 6, P.A3);
      g.lineStyle(2, P.N3, 1);
      g.lineBetween(cx - 6, cy - 1, cx + 6, cy - 1);
      g.lineBetween(cx, cy - 7, cx, cy + 5);
      break;
    case 'container': {
      const farbe = [[P.R2, P.R3], [P.B2, P.B3], [P.G2, P.G3]][seed % 3]!;
      box(g, r, farbe[0]!, farbe[1]!);
      g.fillStyle(farbe[0]!, 1);
      for (let x = r.x + 6; x < r.x + r.w - 4; x += 8) g.fillRect(x, r.y + 2, 2, r.h - 7);
      break;
    }
    case 'boot':
      g.fillStyle(P.N0, 0.35);
      g.fillEllipse(cx + 3, cy + 4, r.w, r.h);
      g.fillStyle(P.H1, 1);
      g.fillEllipse(cx, cy, r.w, r.h);
      g.fillStyle(P.H3, 1);
      g.fillEllipse(cx, cy, r.w - 8, r.h - 8);
      g.fillStyle(P.H2, 1);
      for (const t of [0.3, 0.5, 0.7]) horiz ? g.fillRect(r.x + r.w * t - 3, r.y + 5, 6, r.h - 10) : g.fillRect(r.x + 5, r.y + r.h * t - 3, r.w - 10, 6);
      break;
    case 'saeule':
      kreis(g, cx + 3, cy + 4, r.w / 2, P.N0, 0.35);
      g.fillStyle(P.S3, 1);
      g.fillRect(r.x, r.y, r.w, r.h);
      kreis(g, cx, cy, r.w / 2 - 1, P.N6);
      kreis(g, cx - 1, cy - 1, r.w / 3, P.N8);
      break;
    case 'laterne':
      kreis(g, cx, cy, r.w * 2.6, P.A1, 0.14);
      kreis(g, cx, cy, r.w * 1.5, P.A1, 0.2);
      kreis(g, cx, cy, r.w / 2, P.N1);
      kreis(g, cx, cy, r.w / 3, P.A1);
      break;
    case 'foerderband':
      box(g, r, P.N2, P.N3, P.N5);
      g.fillStyle(P.N1, 1);
      if (horiz) for (let x = r.x + 3; x < r.x + r.w - 3; x += 6) g.fillRect(x, r.y + 2, 2, r.h - 6);
      else for (let y = r.y + 3; y < r.y + r.h - 3; y += 6) g.fillRect(r.x + 2, y, r.w - 6, 2);
      for (let i = 0, n = Math.floor((horiz ? r.w : r.h) / 40); i < n; i++) {
        const k: Rect = horiz ? { x: r.x + 12 + i * 40, y: cy - 5, w: 10, h: 8 } : { x: cx - 5, y: r.y + 12 + i * 40, w: 8, h: 10 };
        g.fillStyle([P.A2, P.A1, P.A4, P.A3][(i + seed) % 4]!, 1);
        g.fillRect(k.x, k.y, k.w, k.h);
      }
      break;
    default:
      box(g, r, P.E1, P.E2, P.E3);
  }
}

// ---------------------------------------------------------------- Deko

function drawDecor(g: G, d: Decor): void {
  const r = d.rect;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const horiz = r.w >= r.h;
  switch (d.kind) {
    case 'laeufer':
      g.fillStyle(P.R2, 1);
      g.fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle(P.A1, 1);
      if (horiz) {
        g.fillRect(r.x, r.y + 2, r.w, 1);
        g.fillRect(r.x, r.y + r.h - 3, r.w, 1);
      } else {
        g.fillRect(r.x + 2, r.y, 1, r.h);
        g.fillRect(r.x + r.w - 3, r.y, 1, r.h);
      }
      break;
    case 'teppich':
      g.fillStyle(P.A5, 0.85);
      g.fillRect(r.x, r.y, r.w, r.h);
      g.lineStyle(2, P.A1, 0.9);
      g.strokeRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8);
      break;
    case 'matte':
      g.fillStyle(P.N2, 1);
      g.fillRect(r.x, r.y, r.w, r.h);
      streifen(g, r, P.N4, 3);
      break;
    case 'turnmatte':
      g.fillStyle(P.A4, 1);
      g.fillRect(r.x, r.y, r.w, r.h);
      g.lineStyle(1, P.W1, 1);
      g.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
      break;
    case 'spielfeld':
      g.lineStyle(2, P.A2, 0.9);
      g.strokeRect(r.x, r.y, r.w, r.h);
      if (horiz) g.lineBetween(cx, r.y, cx, r.y + r.h);
      else g.lineBetween(r.x, cy, r.x + r.w, cy);
      g.strokeCircle(cx, cy, Math.min(r.w, r.h) / 6);
      g.lineStyle(2, P.A4, 0.9);
      g.strokeRect(r.x + 10, r.y + 10, r.w - 20, r.h - 20);
      break;
    case 'warnlinie':
      for (let i = 0; i < (horiz ? r.w : r.h); i += 8) {
        g.fillStyle(i % 16 === 0 ? P.A1 : P.N1, 1);
        if (horiz) g.fillRect(r.x + i, r.y, Math.min(8, r.w - i), r.h);
        else g.fillRect(r.x, r.y + i, r.w, Math.min(8, r.h - i));
      }
      break;
    case 'fahrspur':
      g.fillStyle(P.A1, 0.9);
      g.fillRect(r.x, r.y, r.w, r.h);
      break;
    case 'oelfleck':
      g.fillStyle(P.N1, 0.5);
      g.fillEllipse(cx, cy, r.w, r.h);
      break;
    case 'strohhaufen':
      g.fillStyle(P.E4, 1);
      g.fillEllipse(cx, cy, r.w, r.h);
      g.fillStyle(P.N7, 1);
      for (let i = 0; i < 6; i++) g.fillRect(r.x + 4 + ((i * 7) % (r.w - 8)), r.y + 3 + ((i * 5) % (r.h - 6)), 5, 1);
      break;
    case 'huhn':
      kreis(g, cx, cy, 3.5, P.N8);
      g.fillStyle(P.A2, 1);
      g.fillRect(cx - 1, cy - 5, 2, 2);
      g.fillStyle(P.A6, 1);
      g.fillRect(cx + 3, cy - 1, 2, 1);
      break;
    // Wandschmuck (liegt im Wandstreifen der Rückwand)
    case 'fenster':
      g.fillStyle(P.N8, 1);
      g.fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle(P.W3, 1);
      g.fillRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
      g.fillStyle(P.W4, 1);
      g.fillRect(r.x + 2, r.y + 2, 3, r.h - 4);
      g.fillStyle(P.N8, 1);
      g.fillRect(cx, r.y, 1, r.h);
      break;
    case 'buntglas': {
      const farben = [P.A2, P.A4, P.A1, P.A3, P.A5];
      g.fillStyle(P.N1, 1);
      g.fillRect(r.x, r.y, r.w, r.h);
      for (let i = 0; i < 6; i++) {
        g.fillStyle(farben[i % farben.length]!, 1);
        const px = r.x + 1 + (i % 3) * ((r.w - 2) / 3);
        const py = r.y + 1 + Math.floor(i / 3) * ((r.h - 2) / 2);
        g.fillRect(px, py, (r.w - 2) / 3 - 1, (r.h - 2) / 2 - 1);
      }
      break;
    }
    case 'bild':
      g.fillStyle(P.H2, 1);
      g.fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle(P.G4, 1);
      g.fillRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
      g.fillStyle(P.W3, 1);
      g.fillRect(r.x + 2, r.y + 2, r.w - 4, (r.h - 4) / 2);
      break;
    case 'uhr':
      kreis(g, cx, cy, r.w / 2, P.N8);
      g.lineStyle(1, P.N1, 1);
      g.strokeCircle(cx, cy, r.w / 2);
      g.lineBetween(cx, cy, cx, cy - r.h / 2 + 2);
      g.lineBetween(cx, cy, cx + r.w / 2 - 3, cy);
      break;
    case 'tafel':
      g.fillStyle(P.H2, 1);
      g.fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle(P.G1, 1);
      g.fillRect(r.x + 2, r.y + 1, r.w - 4, r.h - 3);
      // Kreideschrift: kleine Rechnung
      g.fillStyle(P.N8, 1);
      for (let i = 0, x = r.x + 8; x < r.x + r.w - 16; x += 10, i++) g.fillRect(x, r.y + 4 + (i % 2) * 3, i % 3 === 1 ? 3 : 6, 1);
      break;
    case 'stadtplan':
      g.fillStyle(P.N8, 1);
      g.fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle(P.G4, 1);
      g.fillRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
      g.fillStyle(P.N5, 1);
      g.fillRect(r.x + 2, cy, r.w - 4, 1);
      g.fillRect(cx, r.y + 2, 1, r.h - 4);
      g.fillStyle(P.W3, 1);
      g.fillRect(r.x + 4, r.y + 3, 6, 3);
      g.fillStyle(P.R3, 1);
      g.fillRect(cx + 3, cy + 2, 3, 2);
      break;
    case 'wimpel':
      g.fillStyle(P.N5, 1);
      g.fillRect(r.x, r.y + 1, r.w, 1);
      for (let i = 0; i < 3; i++) {
        g.fillStyle([P.A2, P.N8, P.G3][i]!, 1);
        const x = r.x + 1 + i * (r.w / 3);
        g.fillTriangle(x, r.y + 2, x + r.w / 3 - 1, r.y + 2, x + r.w / 6, r.y + r.h - 1);
      }
      break;
    case 'dartscheibe':
      kreis(g, cx, cy, r.w / 2, P.N1);
      kreis(g, cx, cy, r.w / 2 - 2, P.A2);
      kreis(g, cx, cy, r.w / 4, P.A3);
      kreis(g, cx, cy, 1, P.A1);
      break;
    case 'werkzeugwand':
      g.fillStyle(P.E3, 1);
      g.fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle(P.N2, 1);
      for (let x = r.x + 4, i = 0; x < r.x + r.w - 4; x += 8, i++) g.fillRect(x, r.y + 2 + (i % 2), 2, r.h - 5);
      g.fillStyle(P.A2, 1);
      g.fillRect(r.x + 3, r.y + 2, 3, 3);
      break;
    case 'basketballkorb':
      g.fillStyle(P.N8, 1);
      g.fillRect(r.x, r.y, r.w, r.h);
      g.lineStyle(1, P.A2, 1);
      g.strokeRect(cx - 4, r.y + 3, 8, 5);
      g.lineStyle(2, P.A6, 1);
      g.strokeCircle(cx, r.y + r.h + 4, 5);
      break;
    case 'sprossenwand':
      g.fillStyle(P.H2, 1);
      for (let x = r.x; x < r.x + r.w; x += 14) g.fillRect(x, r.y, 2, r.h);
      g.fillStyle(P.H3, 1);
      for (let y = r.y + 2; y < r.y + r.h; y += 3) g.fillRect(r.x, y, r.w, 1);
      break;
    case 'rettungsring':
      kreis(g, cx, cy, r.w / 2, P.R3);
      kreis(g, cx, cy, r.w / 2 - 3, col('W3'));
      g.fillStyle(P.N8, 1);
      g.fillRect(cx - 1, r.y, 2, 3);
      g.fillRect(cx - 1, r.y + r.h - 3, 2, 3);
      break;
    case 'preistafel':
      g.fillStyle(P.N1, 1);
      g.fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle(P.N8, 1);
      for (let y = r.y + 3; y < r.y + r.h - 2; y += 4) {
        g.fillRect(r.x + 3, y, r.w * 0.5, 1);
        g.fillStyle(P.A1, 1);
        g.fillRect(r.x + r.w - 10, y, 6, 1);
        g.fillStyle(P.N8, 1);
      }
      break;
    case 'kreuz':
      g.fillStyle(P.A1, 1);
      g.fillRect(cx - 1, r.y, 3, r.h);
      g.fillRect(r.x + 2, r.y + 3, r.w - 4, 2);
      break;
    case 'kletterwand':
      g.fillStyle(P.S3, 1);
      g.fillRect(r.x, r.y, r.w, r.h);
      for (let i = 0, n = Math.floor(r.w / 7); i < n; i++) kreis(g, r.x + 4 + i * 7, r.y + 3 + ((i * 5) % Math.max(1, r.h - 5)), 1.5, [P.A1, P.A2, P.A3, P.A4, P.A7][i % 5]!);
      break;
    case 'onair':
      g.fillStyle(P.N1, 1);
      g.fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle(P.A2, 1);
      g.fillRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
      g.fillStyle(P.N8, 1);
      for (let x = r.x + 5; x < r.x + r.w - 5; x += 5) g.fillRect(x, cy - 1, 3, 2);
      break;
    case 'leinwand':
      // Kinoleinwand mit hellem Bild und Vorhang
      g.fillStyle(P.R2, 1);
      g.fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle(P.N8, 1);
      if (r.w >= r.h) g.fillRect(r.x + 14, r.y + 1, r.w - 28, r.h - 2);
      else g.fillRect(r.x + 1, r.y + 14, r.w - 2, r.h - 28);
      kreis(g, cx, cy, 3, P.A1);
      break;
    case 'regalbrett':
      g.fillStyle(P.E2, 1);
      g.fillRect(r.x, r.y + r.h - 3, r.w, 3);
      reihe(g, r, WAREN, 6, r.h - 5, 1);
      break;
  }
}

const WAND_DEKO = new Set<Decor['kind']>(['fenster', 'buntglas', 'bild', 'uhr', 'tafel', 'stadtplan', 'wimpel', 'dartscheibe', 'werkzeugwand', 'basketballkorb', 'sprossenwand', 'rettungsring', 'preistafel', 'kreuz', 'regalbrett', 'leinwand']);

/** Ausgang: Öffnung mit dunklem Türrahmen (TG-1), Fußmatte wie draußen und Pfeil durch die Tür hinaus. */
function drawExit(g: G, room: Interior): void {
  const m = room.exitMark;
  const e = room.exitDir;
  const vertical = e.x !== 0;
  // Türrahmen: dunkle Pfosten mit Holzkern beidseits der Öffnung, quer durch die Wand
  g.fillStyle(P.N1, 1);
  if (vertical) g.fillRect(m.x, m.y - 4, m.w, m.h + 8);
  else g.fillRect(m.x - 4, m.y, m.w + 8, m.h);
  g.fillStyle(P.H2, 1);
  if (vertical) {
    g.fillRect(m.x + 1, m.y - 3, m.w - 2, 2);
    g.fillRect(m.x + 1, m.y + m.h + 1, m.w - 2, 2);
  } else {
    g.fillRect(m.x - 3, m.y + 1, 2, m.h - 2);
    g.fillRect(m.x + m.w + 1, m.y + 1, 2, m.h - 2);
  }
  g.fillStyle(P.N0, 1);
  g.fillRect(m.x, m.y, m.w, m.h);
  // Fußmatte innen vor der Öffnung, gestaltet wie die Matte vor der Außentür
  const mat: Rect = vertical
    ? { x: e.x > 0 ? m.x - 10 : m.x + m.w + 2, y: m.y + 2, w: 8, h: m.h - 4 }
    : { x: m.x + 2, y: e.y > 0 ? m.y - 10 : m.y + m.h + 2, w: m.w - 4, h: 8 };
  g.fillStyle(P.R1, 1);
  g.fillRect(mat.x, mat.y, mat.w, mat.h);
  g.fillStyle(P.R2, 1);
  g.fillRect(mat.x + 1, mat.y + 1, mat.w - 2, mat.h - 2);
  g.fillStyle(P.R4, 1);
  if (vertical) g.fillRect(mat.x + 3, mat.y + 3, 2, mat.h - 6);
  else g.fillRect(mat.x + 3, mat.y + 3, mat.w - 6, 2);
  // Pfeil zeigt aus dem Raum
  const cx = m.x + m.w / 2;
  const cy = m.y + m.h / 2;
  const s = 5;
  g.fillStyle(P.N8, 1);
  const nx = -e.y;
  const ny = e.x;
  g.fillTriangle(cx - e.x * 2 + nx * s, cy - e.y * 2 + ny * s, cx - e.x * 2 - nx * s, cy - e.y * 2 - ny * s, cx + e.x * 4, cy + e.y * 4);
}

/** Wandfarbe mit Sockel, Lichtkante und Schatten auf dem Boden. */
function drawWalls(g: G, room: Interior): void {
  const b = room.bounds;
  const f = room.floor;
  const wand = col(room.design.wall);
  g.fillStyle(P.N1, 1);
  g.fillRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
  g.fillStyle(wand, 1);
  g.fillRect(b.x, b.y, b.w, b.h);
  // Lichtkante oben, dunkle Sockelleiste zur Innenfläche
  g.fillStyle(stufe(wand, 1), 1);
  g.fillRect(b.x + 1, b.y + 1, b.w - 2, 2);
  g.fillStyle(stufe(wand, -2), 1);
  g.fillRect(f.x - 2, f.y - 2, f.w + 4, 2);
  g.fillRect(f.x - 2, f.y + f.h, f.w + 4, 2);
  g.fillRect(f.x - 2, f.y - 2, 2, f.h + 4);
  g.fillRect(f.x + f.w, f.y - 2, 2, f.h + 4);
}

/** Ab dieser Länge steht ein Raumname zweizeilig, sonst ragt das Schild unter die Rang-Anzeige oben links. */
const SCHILD_ZEICHEN = 18;

/** Raumname für das Schild: lange Namen werden am Leerzeichen getrennt, das der Mitte am nächsten liegt. */
function schildText(label: string): string {
  const t = label.toUpperCase();
  if (t.length <= SCHILD_ZEICHEN) return t;
  const luecken = [...t.matchAll(/ /g)].map((m) => m.index);
  if (!luecken.length) return t;
  const mitte = luecken.reduce((a, b) => (Math.abs(b - t.length / 2) < Math.abs(a - t.length / 2) ? b : a));
  return `${t.slice(0, mitte)}\n${t.slice(mitte + 1)}`;
}

/** Namensschild: hängt mittig über dem Raum, außerhalb der Wand, damit es keinen Wandschmuck verdeckt. */
function drawSign(scene: Phaser.Scene, g: G, room: Interior): Phaser.GameObjects.Text {
  const b = room.bounds;
  const name = schildText(room.label);
  const h = name.includes('\n') ? 24 : 14;
  const y = b.y - 6 - h;
  const text = scene.add
    .text(b.x + b.w / 2, y + 3, name, { fontFamily: "'Press Start 2P', monospace", fontSize: '8px', color: '#fbf3de', align: 'center', lineSpacing: 2 })
    .setOrigin(0.5, 0)
    .setDepth(ROOM_DEPTH + 0.2)
    .setResolution(2);
  const w = text.width + 12;
  const x = b.x + b.w / 2 - w / 2;
  // Aufhängung
  g.fillStyle(P.N5, 1);
  g.fillRect(x + 8, y + h, 1, 6);
  g.fillRect(x + w - 9, y + h, 1, 6);
  g.fillStyle(P.N1, 1);
  g.fillRect(x - 1, y - 1, w + 2, h + 2);
  g.fillStyle(P.E2, 1);
  g.fillRect(x, y, w, h);
  g.fillStyle(P.E3, 1);
  g.fillRect(x + 1, y + 1, w - 2, 1);
  g.fillStyle(P.A1, 1);
  g.fillRect(x + 2, y + 2, 1, 1);
  g.fillRect(x + w - 3, y + 2, 1, 1);
  return text;
}

/** Ein Innenraum: Wände, Boden, Deko, Einrichtung, Ausgang und Namensschild. */
function drawRoom(scene: Phaser.Scene, room: Interior, seed: number): Phaser.GameObjects.GameObject[] {
  const g = scene.add.graphics().setDepth(ROOM_DEPTH);
  drawWalls(g, room);
  drawFloor(g, room);
  for (const d of room.decor) if (!WAND_DEKO.has(d.kind)) drawDecor(g, d);
  // Schatten der Wände auf dem Boden
  g.fillStyle(P.N0, 0.22);
  g.fillRect(room.floor.x, room.floor.y, room.floor.w, 4);
  g.fillRect(room.floor.x, room.floor.y, 3, room.floor.h);
  room.furniture.forEach((fu, i) => drawFurniture(g, fu, seed + i));
  drawExit(g, room);
  const sign = drawSign(scene, g, room);
  // Wandschmuck über der Wand, aber nicht unter dem Schild
  const w = scene.add.graphics().setDepth(ROOM_DEPTH + 0.1);
  for (const d of room.decor) if (WAND_DEKO.has(d.kind)) drawDecor(w, d);
  // ST-1: Räume liegen neben der Karte; gezeichnet wird nur der Raum im Bild.
  return [nurImAusschnitt(g, room.bounds), nurImAusschnitt(w, room.bounds), nurImAusschnitt(sign, { ...room.bounds, x: room.bounds.x - sign.x, y: room.bounds.y - sign.y })];
}

/** Alle Innenräume samt Aufgaben-NPCs; einmal angelegt, die Kamera zeigt jeweils nur einen. */
export class InteriorView {
  private readonly objects: Phaser.GameObjects.GameObject[] = [];
  private readonly npcs: { gfx: Phaser.GameObjects.Image | Phaser.GameObjects.Graphics; facing: number }[] = [];
  private leuchten: MattenLeuchten | null = null;

  constructor(
    scene: Phaser.Scene,
    interiors: readonly Interior[],
    doors: readonly Door[],
    passanten: boolean,
    /** OV-2: Figuren im glatten Stil (statt der umgefärbten Pixel-Spielfigur). */
    figur?: (look: number) => Phaser.GameObjects.Image,
  ) {
    if (interiors.length === 0) return;
    this.objects.push(...drawDoors(scene, doors));
    this.leuchten = new MattenLeuchten(scene, doors);
    interiors.forEach((room, i) => {
      this.objects.push(...drawRoom(scene, room, i * 3));
      for (const person of room.people) {
        const gfx = figur ? figur(person.look) : passanten ? createPixelPassant(scene, person.look) : createPedestrianGraphic(scene);
        gfx.setPosition(Math.round(person.provider.x), Math.round(person.provider.y)).setDepth(NPC_DEPTH);
        nurImAusschnitt(gfx, umkreis(40));
        this.npcs.push({ gfx, facing: person.facing });
      }
    });
  }

  /** Leerlaufbewegung der NPCs (feste Blickrichtung je Person); `spieler` = Spielfigur zu Fuß draußen, sonst `null`. */
  update(steps: number, spieler: { x: number; y: number } | null = null, gesperrt: ReadonlySet<string> = new Set()): void {
    this.leuchten?.update(steps, spieler, gesperrt);
    for (const n of this.npcs) if (n.gfx instanceof Phaser.GameObjects.Image) n.gfx.setFrame(passantBild(n.facing, false, 0, steps));
  }

  destroy(): void {
    for (const o of this.objects.splice(0)) o.destroy();
    this.leuchten?.destroy();
    this.leuchten = null;
    for (const n of this.npcs.splice(0)) n.gfx.destroy();
  }
}
