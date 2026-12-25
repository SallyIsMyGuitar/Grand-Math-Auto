// Möbel der weiteren Betriebe in Achsenburg und Wurzelburg (GO-1), gezeichnet wie die übrige Einrichtung in `interiorView.ts`:
// Draufsicht in Palette v2, Schlagschatten nach rechts unten. Räume mit Tür im Osten oder Westen drehen die Rechtecke, deshalb
// richtet sich jede Zeichnung nach der längeren Seite.
import type Phaser from 'phaser';
import type { FurnitureKind } from '../interiors/rooms';
import type { Rect } from '../world/types';
import { PALETTE_V2 as P } from './chunks/palette';

type G = Phaser.GameObjects.Graphics;

const ARTEN = ['toepferscheibe', 'webstuhl', 'bienenkasten', 'pilzbeet', 'segel', 'geigen', 'stellhebel', 'kinosessel', 'modellbahn', 'spielbrett', 'stoffballen', 'kristalle'] as const;
type Betriebsmoebel = (typeof ARTEN)[number];

export const istBetriebsmoebel = (kind: FurnitureKind): kind is Betriebsmoebel => (ARTEN as readonly string[]).includes(kind);

const STOFFE = [P.A2, P.W3, P.A1, P.G3, P.A5, P.N8, P.A7, P.B3];

