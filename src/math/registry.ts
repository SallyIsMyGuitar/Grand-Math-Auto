// Generator-Registry: stabile Generator- und Themen-IDs (P2.2.1).
// Phaser-unabhängig; reine, deterministische Funktionen.

import type { GeneratorDefinition, GeneratorId, MathTask } from './types';
import { int01 } from './generators/int01';
import { int02 } from './generators/int02';
import { int03 } from './generators/int03';
import { frac01 } from './generators/frac01';
import { frac02 } from './generators/frac02';
import { gro01 } from './generators/gro01';
import { gro02 } from './generators/gro02';
import { gro03 } from './generators/gro03';
import { gro04 } from './generators/gro04';
import { gro05 } from './generators/gro05';

/** Alle implementierten Generatorfamilien (P2.2.1 und P2.2.2). */
export const generators: readonly GeneratorDefinition[] = [
  int01,
  int02,
  int03,
  frac01,
  frac02,
  gro01,
  gro02,
  gro03,
  gro04,
  gro05,
];

const byId: ReadonlyMap<GeneratorId, GeneratorDefinition> = new Map(
  generators.map((g) => [g.generatorId, g]),
);

export function getGenerator(generatorId: GeneratorId): GeneratorDefinition {
  const def = byId.get(generatorId);
  if (!def) {
    throw new Error(`Unbekannter Generator: ${generatorId}`);
  }
  return def;
}

export function hasGenerator(generatorId: GeneratorId): boolean {
  return byId.has(generatorId);
}

/** Erzeugt eine Aufgabe deterministisch aus Generator-ID, Stufe und Seed. */
export function generateTask(generatorId: GeneratorId, level: 1 | 2 | 3, seed: string): MathTask {
  return getGenerator(generatorId).generate({ level, seed });
}
