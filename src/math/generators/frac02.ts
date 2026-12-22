// M06-FRAC-02: Addition und Subtraktion von Brüchen (Jahrgangsstufe 6).
// LehrplanPLUS Realschule 6, Lernbereich 1 (Rationale Zahlen);
// Grundlegende Inhalte 6 (Stand 19.04.2024), S. 3–4.
//
// Generatorgrenzen (für alle Stufen, Varianten und Fallbacks):
// - Ausgangsnenner 2 bis 20, kleinster gemeinsamer Nenner höchstens 60 (ohne Taschenrechner, E-07, AN-E3).
// - Nullergebnisse sind selten (etwa jede 20. Aufgabe), ganzzahlige Ergebnisse etwa jede zehnte.
// - Ausgangszähler 1 bis 2·Nenner; kein Operand mit Zähler = Nenner (Ergebnisse dürfen
//   dagegen ganze Zahlen sein).
// - Endbruch vollständig gekürzt; ganzzahlige, negative, unechte und Nullergebnisse
//   kommen ausdrücklich vor.
// Konvention: FracTerm.op ist das Rechenzeichen VOR dem Term; beim ersten Term ohne Bedeutung.

import type { GeneratorDefinition, GeneratorRequest, MathTask, Rational, SolutionStep } from '../types';
import { add, lcm, makeRational, sub } from '../rational';
import { fractionKatex, fractionKatexRaw, katexInteger } from '../formatting';
import { createRandom, type RandomSource } from '../random';
import { buildTask, opSymbol, simplifySteps } from './helpers';

const GENERATOR_ID = 'M06-FRAC-02';
const TOPIC_ID = 'RS-M6-LB1';
const MAX_COMMON_DENOMINATOR = 60;
/** Ausgangsnenner für ungleichnamige Brüche (ohne die Primzahlen ab 11 und 14: Hauptnenner bleibt überschaubar). */
const NENNER = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 16, 18, 20] as const;

type Sonderfall = 'zero' | 'integer' | 'negative' | 'standard';

/** Ergebnisart: 5 % null, 10 % ganzzahlig, 30 % negativ, sonst ohne Vorgabe. */
function sonderfall(rand: RandomSource): Sonderfall {
  const w = rand.int(1, 20);
  return w === 1 ? 'zero' : w <= 3 ? 'integer' : w <= 9 ? 'negative' : 'standard';
}

export interface FracTerm {
  readonly n: number;
  readonly d: number;
  readonly op: '+' | '-';
}

export interface Draft {
  readonly terms: FracTerm[];
  readonly special: string;
}

const fracTex = fractionKatexRaw;

function chainKatex(terms: readonly FracTerm[]): string {
  let out = fracTex(terms[0]?.n ?? 1, terms[0]?.d ?? 1);
  for (let i = 1; i < terms.length; i++) {
    const t = terms[i] as FracTerm;
    out += ` ${t.op} ${fracTex(t.n, t.d)}`;
  }
  return out;
}

function joinUnd(items: readonly string[]): string {
  if (items.length <= 1) {
    return items.join('');
  }
  return `${items.slice(0, -1).join(', ')} und ${items[items.length - 1] ?? ''}`;
}

function exactResult(terms: readonly FracTerm[]): Rational {
  let acc = makeRational(terms[0]?.n ?? 0, terms[0]?.d ?? 1);
  for (let i = 1; i < terms.length; i++) {
    const t = terms[i] as FracTerm;
    const value = makeRational(t.n, t.d);
    acc = t.op === '+' ? add(acc, value) : sub(acc, value);
  }
  return acc;
}

/** Zähler aus [1, 2d] ohne d (Zähler = Nenner ist ausgeschlossen). */
function numeratorExceptD(rand: RandomSource, d: number): number {
  const n = rand.int(1, 2 * d - 1);
  return n >= d ? n + 1 : n;
}