export function zeichneBetriebsmoebel(g: G, kind: Betriebsmoebel, r: Rect): void {
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const quer = r.w >= r.h;
  const lang = quer ? r.w : r.h;
  const tief = quer ? r.h : r.w;
  const flaeche = (farbe: number, x: number, y: number, w: number, h: number): void => {
    g.fillStyle(farbe, 1);
    g.fillRect(x, y, w, h);
  };
  /** Rechteck entlang der längeren Seite: `a` längs, `t` in die Tiefe. */
  const teil = (farbe: number, a: number, t: number, la: number, lt: number): void => (quer ? flaeche(farbe, r.x + a, r.y + t, la, lt) : flaeche(farbe, r.x + t, r.y + a, lt, la));
  const scheibe = (farbe: number, x: number, y: number, rad: number): void => {
    g.fillStyle(farbe, 1);
    g.fillCircle(x, y, rad);
  };
  const koerper = (seite: number, deckel: number, licht: number): void => {
    g.fillStyle(P.N0, 0.35);
    g.fillRect(r.x + 2, r.y + 3, r.w, r.h);
    flaeche(seite, r.x, r.y, r.w, r.h);
    flaeche(deckel, r.x + 1, r.y + 1, r.w - 2, r.h - 4);
    flaeche(licht, r.x + 1, r.y + 1, r.w - 2, 1);
  };
  switch (kind) {
    case 'toepferscheibe':
      koerper(P.H1, P.H2, P.H3);
      scheibe(P.N4, cx, cy - 1, 12);
      scheibe(P.N6, cx, cy - 1, 10);
      // Schale aus feuchtem Ton
      scheibe(P.S2, cx, cy - 1, 7);
      scheibe(P.S4, cx, cy - 1, 6);
      scheibe(P.S2, cx, cy - 1, 3);
      break;
    case 'webstuhl': {
      koerper(P.H1, P.H3, P.H4);
      teil(P.N8, 6, 5, lang - 12, tief - 14);
      // fertiges Tuch im vorderen Drittel, davor die Kettfäden
      const tuch = Math.round((tief - 14) * 0.45);
      for (let i = 0; i < Math.floor((lang - 12) / 6); i++) teil(i % 2 ? P.A2 : P.W2, 6 + i * 6, tief - 9 - tuch, 6, tuch);
      for (let t = tief - 9 - tuch + 3; t < tief - 10; t += 6) teil(P.N8, 6, t, lang - 12, 1);
      for (let a = 8; a < lang - 6; a += 4) teil(P.E3, a, 5, 1, tief - 14 - tuch);
      teil(P.H1, 2, Math.round(tief * 0.36), lang - 4, 3);
      break;
    }
    case 'bienenkasten':
      koerper(P.H2, P.A6, P.N8);
      flaeche(P.A1, r.x + 1, cy - 2, r.w - 2, 2);
      flaeche(P.N1, cx - 6, r.y + r.h - 6, 12, 3);
      for (const [dx, dy] of [[-8, -8], [5, -5], [9, 4]] as const) {
        flaeche(P.N1, cx + dx, cy + dy, 3, 2);
        flaeche(P.N8, cx + dx, cy + dy - 1, 2, 1);
      }
      break;
    case 'pilzbeet':
      koerper(P.E1, P.E2, P.E3);
      teil(P.H1, 3, 3, lang - 6, tief - 9);
      for (let i = 0; i < Math.floor((lang - 10) / 9); i++) {
        const [a, t] = [9 + i * 9, 8 + ((i * 7) % Math.max(1, tief - 18))];
        const [x, y] = quer ? [r.x + a, r.y + t] : [r.x + t, r.y + a];
        const rad = 3 + (i % 3);
        scheibe(P.N5, x + 1, y + 1, rad);
        scheibe(i % 4 === 3 ? P.S4 : P.N8, x, y, rad);
        flaeche(P.N7, x - 1, y - 1, 2, 2);
      }
      break;
    case 'segel':
      // Dreieckiges Tuch auf einem flachen Arbeitstisch
      koerper(P.H2, P.H3, P.H4);
      g.fillStyle(P.N8, 1);
      g.fillTriangle(r.x + 5, r.y + r.h - 7, r.x + r.w - 5, r.y + r.h - 7, r.x + 5, r.y + 5);
      g.lineStyle(1, P.W2, 1);
      g.lineBetween(r.x + 5, cy, cx, cy);
      g.lineStyle(2, P.A2, 1);
      g.lineBetween(r.x + 5, r.y + 5, r.x + r.w - 5, r.y + r.h - 7);
      break;
    case 'geigen':
      koerper(P.E1, P.E2, P.E3);
      for (let a = 10; a < lang - 16; a += 24) {
        const [x, y] = quer ? [r.x + a, cy - 1] : [cx - 1, r.y + a];
        const [lx, ly] = quer ? [1, 0] : [0, 1];
        scheibe(P.R4, x, y, 4);
        scheibe(P.R4, x + lx * 6, y + ly * 6, 3.5);
        flaeche(P.N1, x + lx * 8 - (quer ? 0 : 1), y + ly * 8 - (quer ? 1 : 0), quer ? 8 : 2, quer ? 2 : 8);
        flaeche(P.H4, x - 1, y - 1, 2, 2);
      }
      break;
    case 'stellhebel':
      koerper(P.N2, P.N4, P.N5);
      for (let i = 0, a = 10; a < lang - 8; a += 18, i++) {
        teil(P.N1, a - 1, 4, 5, tief - 10);
        // Drei Hebel sind umgelegt
        const t = i % 5 === 2 ? tief - 13 : 3;
        teil(P.N7, a, Math.min(t + 3, tief / 2 - 2), 3, tief / 2);
        teil([P.A2, P.A4, P.A1][i % 3]!, a - 1, t, 5, 5);
      }
      break;
    case 'kinosessel':
      for (let a = 0; a + 18 <= lang; a += 20) {
        teil(P.N1, a + 1, 2, 18, tief - 1);
        teil(P.R2, a, 0, 18, tief - 2);
        teil(P.R4, a + 3, 1, 12, tief - 7);
        teil(P.R5, a + 3, 1, 12, 1);
      }
      break;
    case 'modellbahn': {
      koerper(P.H1, P.G3, P.G4);
      // Gleisoval mit Zug, Häuschen und Berg
      const oval = { x: r.x + 8, y: r.y + 7, w: r.w - 16, h: r.h - 18 };
      g.lineStyle(4, P.N5, 1);
      g.strokeRoundedRect(oval.x, oval.y, oval.w, oval.h, Math.min(oval.w, oval.h) / 2.2);
      g.lineStyle(1, P.N1, 1);
      g.strokeRoundedRect(oval.x, oval.y, oval.w, oval.h, Math.min(oval.w, oval.h) / 2.2);
      if (quer) {
        for (let i = 0; i < 3; i++) flaeche(i === 0 ? P.A2 : P.A4, cx - 14 + i * 11, oval.y - 3, 9, 6);
      } else for (let i = 0; i < 3; i++) flaeche(i === 0 ? P.A2 : P.A4, oval.x - 3, cy - 14 + i * 11, 6, 9);
      scheibe(P.S3, cx - lang * (quer ? 0.18 : 0), cy - lang * (quer ? 0 : 0.18), Math.min(9, tief / 6));
      const [hx, hy] = quer ? [cx + r.w * 0.12, cy - 5] : [cx - 5, cy + r.h * 0.12];
      flaeche(P.N8, hx, hy, 9, 9);
      flaeche(P.R4, hx, hy, 9, 4);
      break;
    }
    case 'spielbrett': {
      koerper(P.E1, P.E2, P.E3);
      const feld = Math.floor((Math.min(r.w, r.h) - 10) / 6);
      const [x0, y0] = [Math.round(cx - feld * 3), Math.round(cy - feld * 3 - 1)];
      for (let i = 0; i < 36; i++) flaeche((i + Math.floor(i / 6)) % 2 ? P.H1 : P.N8, x0 + (i % 6) * feld, y0 + Math.floor(i / 6) * feld, feld, feld);
      for (const [a, b, f] of [[1, 1, P.A2], [4, 2, P.A2], [2, 4, P.A4], [5, 5, P.A4]] as const) scheibe(f, x0 + (a + 0.5) * feld, y0 + (b + 0.5) * feld, feld / 2);
      break;
    }
    case 'stoffballen':
      koerper(P.E1, P.E2, P.E3);
      for (let i = 0, a = 3; a + 9 <= lang - 2; a += 11, i++) {
        teil(STOFFE[i % STOFFE.length]!, a, 2, 9, tief - 6);
        teil(P.N7, a + 3, 2, 1, tief - 6);
      }
      break;
    case 'kristalle': {
      koerper(P.H1, P.N7, P.N8);
      const farben = [P.B3, P.A7, P.G4, P.A6, P.W3];
      for (let i = 0, a = 9; a < lang - 5; a += 14, i++) {
        const [x, y] = quer ? [r.x + a, cy + 1] : [cx, r.y + a];
        g.fillStyle(P.N5, 1);
        g.fillRect(x - 4, y + 4, 9, 2);
        g.fillStyle(farben[i % farben.length]!, 1);
        g.fillTriangle(x - 4, y + 4, x + 4, y + 4, x, y - 6 + (i % 2) * 2);
        g.fillStyle(P.N8, 1);
        g.fillTriangle(x - 2, y + 2, x, y + 2, x, y - 4 + (i % 2) * 2);
      }
      break;
    }
  }
}
