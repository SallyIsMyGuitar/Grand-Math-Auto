// M06-FRAC-01: Kürzen und Erweitern von Brüchen (Jahrgangsstufe 6).
// LehrplanPLUS Realschule 6, Lernbereich 1 (Rationale Zahlen);
// Grundlegende Inhalte 6 (Stand 19.04.2024), S. 3 (Erweitern und Kürzen).
// Formregel: Kürzungsaufgaben erfordern den vollständig gekürzten Endbruch;
// Erweiterungsaufgaben erfordern ausdrücklich die ungekürzte Zielform.
//
// Stufe 1: Erweitern mit vorgegebenem Faktor ODER vollständig Kürzen (Nenner 2 bis 20).
// Stufe 2: Erweitern auf Zielnenner ODER dargestellte Bruchteile erkennen und vollständig
//          kürzen (Abbildung: Raster mit d gleich großen Teilflächen, d = 2 bis 20).
// Stufe 3: Kürzen und anschließend auf Zielnenner erweitern; der Zielnenner ist so gewählt,
//          dass er kein Vielfaches des Ausgangsnenners ist (Kürzen ist nötig).

import type { GeneratorDefinition, GeneratorRequest, MathTask, TeilflaechenFigure } from '../types';
import { expandTo, gcd, makeRational } from '../rational';
import { fractionKatexRaw } from '../formatting';
import { createRandom } from '../random';
import { buildTask, simplifySteps } from './helpers';

const GENERATOR_ID = 'M06-FRAC-01';
const TOPIC_ID = 'RS-M6-LB1';
const MAX_TARGET_DENOMINATOR = 120;
/** Größter Erweiterungsfaktor beim Erweitern auf einen Zielnenner (im Kopf rechenbar, E-07). */
const MAX_EXPANSION_FACTOR = 12;

function coprimeNumerator(pick: (min: number, max: number) => number, d: number): number {
  for (let i = 0; i < 100; i++) {
    const n = pick(1, d - 1 < 1 ? 1 : d - 1);
    if (gcd(n, d) === 1 || n === 1) {
      return n;
    }
  }
  return 1;
}

/** Zeilenzahl für das Raster mit d Teilflächen: Streifen (1 Zeile) oder echter Teiler 2 ≤ z ≤ √d. */
function gridRows(d: number, pick: (min: number, max: number) => number): number {
  const rows: number[] = [1];
  for (let z = 2; z * z <= d; z++) {
    if (d % z === 0) {
      rows.push(z);
    }
  }
  return rows[pick(0, rows.length - 1)] as number;
}

/** Abbildung: die ersten n Teilflächen (zeilenweise gezählt) sind eingefärbt. */
export function teilflaechenFigure(n: number, d: number, rows: number): TeilflaechenFigure {
  return {
    kind: 'teilflaechen-raster',
    zeilen: rows,
    spalten: d / rows,
    gefaerbt: Array.from({ length: n }, (_, i) => i),
  };
}

