import type { Rect } from '../../../src/world/types';

/** Kleiner deterministischer Zufallsgenerator (mulberry32) für reproduzierbare Regressionstests. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Zufällige Rechteckmenge: Mischung aus großen Flächen, schmalen Wänden (2–16 px), kleinen Pfosten und Überlappungen. */
export function randomRects(rand: () => number, count: number, world: number): Rect[] {
  const rects: Rect[] = [];
  for (let i = 0; i < count; i++) {
    const kind = rand();
    let w: number;
    let h: number;
    if (kind < 0.25) {
      w = 2 + rand() * 14;
      h = 40 + rand() * 300;
    } else if (kind < 0.5) {
      w = 40 + rand() * 300;
      h = 2 + rand() * 14;
    } else if (kind < 0.8) {
      w = 6 + rand() * 20;
      h = 6 + rand() * 20;
    } else {
      w = 60 + rand() * 260;
      h = 60 + rand() * 260;
    }
    rects.push({ x: rand() * world - 40, y: rand() * world - 40, w, h });
  }
  return rects;
}
