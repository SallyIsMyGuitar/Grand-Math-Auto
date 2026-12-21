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
import { entryMatches, minVernetzend } from './pool';
import { einkleiden } from './szenen';
import { checkTaskSequence } from './state';

export { entryMatches, minVernetzend };
import type { MissionDefinition, RecipeEntry } from './types';

export const MAX_ATTEMPTS_PER_TASK = 20;

/** Versuche je Aufgabe, wenn ein Pooleintrag einen Variantenfilter (E-01a) oder eine Szene (NS-1) hat: Neuerzeugung bis zur passenden Aufgabe. */
export const MAX_ATTEMPTS_WITH_FILTER = 200;

/** Höchstzahl der Versuche je Aufgabe für eine Definition. */
export function maxAttemptsPerTask(definition: Pick<MissionDefinition, 'pool'>): number {
  return definition.pool.some((e) => e.variants !== undefined || e.szene !== undefined) ? MAX_ATTEMPTS_WITH_FILTER : MAX_ATTEMPTS_PER_TASK;
}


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
  const overhead = 4 + digits(definition.taskCount) + digits(definition.taskCount - 1) + digits(maxAttemptsPerTask(definition) - 1);
  return GENERATOR_SEED_LIMIT - definition.id.length - overhead;
}

const entryKey = (e: RecipeEntry): string =>
  `${e.generatorId}@${e.generatorLevel}${e.variants === undefined ? '' : `[${e.variants.join(',')}]`}`;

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

  if (pool.some((e) => e.variants !== undefined && e.variants.length === 0)) {
    throw new MissionGenerationError('invalid_definition', `${definition.id}: leerer Variantenfilter`);
  }

  const baseSeed = `${missionSeed}#${definition.id}#${definition.taskCount}`;
  const familyRandom = createRandom(`${baseSeed}|familie`);
  const uses = new Map<string, number>(pool.map((e) => [entryKey(e), 0]));
  const pickLeastUsed = (entries: readonly RecipeEntry[]): RecipeEntry => {
    const least = Math.min(...entries.map((e) => uses.get(entryKey(e)) ?? 0));
    const entry = familyRandom.pick(entries.filter((e) => uses.get(entryKey(e)) === least));
    uses.set(entryKey(entry), (uses.get(entryKey(entry)) ?? 0) + 1);
    return entry;
  };

  // Belegung der Positionen. Ohne vernetzende Einträge wie bisher (je Position der am wenigsten genutzte Eintrag), damit
  // alle Rezepte ohne Vernetzung seedgleich bleiben. Mit vernetzenden Einträgen (E-01b): ⌈n/2⌉ vernetzende und die übrigen
  // aus den nicht vernetzenden Einträgen, jeweils ausgeglichen, danach seedbasiert gemischt.
  const vernetzt = pool.filter((e) => e.vernetzend === true);
  let plan: RecipeEntry[];
  if (vernetzt.length === 0) {
    plan = Array.from({ length: definition.taskCount }, () => pickLeastUsed(pool));
  } else {
    const rest = pool.filter((e) => e.vernetzend !== true);
    const k = minVernetzend(definition.taskCount);
    plan = [
      ...Array.from({ length: k }, () => pickLeastUsed(vernetzt)),
      ...Array.from({ length: definition.taskCount - k }, () => pickLeastUsed(rest.length > 0 ? rest : vernetzt)),
    ];
    const order = createRandom(`${baseSeed}|reihenfolge`);
    for (let j = plan.length - 1; j > 0; j--) {
      const r = order.int(0, j);
      [plan[j], plan[r]] = [plan[r]!, plan[j]!];
    }
  }

  const maxAttempts = maxAttemptsPerTask(definition);
  const fingerprints = new Set<string>();
  const tasks: MathTask[] = [];

  for (let i = 0; i < definition.taskCount; i++) {
    const entry = plan[i]!;
    const { generatorId, generatorLevel } = entry;

    let task: MathTask | null = null;
    for (let attempt = 0; attempt < maxAttempts && task === null; attempt++) {
      let candidate: MathTask;
      try {
        candidate = generate(generatorId, generatorLevel, `${baseSeed}#${i}#${attempt}`, definition.stage);
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        throw new MissionGenerationError('generator_failed', `${definition.id}: Generator ${generatorId} fehlgeschlagen (${detail})`);
      }
      if (!entryMatches(entry, candidate)) continue;
      // Szene (NS-1): Aufgabe für den Ort einkleiden; passt sie nicht, nächster Versuch.
      const eingekleidet = entry.szene === undefined ? candidate : einkleiden(candidate, entry.szene);
      if (eingekleidet !== null && !fingerprints.has(eingekleidet.fingerprint)) {
        task = eingekleidet;
      }
    }
    if (task === null) {
      throw new MissionGenerationError(
        'space_exhausted',
        `${definition.id}: keine neue Aufgabe von ${generatorId} nach ${maxAttempts} Versuchen`,
      );
    }
    fingerprints.add(task.fingerprint);
    tasks.push(task);
  }

  const issues = checkTaskSequence(definition, tasks);
  if (issues.length > 0) {
    throw new MissionGenerationError('invalid_sequence', `${definition.id}: ${issues.join('; ')}`);
  }
  return tasks;
}
