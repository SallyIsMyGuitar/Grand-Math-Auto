// M06-FRAC-02: Addition und Subtraktion von Brüchen (Jahrgangsstufe 6).
// LehrplanPLUS Realschule 6, Lernbereich 1 (Rationale Zahlen);
// Grundlegende Inhalte 6 (Stand 19.04.2024), S. 3–4.
// Ausgangsnenner 2 bis 20, kleinster gemeinsamer Nenner höchstens 120,
// Endbruch vollständig gekürzt; ganzzahlige Ergebnisse, null und
// negative Ergebnisse ausdrücklich berücksichtigt.

import type { GeneratorDefinition, GeneratorRequest, MathTask, Rational, SolutionStep } from '../types';
import { add, gcd, lcm, makeRational, sub } from '../rational';
import { fractionKatexRaw } from '../formatting';
import { createRandom, type RandomSource } from '../random';
import { buildTask } from './helpers';

const GENERATOR_ID = 'M06-FRAC-02';
const TOPIC_ID = 'RS-M6-LB1';
const MAX_KGN = 120;

interface FracTerm {
  readonly n: number;
  readonly d: number;
  readonly op: '+' | '-';
}

function fracTex(n: number, d: number): string {
  return fractionKatexRaw(n, d);
}

function chainKatex(terms: readonly FracTerm[]): string {
  let out = fracTex(terms[0]?.n ?? 1, terms[0]?.d ?? 1);
  for (let i = 1; i < terms.length; i++) {
    const t = terms[i] as FracTerm;
    out += ` ${t.op} ${fracTex(t.n, t.d)}`;
  }
  return out;
}

