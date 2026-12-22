// M05-INT-02: Multiplikation und Division ganzer Zahlen (Jahrgangsstufe 5).
// LehrplanPLUS Realschule 5, Lernbereich 2 (Ganze Zahlen);
// Grundlegende Inhalte 5 (Stand 23.04.2025), S. 15 (Vorzeichenregeln).
// Divisionen werden rückwärts erzeugt (Quotient, Divisor → Dividend).

import type { GeneratorDefinition, GeneratorRequest, MathTask } from '../types';
import { fromInteger } from '../rational';
import { formatInteger, katexInteger } from '../formatting';
import { createRandom } from '../random';
import { buildTask, divKatex, mulKatex, plainSigned } from './helpers';

const GENERATOR_ID = 'M05-INT-02';
const TOPIC_ID = 'RS-M5-LB2';

/** Niveau 1: Höchstens jede 20. Aufgabe enthält die Null (Nullregel bleibt vertreten). */
const NULL_ANTEIL = 20;

function divisorsOf(n: number, max: number): number[] {
  const abs = Math.abs(n);
  if (abs === 0) {
    // 0 ist durch jede von null verschiedene Zahl ganzzahlig teilbar.
    const all: number[] = [];
    for (let i = 1; i <= max; i++) {
      all.push(i);
    }
    return all;
  }
  const result: number[] = [];
  for (let i = 1; i <= Math.min(abs, max); i++) {
    if (abs % i === 0) {
      result.push(i);
    }
  }
  return result;
}

/** Ganze Zahl mit Betrag in [minAbs, maxAbs] und zufälligem Vorzeichen. */
function nonZeroMagnitude(
  rand: { int(min: number, max: number): number; bool(): boolean },
  minAbs: number,
  maxAbs: number,
): number {
  const magnitude = rand.int(minAbs, maxAbs);
  return rand.bool() ? magnitude : -magnitude;
}

interface Abnahme {
  readonly id: string;
  readonly was: string;
  readonly einheit: string;
  /** Betrag der Änderung je Zeiteinheit (kleinster, größter Wert). */
  readonly je: readonly [number, number];
  readonly jede: string;
  readonly zeitEinzahl: string;
  readonly zeitMehrzahl: string;
  readonly zeitDativ: string;
}

/** Sachkontexte mit gleichmäßiger Abnahme (Niveau 2). */
const ABNAHMEN: readonly Abnahme[] = [
  { id: 'temperatur', was: 'Die Temperatur in einem Kühlraum', einheit: '°C', je: [2, 6], jede: 'jede Stunde', zeitEinzahl: 'Stunde', zeitMehrzahl: 'Stunden', zeitDativ: 'Stunden' },
  { id: 'tauchboot', was: 'Die Höhe eines Tauchboots', einheit: 'm', je: [4, 15], jede: 'jede Minute', zeitEinzahl: 'Minute', zeitMehrzahl: 'Minuten', zeitDativ: 'Minuten' },
  { id: 'kontostand', was: 'Der Kontostand eines Vereins', einheit: '€', je: [6, 25], jede: 'jeden Monat', zeitEinzahl: 'Monat', zeitMehrzahl: 'Monate', zeitDativ: 'Monaten' },
];

/** Vorzeichen für zwei Beträge auf Niveau 1: mindestens eine Zahl ist negativ (AN-E2). */
function mitVorzeichen(rand: { int(min: number, max: number): number }, a: number, b: number): [number, number] {
  const kombination = rand.int(0, 2);
  return [kombination === 1 ? a : -a, kombination === 0 ? b : -b];
}

function signRuleKatex(sameSign: boolean, zeichen: '\\cdot' | ':' = '\\cdot'): string {
  return sameSign
    ? `(+) ${zeichen} (+) = (+), \\quad (-) ${zeichen} (-) = (+)`
    : `(+) ${zeichen} (-) = (-), \\quad (-) ${zeichen} (+) = (-)`;
}

