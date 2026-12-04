// M05-INT-01: Addition und Subtraktion ganzer Zahlen (Jahrgangsstufe 5).
// LehrplanPLUS Realschule 5, Lernbereich 2 (Ganze Zahlen);
// Grundlegende Inhalte 5 (Stand 23.04.2025), S. 13–14.

import type { GeneratorDefinition, GeneratorRequest, Hint, MathTask, Rational, SolutionStep } from '../types';
import { fromInteger } from '../rational';
import { MINUS, formatInteger, katexInteger } from '../formatting';
import { createRandom } from '../random';
import { buildTask, intChainKatex, levelOrThrow, plainOp, plainSigned } from './helpers';

const GENERATOR_ID = 'M05-INT-01';
const TOPIC_ID = 'RS-M5-LB2';

interface OpTask {
  readonly values: number[];
  readonly ops: ('+' | '-')[];
  readonly result: number;
}

function evalChain(values: readonly number[], ops: readonly ('+' | '-')[]): number {
  let acc = values[0] ?? 0;
  for (let i = 0; i < ops.length; i++) {
    acc = ops[i] === '+' ? acc + (values[i + 1] ?? 0) : acc - (values[i + 1] ?? 0);
  }
  return acc;
}

function level1Task(request: GeneratorRequest): OpTask {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  const op: '+' | '-' = rand.bool() ? '+' : '-';
  const signCombo = rand.int(0, 3);
  const magnitude = (allowZero: boolean): number => {
    const v = rand.int(0, 20);
    if (v === 0 && !allowZero) {
      return 7;
    }
    return v;
  };
  const a = signCombo === 0 || signCombo === 2 ? magnitude(true) : -magnitude(false);
  const b = signCombo === 1 || signCombo === 2 ? magnitude(true) : -magnitude(false);
  return { values: [a, b], ops: [op], result: evalChain([a, b], [op]) };
}

type L2Variant = 'temperatur' | 'hoehe' | 'kontostand' | 'zahlengerade';

interface L2Task extends OpTask {
  readonly variant: L2Variant;
  readonly prompt: string;
  readonly unit: string | null;
  readonly noun: string;
}

function unitFor(variant: L2Variant): string {
  switch (variant) {
    case 'temperatur':
      return '°C';
    case 'hoehe':
      return 'm';
    case 'kontostand':
      return 'Punkte';
    case 'zahlengerade':
      return 'Felder';
  }
}

function level2Task(request: GeneratorRequest): L2Task {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const variant = rand.pick<L2Variant>(['temperatur', 'hoehe', 'kontostand', 'zahlengerade']);
  const start = rand.int(-40, 40);
  const op: '+' | '-' = rand.bool() ? '+' : '-';
  const change = rand.int(1, 55);
  const delta = op === '+' ? change : -change;
  const result = start + delta;
  const values = [start, delta];
  const ops: ('+' | '-')[] = ['+'];
  const changeText = `${formatInteger(delta)} ${unitFor(variant)}`;
  const prompts: Record<L2Variant, string> = {
    temperatur: `Die Temperatur beträgt am Morgen ${formatInteger(start)} °C. Im Laufe des Vormittags ändert sie sich um ${changeText}. Wie hoch ist die Temperatur anschließend? Gib das Ergebnis in °C an.`,
    hoehe: `Ein Wanderer befindet sich auf ${formatInteger(start)} m über dem Meeresspiegel. Im Laufe des Tages ändert sich seine Höhe um ${changeText}. Auf welcher Höhe befindet er sich anschließend? Gib das Ergebnis in m an.`,
    kontostand: `Ein Konto hat einen rein mathematischen Stand von ${formatInteger(start)} Punkten. Durch eine Buchung ändert sich der Stand um ${changeText}. Wie hoch ist der neue Stand? Gib das Ergebnis in Punkten an.`,
    zahlengerade: `Eine Spielfigur steht auf dem Feld ${formatInteger(start)} einer Zahlengeraden. Sie bewegt sich um ${changeText}. Auf welchem Feld steht sie anschließend? Gib das Ergebnis als Zahl an.`,
  };
  const units: Record<L2Variant, string | null> = {
    temperatur: '°C',
    hoehe: 'm',
    kontostand: 'Punkte',
    zahlengerade: null,
  };
  const nouns: Record<L2Variant, string> = {
    temperatur: 'Die Temperatur beträgt anschließend',
    hoehe: 'Der Wanderer befindet sich anschließend auf',
    kontostand: 'Der neue Kontostand beträgt',
    zahlengerade: 'Die Spielfigur steht anschließend auf dem Feld',
  };
  return {
    values,
    ops,
    result,
    variant,
    prompt: prompts[variant],
    unit: units[variant],
    noun: nouns[variant],
  };
}

