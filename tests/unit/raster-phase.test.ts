// GRAFIK-05.2: Rasterphasen-Analyse (E2). Gegenproben aus dem zweiten unabhängigen Review: Zwei gegeneinander verschobene,
// je für sich korrekt gerasterte Bereiche bestehen eine reine Lauflängenprüfung, müssen aber an der Phase scheitern.
import { describe, expect, it } from 'vitest';
import { rasterPhasen } from '../../src/testing/raster';

/** Zeichenpuffer w × h aus einer Weltpixel-Funktion: Zoom z, Weltursprung bei Puffer (px, py); optional verschobener Bereich. */
function puffer(w: number, h: number, z: number, px: number, py: number, verschiebung?: { ab: number; dx: number; dy: number }): Uint8ClampedArray {
  const d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const v = verschiebung && x >= verschiebung.ab ? verschiebung : { dx: 0, dy: 0 };
      const wx = Math.floor((x - px - v.dx) / z), wy = Math.floor((y - py - v.dy) / z);
      // deterministisches „Pflaster“: viele Farbwechsel, unregelmäßige Lauflängen in Weltpixeln
      const c = ((wx * 7 + wy * 13 + ((wx * wy) % 5)) % 3) * 80;
      d.set([c, 255 - c, (wx + wy) % 2 ? 40 : 200, 255], (y * w + x) * 4);
    }
  }
  return d;
}

/** Bisherige Lauflängenmetrik (GRAFIK-05.1): Anteil der inneren Läufe, die Vielfache von z sind. */
function anteilVielfache(d: Uint8ClampedArray, w: number, h: number, z: number): number {
  let alle = 0, gut = 0;
  const g = (i: number, j: number) => d[i] === d[j] && d[i + 1] === d[j + 1] && d[i + 2] === d[j + 2];
  const lauf = (n: number, idx: (k: number) => number) => {
    let s = -1;
    for (let k = 1; k < n; k++) {
      if (g(idx(k) * 4, idx(k - 1) * 4)) continue;
      if (s >= 0) { alle++; if ((k - s) % z === 0) gut++; }
      s = k;
    }
  };
  for (let y = 0; y < h; y++) lauf(w, (k) => y * w + k);
  for (let x = 0; x < w; x++) lauf(h, (k) => k * w + x);
  return gut / alle;
}

describe('Rasterphase (E2)', () => {
  it('einheitlich gerasterter Puffer: alle Grenzen in der erwarteten Phase, auch bei ungerader Phase und Ausschnittsursprung', () => {
    for (const [z, px, py, ox, oy] of [[2, 0, 0, 0, 0], [2, 1, 1, 0, 0], [3, 2, 0, 5, 7], [2, 0, 1, 371, 290]] as const) {
      const d = puffer(120, 80, z, px - ox, py - oy);
      const r = rasterPhasen(d, 120, 80, z, ox, oy, { x: px, y: py });
      expect(r.grenzen).toBeGreaterThan(500);
      expect(r.abweichungen).toBe(0);
    }
  });

  it('Gegenprobe: zwei um einen Pufferpixel gegeneinander verschobene Bereiche scheitern (Lauflängen allein bestehen)', () => {
    const d = puffer(160, 80, 2, 0, 0, { ab: 80, dx: 1, dy: 0 });
    // Nachweis der Lücke der alten Metrik: Außer am Übergang sind alle Läufe Vielfache von z
    expect(anteilVielfache(d, 160, 80, 2)).toBeGreaterThan(0.95);
    const r = rasterPhasen(d, 160, 80, 2, 0, 0, { x: 0, y: 0 });
    expect(r.abweichungen).toBeGreaterThan(100);
    expect(r.beispiele.every((b) => b.achse === 'x' && b.x >= 80 && b.phase === 1)).toBe(true);
    // Auch ohne Vorgabe (häufigste Phase) gibt es keine gemeinsame Phase
    expect(rasterPhasen(d, 160, 80, 2, 0, 0).abweichungen).toBeGreaterThan(100);
  });

  it('Gegenprobe senkrecht und vollständig verschobener Puffer gegenüber der Kameraphase', () => {
    const d = puffer(100, 100, 2, 0, 0, { ab: 50, dx: 0, dy: 1 });
    const r = rasterPhasen(d, 100, 100, 2, 0, 0, { x: 0, y: 0 });
    expect(r.abweichungen).toBeGreaterThan(50);
    expect(r.beispiele.some((b) => b.achse === 'y')).toBe(true);
    // Einheitlich, aber gegenüber der Kamera um 1 verschoben: jede Grenze weicht ab
    const g = puffer(100, 100, 2, 1, 0);
    const k = rasterPhasen(g, 100, 100, 2, 0, 0, { x: 0, y: 0 });
    expect(k.verteilung.x[0]).toBe(0);
    expect(k.abweichungen).toBe(k.verteilung.x[1]);
  });

  it('einzelne Grenze außerhalb der Phase genügt; Alpha zählt mit; nicht ganzzahliger Zoom wird abgelehnt', () => {
    const d = puffer(64, 64, 2, 0, 0);
    const r0 = rasterPhasen(d, 64, 64, 2, 0, 0, { x: 0, y: 0 });
    expect(r0.abweichungen).toBe(0);
    // ein Pixel (ungerade Spalte) anders gefärbt → mindestens eine Grenze in Phase 1
    const e = d.slice();
    e.set([1, 2, 3, 255], (10 * 64 + 31) * 4);
    expect(rasterPhasen(e, 64, 64, 2, 0, 0, { x: 0, y: 0 }).abweichungen).toBeGreaterThan(0);
    const a = d.slice();
    a[(10 * 64 + 31) * 4 + 3] = 128;
    expect(rasterPhasen(a, 64, 64, 2, 0, 0, { x: 0, y: 0 }).abweichungen).toBeGreaterThan(0);
    expect(() => rasterPhasen(d, 64, 64, 2.25, 0, 0)).toThrow(/ganzzahligen Zoom/);
  });
});
