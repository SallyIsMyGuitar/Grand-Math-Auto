// M06-FRAC-03: Multiplikation und Division von Brüchen (Jahrgangsstufe 6, MS-5, M-E14).
// LehrplanPLUS Realschule 6, Lernbereich 1 (Rationale Zahlen); Grundwissen GW6-06/GW6-07
// (Grundlegende Inhalte 6, S. 4). Spezifikation: docs/mathe/MISSIONEN_ZAHLENHEIM.md Abschnitt 6.5.
//
// Generatorgrenzen (für alle Niveaus, Varianten und Fallbacks):
// - nur positive Brüche und natürliche Zahlen; keine gemischten Zahlen (AF18 offen);
// - Operandennenner 2 bis 12, kein Operand mit Zähler = Nenner, natürliche Faktoren/Divisoren 2 bis 12;
// - Ergebnis positiv, vollständig gekürzt, Zähler und Nenner höchstens 200 (ohne Taschenrechner, E-07);
// - Niveau 3: kleinster gemeinsamer Nenner beim Addieren/Subtrahieren höchstens 120, Zwischenergebnisse positiv.
// Niveau 1: Bruch · natürliche Zahl, Bruch · Bruch. Niveau 2: Division durch Bruch bzw. natürliche Zahl,
// Multiplikation mit Vorkürzen, Anteil vom Anteil im Sachkontext. Niveau 3 (vernetzend): Punkt vor Strich
// und Klammern mit Brüchen.

import type { GeneratorDefinition, GeneratorRequest, MathTask, Rational, SolutionStep } from '../types';
import { add, div, gcd, lcm, makeRational, mul, sub } from '../rational';
import { fractionKatex, fractionKatexRaw, katexInteger } from '../formatting';
import { createRandom, type RandomSource } from '../random';
import { buildTask, simplifySteps } from './helpers';

const GENERATOR_ID = 'M06-FRAC-03';
const TOPIC_ID = 'RS-M6-LB1';
const MAX_COMMON_DENOMINATOR = 120;
const MAX_RESULT_TERM = 200;

/** Varianten je Niveau (Reihenfolge = Auswahlindex). */
export const FRAC03_VARIANTS = {
  1: ['bruch-mal-zahl', 'bruch-mal-bruch'],
  2: ['division-bruch', 'division-zahl', 'vorkuerzen', 'anteil-vom-anteil'],
  3: ['punkt-vor-strich', 'klammer-produkt', 'klammer-quotient'],
} as const;

interface Fr {
  readonly n: number;
  readonly d: number;
}

const tex = (f: Fr): string => (f.d === 1 ? `${f.n}` : fractionKatexRaw(f.n, f.d));
const plain = (f: Fr): string => (f.d === 1 ? `${f.n}` : `${f.n}/${f.d}`);
const rat = (f: Fr): Rational => makeRational(f.n, f.d);
const resultTex = (r: Rational): string => (r.d === 1 ? katexInteger(r.n) : fractionKatex(r));
const asFr = (r: Rational): Fr => ({ n: r.n, d: r.d });

/** Gekürzter echter oder unechter Bruch mit Nenner 2..maxD, Zähler 1..2d ohne n = d. */
function operand(rand: RandomSource, maxD: number, proper: boolean): Fr {
  for (;;) {
    const d = rand.int(2, maxD);
    let n: number;
    if (proper) n = rand.int(1, d - 1);
    else {
      const m = rand.int(1, 2 * d - 1);
      n = m >= d ? m + 1 : m;
    }
    if (gcd(n, d) === 1) return { n, d };
  }
}

/** Klartext eines Bruchs für Texte (Hinweise, Lösungstexte). */
const txt = (f: Fr): string => (f.d === 1 ? `${f.n}` : `${f.n}/${f.d}`);

function inBounds(r: Rational): boolean {
  return r.n > 0 && r.n <= MAX_RESULT_TERM && r.d <= MAX_RESULT_TERM;
}

