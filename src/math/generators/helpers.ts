// Gemeinsame Helfer der Aufgabengeneratoren (P2.2.1).

import type {
  DifficultyLevel,
  GeneratorRequest,
  Hint,
  MathTask,
  Rational,
  SolutionStep,
  TaskParamValue,
} from '../types';
import { taskFingerprint } from '../fingerprint';
import { MINUS, fractionKatex, fractionPlain, katexBinary, katexInteger } from '../formatting';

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
  grade: 5 | 6;
  request: GeneratorRequest;
  variant: string;
  params: Record<string, TaskParamValue | readonly TaskParamValue[]>;
  prompt: string;
  promptFormula: string | null;
  answerType: MathTask['answerType'];
  expected: Rational;
  requiredForm: MathTask['requiredForm'];
  targetDenominator: number | null;
  hint1: Hint;
  hint2: Hint;
  solution: readonly SolutionStep[];
}): MathTask {
  return {
    generatorId: input.generatorId,
    topicId: input.topicId,
    grade: input.grade,
    profile: 'alle',
    difficulty: input.request.level,
    seed: input.request.seed,
    fingerprint: taskFingerprint(
      input.generatorId,
      input.variant,
      input.request.level,
      input.params,
      input.requiredForm,
    ),
    params: input.params,
    variant: input.variant,
    prompt: input.prompt,
    promptFormula: input.promptFormula,
    answerType: input.answerType,
    expected: input.expected,
    requiredForm: input.requiredForm,
    targetDenominator: input.targetDenominator,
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

/** Vorzeichenkette in Klartext (für Aufgabentexte ohne Formel). */
export function intChainPlain(values: readonly number[], ops: readonly ('+' | '-')[]): string {
  let out = plainSigned(values[0] ?? 0);
  for (let i = 0; i < ops.length; i++) {
    out += ` ${ops[i]} ${plainSigned(values[i + 1] ?? 0)}`;
  }
  return out;
}

/** Ganze Zahl mit Klammern bei negativen Werten (Klartext). */
export function plainSigned(n: number): string {
  return n < 0 ? `(${plainInt(n)})` : String(n);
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
