// ST-1 bis ST-3: Zeichnen nur im Bildausschnitt, Erkennen eines Stillstands, gescheiterte Tab-Sicherung.
import { describe, expect, it } from 'vitest';
import { ProgressStore, sitzungVerbinden, tabSicherungGestoert } from '../../src/progress';
import { beruehrt, RAND } from '../../src/scenes/sichtpruefung';
import { Stillstandspruefung } from '../../src/ui/stillstand';

describe('Zeichnen nur im Bildausschnitt (ST-1)', () => {
  const sicht = { x: 1000, y: 1000, width: 500, height: 400 };
  it('zeichnet, was den Ausschnitt samt Rand berührt, in jede Richtung', () => {
    expect(beruehrt(sicht, { x: 1200, y: 1200, w: 10, h: 10 })).toBe(true);
    expect(beruehrt(sicht, { x: 0, y: 0, w: 5000, h: 5000 })).toBe(true);
    for (const [x, y] of [[1000 - 10 - RAND, 1200], [1500 + RAND, 1200], [1200, 1000 - 10 - RAND], [1200, 1400 + RAND]] as const) {
      expect(beruehrt(sicht, { x, y, w: 10, h: 10 })).toBe(false);
      const [nx, ny] = [x + Math.sign(1200 - x), y + Math.sign(1200 - y)];
      expect(beruehrt(sicht, { x: nx, y: ny, w: 10, h: 10 })).toBe(true);
    }
  });
  it('verschiebt den Bereich mit der Position des Objekts', () => {
    const r = { x: -5, y: -5, w: 10, h: 10 };
    expect(beruehrt(sicht, r, 1200, 1200)).toBe(true);
    expect(beruehrt(sicht, r, 200, 1200)).toBe(false);
  });
});

describe('Stillstand erkennen (ST-2)', () => {
  const lage = (bild: number, rest: Partial<{ laeuft: boolean; sichtbar: boolean; kontextWeg: boolean }> = {}) => ({ laeuft: true, sichtbar: true, kontextWeg: false, bild, ...rest });
  it('meldet erst nach zwei Prüfungen ohne neues Bild und nimmt die Meldung zurück', () => {
    const p = new Stillstandspruefung();
    expect([1, 2, 2, 2, 2, 3].map((b) => p.pruefe(lage(b)))).toEqual([false, false, false, true, true, false]);
  });
  it('meldet einen verlorenen WebGL-Kontext auch bei laufenden Bildern', () => {
    const p = new Stillstandspruefung();
    expect([1, 2, 3].map((b) => p.pruefe(lage(b, { kontextWeg: true })))).toEqual([false, true, true]);
    expect(p.pruefe(lage(4))).toBe(false);
  });
  it('schweigt im Hintergrund und in der Weltenauswahl und zählt danach neu', () => {
    const p = new Stillstandspruefung();
    for (const rest of [{ sichtbar: false }, { laeuft: false }]) {
      for (let i = 0; i < 5; i++) expect(p.pruefe(lage(7, rest))).toBe(false);
      expect(p.pruefe(lage(7))).toBe(false);
      expect(p.pruefe(lage(7))).toBe(false);
    }
  });
});

describe('Gescheiterte Tab-Sicherung (ST-3)', () => {
  it('wird gemeldet, solange der Speicher nicht schreibbar ist', () => {
    let voll = true;
    const g = globalThis as { sessionStorage?: Storage };
    g.sessionStorage = { setItem: () => { if (voll) throw new Error('QuotaExceededError'); } } as unknown as Storage;
    try {
      const store = new ProgressStore();
      const ab = sitzungVerbinden(store, null);
      store.discoverPlace('ort-besonderer-labor');
      expect(tabSicherungGestoert()).toBe(true);
      voll = false;
      store.discoverPlace('ort-entdeckung-weiher');
      expect(tabSicherungGestoert()).toBe(false);
      ab();
    } finally {
      delete g.sessionStorage;
    }
  });
});