function sameDenominatorTask(rand: RandomSource): Draft {
  const d = rand.int(3, 16);
  const kind = sonderfall(rand);
  if (kind === 'integer') {
    // Ganzzahliges Ergebnis 1: (n2 + d) − n2 oder n1 + (d − n1)
    const n = rand.int(1, d - 1);
    return rand.bool()
      ? { terms: [{ n: n + d, d, op: '+' }, { n, d, op: '-' }], special: 'integer' }
      : { terms: [{ n, d, op: '+' }, { n: d - n, d, op: '+' }], special: 'integer' };
  }
  if (kind === 'zero') {
    const n = numeratorExceptD(rand, d);
    return { terms: [{ n, d, op: '+' }, { n, d, op: '-' }], special: 'zero' };
  }
  if (kind === 'negative') {
    // Negatives Ergebnis: n1 < n2, beide ≠ d, höchstens 2d
    const picked = numeratorExceptD(rand, d);
    const n1 = picked === 2 * d ? 1 : picked;
    const larger: number[] = [];
    for (let n2 = n1 + 1; n2 <= 2 * d; n2++) {
      if (n2 !== d) {
        larger.push(n2);
      }
    }
    return { terms: [{ n: n1, d, op: '+' }, { n: rand.pick(larger), d, op: '-' }], special: 'negative' };
  }
  const n1 = numeratorExceptD(rand, d);
  const n2 = numeratorExceptD(rand, d);
  return { terms: [{ n: n1, d, op: '+' }, { n: n2, d, op: rand.bool() ? '+' : '-' }], special: 'standard' };
}

/** Deterministische Fallbacks (nach begrenzter Suche); vollständig getestet (siehe Generatortests). */
export const FRAC02_FALLBACKS: Readonly<Record<'ungleichnamig' | 'sachkontext' | 'drei-brueche', Draft>> = {
  ungleichnamig: { terms: [{ n: 1, d: 2, op: '+' }, { n: 1, d: 4, op: '+' }], special: 'standard' },
  sachkontext: { terms: [{ n: 1, d: 3, op: '+' }, { n: 1, d: 4, op: '+' }], special: 'sachkontext' },
  'drei-brueche': {
    terms: [{ n: 1, d: 2, op: '+' }, { n: 1, d: 3, op: '+' }, { n: 1, d: 4, op: '-' }],
    special: 'standard',
  },
};

function unequalPairTask(rand: RandomSource): Draft {
  const kind = sonderfall(rand);
  for (let attempt = 0; attempt < 200; attempt++) {
    const d1 = rand.pick(NENNER);
    const d2 = rand.pick(NENNER);
    if (d1 === d2 || lcm(d1, d2) > MAX_COMMON_DENOMINATOR) {
      continue;
    }
    const n1 = numeratorExceptD(rand, d1);
    const n2 = numeratorExceptD(rand, d2);
    const k = lcm(d1, d2);
    if (kind === 'integer') {
      // Ganzzahliges Ergebnis 1: n1/d1 − m/d2 = 1
      const e2 = n1 * (k / d1) - k;
      if (e2 <= 0 || e2 % (k / d2) !== 0) {
        continue;
      }
      const m = e2 / (k / d2);
      if (m === d2 || m > 2 * d2) {
        continue;
      }
      return { terms: [{ n: n1, d: d1, op: '+' }, { n: m, d: d2, op: '-' }], special: 'integer' };
    }
    if (kind === 'zero') {
      // Ergebnis null: (a·g)/(b·g) − a/b = 0 mit a < b
      const g = rand.int(2, 5);
      const b = rand.int(2, Math.floor(20 / g));
      const a = rand.int(1, b - 1);
      return { terms: [{ n: a * g, d: b * g, op: '+' }, { n: a, d: b, op: '-' }], special: 'zero' };
    }
    if (kind === 'negative') {
      // Negatives Ergebnis: n1/d1 − n2/d2 < 0
      if (n1 * d2 - n2 * d1 >= 0) {
        continue;
      }
      return { terms: [{ n: n1, d: d1, op: '+' }, { n: n2, d: d2, op: '-' }], special: 'negative' };
    }
    return { terms: [{ n: n1, d: d1, op: '+' }, { n: n2, d: d2, op: rand.bool() ? '+' : '-' }], special: 'standard' };
  }
  return FRAC02_FALLBACKS.ungleichnamig;
}

