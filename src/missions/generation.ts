// Aufgabenauswahl und -generierung (P2.3.1-B): erzeugt vor Missionsbeginn alle Aufgaben einer Mission.
// Unabhängig von Phaser, DOM und Spielwelt; nutzt nur Seed-Mechanismus und Generatorvertrag der Mathematik-Engine.
//
// Auswahl nach Aufgabentyp (AM-E1): Ein Aufgabentyp ist Generatorfamilie und Variante. Je Aufgabe kommt ein Typ dran, der in
// der Mission am seltensten vorkam; unter den Pooleinträgen, die einen solchen Typ liefern können, gewinnt der bisher am
// wenigsten genutzte (Gleichstand per Seed). Ein Typ wiederholt sich also erst, wenn der Vorrat des Rezepts aufgebraucht ist,
// und die Einträge bleiben ausgeglichen, soweit ihr Vorrat reicht. Jeder Eintrag bestimmt Familie und Generatorniveau; die
// Missionsstufe ist davon unabhängig (Hybridmodell E-01). Bei `distinctGenerators` liegt der Plan der Einträge vorab fest.
// Gedächtnis (E4, E5 aus der Skizze vom 30.12.2026, AM-E2, AM-E3): Eine Rechnung (Rechenkern, QM-E3), die in der Mission oder
// unter den zuletzt gestellten Aufgaben schon vorkam, wird übersprungen. Findet sich nirgends im Pool eine neue Rechnung,
// kommt die am längsten zurückliegende Aufgabe; erst danach eine mit nur neuem Fingerprint. Die Mission startet immer.
// Reihenfolge: gemischt, aber derselbe Typ nie direkt nacheinander, solange die Mischung es zulässt (auch zur letzten Aufgabe
// des vorigen Auftrags). Kernaufgaben stehen am Ende.
// Aufgabenseed: `<Missionsseed>#<Rezept-ID>#<Größe>#<Position>#<Versuch>`. Reichen die Versuche einer Position nicht für einen
// seltenen Typ, geht die Suche mit den Seeds der übrigen Positionen weiter; die Zahl der Versuche ist fest begrenzt.

import { createRandom } from '../math/random';
import { rechenkern } from '../math/rechenkern';
import { generateTask } from '../math/registry';
import type { DifficultyLevel, GeneratorId, MathTask } from '../math/types';
import { entryMatches, minVernetzend } from './pool';
import { kernaufgabe } from './kernaufgaben';
import { einkleiden } from './szenen';
import { checkTaskSequence } from './state';

export { entryMatches, minVernetzend };
import type { MissionDefinition, RecipeEntry } from './types';

/** Versuche je Position, wenn jeder Pooleintrag höchstens einmal vorkommt (`distinctGenerators`). */
export const MAX_ATTEMPTS_PER_TASK = 40;

/** Versuche je Position bei freier Auswahl ohne Filter; zweistellig, damit das Seedlimit unverändert bleibt. */
export const VERSUCHE_JE_POSITION = 100;

/** Versuche je Position, wenn ein Pooleintrag einen Variantenfilter (E-01a) oder eine Szene (NS-1) hat. */
export const MAX_ATTEMPTS_WITH_FILTER = 200;

/** Höchstzahl der Versuche, um aus einem Pooleintrag eine passende Aufgabe zu finden (über alle Positionen). */
export const VERSUCHE_JE_SUCHE = 600;

/** So viele Versuche lang wird ein unbenutzter Typ gesucht, ohne den Typvorrat des Eintrags zu bestimmen. */
const VERSUCHE_OHNE_VORRAT = 12;

/**
 * Proben, aus denen der Typvorrat eines Pooleintrags bestimmt wird (einmal je Eintrag, danach gemerkt): höchstens 600, Schluss
 * nach 300 Proben ohne neuen Typ. Der seltenste Typ aller Rezepte kommt in rund 1,5 % der Proben vor.
 */
const PROBEN_FUER_VORRAT = 600;
const PROBEN_OHNE_NEUEN_TYP = 300;

