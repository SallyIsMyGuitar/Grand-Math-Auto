// Q16 (docs/spiel/REQUIREMENTS.md, Entscheidung K-O): In sichtbaren Inhalten von Zahlenheim kommen weder „ggT“ noch
// „größter gemeinsamer Teiler“ vor. Geprüft werden Aufgabentext, Formel, Antwortmöglichkeiten, beide Hinweise
// und die Musterlösung (Text und Formel) über alle Niveaus und eine feste Seed-Prüfmenge.

import { describe, expect, it } from 'vitest';
import type { MathTask } from '../../src/math/types';
import { generateTask, generators } from '../../src/math/registry';

const VERBOTEN = /ggT|größte[nrs]?\s+gemeinsame[nr]?\s+Teiler/i;
const LEVELS = [1, 2, 3] as const;

function sichtbareInhalte(task: MathTask): string[] {
  const inhalte: (string | null | undefined)[] = [
    task.prompt,
    task.promptFormula,
    task.hint1.text,
    task.hint1.formula,
    task.hint2.text,
    task.hint2.formula,
    ...task.solution.flatMap((s) => [s.text, s.formula]),
    ...(task.choices ?? []).flatMap((c) => [c.text, c.formula]),
  ];
  return inhalte.filter((x): x is string => typeof x === 'string');
}

function pruefe(generatorId: string, seeds: number): void {
  for (const level of LEVELS) {
    for (let i = 0; i < seeds; i++) {
      const task = generateTask(generatorId, level, `q16/${i}`);
      for (const inhalt of sichtbareInhalte(task)) {
        expect(inhalt, `${generatorId} Niveau ${level} Seed q16/${i}`).not.toMatch(VERBOTEN);
      }
    }
  }
}

describe('Q16: kein sichtbarer Begriff „ggT“', () => {
  it('M06-FRAC-01 über alle Niveaus und Varianten', () => pruefe('M06-FRAC-01', 2000));
  it('M06-FRAC-02 über alle Niveaus und Varianten', () => pruefe('M06-FRAC-02', 2000));
  // Je Familie ein eigener Test: Eine Sammelprüfung wächst mit jeder neuen Familie und lief in der CI in das 5-s-Limit.
  const uebrige = generators.map((g) => g.generatorId).filter((id) => id !== 'M06-FRAC-01' && id !== 'M06-FRAC-02');
  it.each(uebrige)('%s (Stichprobe)', (id) => pruefe(id, 200));
  it('Musterlösungen nennen beim Kürzen den konkreten Kürzungsfaktor', () => {
    let gesehen = 0;
    for (const level of LEVELS) {
      for (let i = 0; i < 500; i++) {
        const task = generateTask('M06-FRAC-01', level, `q16-faktor/${i}`);
        const schritt = task.solution.find((s) => /sind beide durch \d+ teilbar/.test(s.text));
        if (!schritt) continue;
        gesehen++;
        const g = /durch (\d+) teilbar/.exec(schritt.text)?.[1];
        expect(task.solution.some((s) => s.text.includes(`Kürzungsfaktor ${g} dividieren`))).toBe(true);
      }
    }
    expect(gesehen).toBeGreaterThan(100);
  });
});