function wandererTask(rand: RandomSource): Draft {
  for (let attempt = 0; attempt < 200; attempt++) {
    const d1 = rand.int(2, 12);
    const d2 = rand.int(2, 12);
    if (d1 === d2 || lcm(d1, d2) > MAX_COMMON_DENOMINATOR) {
      continue;
    }
    const n1 = rand.int(1, d1 - 1);
    const n2 = rand.int(1, d2 - 1);
    const sum = add(makeRational(n1, d1), makeRational(n2, d2));
    if (sum.n < sum.d && sum.n > 0) {
      return { terms: [{ n: n1, d: d1, op: '+' }, { n: n2, d: d2, op: '+' }], special: 'sachkontext' };
    }
  }
  return FRAC02_FALLBACKS.sachkontext;
}

function tripleTask(rand: RandomSource): Draft {
  const kind = sonderfall(rand);
  for (let attempt = 0; attempt < 300; attempt++) {
    const d1 = rand.pick(NENNER);
    const d2 = rand.pick(NENNER);
    const d3 = rand.pick(NENNER);
    if (d1 === d2 || d1 === d3 || d2 === d3) {
      continue;
    }
    const k12 = lcm(d1, d2);
    if (k12 > MAX_COMMON_DENOMINATOR) {
      continue;
    }
    const k = lcm(k12, d3);
    if (k > MAX_COMMON_DENOMINATOR) {
      continue;
    }
    const n1 = numeratorExceptD(rand, d1);
    const n2 = numeratorExceptD(rand, d2);
    const e1 = n1 * (k / d1);
    const e2 = n2 * (k / d2);

    if (kind === 'zero' || kind === 'integer') {
      // Ergebnis null (e1 + e2 − e3 = 0) bzw. ganzzahliges Ergebnis 1 (… = k)
      const e3 = kind === 'zero' ? e1 + e2 : e1 + e2 - k;
      if (e3 <= 0 || e3 % (k / d3) !== 0) {
        continue;
      }
      const n3 = e3 / (k / d3);
      if (n3 === d3 || n3 > 2 * d3) {
        continue;
      }
      return {
        terms: [{ n: n1, d: d1, op: '+' }, { n: n2, d: d2, op: '+' }, { n: n3, d: d3, op: '-' }],
        special: kind === 'zero' ? 'zero' : 'integer',
      };
    }
    const n3 = numeratorExceptD(rand, d3);
    const op2: '+' | '-' = rand.bool() ? '+' : '-';
    const op3: '+' | '-' = op2 === '+' && rand.bool() ? '+' : '-';
    return {
      terms: [{ n: n1, d: d1, op: '+' }, { n: n2, d: d2, op: op2 }, { n: n3, d: d3, op: op3 }],
      special: 'standard',
    };
  }
  return FRAC02_FALLBACKS['drei-brueche'];
}