function level3Task(request: GeneratorRequest): OpTask {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const count = rand.bool() ? 3 : 4;
  const values: number[] = [];
  for (let i = 0; i < count; i++) {
    values.push(rand.int(-20, 20));
  }
  const ops: ('+' | '-')[] = [];
  for (let i = 1; i < count; i++) {
    ops.push(rand.bool() ? '+' : '-');
  }
  return { values, ops, result: evalChain(values, ops) };
}

function chainSolution(values: readonly number[], ops: readonly ('+' | '-')[]): SolutionStep[] {
  const steps: SolutionStep[] = [];
  let acc = values[0] ?? 0;
  for (let i = 0; i < ops.length; i++) {
    const next = ops[i] === '+' ? (values[i + 1] ?? 0) : -(values[i + 1] ?? 0);
    const newAcc = acc + next;
    if (ops[i] === '-' && (values[i + 1] ?? 0) < 0) {
      steps.push({
        text: `Subtrahieren einer negativen Zahl entspricht dem Addieren der Gegenzahl.`,
        formula: `${katexInteger(acc)} - ${katexInteger(values[i + 1] ?? 0)} = ${katexInteger(acc)} + ${katexInteger(-((values[i + 1] ?? 0)))}`,
      });
    }
    steps.push({
      text: `Teilschritt ${i + 1}:`,
      formula: `${katexInteger(acc)} ${ops[i]} ${katexInteger(values[i + 1] ?? 0)} = ${katexInteger(newAcc)}`,
    });
    acc = newAcc;
  }
  steps.push({
    text: `Zusammengefasst ergibt sich:`,
    formula: `${intChainKatex(values, ops)} = ${katexInteger(acc)}`,
  });
  return steps;
}

/**
 * Aufgabenabhängige Hinweise zur tatsächlich zuerst auszuführenden Rechnung
 * a ± b (bei Ketten: Rechnung von links nach rechts). Hinweis 1 nennt die Methode,
 * Hinweis 2 wendet sie auf die konkreten Zahlen an, ohne das Ergebnis zu verraten.
 */
