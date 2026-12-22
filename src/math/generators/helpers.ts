// Gemeinsame Helfer der Aufgabengeneratoren (P2.2.1).

import type {
  AnswerChoice,
  DifficultyLevel,
  GeneratorRequest,
  Grade,
  Hint,
  MathTask,
  Rational,
  SolutionStep,
  TaskFigure,
  TaskParamValue,
} from '../types';
import type { RandomSource } from '../random';
import { taskFingerprint } from '../fingerprint';
import { gcd } from '../rational';
import {
  MINUS,
  fractionKatex,
  fractionKatexRaw,
  fractionPlain,
  katexBinary,
  katexInteger,
} from '../formatting';
import { malpunktStufe1, malpunktStufe23 } from './malpunkt';
import { schulschreibweise } from './schreibweise';

export const CALCULATOR_LABEL = 'Ohne Taschenrechner';

/** Ganze Zahl aus [min, max] ohne null (deterministisch, begrenzte Versuche). */
export function nonZeroInt(
  rand: (min: number, max: number) => number,
  min: number,
  max: number,
): number {
  for (let i = 0; i < 32; i++) {
    const v = rand(min, max);
    if (v !== 0) {
      return v;
    }
  }
  return min <= 1 && max >= 1 ? 1 : min;
}

export function buildTask(input: {
  generatorId: string;
  topicId: string;
  grade: Grade;
  request: GeneratorRequest;
  variant: string;
  params: Record<string, TaskParamValue | readonly TaskParamValue[]>;
  prompt: string;
  promptFormula: string | null;
  figure?: TaskFigure | null;
  answerType: MathTask['answerType'];
  expected: Rational;
  requiredForm: MathTask['requiredForm'];
  targetDenominator: number | null;
  choices?: readonly AnswerChoice[] | null;
  expectedChoiceId?: string | null;
  expectedPair?: MathTask['expectedPair'];
  expectedInterval?: MathTask['expectedInterval'];
  eingabe?: MathTask['eingabe'];
  hint1: Hint;
  hint2: Hint;
  solution: readonly SolutionStep[];
}): MathTask {
  // E-03d/Q08: Darstellung nach Missionsstufe, vor der Fingerprint-Bildung.
  if (input.request.stage === 1) input = malpunktStufe1(input);
  else if (input.request.stage === 2 || input.request.stage === 3) input = malpunktStufe23(input);
  input = schulschreibweise(input);
  const figure = input.figure ?? null;
  const choices = input.choices ?? null;
  const expectedChoiceId = input.expectedChoiceId ?? null;
  // Fingerprint-Inhalt: nur der präsentierte Aufgabeninhalt (siehe fingerprint.ts).
  // Vollständige Antwortmöglichkeiten (mit optionaler Formel), keine Reduktion
  // auf Texte: choiceTexts lässt fehlende Formeln unverändert weg (alte Fingerprints).
  const fingerprintContent = {
    prompt: input.prompt,
    promptFormula: input.promptFormula,
    figure,
    answerType: input.answerType,
    requiredForm: input.requiredForm,
    targetDenominator: input.targetDenominator,
    choices,
    eingabe: input.eingabe ?? null,
  };
  return {
    generatorId: input.generatorId,
    topicId: input.topicId,
    grade: input.grade,
    profile: 'alle',
    difficulty: input.request.level,
    seed: input.request.seed,
    fingerprint: taskFingerprint(fingerprintContent),
    params: normalizeNegativeZero(input.params) as MathTask['params'],
    variant: input.variant,
    prompt: input.prompt,
    promptFormula: input.promptFormula,
    figure,
    answerType: input.answerType,
    expected: input.expected,
    requiredForm: input.requiredForm,
    targetDenominator: input.targetDenominator,
    choices,
    expectedChoiceId,
    ...(input.expectedPair === undefined ? {} : { expectedPair: input.expectedPair }),
    ...(input.expectedInterval === undefined ? {} : { expectedInterval: input.expectedInterval }),
    ...(input.eingabe === undefined ? {} : { eingabe: input.eingabe }),
    calculatorAllowed: false,
    hint1: input.hint1,
    hint2: input.hint2,
    solution: input.solution,
  };
}

