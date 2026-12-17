/**
 * OV-3 – Bodenmaterialien im glatten Stil (Stilentscheidung OV-E1, Vorschlag A): ruhige Flächen mit weichen Übergängen,
 * feinen Fugen und Kantenglättung statt Pixelrauschen. Kacheln in doppelter Auflösung (Muster wird beim Füllen auf
 * Weltpixel zurückskaliert), deterministisch, nahtlos, gecacht. Grundfarben aus Palette v2.
 */
import type { RenderPattern } from '../../world/renderModel';
import { naechste, stufe } from './palette';
import { kachelGroesse, materialVon, type Material } from './pixelTiles';

/** Auflösung der Kacheln (Pixel je Weltpixel). */
export const KACHEL_AUFLOESUNG = 2;

const hex = (c: number): string => `#${(c & 0xffffff).toString(16).padStart(6, '0')}`;
const rgba = (c: number, a: number): string => `rgba(${(c >> 16) & 0xff},${(c >> 8) & 0xff},${c & 0xff},${a})`;

const lcg = (seed: number) => {
  let s = seed >>> 0;
  return (): number => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

/** Zeichnet `fn` neunmal versetzt (nahtlose Kachel für Formen über die Kante). */
function umlaufend(size: number, fn: (dx: number, dy: number) => void): void {
  for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) fn(dx, dy);
}

function tupfen(g: CanvasRenderingContext2D, size: number, n: number, rMin: number, rMax: number, farbe: string, seed: number, flach = 1): void {
  const rnd = lcg(seed);
  g.fillStyle = farbe;
  for (let i = 0; i < n; i++) {
    const x = rnd() * size, y = rnd() * size, r = rMin + rnd() * (rMax - rMin);
    umlaufend(size, (dx, dy) => {
      g.beginPath();
      g.ellipse(x + dx, y + dy, r, r * flach, 0, 0, Math.PI * 2);
      g.fill();
    });
  }
}

function fugenRaster(g: CanvasRenderingContext2D, size: number, w: number, h: number, farbe: string, versatz: boolean): void {
  g.strokeStyle = farbe;
  g.lineWidth = 1;
  for (let y = 0; y < size; y += h) {
    g.beginPath();
    g.moveTo(0, y + 0.5);
    g.lineTo(size, y + 0.5);
    g.stroke();
    const off = versatz && (y / h) % 2 === 1 ? w / 2 : 0;
    for (let x = off; x < size + w; x += w) {
      g.beginPath();
      g.moveTo(x + 0.5, y);
      g.lineTo(x + 0.5, y + h);
      g.stroke();
    }
  }
}

