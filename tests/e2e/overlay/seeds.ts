// Auswahl realer Generatoraufgaben (deterministisch, in Node berechnet) für gezielte Darstellungsfälle.
import { generators } from '../../../src/math/registry';
import type { DifficultyLevel, MathTask } from '../../../src/math/types';

export interface Pick {
  readonly generator: string;
  readonly level: DifficultyLevel;
  readonly seed: string;
  readonly task: MathTask;
}

/** Alle Aufgaben, die `pred` erfüllen, aus je `perCell` Seeds jeder Familie und Stufe (`seed-0` … `seed-n`). */
export function pickAll(pred: (t: MathTask) => boolean, perCell = 12, prefix = 'pick'): Pick[] {
  const out: Pick[] = [];
  for (const g of generators) {
    for (const level of [1, 2, 3] as const) {
      for (let i = 0; i < perCell; i++) {
        const seed = `${prefix}-${i}`;
        const task = g.generate({ level, seed });
        if (pred(task)) out.push({ generator: g.generatorId, level, seed, task });
      }
    }
  }
  return out;
}

/** Je Schlüssel höchstens `max` Aufgaben (erste Funde), für abdeckende, aber knappe Stichproben. */
export function pickDistinct(all: Pick[], key: (p: Pick) => string, max = 1): Pick[] {
  const count = new Map<string, number>();
  return all.filter((p) => {
    const k = key(p);
    const n = count.get(k) ?? 0;
    if (n >= max) return false;
    count.set(k, n + 1);
    return true;
  });
}
