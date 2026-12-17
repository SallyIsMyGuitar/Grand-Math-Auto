// Pooleinträge der Missionsrezepte (MS-1): Variantenfilter (E-01a) und Vernetzungsquote (E-01b).
// Reine Hilfsfunktionen ohne Abhängigkeit zu Generierung und Zustand.

import type { MathTask } from '../math/types';
import type { RecipeEntry } from './types';

/** Mindestzahl vernetzender Aufgaben (E-01b): 2 von 3, 3 von 5, 5 von 10, allgemein ⌈n/2⌉. */
export function minVernetzend(taskCount: number): number {
  return Math.ceil(taskCount / 2);
}

/** Passt eine Aufgabe (Familie, Niveau, Variante) zu einem Pooleintrag? */
export function entryMatches(e: RecipeEntry, t: Pick<MathTask, 'generatorId' | 'difficulty' | 'variant'>): boolean {
  return e.generatorId === t.generatorId && e.generatorLevel === t.difficulty && (e.variants === undefined || e.variants.includes(t.variant));
}
