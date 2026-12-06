// Darstellungsvertrag der Generatoren für das Aufgabenoverlay (P2.3.2.1): Formelfelder sind gültiges TeX, Klartext enthält
// keine TeX-Steuerzeichen. Reine Darstellungsprüfung; mathematische Inhalte werden hier nicht verändert.
import { describe, expect, it } from 'vitest';
import { generateTask, generators } from '../../src/math/registry';
import { katexHtml } from '../../src/ui/taskOverlay/math';
import type { MathTask } from '../../src/math/types';

function formulas(t: MathTask): string[] {
  const out: string[] = [];
  if (t.promptFormula) out.push(t.promptFormula);
  for (const c of t.choices ?? []) if (c.formula) out.push(c.formula);
  for (const h of [t.hint1, t.hint2]) if (h.formula) out.push(h.formula);
  for (const s of t.solution) if (s.formula) out.push(s.formula);
  return out;
}

function plainTexts(t: MathTask): string[] {
  return [t.prompt, t.hint1.text, t.hint2.text, ...t.solution.map((s) => s.text)];
}

describe('Darstellungsvertrag: alle Familien und Stufen', () => {
  for (const g of generators) {
    it(`${g.generatorId}: alle Formeln sind gültiges TeX, Klartext ohne TeX-Rohtext`, () => {
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < 40; i++) {
          const t = generateTask(g.generatorId, level, `ov-contract-${i}`);
          for (const f of formulas(t)) expect(() => katexHtml(f), `${g.generatorId} L${level} ${t.seed}: ${f}`).not.toThrow();
          for (const text of plainTexts(t)) {
            expect(text, `${g.generatorId} L${level} ${t.seed}`).not.toMatch(/\\[a-zA-Z]|\{,\}|\\tfrac/);
          }
          // Brüche in Lösungsschritten stehen im Formelfeld, nicht als Schrägstrich-Klartext
          for (const s of t.solution) expect(s.text, `${g.generatorId} L${level} ${t.seed}`).not.toMatch(/\d\s\/\s\d/);
        }
      }
    });
  }
});