/** Schritte „Zähler mal Zähler, Nenner mal Nenner“ mit anschließendem Kürzen. */
function productSteps(a: Fr, b: Fr, zahlVorne = false): SolutionStep[] {
  const n = a.n * b.n;
  const d = a.d * b.d;
  return [
    {
      text: b.d === 1 ? `Zähler mit ${b.n} multiplizieren, der Nenner bleibt:` : `Zähler mal Zähler, Nenner mal Nenner:`,
      formula: `${zahlVorne ? `${tex(b)} \\cdot ${tex(a)}` : `${tex(a)} \\cdot ${tex(b)}`} = ${fractionKatexRaw(n, d)}`,
    },
    ...simplifySteps(n, d),
  ];
}

/** Gleichnamig machen und addieren/subtrahieren (Niveau 3). */
function sumSteps(a: Fr, op: '+' | '-', b: Fr): { steps: SolutionStep[]; value: Rational } {
  const k = lcm(a.d, b.d);
  const ea = a.n * (k / a.d);
  const eb = b.n * (k / b.d);
  const n = op === '+' ? ea + eb : ea - eb;
  const value = makeRational(n, k);
  const same = a.d === b.d;
  const chain = same
    ? `${tex(a)} ${op} ${tex(b)} = ${fractionKatexRaw(n, k)}`
    : `${tex(a)} ${op} ${tex(b)} = ${fractionKatexRaw(ea, k)} ${op} ${fractionKatexRaw(eb, k)} = ${fractionKatexRaw(n, k)}`;
  return {
    steps: [
      {
        text: same
          ? `Die Brüche sind gleichnamig; ${op === '+' ? 'addiere' : 'subtrahiere'} die Zähler:`
          : `Gleichnamig machen (kleinster gemeinsamer Nenner ${k}) und ${op === '+' ? 'addieren' : 'subtrahieren'}:`,
        formula: chain,
      },
      ...simplifySteps(n, k),
    ],
    value,
  };
}

interface Built {
  variant: string;
  ausdruck: string;
  operanden: Fr[];
  prompt: string;
  promptFormula: string;
  expressionTex: string | null;
  result: Rational;
  hint1: string;
  hint2: string;
  steps: SolutionStep[];
}

const PROMPT = 'Berechne und kürze das Ergebnis vollständig.';

function bruchMalZahl(rand: RandomSource): Built {
  for (;;) {
    const a = operand(rand, 12, true);
    const k = rand.int(2, 12);
    const result = mul(rat(a), makeRational(k, 1));
    if (!inBounds(result)) continue;
    const zahlVorne = rand.bool();
    const expr = zahlVorne ? `${k} \\cdot ${tex(a)}` : `${tex(a)} \\cdot ${k}`;
    return {
      variant: 'bruch-mal-zahl',
      ausdruck: zahlVorne ? `${k} * ${plain(a)}` : `${plain(a)} * ${k}`,
      operanden: [a, { n: k, d: 1 }],
      prompt: PROMPT,
      promptFormula: `${expr} = \\;?`,
      expressionTex: expr,
      result,
      hint1: 'Einen Bruch multiplizierst du mit einer natürlichen Zahl, indem du den Zähler mit der Zahl multiplizierst. Der Nenner bleibt gleich.',
      hint2: `Rechne ${a.n} · ${k} für den Zähler; der Nenner bleibt ${a.d}. Kürze danach vollständig.`,
      steps: productSteps(a, { n: k, d: 1 }, zahlVorne),
    };
  }
}

function bruchMalBruch(rand: RandomSource): Built {
  for (;;) {
    const a = operand(rand, 10, true);
    const b = operand(rand, 10, true);
    const result = mul(rat(a), rat(b));
    if (!inBounds(result)) continue;
    const expr = `${tex(a)} \\cdot ${tex(b)}`;
    return {
      variant: 'bruch-mal-bruch',
      ausdruck: `${plain(a)} * ${plain(b)}`,
      operanden: [a, b],
      prompt: PROMPT,
      promptFormula: `${expr} = \\;?`,
      expressionTex: expr,
      result,
      hint1: 'Zwei Brüche multiplizierst du, indem du Zähler mal Zähler und Nenner mal Nenner rechnest.',
      hint2: `Zähler: ${a.n} · ${b.n}, Nenner: ${a.d} · ${b.d}. Kürze danach vollständig.`,
      steps: productSteps(a, b),
    };
  }
}

