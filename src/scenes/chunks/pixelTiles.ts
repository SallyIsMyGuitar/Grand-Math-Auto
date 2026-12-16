import type { RenderPattern } from '../../world/renderModel';
import { PALETTE_V2 as P, naechste, stufe } from './palette';

/**
 * O-1 (Entscheidung O-E1, Laufzeit-Muster): kachelbare Bodenmuster der ganzen Karte als Pixel-Art im Stil der
 * freigegebenen Referenzkacheln R-01 bis R-07 (Asphalt, Gehweg, Klein- und Marktpflaster, Rasen), ausschließlich in
 * Farben der Palette v2. Deterministisch (fester Zufallsgenerator je Material), nahtlos kachelbar (alle Strukturen
 * werden modulo Kachelgröße gezeichnet), ohne Kantenglättung (nur ganzzahlige `fillRect`). Reine Darstellung.
 */

export type Material =
  | 'asphalt'
  | 'gehweg'
  | 'kleinpflaster'
  | 'marktpflaster'
  | 'fliesen'
  | 'rasen'
  | 'wiese'
  | 'sportrasen'
  | 'wald'
  | 'wasser'
  | 'acker'
  | 'kies'
  | 'schotter'
  | 'schwellen'
  | 'ziegel'
  | 'blech';

/** Bezugsfarben der Pflasterarten in den Kartendaten (src/world/spec/render.ts); Zuordnung über den nächsten Bezug. */
const PFLASTER_BEZUG: readonly [number, Material][] = [
  [0xc4bfb2, 'gehweg'],
  [0xcfd8d4, 'fliesen'],
  [0xb2a283, 'kleinpflaster'],
  [0xd2c29f, 'marktpflaster'],
  [0xcbbd9b, 'marktpflaster'],
];

const rgb = (c: number): [number, number, number] => [(c >> 16) & 0xff, (c >> 8) & 0xff, c & 0xff];
const dist = (a: number, b: number): number => {
  const [ar, ag, ab] = rgb(a);
  const [br, bg, bb] = rgb(b);
  return (ar - br) ** 2 + (ag - bg) ** 2 + (ab - bb) ** 2;
};
const hell = (c: number): number => {
  const [r, g, b] = rgb(c);
  return 0.299 * r + 0.587 * g + 0.114 * b;
};

/** Material eines Musters aus Musterart und Grundfarbe. */
export function materialVon(base: number, p: RenderPattern): Material {
  switch (p.kind) {
    case 'asphalt':
      return 'asphalt';
    case 'pflaster': {
      let best: Material = 'marktpflaster';
      let bestD = Infinity;
      for (const [c, m] of PFLASTER_BEZUG) {
        const d = dist(base, c);
        if (d < bestD) {
          bestD = d;
          best = m;
        }
      }
      return best;
    }
    case 'gras':
      return hell(base) > 150 ? 'wiese' : 'rasen';
    case 'sport':
      return 'sportrasen';
    case 'wald':
      return 'wald';
    case 'wasser':
      return 'wasser';
    case 'acker':
      return 'acker';
    case 'kies': {
      const [r, , b] = rgb(base);
      return r - b > 30 ? 'kies' : 'schotter';
    }
    case 'schwellen':
      return 'schwellen';
    case 'ziegel':
      return 'ziegel';
    case 'dach':
      return 'blech';
  }
}

export const kachelGroesse = (m: Material): number =>
  m === 'wasser' ? 128 : m === 'wald' || m === 'asphalt' || m === 'rasen' || m === 'wiese' || m === 'kies' || m === 'schotter' ? 64 : 32;

type Pinsel = (x: number, y: number, w: number, h: number, c: number) => void;