/** AM-E2: So viele zuletzt gestellte Aufgaben der Sitzung werden gemieden. */
export const GEDAECHTNIS_AUFGABEN = 30;

/** Höchstzahl der Versuche je Position für eine Definition (Stellenzahl im Aufgabenseed). */
export function maxAttemptsPerTask(definition: Pick<MissionDefinition, 'pool' | 'distinctGenerators'>): number {
  if (definition.pool.some((e) => e.variants !== undefined || e.szene !== undefined)) return MAX_ATTEMPTS_WITH_FILTER;
  return definition.distinctGenerators ? MAX_ATTEMPTS_PER_TASK : VERSUCHE_JE_POSITION;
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
  `${e.generatorId}@${e.generatorLevel}${e.variants === undefined ? '' : `[${e.variants.join(',')}]`}${e.kern === undefined ? '' : `!${e.kern}`}`;

type TaskGenerateFn = (generatorId: GeneratorId, level: DifficultyLevel, seed: string, stage?: 1 | 2 | 3) => MathTask;

/** Aufgabentyp (AM-E1): Generatorfamilie und Variante, unabhängig vom Generatorniveau. */
export const aufgabentyp = (t: Pick<MathTask, 'generatorId' | 'variant'>): string => `${t.generatorId}|${t.variant}`;

/** Aufgabe eines Pooleintrags: passt sie, wird sie bei Bedarf für den Ort eingekleidet (NS-1), sonst null. */
function passend(entry: RecipeEntry, candidate: MathTask): MathTask | null {
  if (!entryMatches(entry, candidate)) return null;
  return entry.szene === undefined ? candidate : einkleiden(candidate, entry.szene);
}

/** Gemerkte Typvorräte je Generatorfunktion. Sie folgen aus festen Seeds und ändern sich deshalb nie. */
const vorraete = new WeakMap<TaskGenerateFn, Map<string, ReadonlySet<string>>>();

/** Alle Aufgabentypen, die ein Pooleintrag auf dieser Missionsstufe liefern kann (aus festen Proben bestimmt; exportiert für Prüfungen). */
export function typvorrat(entry: RecipeEntry, stage: 1 | 2 | 3, generate: TaskGenerateFn = generateTask): ReadonlySet<string> {
  let gemerkt = vorraete.get(generate);
  if (!gemerkt) vorraete.set(generate, (gemerkt = new Map()));
  const key = `${entryKey(entry)}|${entry.szene ?? ''}|${stage}`;
  const bekannt = gemerkt.get(key);
  if (bekannt) return bekannt;
  const typen = new Set<string>();
  let letzterNeuer = 0;
  for (let i = 0; i < PROBEN_FUER_VORRAT && i - letzterNeuer < PROBEN_OHNE_NEUEN_TYP && typen.size !== entry.variants?.length; i++) {
    const task = passend(entry, generate(entry.generatorId, entry.generatorLevel, `typvorrat#${i}`, stage));
    if (task === null || typen.has(aufgabentyp(task))) continue;
    typen.add(aufgabentyp(task));
    letzterNeuer = i;
  }
  gemerkt.set(key, typen);
  return typen;
}

/**
 * Mischt die Aufgaben so, dass derselbe Typ nicht direkt nacheinander kommt, soweit das möglich ist. `vorher` ist der Typ der
 * zuletzt gestellten Aufgabe.
 */
function anordnen(tasks: readonly MathTask[], vorher: string | null, random: ReturnType<typeof createRandom>): MathTask[] {
  const offen = [...tasks];
  const folge: MathTask[] = [];
  let letzter = vorher;
  while (offen.length > 0) {
    const anzahl = new Map<string, number>();
    for (const t of offen) anzahl.set(aufgabentyp(t), (anzahl.get(aufgabentyp(t)) ?? 0) + 1);
    // Ein Typ, der mehr als die Hälfte des Rests stellt, muss jetzt kommen, sonst stößt er später an sich selbst.
    const andere = offen.filter((t) => aufgabentyp(t) !== letzter);
    const dringend = andere.filter((t) => anzahl.get(aufgabentyp(t))! * 2 > offen.length);
    const wahl = random.pick(dringend.length > 0 ? dringend : andere.length > 0 ? andere : offen);
    offen.splice(offen.indexOf(wahl), 1);
    folge.push(wahl);
    letzter = aufgabentyp(wahl);
  }
  return folge;
}

/**
 * Erzeugt die vollständige Aufgabenfolge einer Mission. Deterministisch für gleiche Definition und gleichen
 * Missionsseed; liefert eine Folge, die `checkTaskSequence` erfüllt, oder wirft `MissionGenerationError`.
 * `generate` ist nur für Tests austauschbar. `zuletzt` sind die zuletzt gestellten Aufgaben der Sitzung (älteste zuerst); sie
 * beeinflussen die Folge, gehören also zur Reproduzierbarkeit dazu.
 */
export function generateMissionTasks(
  definition: MissionDefinition,
  missionSeed: string,
  generate: TaskGenerateFn = generateTask,
  zuletzt: readonly MathTask[] = [],
): MathTask[] {
  const kerne = definition.pool.filter((e) => e.kern !== undefined);
  const pool = definition.pool.filter((e) => e.kern === undefined);
  if (![1, 2, 3].includes(definition.stage)) {
    throw new MissionGenerationError('invalid_definition', `${definition.id}: unzulässige Stufe ${String(definition.stage)}`);
  }
  if (!Number.isInteger(definition.taskCount) || definition.taskCount < 1) {
    throw new MissionGenerationError('invalid_definition', `${definition.id}: unzulässige Aufgabenzahl ${String(definition.taskCount)}`);
  }
  if (definition.pool.some((e) => ![1, 2, 3].includes(e.generatorLevel)) || new Set(definition.pool.map(entryKey)).size !== definition.pool.length) {
    throw new MissionGenerationError('invalid_definition', `${definition.id}: ungültiger oder doppelter Pooleintrag`);
  }
  /** Anzahl der erzeugten Aufgaben vor den Kernaufgaben. */
  const erzeugt = definition.taskCount - kerne.length;
  if (erzeugt < 0 || (erzeugt > 0 && pool.length === 0) || (definition.distinctGenerators && erzeugt > pool.length)) {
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
  const uses = new Map<RecipeEntry, number>(pool.map((e) => [e, 0]));
  /** Einträge, am wenigsten genutzte zuerst, bei Gleichstand zufällig. */
  const nachNutzung = (entries: readonly RecipeEntry[]): RecipeEntry[] => {
    const rest = [...entries];
    const folge: RecipeEntry[] = [];
    while (rest.length > 0) {
      const least = Math.min(...rest.map((e) => uses.get(e)!));
      const entry = familyRandom.pick(rest.filter((e) => uses.get(e) === least));
      rest.splice(rest.indexOf(entry), 1);
      folge.push(entry);
    }
    return folge;
  };

  const versucheJePosition = maxAttemptsPerTask(definition);
  /** Rechenkern → Platz im Gedächtnis (0 = am längsten her). */
  const gemerkt = new Map(zuletzt.map((t, i) => [rechenkern(t), i]));
  const rechnungen = new Set<string>();
  const typen = new Map<string, number>();
  const fingerprints = new Set<string>();
  const tasks: MathTask[] = [];

  /** Notlösung der laufenden Position: keine neue Rechnung, kleinster Rang zuerst (Gedächtnis, dann Wiederholung im Auftrag). */
  let ersatz: { readonly task: MathTask; readonly entry: RecipeEntry; readonly rang: number } | null = null;

  /** Sucht aus einem Eintrag eine Aufgabe mit neuer Rechnung, deren Typ erlaubt ist. */
  const suche = (entry: RecipeEntry, position: number, versuche: number, erlaubt: (typ: string) => boolean): MathTask | null => {
    for (let n = 0; n < versuche; n++) {
      const seedPosition = (position + Math.floor(n / versucheJePosition)) % definition.taskCount;
      let candidate: MathTask;
      try {
        candidate = generate(entry.generatorId, entry.generatorLevel, `${baseSeed}#${seedPosition}#${n % versucheJePosition}`, definition.stage);
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        throw new MissionGenerationError('generator_failed', `${definition.id}: Generator ${entry.generatorId} fehlgeschlagen (${detail})`);
      }
      const task = passend(entry, candidate);
      if (task === null || fingerprints.has(task.fingerprint)) continue;
      const kern = rechenkern(task);
      const platz = gemerkt.get(kern);
      if (!rechnungen.has(kern) && platz === undefined) {
        if (erlaubt(aufgabentyp(task))) return task;
        continue;
      }
      const rang = rechnungen.has(kern) ? zuletzt.length : platz!;
      if (ersatz === null || rang < ersatz.rang) ersatz = { task, entry, rang };
    }
    return null;
  };

  /** Eine Aufgabe aus den Einträgen; die Gruppen werden je Nutzungsgrad der Typen der Reihe nach befragt. */
  const waehlen = (gruppen: readonly (readonly RecipeEntry[])[], position: number): { task: MathTask; entry: RecipeEntry } | null => {
    ersatz = null;
    const hoechste = Math.max(0, ...typen.values());
    for (let grad = 0; grad <= hoechste; grad++) {
      const erlaubt = (typ: string): boolean => (typen.get(typ) ?? 0) <= grad;
      for (const gruppe of gruppen) {
        for (const entry of nachNutzung(gruppe)) {
          let task = suche(entry, position, VERSUCHE_OHNE_VORRAT, erlaubt);
          // Selten vorkommende Typen: nur weitersuchen, wenn der Eintrag überhaupt noch einen passenden Typ hat.
          if (task === null && [...typvorrat(entry, definition.stage, generate)].some(erlaubt)) {
            task = suche(entry, position, Math.min(VERSUCHE_JE_SUCHE, versucheJePosition * definition.taskCount), erlaubt);
          }
          if (task !== null) return { task, entry };
        }
      }
    }
    return ersatz;
  };

  // Vernetzende Einträge (E-01b): zuerst ⌈n/2⌉ Aufgaben daraus, die übrigen aus den nicht vernetzenden Einträgen. Gehen dort
  // die Typen aus, dürfen es mehr vernetzende werden (die Quote ist ein Mindestwert).
  const vernetzt = pool.filter((e) => e.vernetzend === true);
  const rest = pool.filter((e) => e.vernetzend !== true);
  const quote = vernetzt.length === 0 ? 0 : Math.min(erzeugt, minVernetzend(definition.taskCount));
  const plan = definition.distinctGenerators ? nachNutzung(pool) : null;

  for (let i = 0; i < erzeugt; i++) {
    let wahl: { task: MathTask; entry: RecipeEntry } | null;
    if (plan) {
      ersatz = null;
      const entry = plan[i]!;
      const task = suche(entry, i, versucheJePosition, () => true);
      wahl = task === null ? ersatz : { task, entry };
    } else {
      wahl = waehlen(i < quote ? [vernetzt] : [rest, vernetzt], i);
    }
    if (wahl === null) {
      throw new MissionGenerationError('space_exhausted', `${definition.id}: keine neue Aufgabe für Position ${i + 1} von ${definition.taskCount}`);
    }
    const { task, entry } = wahl;
    uses.set(entry, uses.get(entry)! + 1);
    typen.set(aufgabentyp(task), (typen.get(aufgabentyp(task)) ?? 0) + 1);
    fingerprints.add(task.fingerprint);
    rechnungen.add(rechenkern(task));
    tasks.push(task);
  }

  const letzte = zuletzt.at(-1);
  const folge = anordnen(tasks, letzte ? aufgabentyp(letzte) : null, createRandom(`${baseSeed}|reihenfolge`));
  tasks.length = 0;
  tasks.push(...folge, ...kerne.map((e, j) => kernaufgabe(e.kern!, `${baseSeed}#${erzeugt + j}#0`)));

  const issues = checkTaskSequence(definition, tasks);
  if (issues.length > 0) {
    throw new MissionGenerationError('invalid_sequence', `${definition.id}: ${issues.join('; ')}`);
  }
  return tasks;
}
