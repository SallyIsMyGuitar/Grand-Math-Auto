// M05-INT-02: Multiplikation und Division ganzer Zahlen (Jahrgangsstufe 5).
// LehrplanPLUS Realschule 5, Lernbereich 2 (Ganze Zahlen);
// Grundlegende Inhalte 5 (Stand 23.04.2025), S. 15 (Vorzeichenregeln).
// Divisionen werden rückwärts erzeugt (Quotient, Divisor → Dividend).

import type { GeneratorDefinition, GeneratorRequest, MathTask } from '../types';
import { fromInteger } from '../rational';
import { formatInteger, katexInteger } from '../formatting';
import { createRandom } from '../random';
import { buildTask, divKatex, mulKatex, plainSigned, nonZeroInt } from './helpers';

const GENERATOR_ID = 'M05-INT-02';
const TOPIC_ID = 'RS-M5-LB2';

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

function signRuleKatex(sameSign: boolean): string {
  return sameSign
    ? '(+) \\cdot (+) = (+), \\quad (-) \\cdot (-) = (+)'
    : '(+) \\cdot (-) = (-), \\quad (-) \\cdot (+) = (-)';
}

function generate(request: GeneratorRequest): MathTask {
  const level = request.level === 1 || request.level === 2 || request.level === 3 ? request.level : null;
  if (level === null) {
    throw new Error(`Ungültige Schwierigkeitsstufe: ${request.level}`);
  }
  const rand = createRandom(`${GENERATOR_ID}|L${level}|${request.seed}`);

  if (level === 2) {
    // Sachaufgabe: gleichmäßige Änderung pro Zeiteinheit (Division)
    // oder Gesamtänderung aus Änderung je Stunde (Multiplikation).
    const useDivision = rand.bool();
    if (useDivision) {
      const hours = rand.int(2, 8);
      const perHour = nonZeroInt((min, max) => rand.int(min, max), -9, 9);
      const total = perHour * hours;
      return buildTask({
        generatorId: GENERATOR_ID,
        topicId: TOPIC_ID,
        grade: 5,
        request,
        variant: 'sachkontext-gleichmaessige-aenderung',
        params: { gesamt: total, stunden: hours },
        prompt: `Die Temperatur ändert sich innerhalb von ${hours} Stunden gleichmäßig um insgesamt ${formatInteger(total)} °C. Gib die durchschnittliche Temperaturänderung pro Stunde an.`,
        promptFormula: null,
        answerType: 'number',
        expected: fromInteger(perHour),
        requiredForm: 'integer',
        targetDenominator: null,
        hint1: {
          text: `Bei einer gleichmäßigen Änderung verteilst du die Gesamtänderung gleichmäßig auf die Zeiteinheiten: teile den Gesamtbetrag durch die Anzahl der Stunden.`,
          formula: null,
        },
        hint2: {
          text: `Berechne ${plainSigned(total)} : ${hours} und achte auf das Vorzeichen der Gesamtänderung.`,
          formula: null,
        },
        solution: [
          { text: `Gesamtänderung: ${formatInteger(total)} °C auf ${hours} Stunden verteilt.`, formula: null },
          {
            text: `Beträge dividieren und Vorzeichen bestimmen:`,
            formula: `${katexInteger(total)} : ${hours} = ${katexInteger(perHour)}`,
          },
          {
            text: `Die Temperatur ändert sich pro Stunde um ${formatInteger(perHour)} °C.`,
            formula: null,
          },
        ],
      });
    }
    const perHour = nonZeroInt((min, max) => rand.int(min, max), -9, 9);
    const hours = rand.int(2, 6);
    const total = perHour * hours;
    return buildTask({
      generatorId: GENERATOR_ID,
      topicId: TOPIC_ID,
      grade: 5,
      request,
      variant: 'sachkontext-gesamt-aenderung',
      params: { proStunde: perHour, stunden: hours },
      prompt: `Die Temperatur ändert sich jede Stunde um ${formatInteger(perHour)} °C. Um wie viel Grad hat sie sich nach ${hours} Stunden insgesamt geändert?`,
      promptFormula: null,
      answerType: 'number',
      expected: fromInteger(total),
      requiredForm: 'integer',
      targetDenominator: null,
      hint1: {
        text: `Bei einer gleichmäßigen Änderung je Stunde multiplizierst du die Änderung pro Stunde mit der Anzahl der Stunden.`,
        formula: null,
      },
      hint2: {
        text: `Berechne ${plainSigned(perHour)} · ${hours} und bestimme das Vorzeichen des Ergebnisses.`,
        formula: null,
      },
      solution: [
        { text: `Änderung je Stunde: ${formatInteger(perHour)} °C, Anzahl der Stunden: ${hours}.`, formula: null },
        {
          text: `Beträge multiplizieren und Vorzeichen bestimmen:`,
          formula: `${katexInteger(perHour)} \\cdot ${hours} = ${katexInteger(total)}`,
        },
        { text: `Die Temperatur hat sich insgesamt um ${formatInteger(total)} °C geändert.`, formula: null },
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
    const quotient = rand.bool() && rand.bool() ? 0 : rand.int(-12, 12);
    const divisor = nonZeroInt((min, max) => rand.int(min, max), -12, 12);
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
              formula: signRuleKatex((dividend >= 0) === (divisor >= 0)),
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
  const a = rand.bool() && rand.bool() ? 0 : rand.int(-12, 12);
  const b = rand.int(-12, 12);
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
