// M06-FRAC-03 (MS-5, M-E14): unabhängige Referenz, Generatorgrenzen, Varianten, Determinismus.
import { describe, expect, it } from 'vitest';
import { generateTask, getGenerator } from '../../src/math/registry';
import { FRAC03_VARIANTS } from '../../src/math/generators/frac03';
import { taskFingerprint } from '../../src/math';
import { beq, bmake, checkSolutionFormula, evaluateExact, katexToPlain } from './mathReference';

const ID = 'M06-FRAC-03';
const N = 1500;

describe('M06-FRAC-03 Multiplikation und Division von Brüchen', () => {
  it('ist registriert (RS-M6-LB1, Jg. 6)', () => {
    const g = getGenerator(ID);
    expect(g.topicId).toBe('RS-M6-LB1');
    expect(g.grade).toBe(6);
  });

  for (const level of [1, 2, 3] as const) {
    it(`Niveau ${level}: ${N} Aufgaben stimmen mit der Referenz überein und halten die Grenzen ein`, () => {
      const seen = new Set<string>();
      for (let i = 0; i < N; i++) {
        const t = generateTask(ID, level, `frac03/${i}`);
        seen.add(t.variant);
        expect(FRAC03_VARIANTS[level]).toContain(t.variant);
        const ref = evaluateExact(t.params['ausdruck'] as string);
        expect(beq(ref, bmake(BigInt(t.expected.n), BigInt(t.expected.d))), `${t.variant} ${t.params['ausdruck']}`).toBe(true);
        // Ergebnis positiv, gekürzt, Grenzen
        expect(t.expected.n).toBeGreaterThan(0);
        expect(t.expected.n).toBeLessThanOrEqual(200);
        expect(t.expected.d).toBeLessThanOrEqual(200);
        expect(t.requiredForm).toBe('fraction_reduced');
        // Operanden: Nenner ≤ 12, kein Zähler = Nenner, positiv
        for (const o of t.params['operanden'] as { n: number; d: number }[]) {
          expect(o.n).toBeGreaterThan(0);
          expect(o.d).toBeLessThanOrEqual(12);
          if (o.d > 1) expect(o.n).not.toBe(o.d);
          const g = (x: number, y: number): number => (y === 0 ? x : g(y, x % y));
          expect(g(o.n, o.d), 'Operand gekürzt').toBe(1);
        }
        // Aufgabenformel = Referenz (außer Sachkontext)
        if (t.variant !== 'anteil-vom-anteil' && t.promptFormula) {
          const lhs = katexToPlain(t.promptFormula.replace('= \\;?', ''));
          expect(beq(evaluateExact(lhs), ref)).toBe(true);
        }
        // jede Formel der Musterlösung ist eine korrekte Gleichheitskette
        for (const s of t.solution) if (s.formula) checkSolutionFormula(s.formula);
        // keine Fachbegriffe ggT/gemischte Zahlen sichtbar
        const sichtbar = [t.prompt, t.hint1.text, t.hint2.text, ...t.solution.map((s) => s.text)].join(' ');
        expect(sichtbar).not.toMatch(/ggT|gemischte Zahl|\\t?frac/);
      }
      expect([...seen].sort()).toEqual([...FRAC03_VARIANTS[level]].sort());
    });
  }

  it('ist deterministisch', () => {
    for (const level of [1, 2, 3] as const) {
      for (let i = 0; i < 50; i++) {
        expect(taskFingerprint(generateTask(ID, level, `d/${i}`))).toBe(taskFingerprint(generateTask(ID, level, `d/${i}`)));
      }
    }
  });

  it('Vorkürzen: über Kreuz kürzbar, Operanden selbst gekürzt', () => {
    for (let i = 0; i < 2000; i++) {
      const t = generateTask(ID, 2, `vk/${i}`);
      if (t.variant !== 'vorkuerzen') continue;
      const [a, b] = t.params['operanden'] as { n: number; d: number }[];
      const g = (x: number, y: number): number => (y === 0 ? x : g(y, x % y));
      expect(g(a!.n, b!.d)).toBeGreaterThan(1);
      expect(g(b!.n, a!.d)).toBeGreaterThan(1);
      expect(g(a!.n, a!.d)).toBe(1);
      expect(g(b!.n, b!.d)).toBe(1);
    }
  });
});