function generate(request: GeneratorRequest): MathTask {
  const level = request.level === 1 || request.level === 2 || request.level === 3 ? request.level : null;
  if (level === null) {
    throw new Error(`Ungültige Schwierigkeitsstufe: ${request.level}`);
  }
  const rand = createRandom(`${GENERATOR_ID}|L${level}|${request.seed}`);

  if (level === 1) {
    const useExpand = rand.bool();
    if (useExpand) {
      // Erweitern mit vorgegebenem Faktor 2 bis 5.
      const d = rand.int(2, 20);
      const n = rand.int(1, Math.max(1, d - 1));
      const f = rand.int(2, 5);
      const value = makeRational(n, d);
      const target = d * f;
      return buildTask({
        generatorId: GENERATOR_ID,
        topicId: TOPIC_ID,
        grade: 6,
        request,
        variant: 'erweitern-faktor',
        params: { zaehler: n, nenner: d, faktor: f },
        prompt: `Erweitere den Bruch mit dem Faktor ${f}. Gib den entstandenen Bruch an.`,
        promptFormula: `${fractionKatexRaw(n, d)} \\;\\xrightarrow{\\;\\cdot ${f}\\;}\\; \\frac{\\;?\\;}{\\;?\\;}`,
        answerType: 'fraction',
        expected: value,
        requiredForm: 'fraction_denominator',
        targetDenominator: target,
        hint1: {
          text: `Beim Erweitern werden Zähler und Nenner mit derselben Zahl multipliziert, die von null verschieden ist; der Wert des Bruchs bleibt gleich.`,
          formula: `\\frac{a}{b} = \\frac{a \\cdot c}{b \\cdot c}, \\quad c \\neq 0`,
        },
        hint2: {
          text: `Multipliziere Zähler ${n} und Nenner ${d} jeweils mit ${f}.`,
          formula: null,
        },
        solution: [
          { text: `Zähler und Nenner mit dem Erweiterungsfaktor ${f} multiplizieren:`, formula: `${fractionKatexRaw(n, d)} = ${fractionKatexRaw(n * f, d * f)}` },
          { text: `Der erweiterte Bruch hat den Nenner ${target}.`, formula: null },
        ],
      });
    }
    // Vollständig kürzen; Kürzungsfaktor 2 bis 5, Ausgangsnenner 2 bis 20.
    const g = rand.int(2, 5);
    const reducedD = rand.int(2, Math.max(2, Math.floor(20 / g)));
    const reducedN = coprimeNumerator((min, max) => rand.int(min, max), reducedD);
    const n = reducedN * g;
    const d = reducedD * g;
    const value = makeRational(n, d);
    return buildTask({
      generatorId: GENERATOR_ID,
      topicId: TOPIC_ID,
      grade: 6,
      request,
      variant: 'kuerzen',
      params: { zaehler: n, nenner: d },
      prompt: `Kürze den Bruch vollständig. Gib den gekürzten Bruch an.`,
      promptFormula: `${fractionKatexRaw(n, d)} = \\frac{\\;?\\;}{\\;?\\;}`,
      answerType: 'fraction',
      expected: value,
      requiredForm: 'fraction_reduced',
      targetDenominator: null,
      hint1: {
        text: `Beim Kürzen werden Zähler und Nenner durch dieselbe Zahl dividiert, die beide teilt; der Wert des Bruchs bleibt gleich.`,
        formula: `\\frac{a}{b} = \\frac{a : c}{b : c}`,
      },
      hint2: {
        text: `Suche eine Zahl, durch die ${n} und ${d} beide teilbar sind. Je größer diese Zahl ist, desto weniger Kürzungsschritte brauchst du.`,
        formula: null,
      },
      solution: simplifySteps(n, d),
    });
  }

  if (level === 2) {
    if (rand.bool()) {
      // Dargestellte Bruchteile erkennen und vollständig kürzen.
      const d = rand.pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20]);
      const candidates: number[] = [];
      for (let n = 2; n < d; n++) {
        if (gcd(n, d) > 1) {
          candidates.push(n);
        }
      }
      const n = rand.pick(candidates);
      const rows = gridRows(d, (min, max) => rand.int(min, max));
      const figure = teilflaechenFigure(n, d, rows);
      const value = makeRational(n, d);
      return buildTask({
        generatorId: GENERATOR_ID,
        topicId: TOPIC_ID,
        grade: 6,
        request,
        variant: 'bruchteil-kuerzen',
        params: { zaehler: n, nenner: d },
        prompt: `Welcher Bruchteil der dargestellten Fläche ist eingefärbt? Gib den vollständig gekürzten Bruch an.`,
        promptFormula: null,
        figure,
        answerType: 'fraction',
        expected: value,
        requiredForm: 'fraction_reduced',
        targetDenominator: null,
        hint1: {
          text: `Bestimme die Anzahl aller gleich großen Teilflächen und die Anzahl der eingefärbten Teilflächen.`,
          formula: null,
        },
        hint2: {
          text: `Schreibe die Anzahl der eingefärbten Teilflächen als Zähler und die Anzahl aller Teilflächen als Nenner; kürze den entstandenen Bruch (${n} von ${d} Teilflächen) vollständig.`,
          formula: null,
        },
        solution: [
          {
            text: `Die Fläche besteht aus ${d} gleich großen Teilflächen, davon sind ${n} eingefärbt. Ausgangsbruch:`,
            formula: fractionKatexRaw(n, d),
          },
          ...simplifySteps(n, d),
        ],
      });
    }
    // Auf vorgegebenen Zielnenner erweitern (Zielnenner ≤ 120,
    // Vielfaches des vollständig gekürzten Nenners).
    const reducedD = rand.int(2, 20);
    const reducedN = coprimeNumerator((min, max) => rand.int(min, max), reducedD);
    const reduced = makeRational(reducedN, reducedD);
    const factorMax = Math.min(MAX_EXPANSION_FACTOR, Math.floor(MAX_TARGET_DENOMINATOR / reducedD));
    const f = rand.int(2, Math.max(2, factorMax));
    const target = reducedD * f;
    const expanded = expandTo(reduced, target);
    return buildTask({
      generatorId: GENERATOR_ID,
      topicId: TOPIC_ID,
      grade: 6,
      request,
      variant: 'erweitern-zielnenner',
      params: { zaehler: reducedN, nenner: reducedD, zielnenner: target },
      prompt: `Erweitere den Bruch auf den Nenner ${target}. Gib den entstandenen Bruch an.`,
      promptFormula: `${fractionKatexRaw(reducedN, reducedD)} = \\frac{\\;?\\;}{${target}}`,
      answerType: 'fraction',
      expected: reduced,
      requiredForm: 'fraction_denominator',
      targetDenominator: target,
      hint1: {
        text: `Der Zielnenner muss ein Vielfaches des gegebenen Nenners sein. Bestimme den Erweiterungsfaktor, indem du Zielnenner : Nenner berechnest.`,
        formula: null,
      },
      hint2: {
        text: `Erweiterungsfaktor: ${target} : ${reducedD} = ${f}. Erweitere damit auch den Zähler.`,
        formula: null,
      },
      solution: [
        { text: `Erweiterungsfaktor bestimmen:`, formula: `${target} : ${reducedD} = ${f}` },
        { text: `Zähler und Nenner mit ${f} multiplizieren:`, formula: `${fractionKatexRaw(reducedN, reducedD)} = ${fractionKatexRaw(expanded.n, expanded.d)}` },
      ],
    });
  }

  // Stufe 3: vollständig kürzen und anschließend auf Zielnenner erweitern.
  // Zielnenner = Vielfaches des gekürzten Nenners, aber kein Vielfaches des Ausgangsnenners.
  const g = rand.int(2, 5);
  const reducedD = rand.int(2, Math.max(2, Math.floor(20 / g)));
  const reducedN = coprimeNumerator((min, max) => rand.int(min, max), reducedD);
  const n = reducedN * g;
  const d = reducedD * g;
  const reduced = makeRational(n, d);
  const factors: number[] = [];
  for (let f = 2; f <= MAX_EXPANSION_FACTOR && f * reducedD <= MAX_TARGET_DENOMINATOR; f++) {
    if (f % g !== 0) {
      factors.push(f);
    }
  }
  const f = rand.pick(factors);
  const target = reducedD * f;
  const expanded = expandTo(reduced, target);
  return buildTask({
    generatorId: GENERATOR_ID,
    topicId: TOPIC_ID,
    grade: 6,
    request,
    variant: 'kuerzen-und-erweitern',
    params: { zaehler: n, nenner: d, zielnenner: target },
    prompt: `Kürze den Bruch vollständig und erweitere anschließend auf den Nenner ${target}. Gib den entstandenen Bruch an.`,
    promptFormula: `${fractionKatexRaw(n, d)} \\Rightarrow \\frac{\\;?\\;}{${target}}`,
    answerType: 'fraction',
    expected: reduced,
    requiredForm: 'fraction_denominator',
    targetDenominator: target,
    hint1: {
      text: `Kürze zuerst vollständig und erweitere den gekürzten Bruch danach auf den Zielnenner.`,
      formula: null,
    },
    hint2: {
      text: `${n} und ${d} sind beide durch ${g} teilbar: Erst mit ${g} kürzen, dann mit dem Faktor ${f} auf den Nenner ${target} erweitern.`,
      formula: null,
    },
    solution: [
      ...simplifySteps(n, d),
      { text: `Erweiterungsfaktor auf den Zielnenner ${target}:`, formula: `${target} : ${reducedD} = ${f}` },
      { text: `Gekürzten Bruch erweitern:`, formula: `${fractionKatexRaw(reducedN, reducedD)} = ${fractionKatexRaw(expanded.n, expanded.d)}` },
    ],
  });
}

export const frac01: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: TOPIC_ID,
  grade: 6,
  generate,
};