function zeichne(g: CanvasRenderingContext2D, m: Material, base: number, p: RenderPattern, size: number): void {
  // Asphalt immer im neutralen Grau N3 (die Kartenfarben der Straßenklassen liegen sonst in der Blaugrau-Rampe).
  const grund = m === 'asphalt' ? 0x4e4e58 : m === 'wasser' ? 0x1f7aa8 : naechste(base);
  g.fillStyle = hex(grund);
  g.fillRect(0, 0, size, size);
  const dunkel = stufe(grund, -1);
  const hell = stufe(grund, 1);
  switch (m) {
    case 'asphalt':
      tupfen(g, size, 18, 8, 16, rgba(0x46454c, 0.12), 11);
      tupfen(g, size, 60, 0.5, 0.9, rgba(0x75828f, 0.25), 12);
      break;
    case 'gehweg':
      tupfen(g, size, 6, 8, 16, rgba(hell, 0.12), 21);
      fugenRaster(g, size, 32, 32, rgba(dunkel, 0.35), false);
      break;
    case 'fliesen':
      fugenRaster(g, size, 16, 16, rgba(dunkel, 0.3), false);
      break;
    case 'kleinpflaster':
    case 'marktpflaster': {
      // Pflaster: versetzte Steine mit leichter Tönung und feiner Fuge.
      const rnd = lcg(m === 'kleinpflaster' ? 31 : 32);
      const sw = m === 'kleinpflaster' ? 8 : 16;
      const sh = m === 'kleinpflaster' ? 8 : 8;
      for (let y = 0; y < size; y += sh)
        for (let x = (y / sh) % 2 ? -sw / 2 : 0; x < size; x += sw) {
          const t = rnd();
          g.fillStyle = t < 0.3 ? rgba(hell, 0.22) : t < 0.55 ? rgba(dunkel, 0.08) : rgba(grund, 0);
          g.fillRect(x, y, sw, sh);
        }
      fugenRaster(g, size, sw, sh, rgba(dunkel, 0.28), true);
      break;
    }
    case 'rasen':
    case 'wiese':
      tupfen(g, size, 4, 18, 34, rgba(hell, 0.07), 41, 0.6);
      tupfen(g, size, 3, 14, 26, rgba(dunkel, 0.06), 42, 0.7);
      tupfen(g, size, 30, 0.6, 1.1, rgba(stufe(grund, -2), 0.25), 43);
      break;
    case 'sportrasen': {
      const v = p.dir === 'v';
      g.fillStyle = rgba(hell, 0.16);
      for (let i = 0; i < size; i += 32) v ? g.fillRect(i, 0, 16, size) : g.fillRect(0, i, size, 16);
      break;
    }
    case 'wald': {
      const rnd = lcg(51);
      for (let i = 0; i < 9; i++) {
        const x = rnd() * size, y = rnd() * size, r = 12 + rnd() * 10;
        umlaufend(size, (dx, dy) => {
          g.fillStyle = 'rgba(22,20,27,0.25)';
          g.beginPath();
          g.arc(x + dx + 3, y + dy + 3, r, 0, Math.PI * 2);
          g.fill();
          const gr = g.createRadialGradient(x + dx - r * 0.35, y + dy - r * 0.35, r * 0.1, x + dx, y + dy, r);
          gr.addColorStop(0, hex(stufe(grund, 2)));
          gr.addColorStop(0.7, hex(hell));
          gr.addColorStop(1, hex(grund));
          g.fillStyle = gr;
          g.beginPath();
          g.arc(x + dx, y + dy, r, 0, Math.PI * 2);
          g.fill();
        });
      }
      break;
    }
    case 'wasser': {
      const rnd = lcg(61);
      g.strokeStyle = rgba(0xc9edf0, 0.35);
      g.lineWidth = 1.4;
      g.lineCap = 'round';
      for (let i = 0; i < 10; i++) {
        const x = rnd() * size, y = rnd() * size, l = 8 + rnd() * 10;
        umlaufend(size, (dx, dy) => {
          g.beginPath();
          g.moveTo(x + dx, y + dy);
          g.quadraticCurveTo(x + dx + l / 2, y + dy - 3, x + dx + l, y + dy);
          g.stroke();
        });
      }
      break;
    }
    case 'acker': {
      const v = p.dir === 'v';
      for (let i = 0; i < size; i += 12) {
        g.fillStyle = rgba(dunkel, 0.35);
        v ? g.fillRect(i, 0, 4, size) : g.fillRect(0, i, size, 4);
        g.fillStyle = rgba(hell, 0.18);
        v ? g.fillRect(i + 6, 0, 2, size) : g.fillRect(0, i + 6, size, 2);
      }
      break;
    }
    case 'kies':
    case 'schotter':
      tupfen(g, size, 90, 0.8, 1.6, rgba(dunkel, 0.35), 71);
      tupfen(g, size, 70, 0.8, 1.4, rgba(hell, 0.4), 72);
      break;
    case 'schwellen': {
      const v = p.dir === 'v';
      g.fillStyle = hex(0x5b4a38);
      g.fillRect(0, 0, size, size);
      for (let i = 2; i < size; i += 8) {
        g.fillStyle = hex(0x7a5434);
        g.beginPath();
        v ? g.roundRect(0, i, size, 4, 1) : g.roundRect(i, 0, 4, size, 1);
        g.fill();
      }
      break;
    }
    case 'ziegel': {
      // Dachziegel: weiche Reihen mit Licht oben und Schatten unten.
      const v = p.dir === 'v';
      for (let i = 0; i < size; i += 6) {
        g.fillStyle = rgba(dunkel, 0.45);
        v ? g.fillRect(i + 5, 0, 1, size) : g.fillRect(0, i + 5, size, 1);
        g.fillStyle = rgba(hell, 0.18);
        v ? g.fillRect(i, 0, 1.5, size) : g.fillRect(0, i, size, 1.5);
      }
      break;
    }
    case 'blech': {
      const v = p.dir === 'v';
      for (let i = 0; i < size; i += 8) {
        g.fillStyle = rgba(hell, 0.25);
        v ? g.fillRect(i, 0, 2, size) : g.fillRect(0, i, size, 2);
        g.fillStyle = rgba(dunkel, 0.3);
        v ? g.fillRect(i + 6, 0, 1, size) : g.fillRect(0, i + 6, size, 1);
      }
      break;
    }
  }
}

const cache = new Map<string, HTMLCanvasElement>();

/** Kachel im glatten Stil (gecacht, `KACHEL_AUFLOESUNG`-fach) oder `null` ohne DOM. */
export function glattTile(base: number, p: RenderPattern): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const m = materialVon(base, p);
  const key = `${m}:${naechste(base)}:${p.dir ?? 'h'}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const size = Math.max(m === "rasen" || m === "wiese" ? 128 : 64, kachelGroesse(m));
  const canvas = document.createElement('canvas');
  canvas.width = size * KACHEL_AUFLOESUNG;
  canvas.height = size * KACHEL_AUFLOESUNG;
  const g = canvas.getContext('2d');
  if (!g) return null;
  g.scale(KACHEL_AUFLOESUNG, KACHEL_AUFLOESUNG);
  zeichne(g, m, base, p, size);
  cache.set(key, canvas);
  return canvas;
}

export function clearGlattTileCache(): void {
  for (const c of cache.values()) {
    c.width = 0;
    c.height = 0;
  }
  cache.clear();
}
