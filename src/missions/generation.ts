// Aufgabenauswahl und -generierung (P2.3.1-B): erzeugt vor Missionsbeginn alle Aufgaben einer Mission.
// Unabhängig von Phaser, DOM und Spielwelt; nutzt nur Seed-Mechanismus und Generatorvertrag der Mathematik-Engine.
//
// Familienauswahl: je Aufgabe zufällig (Seed `…|familie`) unter den Familien mit der geringsten bisherigen Nutzung.
// Das ergibt beim Terminal (fünf verschiedene aus 25) eine Ziehung ohne Zurücklegen und bei der Lehrkraft
// (zwei Familien) eine ausgeglichene, zufällig geordnete 3:2-Folge, in der beide Familien vorkommen.
// Aufgabenseed: `<Missionsseed>#<Missions-ID>#<Position>#<Versuch>`; bei gleichem Fingerprint wird mit dem
// nächsten Versuch neu erzeugt (höchstens MAX_ATTEMPTS_PER_TASK Versuche je Aufgabe).

import { createRandom } from '../math/random';
import { generateTask } from '../math/registry';
import type { DifficultyLevel, GeneratorId, MathTask } from '../math/types';
import { checkTaskSequence } from './state';
import type { MissionDefinition } from './types';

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
 * Höchstzulässige Länge des Missionsseeds: Aufgabenseed `<Missionsseed>#<Missions-ID>#<Position>#<Versuch>` darf das
 * Generatorlimit nicht überschreiten (3 Trenner + einstellige Position + zweistelliger Versuch = 6 Zeichen).
 * Beide Missionen: 233 − 28 − 6 = 199. Längere Seeds werden abgelehnt, nie gekürzt.
 */
export function maxMissionSeedLength(definition: MissionDefinition): number {
  return GENERATOR_SEED_LIMIT - definition.id.length - 6;
}

type TaskGenerateFn = (generatorId: GeneratorId, level: DifficultyLevel, seed: string) => MathTask;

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
  const pool = definition.generatorIds;
  if (definition.level !== 1) {
    throw new MissionGenerationError('invalid_definition', `${definition.id}: nur Stufe 1 ist zulässig`);
  }
  if (pool.length === 0 || (definition.distinctGenerators && definition.taskCount > pool.length)) {
    throw new MissionGenerationError('invalid_definition', `${definition.id}: Generatorpool reicht nicht für ${definition.taskCount} Aufgaben`);
  }

  if (missionSeed.length > maxMissionSeedLength(definition)) {
    throw new MissionGenerationError(
      'invalid_seed',
      `${definition.id}: Missionsseed zu lang (${missionSeed.length} > ${maxMissionSeedLength(definition)} Zeichen)`,
    );
  }

  const baseSeed = `${missionSeed}#${definition.id}`;
  const familyRandom = createRandom(`${baseSeed}|familie`);
  const uses = new Map<GeneratorId, number>(pool.map((id) => [id, 0]));
  const fingerprints = new Set<string>();
  const tasks: MathTask[] = [];

  for (let i = 0; i < definition.taskCount; i++) {
    const least = Math.min(...uses.values());
    const generatorId = familyRandom.pick(pool.filter((id) => uses.get(id) === least));

    let task: MathTask | null = null;
    for (let attempt = 0; attempt < MAX_ATTEMPTS_PER_TASK && task === null; attempt++) {
      let candidate: MathTask;
      try {
        candidate = generate(generatorId, definition.level, `${baseSeed}#${i}#${attempt}`);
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
    uses.set(generatorId, (uses.get(generatorId) ?? 0) + 1);
    tasks.push(task);
  }

  const issues = checkTaskSequence(definition, tasks);
  if (issues.length > 0) {
    throw new MissionGenerationError('invalid_sequence', `${definition.id}: ${issues.join('; ')}`);
  }
  return tasks;
}