function chainPlain(terms: readonly FracTerm[]): string {
  let out = `${terms[0]?.n ?? 1}/${terms[0]?.d ?? 1}`;
  for (let i = 1; i < terms.length; i++) {
    const t = terms[i] as FracTerm;
    out += ` ${t.op} ${t.n}/${t.d}`;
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

function numeratorExceptD(pick: (min: number, max: number) => number, d: number): number {
  for (let i = 0; i < 64; i++) {
    const n = pick(1, 2 * d);
    if (n !== d) {
      return n;
    }
  }
  return d === 1 ? 2 : 1;
}

function sameDenominatorTask(rand: RandomSource): { terms: FracTerm[]; special: string } {
  const d = rand.int(2, 20);
  const kind = rand.int(0, 3);
  if (kind === 1) {
    // Ganzzahliges Ergebnis: n1 - n2 = m·d
    const m = rand.int(1, 2);
    const diff = m * d;
    const n2 = rand.int(1, Math.max(1, 2 * d - diff));
    const n1 = n2 + diff;
    return { terms: [{ n: n1, d, op: '-' }, { n: n2, d, op: '-' }], special: 'integer' };
  }
  if (kind === 2) {
    const n = numeratorExceptD((min, max) => rand.int(min, max), d);
    return { terms: [{ n, d, op: '-' }, { n, d, op: '-' }], special: 'zero' };
  }
  if (kind === 3) {
    const n1 = rand.int(1, 2 * d);
    const n2 = n1 + rand.int(1, Math.max(1, 2 * d - n1));
    return { terms: [{ n: n1, d, op: '-' }, { n: n2, d, op: '-' }], special: 'negative' };
  }
  const n1 = numeratorExceptD((min, max) => rand.int(min, max), d);
  const n2 = numeratorExceptD((min, max) => rand.int(min, max), d);
  const op: '+' | '-' = rand.bool() ? '+' : '-';
  return { terms: [{ n: n1, d, op: '+' }, { n: n2, d, op: op === '+' ? '+' : '-' }], special: 'standard' };
}

function unequalPairTask(rand: RandomSource): { terms: FracTerm[]; special: string } {
  for (let attempt = 0; attempt < 200; attempt++) {
    const d1 = rand.int(2, 20);
    const d2 = rand.int(2, 20);
    if (d1 === d2) {
      continue;
    }
    if (lcm(d1, d2) > MAX_KGN) {
      continue;
    }
    const kind = rand.int(0, 3);
    const n1 = numeratorExceptD((min, max) => rand.int(min, max), d1);
    const n2 = numeratorExceptD((min, max) => rand.int(min, max), d2);
    if (kind === 1) {
      // Ganzzahliges Ergebnis durch gezielte Konstruktion:
      // n1/d1 - n2/d2 = z
      const z = rand.int(1, 2);
      const k = lcm(d1, d2);
      const e1 = n1 * (k / d1);
      const e2 = e1 - z * k;
      if (e2 <= 0 || e2 % (k / d2) !== 0) {
        continue;
      }
      const nn2 = e2 / (k / d2);
      return {
        terms: [{ n: n1, d: d1, op: '-' }, { n: nn2, d: d2, op: '+' }],
        special: 'integer',
      };
    }
    if (kind === 2) {
      // Ergebnis null: n1/d1 = n2/d2
      const g = rand.int(2, 5);
      const b = rand.int(2, Math.floor(20 / g));
      const a = rand.int(1, b - 1 < 1 ? 1 : b - 1);
      if (a * g > 2 * (b * g) || a === 0) {
        continue;
      }
      if (b * g > 20) {
        continue;
      }
      return {
        terms: [{ n: a * g, d: b * g, op: '-' }, { n: a, d: b, op: '+' }],
        special: 'zero',
      };
    }
    if (kind === 3) {
      if (n1 * d2 - n2 * d1 <= 0) {
        continue;
      }
      return {
        terms: [{ n: n1, d: d1, op: '-' }, { n: n2, d: d2, op: '+' }],
        special: 'negative',
      };
    }
    const op: '+' | '-' = rand.bool() ? '+' : '-';
    return {
      terms: [{ n: n1, d: d1, op: '+' }, { n: n2, d: d2, op: op === '+' ? '+' : '-' }],
      special: 'standard',
    };
  }
  return { terms: [{ n: 1, d: 2, op: '+' }, { n: 1, d: 4, op: '+' }], special: 'standard' };
}

function wandererTask(rand: RandomSource): { terms: FracTerm[]; special: string } {
  for (let attempt = 0; attempt < 200; attempt++) {
    const d1 = rand.int(2, 12);
    const d2 = rand.int(2, 12);
    if (d1 === d2 || lcm(d1, d2) > MAX_KGN) {
      continue;
    }
    const n1 = rand.int(1, d1 - 1 < 1 ? 1 : d1 - 1);
    const n2 = rand.int(1, d2 - 1 < 1 ? 1 : d2 - 1);
    const sum = add(makeRational(n1, d1), makeRational(n2, d2));
    if (sum.n < sum.d && sum.n > 0) {
      return {
        terms: [{ n: n1, d: d1, op: '+' }, { n: n2, d: d2, op: '+' }],
        special: 'sachkontext',
      };
    }
  }
  return { terms: [{ n: 1, d: 3, op: '+' }, { n: 1, d: 4, op: '+' }], special: 'sachkontext' };
}

function tripleTask(rand: RandomSource): { terms: FracTerm[]; special: string } {
  for (let attempt = 0; attempt < 300; attempt++) {
    const d1 = rand.int(2, 20);
    const d2 = rand.int(2, 20);
    const d3 = rand.int(2, 20);
    if (d1 === d2 || d1 === d3 || d2 === d3) {
      continue;
    }
    const k12 = lcm(d1, d2);
    if (k12 > MAX_KGN) {
      continue;
    }
    const k = lcm(k12, d3);
    if (k > MAX_KGN) {
      continue;
    }
    const kind = rand.int(0, 2);
    const n1 = numeratorExceptD((min, max) => rand.int(min, max), d1);
    const n2 = numeratorExceptD((min, max) => rand.int(min, max), d2);
    const op2: '+' | '-' = rand.bool() ? '+' : '-';

    if (kind === 0) {
      // Ergebnis null: e1 op2 e2 - e3 = 0 mit op2 = '+'
      const e1 = n1 * (k / d1);
      const e2 = n2 * (k / d2);
      const e3 = e1 + e2;
      if (e3 % (k / d3) !== 0) {
        continue;
      }
      const n3 = e3 / (k / d3);
      if (n3 <= 0 || n3 > 2 * d3) {
        continue;
      }
      return {
        terms: [
          { n: n1, d: d1, op: '+' },
          { n: n2, d: d2, op: '+' },
          { n: n3, d: d3, op: '-' },
        ],
        special: 'zero',
      };
    }
    if (kind === 1) {
      // Ganzzahliges Ergebnis: e1 + e2 - e3 = z·k
      const e1 = n1 * (k / d1);
      const e2 = n2 * (k / d2);
      const z = rand.int(1, 2);
      const e3 = e1 + e2 - z * k;
      if (e3 <= 0 || e3 % (k / d3) !== 0) {
        continue;
      }
      const n3 = e3 / (k / d3);
      if (n3 > 2 * d3) {
        continue;
      }
      return {
        terms: [
          { n: n1, d: d1, op: '+' },
          { n: n2, d: d2, op: '+' },
          { n: n3, d: d3, op: '-' },
        ],
        special: 'integer',
      };
    }
    const n3 = numeratorExceptD((min, max) => rand.int(min, max), d3);
    return {
      terms: [
        { n: n1, d: d1, op: '+' },
        { n: n2, d: d2, op: op2 },
        { n: n3, d: d3, op: op2 === '+' ? (rand.bool() ? '-' : '+') : '-' },
      ],
      special: 'standard',
    };
  }
  return {
    terms: [
      { n: 1, d: 2, op: '+' },
      { n: 1, d: 3, op: '+' },
      { n: 1, d: 4, op: '-' },
    ],
    special: 'standard',
  };
}

function generate(request: GeneratorRequest): MathTask {
  const level = request.level === 1 || request.level === 2 || request.level === 3 ? request.level : null;
  if (level === null) {
    throw new Error(`Ungültige Schwierigkeitsstufe: ${request.level}`);
  }
  const rand = createRandom(`${GENERATOR_ID}|L${level}|${request.seed}`);

  let terms: FracTerm[];
  let special: string;
  let variant: string;
  let prompt: string;

  if (level === 1) {
    const t = sameDenominatorTask(rand);
    terms = t.terms;
    special = t.special;
    variant = `gleichnamig-${t.special}`;
    prompt = `Berechne und kürze das Ergebnis vollständig: ${chainPlain(terms)}`;
  } else if (level === 2) {
    const useContext = rand.bool();
    const t = useContext ? wandererTask(rand) : unequalPairTask(rand);
    terms = t.terms;
    special = t.special;
    variant = useContext ? 'sachkontext-wanderung' : `ungleichnamig-${t.special}`;
    if (useContext) {
      const [a, b] = terms as [FracTerm, FracTerm];
      prompt = `Ein Wanderer legt am Vormittag ${a.n}/${a.d} und am Nachmittag ${b.n}/${b.d} seiner geplanten Strecke zurück. Welchen Anteil der Gesamtstrecke hat er zurückgelegt? Gib den Anteil als vollständig gekürzten Bruch an.`;
    } else {
      prompt = `Berechne und kürze das Ergebnis vollständig: ${chainPlain(terms)}`;
    }
  } else {
    const t = tripleTask(rand);
    terms = t.terms;
    special = t.special;
    variant = `drei-brueche-${t.special}`;
    prompt = `Berechne und kürze das Ergebnis vollständig: ${chainPlain(terms)}`;
  }

  const result = exactResult(terms);
  const kgn = terms.map((t) => t.d).reduce((acc, d) => lcm(acc, d));
  if (kgn > MAX_KGN) {
    throw new Error('Kleinster gemeinsamer Nenner zu groß.');
  }

  const expandedTerms = terms.map((t) => ({ n: t.n * (kgn / t.d), op: t.op }));
  const combined = expandedTerms.reduce((acc, e, i) => (i === 0 ? e.n : e.op === '+' ? acc + e.n : acc - e.n), 0);
  if (combined * result.d !== result.n * kgn) {
    throw new Error('Inkonsistente Bruchrechnung.');
  }

  const expansionSteps: SolutionStep[] = [];
  let equalFormula = '';
  for (let i = 0; i < terms.length; i++) {
    const t = terms[i] as FracTerm;
    const f = kgn / t.d;
    if (f !== 1) {
      expansionSteps.push({
        text: `Erweiterungsfaktor für ${t.n}/${t.d} ist ${f} (denn ${kgn} : ${t.d} = ${f}).`,
        formula: `${fracTex(t.n, t.d)} = ${fracTex(t.n * f, kgn)}`,
      });
    }
    equalFormula += `${i === 0 ? '' : ` ${t.op} `}${fracTex(t.n * (kgn / t.d), kgn)}`;
  }
  const steps: SolutionStep[] = [
    { text: `Kleinster gemeinsamer Nenner von ${terms.map((t) => t.d).join('; ')} ist ${kgn}.`, formula: null },
    ...expansionSteps,
    { text: `Gleichnamig machen und Zähler berechnen:`, formula: `${equalFormula} = ${fracTex(combined, kgn)}` },
  ];
  const g = gcd(Math.abs(combined), kgn);
  if (combined !== 0 && g !== 1 && kgn !== g) {
    steps.push({
      text: `Vollständig kürzen mit ggT(${Math.abs(combined)}; ${kgn}) = ${g}:`,
      formula: `${fracTex(combined, kgn)} = ${fracTex(combined / g, kgn / g)}`,
    });
  } else if (combined === 0) {
    steps.push({ text: `Der Zähler ist 0, also ist das Ergebnis 0.`, formula: null });
  } else {
    steps.push({
      text: `Der Bruch ist bereits vollständig gekürzt.`,
      formula: null,
    });
  }
  if (result.d === 1) {
    steps.push({ text: `Das Ergebnis ist die ganze Zahl ${result.n}.`, formula: null });
  }

  const expected = result;
  const answerType = 'fraction' as const;
  const requiredForm = 'fraction_reduced' as const;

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
    promptFormula: `${chainKatex(terms)} = \\;?`,
    answerType,
    expected,
    requiredForm,
    targetDenominator: null,
    hint1: {
      text:
        terms.length === 2 && (terms[0] as FracTerm).d === (terms[1] as FracTerm).d
          ? `Bei gleichnamigen Brüchen addierst oder subtrahierst du nur die Zähler; der Nenner bleibt gleich. Kürze das Ergebnis anschließend vollständig.`
          : `Mache die Brüche zuerst gleichnamig: Bestimme den kleinsten gemeinsamen Nenner und erweitere jeden Bruch. Kürze das Ergebnis anschließend vollständig.`,
      formula: null,
    },
    hint2: {
      text:
        special === 'integer'
          ? `Der kleinste gemeinsame Nenner ist ${kgn}. Nach dem Zusammenfassen bleibt ein Vielfaches von ${kgn} im Zähler – prüfe, ob eine ganze Zahl entsteht.`
          : special === 'zero'
            ? `Der kleinste gemeinsame Nenner ist ${kgn}. Achte darauf, dass Zähler sich zu 0 ergänzen können.`
            : `Der kleinste gemeinsame Nenner ist ${kgn}; erweitere mit den Faktoren ${joinUnd(terms.map((t) => `${kgn / t.d}`))}.`,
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