function divisionBruch(rand: RandomSource): Built {
  for (;;) {
    const a = operand(rand, 10, false);
    const b = operand(rand, 10, true);
    const result = div(rat(a), rat(b));
    if (!inBounds(result)) continue;
    const kehrwert: Fr = { n: b.d, d: b.n };
    const expr = `${tex(a)} : ${tex(b)}`;
    return {
      variant: 'division-bruch',
      ausdruck: `${plain(a)} : ${plain(b)}`,
      operanden: [a, b],
      prompt: PROMPT,
      promptFormula: `${expr} = \\;?`,
      expressionTex: expr,
      result,
      hint1: 'Durch einen Bruch dividierst du, indem du mit seinem Kehrwert multiplizierst. Den Kehrwert erhältst du durch Vertauschen von Zähler und Nenner.',
      hint2: `Der Kehrwert von ${b.n}/${b.d} ist ${b.d}/${b.n}. Multipliziere ${a.n}/${a.d} damit.`,
      steps: [
        { text: `Mit dem Kehrwert von ${txt(b)} multiplizieren:`, formula: `${expr} = ${tex(a)} \\cdot ${fractionKatexRaw(kehrwert.n, kehrwert.d)}` },
        {
          text: 'Zähler mal Zähler, Nenner mal Nenner:',
          formula: `${tex(a)} \\cdot ${fractionKatexRaw(kehrwert.n, kehrwert.d)} = ${fractionKatexRaw(a.n * kehrwert.n, a.d * kehrwert.d)}`,
        },
        ...simplifySteps(a.n * kehrwert.n, a.d * kehrwert.d),
      ],
    };
  }
}

function divisionZahl(rand: RandomSource): Built {
  for (;;) {
    const a = operand(rand, 12, false);
    const k = rand.int(2, 9);
    const result = div(rat(a), makeRational(k, 1));
    if (!inBounds(result)) continue;
    const expr = `${tex(a)} : ${k}`;
    return {
      variant: 'division-zahl',
      ausdruck: `${plain(a)} : ${k}`,
      operanden: [a, { n: k, d: 1 }],
      prompt: PROMPT,
      promptFormula: `${expr} = \\;?`,
      expressionTex: expr,
      result,
      hint1: 'Durch eine natürliche Zahl dividierst du, indem du mit ihrem Kehrwert multiplizierst, also den Nenner mit der Zahl multiplizierst.',
      hint2: `Der Kehrwert von ${k} ist 1/${k}. Der Zähler bleibt ${a.n}, der Nenner wird ${a.d} · ${k}.`,
      steps: [
        { text: `Mit dem Kehrwert von ${k} multiplizieren:`, formula: `${expr} = ${tex(a)} \\cdot ${fractionKatexRaw(1, k)}` },
        {
          text: 'Zähler mal Zähler, Nenner mal Nenner:',
          formula: `${tex(a)} \\cdot ${fractionKatexRaw(1, k)} = ${fractionKatexRaw(a.n, a.d * k)}`,
        },
        ...simplifySteps(a.n, a.d * k),
      ],
    };
  }
}

/** Fallback Vorkürzen: 4/9 · 3/8 = 1/3 · 1/2 = 1/6. */
export const FRAC03_VORKUERZEN_FALLBACK = { a: { n: 4, d: 9 }, b: { n: 3, d: 8 } } as const;

