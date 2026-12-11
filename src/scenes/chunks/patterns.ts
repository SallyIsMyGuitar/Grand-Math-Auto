import type { RenderPattern } from '../../world/renderModel';
import { cssColor } from './chunkPainter';

/**
 * Kachelbare Bodenmuster (Pixel-Art-Charakter, selbst erzeugt, deterministisch). Eine Kachel ist höchstens 64 × 64 px
 * groß; die Chunk-Textur füllt Flächen mit `createPattern`. Das Muster ist am Weltursprung ausgerichtet, sodass
 * Chunk-Grenzen nahtlos bleiben (alle Kachelgrößen teilen die Chunk-Kante).
 */
const cache = new Map<string, HTMLCanvasElement>();

const lcg = (seed: number) => {
  let s = seed >>> 0;
  return (): number => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

function drawTile(g: CanvasRenderingContext2D, size: number, base: number, p: RenderPattern): void {
  const rnd = lcg(base ^ (p.color << 3) ^ p.kind.length);
  const detail = cssColor(p.color);
  g.fillStyle = cssColor(base);
  g.fillRect(0, 0, size, size);
  g.fillStyle = detail;
  switch (p.kind) {
    case 'pflaster': {
      // Natursteinpflaster: Reihen à 8 px, Steine 16 px breit, jede zweite Reihe versetzt.
      for (let y = 0; y < size; y += 8) {
        g.fillRect(0, y, size, 1);
        const off = (y / 8) % 2 === 0 ? 0 : 8;
        for (let x = off; x < size + 16; x += 16) g.fillRect(x % size, y, 1, 8);
      }
      break;
    }
    case 'ziegel': {
      // Dachziegel in der Draufsicht: dichte Reihen à 4 px mit versetzten Stößen.
      for (let y = 0; y < size; y += 4) {
        g.fillRect(0, y, size, 1);
        const off = (y / 4) % 2 === 0 ? 0 : 3;
        for (let x = off; x < size; x += 6) g.fillRect(x, y, 1, 4);
      }
      break;
    }
    case 'dach': {
      for (let y = 0; y < size; y += 4) g.fillRect(0, y, size, 1);
      break;
    }
    case 'acker': {
      const horizontal = p.dir !== 'v';
      for (let i = 0; i < size; i += 8) (horizontal ? g.fillRect(0, i, size, 3) : g.fillRect(i, 0, 3, size));
      break;
    }
    case 'sport': {
      const horizontal = p.dir === 'h';
      g.fillRect(horizontal ? 0 : 0, horizontal ? 0 : 0, horizontal ? size : size / 2, horizontal ? size / 2 : size);
      break;
    }
    case 'schwellen': {
      for (let y = 0; y < size; y += 8) g.fillRect(0, y + 2, size, 3);
      break;
    }
    case 'wald': {
      // Baumkronen: dunkle Schatten, helle Kronenmitte.
      for (let i = 0; i < 9; i++) {
        const x = rnd() * size;
        const y = rnd() * size;
        const r = 9 + rnd() * 6;
        for (const [dx, dy] of [[0, 0], [size, 0], [0, size], [size, size], [-size, 0], [0, -size]] as const) {
          g.fillStyle = 'rgba(0,0,0,0.22)';
          g.beginPath();
          g.arc(x + dx + 2, y + dy + 2, r, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = detail;
          g.beginPath();
          g.arc(x + dx, y + dy, r, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = 'rgba(255,255,255,0.10)';
          g.beginPath();
          g.arc(x + dx - 2, y + dy - 2, r * 0.55, 0, Math.PI * 2);
          g.fill();
        }
      }
      break;
    }
    case 'wasser': {
      for (let i = 0; i < 5; i++) {
        const x = Math.floor(rnd() * (size - 8));
        const y = Math.floor(rnd() * size);
        g.fillRect(x, y, 6 + Math.floor(rnd() * 4), 1);
      }
      break;
    }
    case 'gras':
    case 'asphalt':
    case 'kies': {
      const n = p.kind === 'asphalt' ? 18 : p.kind === 'kies' ? 30 : 22;
      for (let i = 0; i < n; i++) g.fillRect(Math.floor(rnd() * size), Math.floor(rnd() * size), 1 + Math.floor(rnd() * 2), 1 + Math.floor(rnd() * (p.kind === 'gras' ? 3 : 2)));
      break;
    }
  }
}

const sizeOf = (kind: RenderPattern['kind']): number => (kind === 'wald' || kind === 'sport' ? 64 : 32);

/** Liefert die Musterkachel (gecacht) oder `null`, wenn kein DOM vorhanden ist (Unit-Tests ohne Browser). */
export function patternTile(base: number, p: RenderPattern): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${p.kind}:${base}:${p.color}:${p.dir ?? 'h'}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const size = sizeOf(p.kind);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const g = canvas.getContext('2d');
  if (!g) return null;
  drawTile(g, size, base, p);
  cache.set(key, canvas);
  return canvas;
}

/** Gibt alle gecachten Kacheln frei (beim Zerstören des Chunk-Renderers). */
export function clearPatternCache(): void {
  for (const c of cache.values()) {
    c.width = 0;
    c.height = 0;
  }
  cache.clear();
}