const lcg = (seed: number) => {
  let s = seed >>> 0;
  return (): number => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

/** Pinsel mit Umbruch an den Kachelkanten (nahtlose Kachel). */
function pinsel(g: CanvasRenderingContext2D, size: number): Pinsel {
  const hex = (c: number): string => `#${(c & 0xffffff).toString(16).padStart(6, '0')}`;
  return (x, y, w, h, c) => {
    g.fillStyle = hex(c);
    const x0 = ((Math.floor(x) % size) + size) % size;
    const y0 = ((Math.floor(y) % size) + size) % size;
    for (const ox of x0 + w > size ? [0, -size] : [0])
      for (const oy of y0 + h > size ? [0, -size] : [0]) g.fillRect(x0 + ox, y0 + oy, w, h);
  };
}

/** Kreisscheibe ohne Kantenglättung (zeilenweise), mit Umbruch. */
function scheibe(px: Pinsel, cx: number, cy: number, r: number, c: number): void {
  for (let y = Math.floor(cy - r); y < Math.ceil(cy + r); y++) {
    const dy = y + 0.5 - cy;
    const h = r * r - dy * dy;
    if (h <= 0) continue;
    const half = Math.sqrt(h);
    const x0 = Math.round(cx - half);
    const x1 = Math.round(cx + half);
    if (x1 > x0) px(x0, y, x1 - x0, 1, c);
  }
}

/** Reihen aus Steinen mit zufälliger Breite, deren Summe die Kachelbreite ergibt. */
function steinreihen(rnd: () => number, size: number, hoehe: number, min: number, max: number, cb: (x: number, y: number, w: number) => void): void {
  for (let y = 0; y < size; y += hoehe) {
    const start = Math.floor(rnd() * max);
    let x = 0;
    while (x < size) {
      let w = min + Math.floor(rnd() * (max - min + 1));
      if (size - x - w < min) w = size - x;
      cb(start + x, y, w);
      x += w;
    }
  }
}

function zeichne(g: CanvasRenderingContext2D, m: Material, base: number, p: RenderPattern, size: number): void {
  const px = pinsel(g, size);
  const rnd = lcg(0x9e3779b9 ^ (m.length * 7919) ^ (base & 0xffff));
  switch (m) {
    case 'asphalt': {
      // R-02: ruhige N4-Fläche mit einzelnen N3-Flecken und wenigen N5-Körnern.
      px(0, 0, size, size, P.N4);
      for (let i = 0; i < 22; i++) {
        const x = rnd() * size;
        const y = rnd() * size;
        const w = 1 + Math.floor(rnd() * 3);
        px(x, y, w, 1, P.N3);
        if (rnd() < 0.4) px(x + (rnd() < 0.5 ? -1 : 1), y + 1, w, 1, P.N3);
      }
      for (let i = 0; i < 10; i++) px(rnd() * size, rnd() * size, 1, 1, rnd() < 0.5 ? P.B2 : P.N3);
      break;
    }
    case 'gehweg': {
      // R-03: Platten 8 × 8 in S4 mit S2-Fugen rechts und unten, vereinzelt S3-Körner.
      px(0, 0, size, size, P.S4);
      for (let y = 0; y < size; y += 8) {
        const off = (y / 8) % 2 === 0 ? 0 : 4;
        px(0, y + 7, size, 1, P.S2);
        for (let x = off; x < size + 8; x += 8) px(x + 7, y, 1, 7, P.S2);
      }
      for (let i = 0; i < 8; i++) px(rnd() * size, rnd() * size, 1, 1, P.S3);
      break;
    }
    case 'kleinpflaster': {
      // R-04: kleine unregelmäßige Steine, S3 mit S4-Licht oben links und S1-Fugen.
      px(0, 0, size, size, P.S2);
      steinreihen(rnd, size, 4, 3, 5, (x, y, w) => {
        px(x, y, w - 1, 3, rnd() < 0.12 ? P.S2 : P.S3);
        if (rnd() < 0.35) px(x, y, 1, 1, P.S4);
      });
      break;
    }
    case 'marktpflaster': {
      // R-05: größere gerundete Steine in S4, Fugen S3, Glanz N6 oben links.
      px(0, 0, size, size, P.S3);
      steinreihen(rnd, size, 8, 6, 9, (x, y, w) => {
        px(x + 1, y, w - 2, 7, P.S4);
        px(x, y + 1, w - 1, 5, P.S4);
        if (rnd() < 0.55) px(x + 1, y + 1, 1, 1, P.N6);
        if (rnd() < 0.3) px(x + w - 3, y + 5, 1, 1, P.S3);
      });
      break;
    }
    case 'fliesen': {
      px(0, 0, size, size, P.N6);
      for (let y = 0; y < size; y += 8) px(0, y + 7, size, 1, P.N5);
      for (let x = 0; x < size; x += 8) px(x + 7, 0, 1, size, P.N5);
      for (let y = 0; y < size; y += 8) for (let x = 0; x < size; x += 8) if (rnd() < 0.4) px(x + 1, y + 1, 2, 1, P.N7);
      break;
    }
    case 'rasen':
    case 'wiese':
    case 'sportrasen': {
      // R-06: ruhiger Rasen; Halmgruppen dunkel mit hellem Spitzlicht, selten Blüten (G5).
      const grund = m === 'wiese' ? P.G4 : P.G3;
      const dunkel = m === 'wiese' ? P.G3 : P.G2;
      const licht = m === 'wiese' ? P.G5 : P.G4;
      px(0, 0, size, size, grund);
      if (m === 'sportrasen') {
        // Mähstreifen: jede zweite 16-px-Bahn mit dichterem Lichtraster.
        const v = p.dir !== 'h';
        for (let y = 0; y < size; y += 2)
          for (let x = (y / 2) % 2; x < 16; x += 2) (v ? px(x, y, 1, 1, P.G4) : px(y, x, 1, 1, P.G4));
        break;
      }
      for (let i = 0; i < 40; i++) {
        const x = rnd() * size;
        const y = rnd() * size;
        const form = Math.floor(rnd() * 4);
        if (form === 0) px(x, y, 1, 2, dunkel);
        else if (form === 1) (px(x, y, 1, 1, dunkel), px(x + 1, y + 1, 1, 1, dunkel));
        else if (form === 2) px(x, y, 2, 1, dunkel);
        else px(x, y, 1, 1, licht);
      }
      for (let i = 0; i < 3; i++) if (rnd() < 0.6) px(rnd() * size, rnd() * size, 1, 1, P.G5);
      break;
    }
    case 'wald': {
      // Dichte Kronenfläche: Schatten nach Südosten, Krone G2, Lichtkante G3 oben links (Stilleitfaden 2).
      px(0, 0, size, size, P.G1);
      const kronen: [number, number, number][] = [];
      for (let i = 0; i < 11; i++) kronen.push([rnd() * size, rnd() * size, 7 + rnd() * 5]);
      for (const [x, y, r] of kronen) scheibe(px, x + 2, y + 3, r, P.G1);
      for (const [x, y, r] of kronen) {
        scheibe(px, x, y, r, P.G2);
        scheibe(px, x - r * 0.25, y - r * 0.25, r * 0.6, P.G3);
        scheibe(px, x - r * 0.15, y - r * 0.15, r * 0.6, P.G2);
        px(x - r * 0.45, y - r * 0.45, 2, 1, P.G4);
      }
      break;
    }
    case 'wasser': {
      // Flächig blau (W2, Stilleitfaden), wenige kurze Wellenkämme W3 mit seltenem Glanz W4.
      px(0, 0, size, size, P.W2);
      for (let i = 0; i < 18; i++) {
        const x = rnd() * size;
        const y = rnd() * size;
        const w = 3 + Math.floor(rnd() * 3);
        px(x, y, w, 1, P.W3);
        px(x - 1, y + 1, 1, 1, P.W3);
        px(x + w, y + 1, 1, 1, P.W3);
        if (rnd() < 0.25) px(x + 1, y, 2, 1, P.W4);
      }
      break;
    }
    case 'acker': {
      // Furchen in Richtung `dir`: E2-Grund, E1-Furche, E3-Kamm.
      const h = p.dir !== 'v';
      px(0, 0, size, size, P.E2);
      for (let i = 0; i < size; i += 8) {
        (h ? px(0, i + 5, size, 2, P.E1) : px(i + 5, 0, 2, size, P.E1));
        (h ? px(0, i + 1, size, 1, P.E3) : px(i + 1, 0, 1, size, P.E3));
      }
      for (let i = 0; i < 10; i++) px(rnd() * size, rnd() * size, 1, 1, rnd() < 0.5 ? P.E1 : P.E3);
      break;
    }
    case 'kies':
    case 'schotter': {
      const grund = m === 'kies' ? naechste(base) : P.N5;
      const dunkel = stufe(grund, -1);
      const licht = stufe(grund, 1);
      px(0, 0, size, size, grund);
      for (let i = 0; i < 70; i++) px(rnd() * size, rnd() * size, 1, 1, rnd() < 0.55 ? dunkel : licht);
      break;
    }
    case 'schwellen': {
      const v = p.dir === 'v';
      px(0, 0, size, size, P.N4);
      for (let y = 0; y < size; y += 8) {
        (v ? px(0, y + 2, size, 3, P.E1) : px(y + 2, 0, 3, size, P.E1));
        (v ? px(0, y + 2, size, 1, P.E2) : px(y + 2, 0, 1, size, P.E2));
      }
      break;
    }
    case 'ziegel': {
      // R-07: Ziegelreihen à 4 px; Lichtkante oben (+1), Schattenkante unten (−1), versetzte Stöße (−2).
      const grund = naechste(base);
      const licht = stufe(grund, 1);
      const schatten = stufe(grund, -1);
      const fuge = stufe(grund, -2);
      px(0, 0, size, size, grund);
      for (let y = 0; y < size; y += 4) {
        px(0, y, size, 1, licht);
        px(0, y + 3, size, 1, schatten);
        const off = (y / 4) % 2 === 0 ? 0 : 3;
        for (let x = off; x < size + 6; x += 6) px(x, y + 1, 1, 2, fuge);
      }
      break;
    }
    case 'blech': {
      // Flach- und Blechdach: Falzreihen mit Licht- und Schattenkante.
      const grund = naechste(base);
      px(0, 0, size, size, grund);
      for (let y = 0; y < size; y += 4) {
        px(0, y, size, 1, stufe(grund, -1));
        px(0, y + 1, size, 1, stufe(grund, 1));
      }
      break;
    }
  }
}

const cache = new Map<string, HTMLCanvasElement>();

/** Pixel-Art-Kachel (gecacht) oder `null` ohne DOM (Unit-Tests ohne Browser). */
export function pixelTile(base: number, p: RenderPattern): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const m = materialVon(base, p);
  const key = `${m}:${m === 'ziegel' || m === 'blech' || m === 'kies' ? naechste(base) : 0}:${p.dir ?? 'h'}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const size = kachelGroesse(m);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const g = canvas.getContext('2d');
  if (!g) return null;
  g.imageSmoothingEnabled = false;
  zeichne(g, m, base, p, size);
  cache.set(key, canvas);
  return canvas;
}

export function clearPixelTileCache(): void {
  for (const c of cache.values()) {
    c.width = 0;
    c.height = 0;
  }
  cache.clear();
}