function generate(request: GeneratorRequest): MathTask {
  const level = request.level === 1 || request.level === 2 || request.level === 3 ? request.level : null;
  if (level === null) {
    throw new Error(`Ungültige Schwierigkeitsstufe: ${request.level}`);
  }
  const rand = createRandom(`${GENERATOR_ID}|L${level}|${request.seed}`);

  let draft: Draft;
  let variant: string;
  let prompt = `Berechne und kürze das Ergebnis vollständig.`;
  let promptFormula: string | null = null;

  if (level === 1) {
    draft = sameDenominatorTask(rand);
    variant = `gleichnamig-${draft.special}`;
  } else if (level === 2) {
    const useContext = rand.bool();
    draft = useContext ? wandererTask(rand) : unequalPairTask(rand);
    variant = useContext ? 'sachkontext-wanderung' : `ungleichnamig-${draft.special}`;
    if (useContext) {
      const [a, b] = draft.terms as [FracTerm, FracTerm];
      prompt = `Ein Wanderer legt am Vormittag und am Nachmittag jeweils den angegebenen Bruchteil seiner geplanten Strecke zurück. Welchen Anteil der Gesamtstrecke hat er insgesamt zurückgelegt? Gib den Anteil als vollständig gekürzten Bruch an.`;
      promptFormula = `\\text{Vormittag: } ${fracTex(a.n, a.d)} \\qquad \\text{Nachmittag: } ${fracTex(b.n, b.d)}`;
    }
  } else {
    draft = tripleTask(rand);
    variant = `drei-brueche-${draft.special}`;
  }
  const { terms } = draft;
  if (promptFormula === null) {
    promptFormula = `${chainKatex(terms)} = \\;?`;
  }

  const result = exactResult(terms);
  const commonDenominator = terms.map((t) => t.d).reduce((acc, d) => lcm(acc, d));
  if (commonDenominator > MAX_COMMON_DENOMINATOR) {
    throw new Error('Kleinster gemeinsamer Nenner zu groß.');
  }

  const combined = terms.reduce(
    (acc, t, i) => {
      const e = t.n * (commonDenominator / t.d);
      return i === 0 ? e : t.op === '+' ? acc + e : acc - e;
    },
    0,
  );
  if (combined * result.d !== result.n * commonDenominator) {
    throw new Error('Inkonsistente Bruchrechnung.');
  }

  const sameDenominator = terms.every((t) => t.d === (terms[0] as FracTerm).d);
  const expansionSteps: SolutionStep[] = [];
  let equalFormula = '';
  for (let i = 0; i < terms.length; i++) {
    const t = terms[i] as FracTerm;
    const f = commonDenominator / t.d;
    if (f !== 1) {
      expansionSteps.push({
        text: `Der Bruch mit dem Nenner ${t.d} wird mit dem Erweiterungsfaktor ${f} erweitert (denn ${commonDenominator} : ${t.d} = ${f}):`,
        formula: `${fracTex(t.n, t.d)} = ${fracTex(t.n * f, commonDenominator)}`,
      });
    }
    equalFormula += `${i === 0 ? '' : ` ${t.op} `}${fracTex(t.n * f, commonDenominator)}`;
  }
  const resultFormula = result.d === 1 ? katexInteger(result.n) : fractionKatex(result);
  const steps: SolutionStep[] = [
    {
      text: sameDenominator
        ? `Die Brüche sind gleichnamig; der gemeinsame Nenner ist ${commonDenominator}.`
        : `Der kleinste gemeinsame Nenner der Nenner ${joinUnd(terms.map((t) => `${t.d}`))} ist ${commonDenominator}.`,
      formula: null,
    },
    ...expansionSteps,
    { text: `Gleichnamige Brüche zusammenfassen:`, formula: `${equalFormula} = ${fracTex(combined, commonDenominator)}` },
    ...simplifySteps(combined, commonDenominator),
    { text: `Ergebnis:`, formula: `${chainKatex(terms)} = ${resultFormula}` },
  ];

  const numeratorChain = terms
    .map((t, i) => (i === 0 ? `${t.n}` : `${opSymbol(t.op)} ${t.n}`))
    .join(' ');

  return buildTask({
    generatorId: GENERATOR_ID,
    topicId: TOPIC_ID,
    grade: 6,
    request,
    variant,
    params: {
      brueche: terms.map((t) => ({ n: t.n, d: t.d })),
      operationen: terms.slice(1).map((t) => t.op),
    },
    prompt,
    promptFormula,
    answerType: 'fraction',
    expected: result,
    requiredForm: 'fraction_reduced',
    targetDenominator: null,
    hint1: {
      text: sameDenominator
        ? `Bei gleichnamigen Brüchen addierst oder subtrahierst du nur die Zähler; der Nenner bleibt gleich. Kürze das Ergebnis anschließend vollständig.`
        : `Mache die Brüche zuerst gleichnamig: Bestimme den kleinsten gemeinsamen Nenner und erweitere jeden Bruch. Kürze das Ergebnis anschließend vollständig.`,
      formula: null,
    },
    hint2: {
      text: sameDenominator
        ? `Der Nenner ${commonDenominator} bleibt erhalten. Berechne den neuen Zähler: ${numeratorChain}.`
        : `Der kleinste gemeinsame Nenner ist ${commonDenominator}; erweitere mit den Faktoren ${joinUnd(terms.map((t) => `${commonDenominator / t.d}`))}.`,
      formula: null,
    },
    solution: steps,
  });
}

export const frac02: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: TOPIC_ID,
  grade: 6,
  generate,
};