function vorkuerzen(rand: RandomSource): Built {
  let a: Fr = FRAC03_VORKUERZEN_FALLBACK.a;
  let b: Fr = FRAC03_VORKUERZEN_FALLBACK.b;
  for (let attempt = 0; attempt < 200; attempt++) {
    // a = (p·g1)/(s·g2), b = (r·g2)/(q·g1): g1 kürzt a-Zähler mit b-Nenner, g2 b-Zähler mit a-Nenner.
    const g1 = rand.int(2, 6);
    const g2 = rand.int(2, 6);
    const p = rand.int(1, 5);
    const q = rand.int(1, 5);
    const r = rand.int(1, 5);
    const s = rand.int(1, 5);
    if (q === 1 || s === 1) continue; // keine Faktoren, die zu ganzen Zahlen werden
    if (gcd(p, s) !== 1 || gcd(r, q) !== 1 || gcd(p, q) !== 1 || gcd(r, s) !== 1) continue;
    const ca: Fr = { n: p * g1, d: s * g2 };
    const cb: Fr = { n: r * g2, d: q * g1 };
    if (ca.n === ca.d || cb.n === cb.d || ca.d > 12 || cb.d > 12 || ca.n > 2 * ca.d || cb.n > 2 * cb.d) continue;
    if (gcd(ca.n, ca.d) !== 1 || gcd(cb.n, cb.d) !== 1) continue; // Operanden selbst gekürzt
    if (p * r === s * q) continue; // Ergebnis 1 vermeiden
    a = ca;
    b = cb;
    break;
  }
  const g1 = gcd(a.n, b.d);
  const g2 = gcd(b.n, a.d);
  const ka: Fr = { n: a.n / g1, d: a.d / g2 };
  const kb: Fr = { n: b.n / g2, d: b.d / g1 };
  const result = mul(rat(a), rat(b));
  const expr = `${tex(a)} \\cdot ${tex(b)}`;
  const kuerzText = `${a.n} und ${b.d} durch ${g1}, ${b.n} und ${a.d} durch ${g2}`;
  return {
    variant: 'vorkuerzen',
    ausdruck: `${plain(a)} * ${plain(b)}`,
    operanden: [a, b],
    prompt: 'Berechne. Kürze vor dem Multiplizieren und gib das Ergebnis vollständig gekürzt an.',
    promptFormula: `${expr} = \\;?`,
    expressionTex: expr,
    result,
    hint1: 'Vor dem Multiplizieren darfst du jeden Zähler mit jedem Nenner kürzen, auch über Kreuz. So bleiben die Zahlen klein.',
    hint2: `Kürze über Kreuz: ${kuerzText}.`,
    steps: [
      { text: `Über Kreuz kürzen: ${kuerzText}.`, formula: `${expr} = ${tex(ka)} \\cdot ${tex(kb)}` },
      {
        text: 'Zähler mal Zähler, Nenner mal Nenner:',
        formula: `${tex(ka)} \\cdot ${tex(kb)} = ${fractionKatexRaw(ka.n * kb.n, ka.d * kb.d)}`,
      },
      ...simplifySteps(ka.n * kb.n, ka.d * kb.d),
    ],
  };
}

interface AnteilKontext {
  readonly satz1: (a: string) => string;
  readonly satz2: (b: string) => string;
  readonly frage: string;
  readonly antwort: (r: string) => string;
}

const ANTEIL_KONTEXTE: readonly AnteilKontext[] = [
  {
    satz1: (a) => `In der Klasse 7b fahren ${a} der Schülerinnen und Schüler mit dem Fahrrad zur Schule.`,
    satz2: (b) => `Davon tragen ${b} einen Fahrradhelm.`,
    frage: 'Welcher Anteil der ganzen Klasse fährt mit dem Fahrrad und trägt einen Helm?',
    antwort: (r) => `${r} der Klasse fahren mit dem Fahrrad und tragen einen Helm.`,
  },
  {
    satz1: (a) => `Im Schulgarten sind ${a} der Fläche mit Gemüse bepflanzt.`,
    satz2: (b) => `Davon sind ${b} Karottenbeete.`,
    frage: 'Welcher Anteil der ganzen Gartenfläche sind Karottenbeete?',
    antwort: (r) => `${r} der Gartenfläche sind Karottenbeete.`,
  },
  {
    satz1: (a) => `In der Schulbücherei sind ${a} der Bücher Romane.`,
    satz2: (b) => `Davon sind ${b} Abenteuerromane.`,
    frage: 'Welcher Anteil aller Bücher sind Abenteuerromane?',
    antwort: (r) => `${r} aller Bücher sind Abenteuerromane.`,
  },
  {
    satz1: (a) => `Ein Blech Kuchen wird beim Schulfest angeboten; ${a} des Blechs werden am Vormittag verkauft.`,
    satz2: (b) => `Davon kaufen Lehrkräfte ${b}.`,
    frage: 'Welchen Anteil des ganzen Blechs kaufen Lehrkräfte am Vormittag?',
    antwort: (r) => `Lehrkräfte kaufen am Vormittag ${r} des ganzen Blechs.`,
  },
];

