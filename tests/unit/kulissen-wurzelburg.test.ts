// WL: Kulissen Wurzelburgs – jedes Motiv hat ein Bild, alles findet Platz, bewegte Szenen laufen ohne Sprung.
import { describe, expect, it } from 'vitest';
import { dampferLage, huhn, KETTEN_UMLAUF, kettenkarussell, pendel, pingpong, SCOOTER, scooter, volleyball } from '../../src/leben/wurzelburg';
import { KULISSEN } from '../../src/scenes/chunks/kulissen';
import { analyzeWorldSpec } from '../../src/world/spec/compile';
import { buildWurzelburgSpec, letzteKulissen } from '../../src/world/maps/wurzelburg';
import { KULISSEN_MASSE } from '../../src/world/maps/wurzelburg/kulissen';

describe('Kulissen Wurzelburg', () => {
  const spec = buildWurzelburgSpec();

  it('jedes Motiv hat Maße und ein Bild', () => {
    for (const m of Object.keys(KULISSEN_MASSE)) expect(KULISSEN[m], m).toBeTypeOf('function');
  });

  it('die Karte ist gültig und fast alle gesetzten Kulissen stehen', () => {
    expect(analyzeWorldSpec(spec).errors).toEqual([]);
    // Neue Begebenheiten dürfen einzelne Kulissen verdrängen.
    expect(letzteKulissen!.verworfen.length, letzteKulissen!.verworfen.join(', ')).toBeLessThanOrEqual(3);
  });

  it('Kettenkarussell schließt ohne Sprung, Autoscooter behalten Abstand', () => {
    const voll = 14 * Math.PI;
    expect(kettenkarussell(KETTEN_UMLAUF - 1).winkel).toBeCloseTo(voll, 3);
    for (let s = 1; s < KETTEN_UMLAUF; s++) {
      const d = kettenkarussell(s).winkel - kettenkarussell(s - 1).winkel;
      expect(d).toBeGreaterThanOrEqual(0);
      expect(d).toBeLessThan(0.04);
    }
    for (let s = 0; s < 780; s += 5) {
      const w = Array.from({ length: SCOOTER }, (_, i) => scooter(s, i, 100, 50));
      w.forEach((a, i) => w.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(26)));
    }
  });

  it('Loren pendeln auf dem Gleis', () => {
    for (let s = 0; s < 60 * 70; s++) {
      const x = pendel(s, 750, 60 * 34, 0.12);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(750);
      expect(Math.abs(pendel(s + 1, 750, 60 * 34, 0.12) - x)).toBeLessThan(2);
    }
  });

  it('Dampfer wendet nur im Stand, Bälle springen nicht', () => {
    const orte = [[0, 0], [30, 50], [105, 0], [135, 50]] as const;
    for (let s = 0; s < 60 * 95; s++) {
      const [a, b] = [dampferLage(s), dampferLage(s + 1)];
      expect(Math.abs(b.x - a.x)).toBeLessThan(1.5);
      if (a.nachOsten !== b.nachOsten) expect(Math.abs(b.x - a.x)).toBeLessThan(0.01);
      const [v, w] = [volleyball(s, orte), volleyball(s + 1, orte)];
      expect(Math.hypot(v.x - w.x, v.y - v.hoehe - (w.y - w.hoehe))).toBeLessThan(5);
      expect(Math.abs(pingpong(s + 1).f - pingpong(s).f)).toBeLessThan(0.03);
      expect(Math.abs(huhn(s, 3).x)).toBeLessThanOrEqual(1);
    }
  });
});
