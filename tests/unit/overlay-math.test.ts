import { describe, expect, it } from 'vitest';
import { generators } from '../../src/math/registry';
import { katexHtml } from '../../src/ui/taskOverlay/math';
import type { MathTask } from '../../src/math/types';

function formulas(t: MathTask): string[] {
  return [
    t.promptFormula,
    t.hint1.formula,
    t.hint2.formula,
    ...t.solution.map((s) => s.formula),
    ...(t.choices ?? []).map((c) => c.formula ?? null),
  ].filter((f): f is string => typeof f === 'string' && f.length > 0);
}

describe('KaTeX-Darstellung aller Generatorformeln (strikt, ohne Fehler)', () => {
  for (const g of generators) {
    it(`${g.generatorId}: alle Formeln aller Stufen rendern`, () => {
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < 40; i++) {
          const t = g.generate({ level, seed: `ov-${i}` });
          for (const f of formulas(t)) {
            expect(() => katexHtml(f), `${g.generatorId} L${level} ov-${i}: ${f}`).not.toThrow();
          }
        }
      }
    });
  }
  it('lehnt fehlerhafte Formeln ab und erzeugt kein ausführbares Markup', () => {
    expect(() => katexHtml('\\frac{1}{')).toThrow();
    for (const gefaehrlich of ['\\href{javascript:alert(1)}{x}', '\\url{https://example.org}', '\\includegraphics{x.png}', '\\htmlClass{a}{x}']) {
      let html = '';
      try {
        html = katexHtml(gefaehrlich);
      } catch {
        continue;
      }
      expect(html, gefaehrlich).not.toMatch(/<a[\s>]|<img|<script| href="| src="| onclick=/);
    }
    // T141(a): Das TeX-Prozentzeichen ist an der Quelle maskiert; der Renderer ersetzt nichts.
    expect(katexHtml('15\\ \\text{\\%}')).toContain('%');
    expect(() => katexHtml('15\\ \\text{%}')).toThrow();
    // gültiger Literal-Fall bleibt unverändert (keine pauschale Ersetzung)
    expect(katexHtml('\\verb|\\text{%}|')).toContain('\\text{%}');
    expect(katexHtml('\\tfrac{1}{2}')).not.toContain('<script');
  });
});
