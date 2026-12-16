// Aufgabenauswahl und -generierung (P2.3.1-B): erzeugt vor Missionsbeginn alle Aufgaben einer Mission.
// Unabhängig von Phaser, DOM und Spielwelt; nutzt nur Seed-Mechanismus und Generatorvertrag der Mathematik-Engine.
//
// Auswahl (MA-2): je Aufgabe zufällig (Seed `…|familie`) unter den Pooleinträgen mit der geringsten bisherigen Nutzung.
// Das ergibt beim Terminal (fünf verschiedene aus 25) eine Ziehung ohne Zurücklegen und bei zwei Einträgen eine
// ausgeglichene, zufällig geordnete Folge (3 → 2:1, 5 → 3:2, 10 → 5:5). Jeder Eintrag bestimmt Familie und
// Generatorniveau; die Missionsstufe ist davon unabhängig (Hybridmodell E-01).
// Aufgabenseed: `<Missionsseed>#<Rezept-ID>#<Größe>#<Position>#<Versuch>`; bei gleichem Fingerprint wird mit dem
// nächsten Versuch neu erzeugt (höchstens MAX_ATTEMPTS_PER_TASK Versuche je Aufgabe).

import { createRandom } from '../math/random';
import { generateTask } from '../math/registry';
import type { DifficultyLevel, GeneratorId, MathTask } from '../math/types';
import { checkTaskSequence } from './state';
import type { MissionDefinition, RecipeEntry } from './types';

export const MAX_ATTEMPTS_PER_TASK = 20;

export type MissionGenerationErrorReason = 'invalid_definition' | 'invalid_seed' | 'space_exhausted' | 'generator_failed' | 'invalid_sequence';

/** Eindeutiger Fehler: Die Mission darf nicht gestartet werden (keine Teilfolge). */
export class MissionGenerationError extends Error {
  constructor(
    readonly reason: MissionGenerationErrorReason,
    message: string,
  ) {
    super(message);
    this.name = 'MissionGenerationError';
  }
}

/** Kürzestes Seedlimit aller freigegebenen Generatoren inkl. generatorinterner Präfixe (M06-PROP-01: 233 Zeichen). */
const GENERATOR_SEED_LIMIT = 233;

/**
 * Höchstzulässige Länge des Missionsseeds: Der Aufgabenseed `<Missionsseed>#<Rezept-ID>#<Größe>#<Position>#<Versuch>`
 * darf das Generatorlimit nicht überschreiten (vier Trenner, Stellen der Größe, der höchsten Position und des
 * höchsten Versuchs). Längere Seeds werden abgelehnt, nie gekürzt.
 */
export function maxMissionSeedLength(definition: MissionDefinition): number {
  const digits = (n: number): number => String(Math.max(0, n)).length;
  const overhead = 4 + digits(definition.taskCount) + digits(definition.taskCount - 1) + digits(MAX_ATTEMPTS_PER_TASK - 1);
  return GENERATOR_SEED_LIMIT - definition.id.length - overhead;
}

const entryKey = (e: RecipeEntry): string => `${e.generatorId}@${e.generatorLevel}`;

type TaskGenerateFn = (generatorId: GeneratorId, level: DifficultyLevel, seed: string, stage?: 1 | 2 | 3) => MathTask;

/**
 * Erzeugt die vollständige Aufgabenfolge einer Mission. Deterministisch für gleiche Definition und gleichen
 * Missionsseed; liefert eine Folge, die `checkTaskSequence` erfüllt, oder wirft `MissionGenerationError`.
 * `generate` ist nur für Tests austauschbar.
 */
export function generateMissionTasks(
  definition: MissionDefinition,
  missionSeed: string,
  generate: TaskGenerateFn = generateTask,
): MathTask[] {
  const pool = definition.pool;
  if (![1, 2, 3].includes(definition.stage)) {
    throw new MissionGenerationError('invalid_definition', `${definition.id}: unzulässige Stufe ${String(definition.stage)}`);
  }
  if (!Number.isInteger(definition.taskCount) || definition.taskCount < 1) {
    throw new MissionGenerationError('invalid_definition', `${definition.id}: unzulässige Aufgabenzahl ${String(definition.taskCount)}`);
  }
  if (pool.some((e) => ![1, 2, 3].includes(e.generatorLevel)) || new Set(pool.map(entryKey)).size !== pool.length) {
    throw new MissionGenerationError('invalid_definition', `${definition.id}: ungültiger oder doppelter Pooleintrag`);
  }
  if (pool.length === 0 || (definition.distinctGenerators && definition.taskCount > pool.length)) {
    throw new MissionGenerationError('invalid_definition', `${definition.id}: Aufgabenpool reicht nicht für ${definition.taskCount} Aufgaben`);
  }

  if (missionSeed.length > maxMissionSeedLength(definition)) {
    throw new MissionGenerationError(
      'invalid_seed',
      `${definition.id}: Missionsseed zu lang (${missionSeed.length} > ${maxMissionSeedLength(definition)} Zeichen)`,
    );
  }

  const baseSeed = `${missionSeed}#${definition.id}#${definition.taskCount}`;
  const familyRandom = createRandom(`${baseSeed}|familie`);
  const uses = new Map<string, number>(pool.map((e) => [entryKey(e), 0]));
  const fingerprints = new Set<string>();
  const tasks: MathTask[] = [];

  for (let i = 0; i < definition.taskCount; i++) {
    const least = Math.min(...uses.values());
    const entry = familyRandom.pick(pool.filter((e) => uses.get(entryKey(e)) === least));
    const { generatorId, generatorLevel } = entry;

    let task: MathTask | null = null;
    for (let attempt = 0; attempt < MAX_ATTEMPTS_PER_TASK && task === null; attempt++) {
      let candidate: MathTask;
      try {
        candidate = generate(generatorId, generatorLevel, `${baseSeed}#${i}#${attempt}`, definition.stage);
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        throw new MissionGenerationError('generator_failed', `${definition.id}: Generator ${generatorId} fehlgeschlagen (${detail})`);
      }
      if (!fingerprints.has(candidate.fingerprint)) {
        task = candidate;
      }
    }
    if (task === null) {
      throw new MissionGenerationError(
        'space_exhausted',
        `${definition.id}: keine neue Aufgabe von ${generatorId} nach ${MAX_ATTEMPTS_PER_TASK} Versuchen`,
      );
    }
    fingerprints.add(task.fingerprint);
    uses.set(entryKey(entry), (uses.get(entryKey(entry)) ?? 0) + 1);
    tasks.push(task);
  }

  const issues = checkTaskSequence(definition, tasks);
  if (issues.length > 0) {
    throw new MissionGenerationError('invalid_sequence', `${definition.id}: ${issues.join('; ')}`);
  }
  return tasks;
}
