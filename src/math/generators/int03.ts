// M05-INT-03: Verbundene Rechenoperationen (Jahrgangsstufe 5).
// LehrplanPLUS Realschule 5, Lernbereiche 1 und 2 (Rechenregeln, ganze Zahlen);
// Grundlegende Inhalte 5 (Stand 23.04.2025), S. 3 und 13–15.
// Punkt vor Strich, Klammern, Division durch null ausgeschlossen,
// alle Divisionsergebnisse ganzzahlig.

import type { GeneratorDefinition, GeneratorRequest, MathTask } from '../types';
import { fromInteger } from '../rational';
import { formatInteger, katexInteger } from '../formatting';
import { createRandom } from '../random';
import { buildTask, plainSigned, nonZeroInt } from './helpers';

const GENERATOR_ID = 'M05-INT-03';
const TOPIC_ID = 'RS-M5-LB2';

/** Deterministischer Fallback für (a · b + c) : d − e (Klammerwert 9, durch 3 teilbar). */
export const INT03_FALLBACK = { a: 2, b: 4, c: 1, d: 3 } as const;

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

function generate(request: GeneratorRequest): MathTask {
  const level = request.level === 1 || request.level === 2 || request.level === 3 ? request.level : null;
  if (level === null) {
    throw new Error(`Ungültige Schwierigkeitsstufe: ${request.level}`);
  }
  const rand = createRandom(`${GENERATOR_ID}|L${level}|${request.seed}`);

  if (level === 1) {
    // Zwei Operationen, Punkt vor Strich: a ± b · c; ohne „0 + …“ und ohne Faktor 1 oder −1 (BU-E2).
    const betrag = (min: number, max: number): number => rand.int(min, max) * (rand.bool() ? 1 : -1);
    const a = betrag(1, 15);
    const b = betrag(2, 9);
    const c = betrag(2, 9);
    const op: '+' | '-' = rand.bool() ? '+' : '-';
    const product = b * c;
    const result = op === '+' ? a + product : a - product;
    const chainKatex = `${katexInteger(a)} ${op} ${katexInteger(b)} \\cdot ${katexInteger(c)}`;
    return buildTask({
      generatorId: GENERATOR_ID,
      topicId: TOPIC_ID,
      grade: 5,
      request,
      variant: 'punkt-vor-strich',
      params: { a, op, b, c },
      prompt: `Berechne.`,
      promptFormula: `${chainKatex} = \\;?`,
      answerType: 'number',
      expected: fromInteger(result),
      requiredForm: 'integer',
      targetDenominator: null,
      hint1: {
        text: `Achte auf die Rechenregeln: Punktrechnung (Mal, Geteilt) kommt vor Strichrechnung (Plus, Minus).`,
        formula: null,
      },
      hint2: {
        text: `Berechne zuerst das Produkt ${plainSigned(b)} · ${plainSigned(c)} und verbinde es danach mit ${plainSigned(a)}.`,
        formula: `${katexInteger(b)} \\cdot ${katexInteger(c)} = ${katexInteger(product)}`,
      },
      solution: [
        { text: `Punktrechnung zuerst:`, formula: `${katexInteger(b)} \\cdot ${katexInteger(c)} = ${katexInteger(product)}` },
        { text: `Danach Strichrechnung:`, formula: `${katexInteger(a)} ${op} ${katexInteger(product)} = ${katexInteger(result)}` },
        { text: `Ergebnis:`, formula: `${chainKatex} = ${katexInteger(result)}` },
      ],
    });
  }

  if (level === 2) {
    // Mehrschrittige Sachaufgabe mit negativen Zahlen: Start + Anzahl · Zugang − Anzahl · Abgang (AN-E2).
    const quiz = rand.bool();
    const start = quiz ? rand.int(-15, 10) : 5 * rand.int(-18, 6);
    const anzahlPlus = rand.int(2, 8);
    const jePlus = quiz ? rand.int(3, 6) : rand.int(6, 15);
    const anzahlMinus = rand.int(3, 9);
    const jeMinus = quiz ? rand.int(2, 5) : rand.int(8, 20);
    const zugang = anzahlPlus * jePlus;
    const abgang = anzahlMinus * jeMinus;
    const zwischen = start + zugang;
    const result = zwischen - abgang;
    const einheit = quiz ? 'Punkte' : '€';
    const kette = `${katexInteger(start)} + ${anzahlPlus} \\cdot ${jePlus} - ${anzahlMinus} \\cdot ${jeMinus}`;
    return buildTask({
      generatorId: GENERATOR_ID,
      topicId: TOPIC_ID,
      grade: 5,
      request,
      variant: quiz ? 'sachkontext-quiz' : 'sachkontext-konto',
      params: { start, anzahlPlus, jePlus, anzahlMinus, jeMinus },
      prompt: quiz
        ? `Bei einem Quiz gibt es für jede richtige Antwort ${jePlus} Punkte, für jede falsche Antwort werden ${jeMinus} Punkte abgezogen. Ein Team geht mit ${formatInteger(start)} ${Math.abs(start) === 1 ? 'Punkt' : 'Punkten'} in die letzte Runde und gibt dort ${anzahlPlus} richtige und ${anzahlMinus} falsche Antworten. Wie viele Punkte hat das Team am Ende?`
        : `Der Kontostand eines Vereins beträgt ${formatInteger(start)} €. ${anzahlPlus} Mitglieder zahlen jeweils ${jePlus} € ein. Danach werden ${anzahlMinus} Rechnungen zu je ${jeMinus} € abgebucht. Wie hoch ist der neue Kontostand? Gib das Ergebnis in € an.`,
      promptFormula: null,
      answerType: 'number',
      expected: fromInteger(result),
      requiredForm: 'integer',
      targetDenominator: null,
      hint1: {
        text: `Stelle einen Term auf: Beginne mit dem Startwert, addiere alle Zugänge und subtrahiere alle Abzüge. Punktrechnung kommt vor Strichrechnung.`,
        formula: null,
      },
      hint2: {
        text: `Berechne zuerst die beiden Produkte ${anzahlPlus} · ${jePlus} und ${anzahlMinus} · ${jeMinus}.`,
        formula: kette,
      },
      solution: [
        { text: `Zugänge:`, formula: `${anzahlPlus} \\cdot ${jePlus} = ${zugang}` },
        { text: `Abzüge:`, formula: `${anzahlMinus} \\cdot ${jeMinus} = ${abgang}` },
        { text: `Zugänge zum Startwert addieren:`, formula: `${katexInteger(start)} + ${zugang} = ${katexInteger(zwischen)}` },
        { text: `Abzüge subtrahieren:`, formula: `${katexInteger(zwischen)} - ${abgang} = ${katexInteger(result)}` },
        { text: `Ergebnis:`, formula: `${kette} = ${katexInteger(result)}` },
        { text: quiz ? `Das Team hat am Ende ${formatInteger(result)} ${Math.abs(result) === 1 ? 'Punkt' : 'Punkte'}.` : `Der neue Kontostand beträgt ${formatInteger(result)} ${einheit}.`, formula: null },
      ],
    });
  }

  // Stufe 3: drei bis vier Rechenoperationen mit Klammern und negativen Zahlen.
  const pattern = rand.int(0, 2);
  if (pattern === 0) {
    // a − [b · (−c) + d]  (wie Spezifikationsbeispiel, mit Klammerstruktur)
    const a = rand.int(10, 25);
    const b = rand.int(2, 6);
    const c = rand.int(2, 6);
    const product = b * -c;
    // Dokumentierte Grenze (T53): Der Klammerwert darf nicht null sein. Der
    // unzulässige Summand wird direkt aus der Kandidatenliste ausgeschlossen
    // (garantierte Terminierung, keine Nachziehschleife).
    const candidates: number[] = [];
    for (let v = -10; v <= 10; v++) {
      if (product + v !== 0) {
        candidates.push(v);
      }
    }
    const d = rand.pick(candidates);
    const inner = product + d;
    const result = a - inner;
    const formula = `${a} - \\left[ ${katexInteger(b)} \\cdot ${katexInteger(-c)} + ${katexInteger(d)} \\right]`;
    return buildTask({
      generatorId: GENERATOR_ID,
      topicId: TOPIC_ID,
      grade: 5,
      request,
      variant: 'klammern-produkt',
      params: { a, b, minusC: -c, d },
      prompt: `Berechne.`,
      promptFormula: `${formula} = \\;?`,
      answerType: 'number',
      expected: fromInteger(result),
      requiredForm: 'integer',
      targetDenominator: null,
      hint1: {
        text: `Löse Klammern von innen nach außen auf und beachte Punkt vor Strich.`,
        formula: null,
      },
      hint2: {
        text: `Berechne zuerst das Produkt ${plainSigned(b)} · ${plainSigned(-c)}.`,
        formula: `${katexInteger(b)} \\cdot ${katexInteger(-c)} = ${katexInteger(product)}`,
      },
      solution: [
        { text: `Produkt in der Klammer:`, formula: `${katexInteger(b)} \\cdot ${katexInteger(-c)} = ${katexInteger(product)}` },
        { text: `Klammer auswerten:`, formula: `${katexInteger(product)} + ${katexInteger(d)} = ${katexInteger(inner)}` },
        { text: `Klammer subtrahieren:`, formula: `${a} - ${katexInteger(inner)} = ${katexInteger(result)}` },
        { text: `Ergebnis:`, formula: `${formula} = ${katexInteger(result)}` },
      ],
    });
  }
  if (pattern === 1) {
    // (a + b) · c − d, mit Division-Alternative: (a·b + c) : d − e
    const b = rand.int(2, 9);
    // Klammerwert ≠ 0, damit die Vernetzungsaufgabe nicht durch ein Nullprodukt trivial wird.
    let a = rand.int(-8, 8);
    if (a + b === 0) {
      a = b;
    }
    const inner = a + b;
    const c = nonZeroInt((min, max) => rand.int(min, max), -6, 6);
    const product = inner * c;
    const d = rand.int(-20, 20);
    const result = product - d;
    const formula = `\\left( ${katexInteger(a)} + ${katexInteger(b)} \\right) \\cdot ${katexInteger(c)} - ${katexInteger(d)}`;
    return buildTask({
      generatorId: GENERATOR_ID,
      topicId: TOPIC_ID,
      grade: 5,
      request,
      variant: 'klammer-produkt-minus',
      params: { a, b, c, d },
      prompt: `Berechne.`,
      promptFormula: `${formula} = \\;?`,
      answerType: 'number',
      expected: fromInteger(result),
      requiredForm: 'integer',
      targetDenominator: null,
      hint1: {
        text: `Klammern zuerst auflösen, dann Punkt vor Strich beachten.`,
        formula: null,
      },
      hint2: {
        text: `Berechne zuerst die Klammer (${plainSigned(a)} + ${plainSigned(b)}) und multipliziere das Ergebnis mit ${plainSigned(c)}.`,
        formula: `\\left( ${katexInteger(a)} + ${katexInteger(b)} \\right) \\cdot ${katexInteger(c)} = ${katexInteger(product)}`,
      },
      solution: [
        { text: `Klammer auswerten:`, formula: `\\left( ${katexInteger(a)} + ${katexInteger(b)} \\right) = ${katexInteger(inner)}` },
        { text: `Multiplizieren:`, formula: `${katexInteger(inner)} \\cdot ${katexInteger(c)} = ${katexInteger(product)}` },
        { text: `Subtrahieren:`, formula: `${katexInteger(product)} - ${katexInteger(d)} = ${katexInteger(result)}` },
        { text: `Ergebnis:`, formula: `${formula} = ${katexInteger(result)}` },
      ],
    });
  }
  // (a · b + c) : d − e; Division ganzzahlig per Konstruktion.
  let a = 0;
  let b = 0;
  let c = 0;
  let sum = 0;
  let d = 0;
  let divisors: number[] = [];
  for (let attempt = 0; attempt < 100; attempt++) {
    a = rand.int(-6, 6);
    b = rand.int(2, 8);
    c = rand.int(-15, 15);
    sum = a * b + c;
    divisors = sum === 0 ? [] : divisorsOf(sum, 12).filter((x) => x > 1);
    if (divisors.length > 0) {
      d = rand.pick(divisors);
      break;
    }
  }
  if (divisors.length === 0) {
    ({ a, b, c, d } = INT03_FALLBACK);
    sum = a * b + c;
  }
  const quotient = sum / d;
  const e = rand.int(-12, 12);
  const result = quotient - e;
  const formula = `\\left( ${katexInteger(a)} \\cdot ${katexInteger(b)} + ${katexInteger(c)} \\right) : ${katexInteger(d)} - ${katexInteger(e)}`;
  return buildTask({
    generatorId: GENERATOR_ID,
    topicId: TOPIC_ID,
    grade: 5,
    request,
    variant: 'klammer-division',
    params: { a, b, c, d, e },
    prompt: `Berechne.`,
    promptFormula: `${formula} = \\;?`,
    answerType: 'number',
    expected: fromInteger(result),
    requiredForm: 'integer',
    targetDenominator: null,
    hint1: {
      text: `Klammer zuerst, dann Punktrechnung (hier: Division), danach Strichrechnung.`,
      formula: null,
    },
    hint2: {
      text: `Werte die Klammer aus und teile anschließend durch ${plainSigned(d)}.`,
      formula: `\\left( ${katexInteger(a)} \\cdot ${katexInteger(b)} + ${katexInteger(c)} \\right) = ${katexInteger(sum)}`,
    },
    solution: [
      { text: `Klammer auswerten (Punkt vor Strich):`, formula: `${katexInteger(a)} \\cdot ${katexInteger(b)} + ${katexInteger(c)} = ${katexInteger(a * b)} + ${katexInteger(c)} = ${katexInteger(sum)}` },
      { text: `Dividieren:`, formula: `${katexInteger(sum)} : ${katexInteger(d)} = ${katexInteger(quotient)}` },
      { text: `Subtrahieren:`, formula: `${katexInteger(quotient)} - ${katexInteger(e)} = ${katexInteger(result)}` },
      { text: `Ergebnis:`, formula: `${formula} = ${katexInteger(result)}` },
    ],
  });
}

export const int03: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: TOPIC_ID,
  grade: 5,
  generate,
};
