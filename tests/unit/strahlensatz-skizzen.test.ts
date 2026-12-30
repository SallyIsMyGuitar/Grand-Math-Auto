// P4 (Spieltest Wurzelburg): Strahlensatz-Skizzen sind maßstäblich nach den Angaben (E6), lesbar und flach genug für 820 px Bildhöhe.
import { describe, expect, it } from 'vitest';
import { renderFigure } from '../../src/geometry/svgRenderer';
import { generateTask } from '../../src/math/registry';
import type { GeoSkizzeFigure, MathTask } from '../../src/math/types';

const aufgaben = [1, 2, 3].flatMap((l) =>
  Array.from({ length: 500 }, (_, i) => [generateTask('M09-STR-02', l as 1 | 2 | 3, `sk${i}`), generateTask('M09-FEH-01', l as 1 | 2 | 3, `sk${i}`)]).flat(),
).filter((t) => t.figure?.kind === 'geo-skizze' && (t.generatorId === 'M09-STR-02' || t.variant === 'strahlensatz'));

/** Längen aus dem, was die Aufgabe zeigt („ZA = 6 cm“), nicht aus den Generatorparametern. */
function angaben(t: MathTask): Record<string, number> {
  const e = Object.fromEntries([...(t.promptFormula ?? '').matchAll(/overline\{(\w\w)\}\\rvert = ([\d.]+)/g)].map((m) => [m[1]!, Number(m[2])]));
  for (const m of t.prompt.matchAll(/(?:Strecke )?\b(ZA|AC|AB) ist (\d+) cm/g)) e[m[1]!] = Number(m[2]);
  const fluss = /Messstrecke AB mit (\d+) m, (\d+) m weiter .* Messstrecke CD mit (\d+) m/.exec(t.prompt);
  if (fluss) [e['AB'], e['AC'], e['CD']] = [Number(fluss[1]), Number(fluss[2]), Number(fluss[3])];
  return e;
}
const laenge = (f: GeoSkizzeFigure, s: string): number => {
  const [p, q] = [...s].map((n) => f.punkte.find((x) => x.name === n)!);
  return Math.hypot(p!.x - q!.x, p!.y - q!.y);
};

describe('Strahlensatz-Skizzen', () => {
  it('alle sechs Aufgabenformen kommen vor, jede mit mindestens drei Angaben', () => {
    expect([...new Set(aufgaben.map((t) => t.variant))].sort()).toEqual(['abschnitt-zwischen-parallelen', 'flussbreite', 'kurze-parallele', 'strahlensatz', 'v-figur', 'x-figur']);
    for (const t of aufgaben) expect(Object.keys(angaben(t)).length, `${t.variant}: ${t.prompt}`).toBeGreaterThanOrEqual(3);
  });

  it('gezeichnete Längen stehen im Verhältnis der Angaben, AB ist parallel zu CD', () => {
    for (const t of aufgaben) {
      const f = t.figure as GeoSkizzeFigure;
      const e = Object.entries(angaben(t));
      const m = laenge(f, e[0]![0]) / e[0]![1];
      for (const [s, wert] of e) expect(laenge(f, s) / wert / m, `${t.variant} ${t.seed} ${s}`).toBeCloseTo(1, 2);
      const [A, B, C, D] = ['A', 'B', 'C', 'D'].map((n) => f.punkte.find((p) => p.name === n)!);
      expect((B!.x - A!.x) * (D!.y - C!.y) - (B!.y - A!.y) * (D!.x - C!.x)).toBeCloseTo(0, 2);
    }
  });

  it('Punkte liegen mindestens 17 px auseinander, das Bild ist höchstens 201 px hoch', () => {
    for (const t of aufgaben) {
      const f = t.figure as GeoSkizzeFigure;
      const namen = f.punkte.map((p) => p.name);
      const wo = `${t.variant} ${t.seed}`;
      for (const [i, p] of namen.entries()) for (const q of namen.slice(i + 1)) expect(40 * laenge(f, p + q), `${wo} ${p}${q}`).toBeGreaterThan(17);
      expect(renderFigure(f, { id: 'x' })!.viewBox[3], wo).toBeLessThanOrEqual(201);
    }
  });
});