function anteilVomAnteil(rand: RandomSource): Built {
  const k = rand.pick(ANTEIL_KONTEXTE);
  for (;;) {
    const a = operand(rand, 10, true);
    const b = operand(rand, 10, true);
    const result = mul(rat(a), rat(b));
    if (!inBounds(result)) continue;
    const anteil = (f: Fr): string => `${f.n}/${f.d}`;
    return {
      variant: 'anteil-vom-anteil',
      ausdruck: `${plain(a)} * ${plain(b)}`,
      operanden: [a, b],
      prompt: `${k.satz1(anteil(a))} ${k.satz2(anteil(b))} ${k.frage} Gib den Anteil als vollständig gekürzten Bruch an.`,
      promptFormula: `\\text{Anteil: } ${tex(a)} \\qquad \\text{davon: } ${tex(b)}`,
      expressionTex: null,
      result,
      hint1: '„Davon“ bedeutet: Du suchst einen Anteil von einem Anteil. Dazu multiplizierst du die beiden Brüche.',
      hint2: `Rechne ${anteil(b)} von ${anteil(a)}, also ${anteil(b)} · ${anteil(a)}.`,
      steps: [
        { text: `${anteil(b)} von ${anteil(a)} bedeutet multiplizieren:`, formula: `${tex(b)} \\cdot ${tex(a)} = ${fractionKatexRaw(b.n * a.n, b.d * a.d)}` },
        ...simplifySteps(a.n * b.n, a.d * b.d),
        { text: `Antwort: ${k.antwort(result.d === 1 ? `${result.n}` : `${result.n}/${result.d}`)}`, formula: null },
      ],
    };
  }
}

function punktVorStrich(rand: RandomSource): Built {
  for (;;) {
    const a = operand(rand, 10, false);
    const b = operand(rand, 10, true);
    const c = operand(rand, 10, true);
    const geteilt = rand.bool();
    const op: '+' | '-' = rand.bool() ? '+' : '-';
    const inner = geteilt ? div(rat(b), rat(c)) : mul(rat(b), rat(c));
    const result = op === '+' ? add(rat(a), inner) : sub(rat(a), inner);
    if (!inBounds(result) || !inBounds(inner) || lcm(a.d, inner.d) > MAX_COMMON_DENOMINATOR) continue;
    const punkt = geteilt ? ':' : '\\cdot';
    const expr = `${tex(a)} ${op} ${tex(b)} ${punkt} ${tex(c)}`;
    const punktSteps: SolutionStep[] = geteilt
      ? [
          { text: `Punkt vor Strich: zuerst dividieren, also mit dem Kehrwert von ${txt(c)} multiplizieren:`, formula: `${tex(b)} : ${tex(c)} = ${tex(b)} \\cdot ${fractionKatexRaw(c.d, c.n)} = ${fractionKatexRaw(b.n * c.d, b.d * c.n)}` },
          ...simplifySteps(b.n * c.d, b.d * c.n),
        ]
      : [
          { text: 'Punkt vor Strich: zuerst multiplizieren.', formula: null },
          ...productSteps(b, c),
        ];
    const sum = sumSteps(a, op, asFr(inner));
    return {
      variant: 'punkt-vor-strich',
      ausdruck: `${plain(a)} ${op} ${plain(b)} ${geteilt ? ':' : '*'} ${plain(c)}`,
      operanden: [a, b, c],
      prompt: PROMPT,
      promptFormula: `${expr} = \\;?`,
      expressionTex: expr,
      result,
      hint1: 'Punkt vor Strich: Berechne zuerst das Produkt bzw. den Quotienten, dann die Summe bzw. Differenz.',
      hint2: `Berechne zuerst ${b.n}/${b.d} ${geteilt ? ':' : '·'} ${c.n}/${c.d}. ${op === '+' ? 'Addiere' : 'Subtrahiere'} das Ergebnis danach ${op === '+' ? 'zu' : 'von'} ${a.n}/${a.d}.`,
      steps: [...punktSteps, ...sum.steps],
    };
  }
}

