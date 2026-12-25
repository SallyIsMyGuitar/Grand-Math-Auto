// Q15 (docs/spiel/REQUIREMENTS.md, E-03f), Teil Literzeichen (MB-2): Liter erscheint als ℓ (mℓ, hℓ), in KaTeX als \ell.
// Geprüft werden alle sichtbaren Bestandteile (Text, Formel, Hinweise, Musterlösung, Antwortmöglichkeiten,
// Abbildungsbeschriftungen) über alle Familien und Niveaus. Die Ergänzung um dℓ, cℓ und das Jahr ist nicht Teil davon.

import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { convertQuantity, getUnit, unitKatex, unitTex } from '../../src/math/units';
import { generateTask, generators } from '../../src/math/registry';
import type { MathTask } from '../../src/math/types';

/** Ein freistehendes l, ml oder hl als Einheitenzeichen (nicht Teil eines Wortes oder Befehls). */
const LITER_ALT_TEXT = /(?<![A-Za-zÄÖÜäöüß\\])(m|h)?l(?![A-Za-zÄÖÜäöüß])/;
const LITER_ALT_TEX = /\\text\{\s*(m|h)?l\s*\}|\\text\{[^}]*(?<![A-Za-zÄÖÜäöüß])(m|h)?l(?![A-Za-zÄÖÜäöüß])[^}]*\}/;

function texte(task: MathTask): { text: string[]; tex: string[] } {
  const text = [task.prompt, task.hint1.text, task.hint2.text, ...task.solution.map((s) => s.text), ...(task.choices ?? []).map((c) => c.text)];
  const tex = [task.promptFormula, task.hint1.formula, task.hint2.formula, ...task.solution.map((s) => s.formula), ...(task.choices ?? []).map((c) => c.formula)];
  if (task.figure) text.push(JSON.stringify(task.figure));
  return { text: text.filter((x): x is string => !!x), tex: tex.filter((x): x is string => !!x) };
}

describe('Q15: Literzeichen ℓ', () => {
  it('Einheitentabelle: mℓ, ℓ, hℓ mit unveränderten Faktoren; l, ml, hl sind unbekannt', () => {
    expect(convertQuantity({ n: 1, d: 1 }, 'hℓ', 'ℓ')).toEqual({ n: 100, d: 1 });
    expect(convertQuantity({ n: 1, d: 1 }, 'ℓ', 'mℓ')).toEqual({ n: 1000, d: 1 });
    for (const alt of ['l', 'ml', 'hl']) expect(() => getUnit(alt)).toThrow(/Unbekannte Einheit/);
  });

  it('KaTeX-Darstellung über \\ell, im strengen Modus fehlerfrei', () => {
    expect(unitKatex('ℓ')).toBe('\\ell');
    expect(unitKatex('mℓ')).toBe('\\text{m}\\ell');
    expect(unitKatex('hℓ')).toBe('\\text{h}\\ell');
    expect(unitTex('kg')).toBe('\\text{kg}');
    for (const u of ['ℓ', 'mℓ', 'hℓ']) {
      expect(() => katex.renderToString(`2\\ ${unitKatex(u)}`, { throwOnError: true, strict: 'error' })).not.toThrow();
    }
  });

  it('kein l, ml oder hl in sichtbaren Inhalten aller Familien und Niveaus (je 300 Seeds)', { timeout: 30_000 }, () => { // seit ZW und MS-5: 41 Familien
    let mitLiter = 0;
    for (const g of generators) {
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < 300; i++) {
          const task = generateTask(g.generatorId, level, `q15/${i}`);
          const { text, tex } = texte(task);
          const ort = `${g.generatorId} Niveau ${level} Seed q15/${i}`;
          for (const t of text) {
            const ohneZahlenvariable = t.replace(/"[a-zA-Z]+":/g, '');
            expect(ohneZahlenvariable, ort).not.toMatch(LITER_ALT_TEXT);
          }
          for (const f of tex) expect(f, ort).not.toMatch(LITER_ALT_TEX);
          if ([...text, ...tex].some((s) => s.includes('ℓ') || s.includes('\\ell'))) mitLiter++;
        }
      }
    }
    expect(mitLiter).toBeGreaterThan(500);
  });
});