/** Vorzeichenkette einer Addition/Subtraktion, z. B. „−8 + 13 = −5“. */
export function intChainKatex(values: readonly number[], ops: readonly ('+' | '-')[]): string {
  let out = katexInteger(values[0] ?? 0);
  for (let i = 0; i < ops.length; i++) {
    out += ` ${ops[i]} ${katexInteger(values[i + 1] ?? 0)}`;
  }
  return out;
}

/** Rechenzeichen in Klartext (typografisches Minus). */
export function opSymbol(op: '+' | '-'): string {
  return op === '+' ? '+' : MINUS;
}

/** Ganze Zahl mit Klammern bei negativen Werten (Klartext). */
export function plainSigned(n: number): string {
  return n < 0 ? `(${plainInt(n)})` : String(n);
}

/** Einzelrechnung in Klartext, negative Operanden geklammert, z. B. „(−8) + 13“. */
export function plainOp(a: number, op: '+' | '-', b: number): string {
  return `${plainSigned(a)} ${opSymbol(op)} ${plainSigned(b)}`;
}

export function plainInt(n: number): string {
  return n < 0 ? `${MINUS}${Math.abs(n)}` : String(n);
}

export function mulKatex(a: number, b: number): string {
  return katexBinary(a, '\u00b7', b);
}

export function divKatex(a: number, b: number): string {
  return katexBinary(a, ':', b);
}

export function frac(r: Rational): string {
  return fractionPlain(r);
}

export function fracTex(r: Rational): string {
  return fractionKatex(r);
}

export function levelOrThrow(level: number): DifficultyLevel {
  if (level !== 1 && level !== 2 && level !== 3) {
    throw new Error(`Ungültige Schwierigkeitsstufe: ${level}`);
  }
  return level;
}

/** Normalisiert JavaScript-Werte −0 zu 0 (verlustfreier JSON-Rundlauf der Parameter). */
export function normalizeNegativeZero(value: unknown): unknown {
  if (typeof value === 'number') {
    return value === 0 ? 0 : value;
  }
  if (Array.isArray(value)) {
    return value.map(normalizeNegativeZero);
  }
  if (value !== null && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      result[key] = normalizeNegativeZero(entry);
    }
    return result;
  }
  return value;
}

/**
 * Musterlösung zum Vereinfachen eines tatsächlich vorliegenden Bruchs n/d (d > 0):
 * Zähler 0, Nenner teilt Zähler, gemeinsamer Kürzungsfaktor > 1 oder bereits gekürzt.
 * Die Aussage „bereits vollständig gekürzt“ erscheint nur, wenn ggT(|n|; d) = 1 gilt.
 * Sichtbare Texte und Formeln verwenden weder „ggT“ noch „größter gemeinsamer Teiler“ (K-O, Q16);
 * der Kürzungsfaktor wird über die gemeinsame Teilbarkeit von Zähler und Nenner begründet.
 */
export function simplifySteps(n: number, d: number): SolutionStep[] {
  if (d <= 1) {
    return [];
  }
  const raw = fractionKatexRaw(n, d);
  const absN = Math.abs(n);
  if (n === 0) {
    return [{ text: `Der Zähler ist 0; null durch eine von null verschiedene Zahl ergibt null:`, formula: `${raw} = 0` }];
  }
  const g = gcd(absN, d);
  if (g === d) {
    return [
      {
        text: `Der Nenner ${d} teilt den Zähler ${absN}; der Bruch lässt sich zu einer ganzen Zahl vereinfachen:`,
        formula: `${raw} = ${katexInteger(n)} : ${d} = ${katexInteger(n / d)}`,
      },
    ];
  }
  if (g === 1) {
    return [
      {
        text: `Zähler ${absN} und Nenner ${d} haben keinen gemeinsamen Teiler außer 1; der Bruch ist bereits vollständig gekürzt:`,
        formula: raw,
      },
    ];
  }
  return [
    {
      text: `Zähler ${absN} und Nenner ${d} sind beide durch ${g} teilbar; mit ${g} kürzt du in einem Schritt vollständig:`,
      formula: `${absN} : ${g} = ${absN / g}, \\quad ${d} : ${g} = ${d / g}`,
    },
    {
      text: `Zähler und Nenner durch den Kürzungsfaktor ${g} dividieren:`,
      formula: `${raw} = ${fractionKatexRaw(n / g, d / g)}`,
    },
  ];
}

