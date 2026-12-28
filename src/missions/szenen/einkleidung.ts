// Szenen-Einkleidung (NS-1, NPC-Aufgaben passend zur Umgebung): kleidet eine fertig erzeugte Aufgabe für einen Ort ein.
//
// Die Generatoren bleiben unverändert. Eine Szene liefert je Generatorfamilie einen Einkleider, der aus den kanonischen
// Parametern der Aufgabe einen Sachtext zum Ort schreibt (bei Sachaufgaben auch die passenden Wörter in Hinweisen und
// Musterlösung, bei Geometrie die passende Längeneinheit). Erwartungswert, Antwortform, Formel und Rechenweg bleiben
// gleich. Passt eine Aufgabe nicht zum Ort (z. B. negatives Ergebnis beim Kuchenblech, Laufzeit an der Tankstelle),
// gibt der Einkleider null zurück und die Missionserzeugung zieht die nächste Aufgabe (wie beim Variantenfilter).
// Rein und deterministisch: Auswahl unter mehreren Sachkontexten über den Aufgabenseed.

import { taskFingerprint } from '../../math/fingerprint';
import { createRandom } from '../../math/random';
import type { RandomSource } from '../../math/random';
import type { GeneratorId, Hint, MathTask, SolutionStep } from '../../math/types';
import { getUnit } from '../../math/units';

/** Ergebnis eines Einkleiders: neuer Aufgabentext, optional neue Hinweise, Lösung und Längeneinheit. */
export interface Einkleidung {
  readonly prompt: string;
  readonly hint1?: Hint;
  readonly hint2?: Hint;
  readonly solution?: readonly SolutionStep[];
  /** Geometrie: Längeneinheit der Aufgabe von cm auf diese Einheit umstellen (Maßzahlen bleiben gleich). */
  readonly laengeneinheit?: 'mm' | 'cm' | 'dm' | 'm';
  /** Neue Abbildung mit denselben mathematischen Angaben (z. B. Baumdiagramm mit Dingen des Orts). */
  readonly figure?: MathTask['figure'];
  /**
   * Wortersatz in Abbildung, Hinweisen, Lösung und Auswahloptionen (Diagrammtitel, Dinge), der Reihe nach angewandt.
   * Der Aufgabentext kommt fertig aus `prompt`. Antworten, die aus ersetzten Wörtern bestehen, dürfen nicht vorkommen.
   */
  readonly ersetzen?: readonly (readonly [string, string])[];
}

export type Einkleider = (task: MathTask, rand: RandomSource) => Einkleidung | null;

/** Ort mit Einkleidern je Generatorfamilie. Familien ohne Einkleider bleiben neutral (unveränderte Aufgabe). */
export interface Szene {
  /** Anzeigename des Orts (Doku, Prüfvorlage). */
  readonly name: string;
  readonly einkleider: Readonly<Partial<Record<GeneratorId, Einkleider>>>;
}

// ---------------------------------------------------------------------------
// Einheitentausch (Geometrie): cm → Zieleinheit in allen präsentierten Teilen der Aufgabe
// ---------------------------------------------------------------------------

const LAENGEN = ['mm', 'cm', 'dm', 'm', 'km'] as const;
const EINHEIT_ZEICHEN = /(?<![A-Za-zÄÖÜäöüß])(mm|cm|dm|km|m)(²|³)?(?![A-Za-zÄÖÜäöüß])/g;

/** Längen- und Flächeneinheiten, die in einem Text vorkommen. */
function einheitenIn(text: string): Set<string> {
  const gefunden = new Set<string>();
  for (const m of text.matchAll(EINHEIT_ZEICHEN)) gefunden.add(m[1]!);
  for (const u of LAENGEN) {
    const unit = getUnit(u);
    if (text.includes(unit.dativ) || text.includes(`Quadrat${unit.name.toLowerCase()}`)) gefunden.add(u);
  }
  return gefunden;
}

/** Tauscht cm (auch cm² und die ausgeschriebenen Namen) in einem Text gegen `nach`. */
export function ersetzeEinheit(text: string, nach: string): string {
  const von = getUnit('cm');
  const ziel = getUnit(nach);
  const qVon = getUnit('cm²');
  const qZiel = getUnit(`${nach}²`);
  return text
    .replaceAll(qVon.dativ, qZiel.dativ)
    .replaceAll(qVon.name, qZiel.name)
    .replaceAll(von.dativ, ziel.dativ)
    .replaceAll(von.name, ziel.name)
    .replace(EINHEIT_ZEICHEN, (ganz, u: string, hoch: string | undefined) => (u === 'cm' ? `${nach}${hoch ?? ''}` : ganz));
}

