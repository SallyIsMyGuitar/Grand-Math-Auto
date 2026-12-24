// IM-1: bewegte Wahrzeichen der Welten 2 bis 4 (abgeleitet aus der Kartenquelle, nur von den Simulationsschritten abhängig).
import { describe, expect, it } from 'vitest';
import { KRAN_UMLAUF, UMLAUF, drehwinkel, kranStand, wahrzeichenRahmen, wahrzeichenVon, type WahrzeichenArt } from '../../src/leben/wahrzeichen';
import { buildAchsenburgSpec } from '../../src/world/maps/achsenburg';
import { buildTermstadtSpec } from '../../src/world/maps/termstadt';
import { buildWurzelburgSpec } from '../../src/world/maps/wurzelburg';
import { buildZahlenheimSpec } from '../../src/world/maps/zahlenheim';
import { ORTE_WURZELBURG } from '../../src/progress/orteWelten';

const zaehle = (spec: Parameters<typeof wahrzeichenVon>[0]): Partial<Record<WahrzeichenArt, number>> => {
  const n: Partial<Record<WahrzeichenArt, number>> = {};
  for (const w of wahrzeichenVon(spec)) n[w.art] = (n[w.art] ?? 0) + 1;
  return n;
};

describe('Bewegte Wahrzeichen (IM-1)', () => {
  it('jede Folgewelt hat ihre Wahrzeichen, Zahlenheim bleibt unverändert', () => {
    expect(zaehle(buildTermstadtSpec())).toEqual({ muehlrad: 1, kran: 3, riesenrad: 1, karussell: 1 });
    expect(zaehle(buildAchsenburgSpec())).toEqual({ karussell: 1, riesenrad: 1, foerderband: 1 });
    expect(zaehle(buildWurzelburgSpec())).toEqual({ kran: 1, windrad: 9, riesenrad: 1, karussell: 1, leuchtfeuer: 1 });
    expect(wahrzeichenVon(buildZahlenheimSpec())).toEqual([]);
  });

  it('alle Wahrzeichen liegen auf der Karte und haben eigene Kennungen', () => {
    for (const spec of [buildTermstadtSpec(), buildAchsenburgSpec(), buildWurzelburgSpec()]) {
      const liste = wahrzeichenVon(spec);
      expect(new Set(liste.map((w) => w.id)).size).toBe(liste.length);
      for (const w of liste) {
        expect(w.r).toBeGreaterThan(20);
        expect(w.x > 0 && w.y > 0 && w.x < spec.width && w.y < spec.height, w.id).toBe(true);
        const f = wahrzeichenRahmen(w);
        expect(f.w).toBeGreaterThan(2 * w.r);
      }
    }
  });

  it('Drehung ist stetig, schließt nach einem Umlauf und braucht am Leuchtturm zwölf Sekunden', () => {
    for (const art of Object.keys(UMLAUF) as (keyof typeof UMLAUF)[]) {
      expect(drehwinkel(art, UMLAUF[art])).toBe(0);
      expect(drehwinkel(art, UMLAUF[art] / 2)).toBeCloseTo(Math.PI);
    }
    expect(UMLAUF.leuchtfeuer / 60).toBe(12);
    expect(ORTE_WURZELBURG.find((o) => o.id === 'ort-wurzelburg-laternenraum')!.text).toContain('zwölf Sekunden');
  });

  it('der Kran schwenkt ohne Sprung, trägt die Last nur auf dem Hinweg und wechselt sie nur am Boden', () => {
    let vorher = kranStand(0, -3, 0);
    for (let s = 1; s <= 2 * KRAN_UMLAUF; s++) {
      const k = kranStand(s, -3, 0);
      expect(Math.abs(k.winkel - vorher.winkel)).toBeLessThan(0.02);
      expect(Math.abs(k.seil - vorher.seil)).toBeLessThan(0.05);
      if (k.last !== vorher.last) expect(k.seil).toBeGreaterThan(0.98);
      vorher = k;
    }
  });
});