function generate(request: GeneratorRequest): MathTask {
  const level = request.level === 1 || request.level === 2 || request.level === 3 ? request.level : null;
  if (level === null) {
    throw new Error(`Ungültige Schwierigkeitsstufe: ${request.level}`);
  }
  const rand = createRandom(`${GENERATOR_ID}|L${level}|${request.seed}`);

  if (level === 2) {
    // Sachaufgabe zu gleichmäßiger Abnahme: Änderung je Zeiteinheit (Division) oder Gesamtänderung (Multiplikation).
    // Die Änderung ist immer negativ; mit positiven Werten wäre es reines Einmaleins (AN-E2).
    const k = rand.pick(ABNAHMEN);
    const jeEinheit = -rand.int(k.je[0], k.je[1]);
    const anzahl = rand.int(3, 9);
    const gesamt = jeEinheit * anzahl;
    if (rand.bool()) {
      return buildTask({
        generatorId: GENERATOR_ID,
        topicId: TOPIC_ID,
        grade: 5,
        request,
        variant: 'sachkontext-gleichmaessige-aenderung',
        params: { kontext: k.id, gesamt, stunden: anzahl },
        prompt: `${k.was} ändert sich innerhalb von ${anzahl} ${k.zeitDativ} gleichmäßig um insgesamt ${formatInteger(gesamt)} ${k.einheit}. Berechne die Änderung pro ${k.zeitEinzahl}. Gib das Ergebnis in ${k.einheit} an.`,
        promptFormula: null,
        answerType: 'number',
        expected: fromInteger(jeEinheit),
        requiredForm: 'integer',
        targetDenominator: null,
        hint1: {
          text: `Eine gleichmäßige Änderung verteilt sich zu gleichen Teilen: Teile die Gesamtänderung durch die Anzahl der ${k.zeitMehrzahl}.`,
          formula: null,
        },
        hint2: {
          text: `Berechne ${plainSigned(gesamt)} : ${anzahl} und achte auf das Vorzeichen der Gesamtänderung.`,
          formula: null,
        },
        solution: [
          { text: `Gesamtänderung: ${formatInteger(gesamt)} ${k.einheit}, verteilt auf ${anzahl} ${k.zeitMehrzahl}.`, formula: null },
          { text: `Beträge dividieren und Vorzeichen bestimmen:`, formula: `${katexInteger(gesamt)} : ${anzahl} = ${katexInteger(jeEinheit)}` },
          { text: `${k.was} ändert sich pro ${k.zeitEinzahl} um ${formatInteger(jeEinheit)} ${k.einheit}.`, formula: null },
        ],
      });
    }
    return buildTask({
      generatorId: GENERATOR_ID,
      topicId: TOPIC_ID,
      grade: 5,
      request,
      variant: 'sachkontext-gesamt-aenderung',
      params: { kontext: k.id, proStunde: jeEinheit, stunden: anzahl },
      prompt: `${k.was} ändert sich ${k.jede} um ${formatInteger(jeEinheit)} ${k.einheit}. Um wie viel ändert sich dieser Wert in ${anzahl} ${k.zeitDativ} insgesamt? Gib das Ergebnis in ${k.einheit} an.`,
      promptFormula: null,
      answerType: 'number',
      expected: fromInteger(gesamt),
      requiredForm: 'integer',
      targetDenominator: null,
      hint1: {
        text: `Bei einer gleichmäßigen Änderung multiplizierst du die Änderung pro ${k.zeitEinzahl} mit der Anzahl der ${k.zeitMehrzahl}.`,
        formula: null,
      },
      hint2: {
        text: `Berechne ${plainSigned(jeEinheit)} · ${anzahl} und bestimme das Vorzeichen des Ergebnisses.`,
        formula: null,
      },
      solution: [
        { text: `Änderung pro ${k.zeitEinzahl}: ${formatInteger(jeEinheit)} ${k.einheit}, Anzahl der ${k.zeitMehrzahl}: ${anzahl}.`, formula: null },
        { text: `Beträge multiplizieren und Vorzeichen bestimmen:`, formula: `${katexInteger(jeEinheit)} \\cdot ${anzahl} = ${katexInteger(gesamt)}` },
        { text: `${k.was} ändert sich insgesamt um ${formatInteger(gesamt)} ${k.einheit}.`, formula: null },
      ],
    });
  }

  if (level === 3) {
    // Verkettete Multiplikation/Division a · b : c.
    // Bewusst keine trivialen Vernetzungsaufgaben: keine Nullfaktoren, keine Faktoren ±1,
    // kein Divisor ±1, ganzzahlige Zwischenergebnisse, mindestens ein negativer Operand.
    const a = nonZeroMagnitude(rand, 2, 12);
    const b = nonZeroMagnitude(rand, 2, 12);
    const product = a * b;
    const candidates = divisorsOf(product, 12).filter((d) => d >= 2 && Math.abs(product) / d >= 2);
    const divisorMagnitude = rand.pick(candidates);
    let divisor = divisorMagnitude * (rand.bool() ? 1 : -1);
    if (a > 0 && b > 0 && divisor > 0) {
      divisor = -divisor;
    }
    const result = product / divisor;
    const chain = `${mulKatex(a, b)} : ${katexInteger(divisor)}`;
    return buildTask({
      generatorId: GENERATOR_ID,
      topicId: TOPIC_ID,
      grade: 5,
      request,
      variant: 'kette',
      params: { a, b, divisor },
      prompt: `Berechne.`,
      promptFormula: `${chain} = \\;?`,
      answerType: 'number',
      expected: fromInteger(result),
      requiredForm: 'integer',
      targetDenominator: null,
      hint1: {
        text: `Rechne von links nach rechts. Beginne mit der Multiplikation und bestimme das Vorzeichen des Produkts mit den Vorzeichenregeln.`,
        formula: signRuleKatex((a >= 0) === (b >= 0)),
      },
      hint2: {
        text: `Berechne zuerst ${plainSigned(a)} · ${plainSigned(b)} (Beträge: ${Math.abs(a)} · ${Math.abs(b)}); teile das Produkt danach durch ${plainSigned(divisor)}.`,
        formula: null,
      },
      solution: [
        {
          text: `Erster Teilschritt (Multiplikation):`,
          formula: `${mulKatex(a, b)} = ${katexInteger(product)}`,
        },
        {
          text: `Zweiter Teilschritt (Division durch ${plainSigned(divisor)}):`,
          formula: `${divKatex(product, divisor)} = ${katexInteger(result)}`,
        },
        {
          text: `Ergebnis:`,
          formula: `${chain} = ${katexInteger(result)}`,
        },
      ],
    });
  }

  // Stufe 1: eine Operation.
  const useDivision = rand.bool();
  if (useDivision) {
    const [q, divisor] = mitVorzeichen(rand, rand.int(2, 12), rand.int(2, 12));
    const quotient = rand.int(1, NULL_ANTEIL) === 1 ? 0 : q;
    const dividend = quotient * divisor;
    return buildTask({
      generatorId: GENERATOR_ID,
      topicId: TOPIC_ID,
      grade: 5,
      request,
      variant: 'division',
      params: { dividend, divisor },
      prompt: `Berechne.`,
      promptFormula: `${divKatex(dividend, divisor)} = \\;?`,
      answerType: 'number',
      expected: fromInteger(quotient),
      requiredForm: 'integer',
      targetDenominator: null,
      hint1:
        quotient === 0
          ? {
              text: `Null dividiert durch eine von null verschiedene Zahl ergibt null.`,
              formula: null,
            }
          : {
              text: `Dividiere die Beträge und bestimme das Vorzeichen des Quotienten mit den Vorzeichenregeln.`,
              formula: signRuleKatex((dividend >= 0) === (divisor >= 0), ':'),
            },
      hint2:
        quotient === 0
          ? {
              text: `Der Dividend ist 0 und der Divisor ${plainSigned(divisor)} ist von null verschieden.`,
              formula: null,
            }
          : {
              text: `Gesucht ist die Zahl, mit der ${plainSigned(divisor)} multipliziert ${plainSigned(dividend)} ergibt.`,
              formula: `${katexInteger(divisor)} \\cdot \\;? = ${katexInteger(dividend)}`,
            },
      solution: [
        {
          text: `Beträge dividieren: ${Math.abs(dividend)} : ${Math.abs(divisor)} = ${Math.abs(quotient)}.`,
          formula: null,
        },
        {
          text:
            quotient === 0
              ? `Null dividiert durch eine von null verschiedene Zahl ergibt null.`
              : (dividend >= 0) === (divisor >= 0)
                ? `Gleiche Vorzeichen ergeben ein Plus.`
                : `Unterschiedliche Vorzeichen ergeben ein Minus.`,
          formula: null,
        },
        { text: `Ergebnis:`, formula: `${divKatex(dividend, divisor)} = ${katexInteger(quotient)}` },
      ],
    });
  }
  const [faktor1, b] = mitVorzeichen(rand, rand.int(2, 12), rand.int(2, 12));
  const a = rand.int(1, NULL_ANTEIL) === 1 ? 0 : faktor1;
  const product = a * b;
  return buildTask({
    generatorId: GENERATOR_ID,
    topicId: TOPIC_ID,
    grade: 5,
    request,
    variant: 'multiplikation',
    params: { a, b },
    prompt: `Berechne.`,
    promptFormula: `${mulKatex(a, b)} = \\;?`,
    answerType: 'number',
    expected: fromInteger(product),
    requiredForm: 'integer',
    targetDenominator: null,
    hint1:
      product === 0
        ? {
            text: `Null multipliziert mit einer beliebigen Zahl ergibt null (Nullregel).`,
            formula: null,
          }
        : {
            text: `Multipliziere die Beträge und bestimme das Vorzeichen des Produkts mit den Vorzeichenregeln.`,
            formula: signRuleKatex((a >= 0) === (b >= 0)),
          },
    hint2:
      product === 0
        ? {
            text: `Bei ${plainSigned(a)} · ${plainSigned(b)} ist ein Faktor null; wende die Nullregel an.`,
            formula: null,
          }
        : {
            text: `Berechne zunächst ${Math.abs(a)} · ${Math.abs(b)} und wähle dann das richtige Vorzeichen: Die Faktoren haben ${
              (a >= 0) === (b >= 0) ? 'gleiche' : 'verschiedene'
            } Vorzeichen.`,
            formula: null,
          },
    solution: [
      { text: `Beträge multiplizieren: ${Math.abs(a)} · ${Math.abs(b)} = ${Math.abs(product)}.`, formula: null },
      {
        text:
          product === 0
            ? `Null multipliziert mit einer beliebigen Zahl ergibt null.`
            : (a >= 0) === (b >= 0)
              ? `Gleiche Vorzeichen ergeben ein Plus.`
              : `Unterschiedliche Vorzeichen ergeben ein Minus.`,
        formula: null,
      },
      { text: `Ergebnis:`, formula: `${mulKatex(a, b)} = ${katexInteger(product)}` },
    ],
  });
}

export const int02: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: TOPIC_ID,
  grade: 5,
  generate,
};
