// QM-D1: Verzeichnis der Kernaufgaben und ihr Aufbau als vollständige Aufgabe (gleicher Vertrag wie erzeugte Aufgaben).
import { familie } from '../../math/generators/welten34/bau';
import { getGenerator } from '../../math/registry';
import type { MathTask } from '../../math/types';
import { KERN_VARIANTE } from '../pool';
import type { RecipeEntry } from '../types';
import { KERN_ACHSENBURG } from './achsenburg';
import { KERN_TERMSTADT } from './termstadt';
import type { Kernaufgabe, Kernaufgaben } from './typen';
import { KERN_WURZELBURG } from './wurzelburg';
import { KERN_ZAHLENHEIM } from './zahlenheim';

export type { Kernaufgabe } from './typen';

export const KERNAUFGABEN: Kernaufgaben = { ...KERN_ZAHLENHEIM, ...KERN_TERMSTADT, ...KERN_ACHSENBURG, ...KERN_WURZELBURG };

function hole(id: string): Kernaufgabe {
  const k = KERNAUFGABEN[id];
  if (k === undefined) throw new Error(`Unbekannte Kernaufgabe: ${id}`);
  return k;
}

/** Pooleinträge zu Kernaufgaben, in der Reihenfolge der Handlung. */
export const kernEintraege = (ids: readonly string[]): RecipeEntry[] => ids.map((kern) => ({ generatorId: hole(kern).familie, generatorLevel: 1, kern }));

/** Baut die Kernaufgabe; der Seed bestimmt nur die Reihenfolge von Antwortmöglichkeiten. */
export function kernaufgabe(id: string, seed: string): MathTask {
  const k = hole(id);
  const { topicId, grade } = getGenerator(k.familie);
  const niveau = { [`${KERN_VARIANTE}${id}`]: () => k.entwurf };
  return familie(k.familie, topicId, grade, [niveau, niveau, niveau]).generate({ level: 1, seed, stage: 1 });
}