function klammer(rand: RandomSource, geteilt: boolean): Built {
  for (;;) {
    const a = operand(rand, 10, false);
    const b = operand(rand, 10, true);
    const c = operand(rand, 10, !geteilt);
    const op: '+' | '-' = rand.bool() ? '+' : '-';
    if (lcm(a.d, b.d) > MAX_COMMON_DENOMINATOR) continue;
    const s = op === '+' ? add(rat(a), rat(b)) : sub(rat(a), rat(b));
    if (!inBounds(s)) continue;
    const result = geteilt ? div(s, rat(c)) : mul(s, rat(c));
    if (!inBounds(result)) continue;
    const punkt = geteilt ? ':' : '\\cdot';
    const expr = `\\left(${tex(a)} ${op} ${tex(b)}\\right) ${punkt} ${tex(c)}`;
    const sum = sumSteps(a, op, b);
    const sf = asFr(s);
    const rest: SolutionStep[] = geteilt
      ? [
          { text: `Durch ${txt(c)} dividieren, also mit dem Kehrwert multiplizieren:`, formula: `${tex(sf)} : ${tex(c)} = ${tex(sf)} \\cdot ${fractionKatexRaw(c.d, c.n)} = ${fractionKatexRaw(sf.n * c.d, sf.d * c.n)}` },
          ...simplifySteps(sf.n * c.d, sf.d * c.n),
        ]
      : productSteps(sf, c);
    return {
      variant: geteilt ? 'klammer-quotient' : 'klammer-produkt',
      ausdruck: `(${plain(a)} ${op} ${plain(b)}) ${geteilt ? ':' : '*'} ${plain(c)}`,
      operanden: [a, b, c],
      prompt: PROMPT,
      promptFormula: `${expr} = \\;?`,
      expressionTex: expr,
      result,
      hint1: 'Klammern zuerst: Berechne die Klammer, dann ' + (geteilt ? 'dividiere durch den Bruch (Kehrwert).' : 'multipliziere mit dem Bruch.'),
      hint2: `In der Klammer musst du die Brüche gleichnamig machen. ${geteilt ? `Teile danach durch ${c.n}/${c.d}.` : `Multipliziere danach mit ${c.n}/${c.d}.`}`,
      steps: [{ text: 'Klammer zuerst berechnen.', formula: null }, ...sum.steps, ...rest],
    };
  }
}

function generate(request: GeneratorRequest): MathTask {
  const level = request.level === 1 || request.level === 2 || request.level === 3 ? request.level : null;
  if (level === null) {
    throw new Error(`Ungültige Schwierigkeitsstufe: ${request.level}`);
  }
  const rand = createRandom(`${GENERATOR_ID}|L${level}|${request.seed}`);
  const variants = FRAC03_VARIANTS[level];
  const variant = variants[rand.int(0, variants.length - 1)] as string;
  let b: Built;
  switch (variant) {
    case 'bruch-mal-zahl': b = bruchMalZahl(rand); break;
    case 'bruch-mal-bruch': b = bruchMalBruch(rand); break;
    case 'division-bruch': b = divisionBruch(rand); break;
    case 'division-zahl': b = divisionZahl(rand); break;
    case 'vorkuerzen': b = vorkuerzen(rand); break;
    case 'anteil-vom-anteil': b = anteilVomAnteil(rand); break;
    case 'punkt-vor-strich': b = punktVorStrich(rand); break;
    case 'klammer-produkt': b = klammer(rand, false); break;
    default: b = klammer(rand, true); break;
  }
  const steps: SolutionStep[] = [...b.steps];
  if (b.expressionTex !== null) {
    steps.push({ text: 'Ergebnis:', formula: `${b.expressionTex} = ${resultTex(b.result)}` });
  }
  return buildTask({
    generatorId: GENERATOR_ID,
    topicId: TOPIC_ID,
    grade: 6,
    request,
    variant: b.variant,
    params: {
      ausdruck: b.ausdruck,
      operanden: b.operanden.map((f) => makeRational(f.n, f.d)),
    },
    prompt: b.prompt,
    promptFormula: b.promptFormula,
    answerType: 'fraction',
    expected: b.result,
    requiredForm: 'fraction_reduced',
    targetDenominator: null,
    hint1: { text: b.hint1, formula: null },
    hint2: { text: b.hint2, formula: null },
    solution: steps,
  });
}

export const frac03: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: TOPIC_ID,
  grade: 6,
  generate,
};
