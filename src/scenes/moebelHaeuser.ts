import type { Furniture } from '../interiors';
import type { Rect } from '../world/types';
import { PALETTE_V2 as P } from './chunks/palette';
import { box, kreis, type G } from './moebelBausteine';

// Möbel der Wohnhäuser und kleinen Betriebe (HB-1, Räume in `src/interiors/roomsHaeuser.ts`). Reine Darstellung in Palette v2.

/** Zeichnet ein Möbelstück der Häuser; `false`, wenn die Art hier nicht vorkommt. */
export function zeichneHausmoebel(g: G, fu: Furniture, seed: number): boolean {
  const r = fu.rect;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const horiz = r.w >= r.h;
  const stoff = [[P.R2, P.R4], [P.B2, P.B3], [P.G2, P.G4], [P.E2, P.E4]][seed % 4]! as [number, number];
  /** Teilrechteck entlang der längeren Seite: Anfang und Ende als Anteil, `rand` px Abstand quer. */
  const stueck = (a: number, b: number, rand: number): Rect =>
    horiz ? { x: r.x + r.w * a, y: r.y + rand, w: r.w * (b - a), h: r.h - 2 * rand } : { x: r.x + rand, y: r.y + r.h * a, w: r.w - 2 * rand, h: r.h * (b - a) };
  const fuelle = (t: Rect, farbe: number, alpha = 1): void => {
    g.fillStyle(farbe, alpha);
    g.fillRect(t.x, t.y, t.w, t.h);
  };
  switch (fu.kind) {
    case 'bett':
      box(g, r, P.H1, P.H2, P.H3);
      fuelle(stueck(0.04, 0.96, 3), P.N8);
      fuelle(stueck(0.34, 0.96, 3), stoff[0]);
      fuelle(stueck(0.34, 0.42, 3), stoff[1]);
      fuelle(stueck(0.08, 0.26, 6), P.N7);
      return true;
    case 'sofa': {
      box(g, r, stoff[0], stoff[1]);
      // Rückenlehne an der Seite zur nächsten Wand, Armlehnen, zwei Kissen
      fuelle(horiz ? { x: r.x, y: r.y, w: r.w, h: 6 } : { x: r.x, y: r.y, w: 6, h: r.h }, stoff[0]);
      fuelle(stueck(0, 0.1, 0), stoff[0]);
      fuelle(stueck(0.9, 1, 0), stoff[0]);
      fuelle(stueck(0.49, 0.51, 6), stoff[0]);
      kreis(g, horiz ? r.x + r.w * 0.22 : cx + 1, horiz ? cy + 1 : r.y + r.h * 0.22, 4, P.A1);
      return true;
    }
    case 'fernseher':
      box(g, r, P.H1, P.H2, P.H3);
      fuelle(stueck(0.15, 0.85, 2), P.N0);
      fuelle(stueck(0.2, 0.8, 4), P.W3);
      fuelle(stueck(0.24, 0.36, 5), P.W4);
      return true;
    case 'kamin':
      box(g, r, P.S2, P.S3, P.N7);
      kreis(g, cx, cy + 2, Math.min(r.w, r.h) * 0.9, P.A6, 0.14);
      fuelle({ x: cx - 12, y: cy - 6, w: 24, h: 13 }, P.N0);
      kreis(g, cx - 4, cy + 2, 4, P.R4);
      kreis(g, cx + 4, cy + 2, 4, P.A6);
      kreis(g, cx, cy + 1, 3, P.A1);
      return true;
    case 'klavier': {
      box(g, r, P.N0, P.N1, P.N3);
      const t = stueck(0.05, 0.95, 0);
      const tasten: Rect = horiz ? { x: t.x, y: r.y + r.h - 9, w: t.w, h: 6 } : { x: r.x + r.w - 9, y: t.y, w: 6, h: t.h };
      fuelle(tasten, P.N8);
      g.fillStyle(P.N0, 1);
      for (let i = 4, n = 0; i < (horiz ? tasten.w : tasten.h) - 2; i += 4, n++) {
        // Gruppen aus zwei und drei schwarzen Tasten
        if (n % 7 === 2 || n % 7 === 6) continue;
        if (horiz) g.fillRect(tasten.x + i, tasten.y, 2, 4);
        else g.fillRect(tasten.x, tasten.y + i, 4, 2);
      }
      return true;
    }
    case 'friseurstuhl':
      kreis(g, cx + 2, cy + 3, r.w / 2, P.N0, 0.35);
      kreis(g, cx, cy, r.w / 2, P.N4);
      kreis(g, cx, cy, r.w / 2 - 2, P.R2);
      fuelle({ x: cx - r.w / 2 + 2, y: cy - 1, w: 3, h: 8 }, P.N6);
      fuelle({ x: cx + r.w / 2 - 5, y: cy - 1, w: 3, h: 8 }, P.N6);
      fuelle({ x: cx - 5, y: r.y + 1, w: 10, h: 5 }, P.R4);
      return true;
    case 'liege':
      box(g, r, P.N4, P.N7, P.N8);
      fuelle(stueck(0.04, 0.96, 3), P.W4);
      fuelle(stueck(0.06, 0.22, 4), P.N8);
      return true;
    case 'naehmaschine':
      box(g, r, P.H1, P.H3, P.H4);
      fuelle(stueck(0.08, 0.4, 5), P.A7);
      fuelle({ x: cx + 2, y: cy - 4, w: 14, h: 5 }, P.N1);
      fuelle({ x: cx + 2, y: cy - 4, w: 4, h: 8 }, P.N1);
      kreis(g, cx + 16, cy - 2, 3, P.A1);
      return true;
    case 'aquarium':
      box(g, r, P.N2, P.W2, P.N8);
      fuelle(stueck(0.04, 0.96, 3), P.W3);
      for (let i = 0; i < 4; i++) {
        const t = 0.16 + i * 0.22;
        const x = horiz ? r.x + r.w * t : cx + (i % 2 ? 2 : -2);
        const y = horiz ? cy + (i % 2 ? 2 : -3) : r.y + r.h * t;
        g.fillStyle([P.A6, P.A1, P.A2, P.N8][i]!, 1);
        g.fillEllipse(x, y, 6, 3);
        g.fillTriangle(x + 2, y, x + 5, y - 2, x + 5, y + 2);
      }
      return true;
    case 'spielzeug':
      // Spielkiste mit Bauklötzen und Ball
      box(g, r, P.A4, P.W3, P.N8);
      for (let i = 0; i < 6; i++) {
        const x = r.x + 3 + ((i * 9) % Math.max(1, r.w - 10));
        const y = r.y + 3 + ((i * 7) % Math.max(1, r.h - 12));
        fuelle({ x, y, w: 6, h: 6 }, [P.A2, P.A1, P.A3, P.A5, P.A6, P.A7][i]!);
      }
      kreis(g, r.x + r.w - 6, r.y + r.h - 8, 4, P.R4);
      return true;
    case 'staffelei':
      g.lineStyle(2, P.H1, 1);
      g.lineBetween(cx, r.y, r.x + 1, r.y + r.h);
      g.lineBetween(cx, r.y, r.x + r.w - 1, r.y + r.h);
      fuelle({ x: r.x + 1, y: r.y + 2, w: r.w - 2, h: r.h - 9 }, P.N8);
      fuelle({ x: r.x + 3, y: r.y + 4, w: r.w - 6, h: (r.h - 13) / 2 }, P.W3);
      fuelle({ x: r.x + 3, y: r.y + 4 + (r.h - 13) / 2, w: r.w - 6, h: (r.h - 13) / 2 }, [P.G4, P.E4, P.A7][seed % 3]!);
      kreis(g, r.x + r.w - 7, r.y + 7, 2, P.A1);
      return true;
    case 'schreibtisch':
      box(g, r, P.H1, P.H3, P.H4);
      fuelle({ x: cx - 9, y: cy - 6, w: 18, h: 7 }, P.N1);
      fuelle({ x: cx - 7, y: cy - 5, w: 14, h: 4 }, P.W3);
      fuelle({ x: cx - 6, y: cy + 2, w: 12, h: 3 }, P.N6);
      fuelle(horiz ? { x: r.x + 4, y: r.y + 4, w: 8, h: 10 } : { x: r.x + 4, y: r.y + 4, w: 10, h: 8 }, P.N8);
      return true;
    case 'kamera':
      // Filmkamera auf Stativ
      g.lineStyle(2, P.N1, 1);
      for (const [dx, dy] of [[-1, 1], [1, 1], [0, -1]] as const) g.lineBetween(cx, cy, cx + (dx * r.w) / 2, cy + (dy * r.h) / 2);
      fuelle({ x: cx - 7, y: cy - 6, w: 14, h: 11 }, P.N2);
      kreis(g, cx - 4, cy - 7, 4, P.N3);
      kreis(g, cx + 4, cy - 7, 4, P.N3);
      kreis(g, cx, cy + 6, 4, P.W2);
      kreis(g, cx, cy + 6, 2, P.W4);
      return true;
    case 'seilrolle':
      for (const [k, farbe] of [[1, P.H1], [0.84, P.E3], [0.62, P.E4], [0.4, P.E3], [0.2, P.N1]] as const) {
        if (k === 1) kreis(g, cx + 2, cy + 3, r.w / 2, P.N0, 0.35);
        kreis(g, cx, cy, (Math.min(r.w, r.h) / 2) * k, farbe);
      }
      return true;
    default:
      return false;
  }
}