export function firstOperationHints(
  a: number,
  op: '+' | '-',
  b: number,
  chainLength: number,
): { hint1: Hint; hint2: Hint } {
  const first = plainOp(a, op, b);
  const goOn = chainLength > 2 ? ' Rechne danach schrittweise von links nach rechts weiter und notiere jedes Zwischenergebnis.' : '';
  if (op === '+') {
    if (b === 0 || a === 0) {
      return {
        hint1: { text: `Das Addieren von null ändert eine Zahl nicht.`, formula: null },
        hint2: { text: `Bei ${first} ist ein Summand null.${goOn}`, formula: null },
      };
    }
    if (a === -b) {
      return {
        hint1: { text: `Die beiden Zahlen sind Gegenzahlen. Ihre Summe ist null.`, formula: null },
        hint2: { text: `Bei ${first} heben sich die beiden Zahlen gegenseitig auf.${goOn}`, formula: null },
      };
    }
    if (a > 0 && b > 0) {
      return {
        hint1: { text: `Addiere die beiden positiven Zahlen.`, formula: null },
        hint2: { text: `Rechne ${first}.${goOn}`, formula: null },
      };
    }
    if (a < 0 && b < 0) {
      return {
        hint1: {
          text: `Beim Addieren zweier negativer Zahlen addierst du die Beträge; das Ergebnis ist negativ.`,
          formula: null,
        },
        hint2: { text: `Addiere die Beträge ${Math.abs(a)} und ${Math.abs(b)} und setze ein Minus davor.${goOn}`, formula: null },
      };
    }
    if (b < 0) {
      return {
        hint1: {
          text: `Das Addieren einer negativen Zahl entspricht dem Subtrahieren ihres Betrags.`,
          formula: `a + (-b) = a - b`,
        },
        hint2: { text: `Schreibe ${first} als ${plainSigned(a)} ${MINUS} ${Math.abs(b)} und rechne dann.${goOn}`, formula: null },
      };
    }
    return {
      hint1: {
        text: `Haben die Summanden verschiedene Vorzeichen, bestimmst du den Unterschied der Beträge; das Vorzeichen des Ergebnisses ist das der Zahl mit dem größeren Betrag.`,
        formula: null,
      },
      hint2: { text: `Vergleiche die Beträge ${Math.abs(a)} und ${Math.abs(b)} bei ${first}.${goOn}`, formula: null },
    };
  }
  if (b < 0) {
    return {
      hint1: {
        text: `Das Subtrahieren einer negativen Zahl entspricht dem Addieren ihrer Gegenzahl.`,
        formula: `a - (-b) = a + b`,
      },
      hint2: { text: `Ersetze ${first} durch ${plainSigned(a)} + ${Math.abs(b)} und rechne dann.${goOn}`, formula: null },
    };
  }
  if (b === 0) {
    return {
      hint1: { text: `Das Subtrahieren von null ändert eine Zahl nicht.`, formula: null },
      hint2: { text: `Bei ${first} wird null subtrahiert.${goOn}`, formula: null },
    };
  }
  return {
    hint1: {
      text: `Eine Subtraktion kannst du als Addition der Gegenzahl schreiben.`,
      formula: `a - b = a + (-b)`,
    },
    hint2: { text: `Schreibe ${first} als ${plainSigned(a)} + ${plainSigned(-b)} und rechne dann.${goOn}`, formula: null },
  };
}

function generate(request: GeneratorRequest): MathTask {
  const level = levelOrThrow(request.level);
  if (level === 2) {
    const t = level2Task(request);
    const expected: Rational = fromInteger(t.result);
    const l2Hints = firstOperationHints(t.values[0] ?? 0, '+', t.values[1] ?? 0, 2);
    return buildTask({
      generatorId: GENERATOR_ID,
      topicId: TOPIC_ID,
      grade: 5,
      request,
      variant: `sachkontext-${t.variant}`,
      params: { start: t.values[0] ?? 0, delta: t.values[1] ?? 0 },
      prompt: t.prompt,
      promptFormula: null,
      answerType: 'number',
      expected,
      requiredForm: 'integer',
      targetDenominator: null,
      hint1: l2Hints.hint1,
      hint2: l2Hints.hint2,
      solution: [
        {
          text: `Notiere die Rechnung als ${t.noun === 'Die Temperatur beträgt anschließend' ? 'Temperaturänderung' : 'Änderung'}:`,
          formula: `${katexInteger(t.values[0] ?? 0)} + ${katexInteger(t.values[1] ?? 0)}`,
        },
        ...chainSolution(t.values, t.ops),
        {
          text: `${t.noun} ${formatInteger(t.result)}${t.unit ? ` ${t.unit}` : ''}.`,
          formula: null,
        },
      ],
    });
  }

  const t = level === 1 ? level1Task(request) : level3Task(request);
  const expected: Rational = fromInteger(t.result);
  const chainHints = firstOperationHints(t.values[0] ?? 0, t.ops[0] ?? '+', t.values[1] ?? 0, t.values.length);
  return buildTask({
    generatorId: GENERATOR_ID,
    topicId: TOPIC_ID,
    grade: 5,
    request,
    variant: level === 1 ? 'standard' : 'kette',
    params: {
      operanden: [...t.values],
      operationen: [...t.ops],
    },
    prompt: `Berechne.`,
    promptFormula: `${intChainKatex(t.values, t.ops)} = \\;?`,
    answerType: 'number',
    expected,
    requiredForm: 'integer',
    targetDenominator: null,
    hint1: chainHints.hint1,
    hint2: chainHints.hint2,
    solution: chainSolution(t.values, t.ops),
  });
}

export const int01: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: TOPIC_ID,
  grade: 5,
  generate,
};
