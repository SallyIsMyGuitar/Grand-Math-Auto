// M06-FRAC-01: Kürzen und Erweitern von Brüchen (Jahrgangsstufe 6).
// LehrplanPLUS Realschule 6, Lernbereich 1 (Rationale Zahlen);
// Grundlegende Inhalte 6 (Stand 19.04.2024), S. 3 (Erweitern und Kürzen).
// Formregel: Kürzungsaufgaben erfordern den vollständig gekürzten Endbruch;
// Erweiterungsaufgaben erfordern ausdrücklich die ungekürzte Zielform.

import type { GeneratorDefinition, GeneratorRequest, MathTask } from '../types';
import { expandTo, gcd, makeRational } from '../rational';
import { fractionKatexRaw } from '../formatting';
import { createRandom } from '../random';
import { buildTask } from './helpers';

const GENERATOR_ID = 'M06-FRAC-01';

function coprimeNumerator(pick: (min: number, max: number) => number, d: number): number {
  for (let i = 0; i < 100; i++) {
    const n = pick(1, d - 1 < 1 ? 1 : d - 1);
    if (gcd(n, d) === 1 || n === 1) {
      return n;
    }
  }
  return 1;
}

const TOPIC_ID = 'RS-M6-LB1';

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
        prompt: `Erweitere den Bruch ${n}/${d} mit dem Faktor ${f}. Gib den entstandenen Bruch an.`,
        promptFormula: `${fractionKatexRaw(n, d)} \\;\\xrightarrow{\\;\\cdot ${f}\\;}\\; \\frac{\\;?\\;}{\\;?\\;}`,
        answerType: 'fraction',
        expected: value,
        requiredForm: 'fraction_denominator',
        targetDenominator: target,
        hint1: {
          text: `Beim Erweitern werden Zähler und Nenner mit derselben Zahl multipliziert; der Wert des Bruchs bleibt gleich.`,
          formula: `\\frac{a}{b} = \\frac{a \\cdot c}{b \\cdot c}`,
        },
        hint2: {
          text: `Multipliziere Zähler ${n} und Nenner ${d} jeweils mit ${f}.`,
          formula: null,
        },
        solution: [
          { text: `Erweiterungsfaktor ist ${f}:`, formula: `${fractionKatexRaw(n, d)} = ${fractionKatexRaw(n * f, d * f)}` },
          { text: `Der erweiterte Bruch mit dem Nenner ${target} lautet ${n * f}/${target}.`, formula: null },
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
      prompt: `Kürze den Bruch ${n}/${d} vollständig. Gib den gekürzten Bruch an.`,
      promptFormula: `${fractionKatexRaw(n, d)} = \\frac{\\;?\\;}{\\;?\\;}`,
      answerType: 'fraction',
      expected: value,
      requiredForm: 'fraction_reduced',
      targetDenominator: null,
      hint1: {
        text: `Beim Kürzen werden Zähler und Nenner durch dieselbe Zahl dividiert; der Wert des Bruchs bleibt gleich.`,
        formula: `\\frac{a}{b} = \\frac{a : c}{b : c}`,
      },
      hint2: {
        text: `Bestimme einen gemeinsamen Teiler von ${n} und ${d}, am besten den größten gemeinsamen Teiler.`,
        formula: `\\operatorname{ggT}(${n}; ${d}) = ${g}`,
      },
      solution: [
        { text: `Größter gemeinsamer Teiler von ${n} und ${d}:`, formula: `\\operatorname{ggT}(${n}; ${d}) = ${g}` },
        { text: `Zähler und Nenner durch ${g} teilen:`, formula: `${fractionKatexRaw(n, d)} = ${fractionKatexRaw(n / g, d / g)}` },
        { text: `Der vollständig gekürzte Bruch lautet ${n / g}/${d / g}.`, formula: null },
      ],
    });
  }

  if (level === 2) {
    // Auf vorgegebenen Zielnenner erweitern (Zielnenner ≤ 120,
    // Vielfaches des vollständig gekürzten Nenners).
    const reducedD = rand.int(2, 20);
    const reducedN = coprimeNumerator((min, max) => rand.int(min, max), reducedD);
    const reduced = makeRational(reducedN, reducedD);
    const factorMax = Math.floor(120 / reducedD);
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
      prompt: `Erweitere den Bruch ${reducedN}/${reducedD} auf den Nenner ${target}. Gib den entstandenen Bruch an.`,
      promptFormula: `${fractionKatexRaw(reducedN, reducedD)} = \\frac{\\;?\\;}{${target}}`,
      answerType: 'fraction',
      expected: reduced,
      requiredForm: 'fraction_denominator',
      targetDenominator: target,
      hint1: {
        text: `Der Zielnenner muss ein Vielfaches des gegebenen Nenners sein. Bestimme den Erweiterungsfaktor, indem du zielnenner : nenner berechnest.`,
        formula: null,
      },
      hint2: {
        text: `Erweiterungsfaktor: ${target} : ${reducedD} = ${f}. Erweitere damit auch den Zähler.`,
        formula: null,
      },
      solution: [
        { text: `Erweiterungsfaktor bestimmen:`, formula: `${target} : ${reducedD} = ${f}` },
        { text: `Zähler und Nenner mit ${f} erweitern:`, formula: `${fractionKatexRaw(reducedN, reducedD)} = ${fractionKatexRaw(expanded.n, expanded.d)}` },
        { text: `Der erweiterte Bruch lautet ${expanded.n}/${target}.`, formula: null },
      ],
    });
  }

  // Stufe 3: vollständig kürzen und anschließend auf Zielnenner erweitern.
  const g = rand.int(2, 5);
  const reducedD = rand.int(2, Math.max(2, Math.floor(20 / g)));
  const reducedN = coprimeNumerator((min, max) => rand.int(min, max), reducedD);
  const n = reducedN * g;
  const d = reducedD * g;
  const reduced = makeRational(n, d);
  const factorMax = Math.floor(120 / reducedD);
  const f = rand.int(2, Math.max(2, factorMax));
  const target = reducedD * f;
  const expanded = expandTo(reduced, target);
  const startGcd = gcd(n, d);
  return buildTask({
    generatorId: GENERATOR_ID,
    topicId: TOPIC_ID,
    grade: 6,
    request,
    variant: 'kuerzen-und-erweitern',
    params: { zaehler: n, nenner: d, zielnenner: target },
    prompt: `Kürze den Bruch ${n}/${d} vollständig und erweitere anschließend auf den Nenner ${target}. Gib den entstandenen Bruch an.`,
    promptFormula: `${fractionKatexRaw(n, d)} \\Rightarrow \\frac{\\;?\\;}{${target}}`,
    answerType: 'fraction',
    expected: reduced,
    requiredForm: 'fraction_denominator',
    targetDenominator: target,
    hint1: {
      text: `Kürze zuerst vollständig mit dem größten gemeinsamen Teiler und erweitere den gekürzten Bruch danach auf den Zielnenner.`,
      formula: null,
    },
    hint2: {
      text: `Erst mit ggT(${n}; ${d}) = ${startGcd} kürzen, dann mit dem Faktor ${f} auf den Nenner ${target} erweitern.`,
      formula: null,
    },
    solution: [
      { text: `Vollständig kürzen:`, formula: `\\operatorname{ggT}(${n}; ${d}) = ${startGcd}, \\quad ${fractionKatexRaw(n, d)} = ${fractionKatexRaw(reducedN, reducedD)}` },
      { text: `Erweiterungsfaktor auf den Zielnenner ${target}:`, formula: `${target} : ${reducedD} = ${f}` },
      { text: `Erweitern:`, formula: `${fractionKatexRaw(reducedN, reducedD)} = ${fractionKatexRaw(expanded.n, expanded.d)}` },
      { text: `Der Bruch lautet vollständig gekürzt ${reducedN}/${reducedD} und auf den Nenner ${target} erweitert ${expanded.n}/${target}.`, formula: null },
    ],
  });
}

export const frac01: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: TOPIC_ID,
  grade: 6,
  generate,
};