// ---------------------------------------------------------------------------
// Single-Choice-Antwortmöglichkeiten (P2.2.2)
// ---------------------------------------------------------------------------

/** Entwurf einer Antwortmöglichkeit vor der deterministischen Reihenfolge. */
export interface ChoiceDraft {
  readonly text: string;
  readonly correct: boolean;
  /** Optionale KaTeX-Formel der Antwortmöglichkeit (P2.2.4), sonst undefined/null. */
  readonly formula?: string | null;
  /** Abbildung als Antwortmöglichkeit (AF16); der Text wird nach dem Mischen durch „Abbildung A“ usw. ersetzt. */
  readonly figure?: TaskFigure;
}

export interface ChoiceSet {
  readonly choices: readonly AnswerChoice[];
  readonly expectedChoiceId: string;
  /** 0-basierter Index der richtigen Antwortmöglichkeit in `choices`. */
  readonly expectedIndex: number;
}

/** Deterministische Fisher-Yates-Mischung (keine zusätzliche Zufallsquelle). */
export function shuffle<T>(items: readonly T[], rand: RandomSource): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = rand.int(0, i);
    const a = result[i] as T;
    const b = result[j] as T;
    result[i] = b;
    result[j] = a;
  }
  return result;
}

const CHOICE_IDS = ['A', 'B', 'C', 'D'] as const;

/**
 * Baut die Antwortmöglichkeiten: genau eine richtige, 3 bis 4 eindeutige Texte,
 * deterministisch gemischte Reihenfolge, IDs A–D nach der Präsentationsreihenfolge.
 * `geordnet` behält die Reihenfolge der Entwürfe: nötig, wenn die Optionen selbst benannt sind („Graph A“, „Zeile 1“),
 * sonst stünde „Graph D“ neben dem Auswahlbuchstaben A.
 */
export function choiceSet(drafts: readonly ChoiceDraft[], rand: RandomSource, geordnet = false): ChoiceSet {
  if (drafts.length < 3 || drafts.length > 4) {
    throw new Error('Single-Choice erfordert 3 bis 4 Antwortmöglichkeiten.');
  }
  const correctDrafts = drafts.filter((draft) => draft.correct);
  if (correctDrafts.length !== 1) {
    throw new Error('Single-Choice erfordert genau eine richtige Antwortmöglichkeit.');
  }
  if (new Set(drafts.map((draft) => (draft.figure ? JSON.stringify(draft.figure) : draft.text))).size !== drafts.length) {
    throw new Error('Antwortmöglichkeiten müssen sich im Text unterscheiden.');
  }
  const mixed = geordnet ? [...drafts] : shuffle(drafts, rand);
  const choices = mixed.map((draft, index) => ({
    id: CHOICE_IDS[index] as string,
    text: draft.figure ? `Abbildung ${CHOICE_IDS[index]}` : draft.text,
    ...(draft.figure ? { figure: draft.figure } : {}),
    ...(draft.formula !== undefined && draft.formula !== null ? { formula: draft.formula } : {}),
  }));
  const expectedIndex = mixed.findIndex((draft) => draft.correct);
  const expectedChoiceId = choices[expectedIndex]?.id;
  if (expectedChoiceId === undefined) {
    throw new Error('Richtige Antwortmöglichkeit nicht gefunden.');
  }
  return { choices, expectedChoiceId, expectedIndex };
}