/** Tauscht cm gegen `nach` in Text, Formel, Abbildung, Hinweisen, Lösung und Parametern; null, wenn andere Längeneinheiten vorkommen. */
function tauscheLaengeneinheit(task: MathTask, nach: string): MathTask | null {
  if (nach === 'cm') return task;
  const teile = JSON.stringify([task.prompt, task.promptFormula, task.figure, task.hint1, task.hint2, task.solution, task.params, task.choices]);
  const fremd = [...einheitenIn(teile)].filter((u) => u !== 'cm');
  if (fremd.length > 0) return null;
  const neu = JSON.parse(ersetzeEinheit(teile, nach)) as [
    MathTask['prompt'],
    MathTask['promptFormula'],
    MathTask['figure'],
    MathTask['hint1'],
    MathTask['hint2'],
    MathTask['solution'],
    MathTask['params'],
    MathTask['choices'],
  ];
  return {
    ...task,
    prompt: neu[0],
    promptFormula: neu[1],
    figure: neu[2],
    hint1: neu[3],
    hint2: neu[4],
    solution: neu[5],
    params: neu[6],
    choices: neu[7],
  };
}

/** Wortersatz in Abbildung, Hinweisen, Lösung und Auswahloptionen (nicht in Text und Parametern). */
function ersetzeWoerter(task: MathTask, ersatz: readonly (readonly [string, string])[]): MathTask {
  if (ersatz.length === 0) return task;
  let teile = JSON.stringify([task.figure, task.hint1, task.hint2, task.solution, task.choices]);
  for (const [von, nach] of ersatz) teile = teile.replaceAll(von, nach);
  const neu = JSON.parse(teile) as [MathTask['figure'], MathTask['hint1'], MathTask['hint2'], MathTask['solution'], MathTask['choices']];
  return { ...task, figure: neu[0], hint1: neu[1], hint2: neu[2], solution: neu[3], choices: neu[4] };
}

// ---------------------------------------------------------------------------
// Einkleiden
// ---------------------------------------------------------------------------

const SINGULAR: Readonly<Record<string, string>> = { sind: 'ist', werden: 'wird', liegen: 'liegt', stehen: 'steht' };

/** Verb nach der Anzahl 1 in den Singular setzen („1 kg werden verkauft“ → „1 kg wird verkauft“). */
const EINZAHL_VERB: Readonly<Record<string, string>> = { sind: 'ist', waren: 'war', werden: 'wird', wurden: 'wurde' };

export function numerus(text: string): string {
  const gerichtet = text.replace(/(?<![\d,])1 ([^\s.,;]+)( davon)? (sind|werden|liegen|stehen)\b/g, (_g, wort: string, davon: string | undefined, verb: string) => `1 ${wort}${davon ?? ''} ${SINGULAR[verb]}`);
  // Verb vor der Angabe: „Im Kanister sind 1 ℓ“ → „ist 1 ℓ“; bei zwei Angaben („1 kg Mehl und 2 kg Zucker“) bleibt die Mehrzahl.
  return gerichtet.replace(/\b(sind|waren|werden|wurden) 1 (?=(?:mg|g|kg|t|mm|cm|dm|m|km|mℓ|ℓ|hℓ|s|min|h|d|€|ct)(?![\wäöüß²³])(?!(?: \p{L}+)? und ))/gu, (_g, verb: string) => `${EINZAHL_VERB[verb]} 1 `);
}

/** Satz „Gib das Ergebnis in … an.“ bzw. „Gib die Maßzahl in … an.“ aus dem Generatortext (sonst leer). */
export function antwortHinweis(prompt: string): string {
  const m = /Gib (das Ergebnis|die Maßzahl) in [^.]*? an\./.exec(prompt);
  return m ? m[0] : '';
}

/**
 * Kleidet eine Aufgabe für eine Szene ein. Liefert die Aufgabe mit neuem Text (und neuem Fingerprint), die unveränderte
 * Aufgabe, wenn die Szene die Familie nicht einkleidet, oder null, wenn die Aufgabe nicht zum Ort passt.
 */
export function einkleidenMit(task: MathTask, szene: Szene, szeneId: string): MathTask | null {
  const einkleider = szene.einkleider[task.generatorId];
  if (einkleider === undefined) return task;
  const rand = createRandom(`${task.seed}|szene|${szeneId}`);
  const e = einkleider(task, rand);
  if (e === null) return null;
  const getauscht = e.laengeneinheit === undefined ? task : tauscheLaengeneinheit(task, e.laengeneinheit);
  if (getauscht === null) return null;
  const basis = ersetzeWoerter({ ...getauscht, figure: e.figure ?? getauscht.figure }, e.ersetzen ?? []);
  const neu: MathTask = {
    ...basis,
    prompt: numerus(e.prompt),
    hint1: e.hint1 ?? basis.hint1,
    hint2: e.hint2 ?? basis.hint2,
    solution: e.solution ?? basis.solution,
  };
  return {
    ...neu,
    fingerprint: taskFingerprint({
      prompt: neu.prompt,
      promptFormula: neu.promptFormula,
      figure: neu.figure,
      answerType: neu.answerType,
      requiredForm: neu.requiredForm,
      targetDenominator: neu.targetDenominator,
      choices: neu.choices,
    }),
  };
}
