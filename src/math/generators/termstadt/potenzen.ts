// Herr Ziffer in Termstadt: Potenzwerte (M07-POT-01, GW7-01 bis 03) und Potenzgesetze (M07-POT-02, GW7-04 bis 06).
//
// POT-01  Niveau 1: Potenzwert mit negativer Basis; Vorzeichen; Exponent null.
//         Niveau 2: −aⁿ ohne Klammer; negativer Exponent; nicht definierter Term 0⁰.
//         Niveau 3: negativer Exponent mit Bruch oder negativer Zahl als Basis; Summe aus Potenzen (vernetzend).
// POT-02  Niveau 1: gleiche Basis multiplizieren, dividieren.
//         Niveau 2: Potenz potenzieren; gleicher Exponent; negative Exponenten.
//         Niveau 3: Gesetze kombinieren; geschickt rechnen; Potenz eines Produkts mit Variable.

import { LB7, bruchK, eine, kl, koeff, m07, optionen, pot, r, satz, schritt, tip, waehle } from './helpers';
import type { ZwDraft } from './helpers';
import type { GeneratorRequest } from '../../types';
import type { RandomSource } from '../../random';

const mal = (basis: number, n: number): string => Array.from({ length: n }, () => kl(basis)).join(' \\cdot ');

/** Basis und Exponent mit überschaubarem Potenzwert (höchstens 1000). */
function basisHoch(rand: RandomSource, exponenten: readonly number[]): [number, number] {
  for (;;) {
    const b = rand.pick([2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const n = rand.pick(exponenten);
    if (b ** n <= 1000) return [b, n];
  }
}

function negativeBasis(rand: RandomSource): ZwDraft {
  const [b, n] = basisHoch(rand, [2, 3, 4, 5]);
  const wert = (-b) ** n;
  return {
    variant: 'negative-basis',
    params: { basis: -b, n },
    prompt: 'Berechne den Potenzwert.',
    promptFormula: pot(-b, n),
    antwort: { art: 'zahl', wert },
    hint1: tip('Der Exponent gibt an, wie oft die Basis als Faktor vorkommt. Die Klammer gehört zur Basis.'),
    hint2: tip(`Der Exponent ${n} ist ${n % 2 === 0 ? 'gerade: Der Potenzwert ist positiv.' : 'ungerade: Der Potenzwert ist negativ.'}`),
    solution: [schritt('Als Produkt schreiben:', `${pot(-b, n)} = ${mal(-b, n)}`), schritt(`${n} negative Faktoren, also ist das Ergebnis ${n % 2 === 0 ? 'positiv' : 'negativ'}:`, `${pot(-b, n)} = ${wert}`)],
  };
}

function vorzeichen(rand: RandomSource): ZwDraft {
  const negativ = rand.bool();
  const gerade = waehle(rand, [2, 4, 6, 8, 10, 12], 3);
  const ungerade = waehle(rand, [3, 5, 7, 9, 11, 13], 3);
  const b = waehle(rand, [2, 3, 4, 5, 6, 7, 8, 9], 4);
  const [ziel, rest] = negativ
    ? [pot(-b[0]!, ungerade[0]!), [pot(-b[1]!, gerade[0]!), pot(-b[2]!, gerade[1]!), pot(b[3]!, ungerade[1]!)]]
    : [pot(-b[0]!, gerade[0]!), [pot(-b[1]!, ungerade[0]!), pot(-b[2]!, ungerade[1]!), pot(-b[3]!, ungerade[2]!)]];
  return {
    variant: 'vorzeichen',
    params: { negativ, optionen: [ziel, ...rest] },
    prompt: `Entscheide ohne zu rechnen: Welche Potenz hat einen ${negativ ? 'negativen' : 'positiven'} Potenzwert?`,
    antwort: { art: 'auswahl', optionen: optionen(ziel, rest, { richtig: ziel, falsch: rest }) },
    hint1: tip('Achte auf das Vorzeichen der Basis und darauf, ob der Exponent gerade oder ungerade ist.'),
    hint2: tip('Negative Basis: Bei geradem Exponenten ist der Potenzwert positiv, bei ungeradem Exponenten negativ.'),
    solution: [satz('Je zwei negative Faktoren ergeben zusammen ein positives Produkt.'), schritt(`Der Potenzwert ist ${negativ ? 'negativ, denn die Basis ist negativ und der Exponent ungerade' : 'positiv, denn der Exponent ist gerade'}:`, ziel)],
  };
}

function exponentNull(rand: RandomSource): ZwDraft {
  const a = rand.pick([-1, 1]) * rand.int(2, 20);
  const b = rand.int(2, 20);
  const richtig = pot(a, 0);
  const falsch = [`0^{${b}}`, `-${b}^{0}`, pot(b, 1)];
  return {
    variant: 'exponent-null',
    params: { a, b },
    prompt: 'Wähle aus: Welcher Term hat den Wert 1?',
    antwort: { art: 'auswahl', optionen: optionen(richtig, falsch, { richtig, falsch }) },
    hint1: tip('Für jede Basis a ≠ 0 gilt:', 'a^{0} = 1'),
    hint2: tip('Ein Minuszeichen ohne Klammer gehört nicht zur Basis.'),
    solution: [schritt('Richtig:', `${richtig} = 1`), schritt('Die anderen Terme:', `0^{${b}} = 0,\\quad -${b}^{0} = -1,\\quad ${b}^{1} = ${b}`)],
  };
}

function ohneKlammer(rand: RandomSource): ZwDraft {
  const [b, n] = basisHoch(rand, [0, 2, 2, 3, 4, 4]);
  const wert = -(b ** n);
  return {
    variant: 'minus-ohne-klammer',
    params: { basis: b, n },
    prompt: 'Berechne. Achte darauf, was zur Basis gehört.',
    promptFormula: `-${b}^{${n}}`,
    antwort: { art: 'zahl', wert },
    hint1: tip('Es steht keine Klammer: Die Basis ist die positive Zahl, das Minuszeichen steht davor.'),
    hint2: tip('Berechne zuerst die Potenz und setze dann das Minuszeichen davor:', `-${b}^{${n}} = -\\left(${b}^{${n}}\\right)`),
    solution: [schritt('Zuerst die Potenz:', `${b}^{${n}} = ${b ** n}`), schritt('Dann das Vorzeichen:', `-${b}^{${n}} = ${wert}`), ...(n > 0 && n % 2 === 0 ? [schritt('Zum Vergleich mit Klammer:', `${pot(-b, n)} = ${b ** n}`)] : [])],
  };
}

function negativerExponent(rand: RandomSource): ZwDraft {
  const [b, n] = basisHoch(rand, [1, 2, 3, 4, 5]);
  return {
    variant: 'negativer-exponent',
    params: { basis: b, n: -n },
    prompt: 'Berechne den Potenzwert. Gib das Ergebnis als Bruch an.',
    promptFormula: pot(b, -n),
    antwort: { art: 'gekuerzt', wert: r(1, b ** n) },
    hint1: tip('Ein negativer Exponent bedeutet: Bilde den Kehrwert der Potenz mit positivem Exponenten.'),
    hint2: tip('Es gilt für a ≠ 0:', `a^{-${n}} = \\tfrac{1}{a^{${n}}}`),
    solution: [schritt('Kehrwert bilden:', `${pot(b, -n)} = \\tfrac{1}{${b}^{${n}}}`), schritt('Potenzwert berechnen:', `\\tfrac{1}{${b}^{${n}}} = \\tfrac{1}{${b ** n}}`)],
  };
}

function nichtDefiniert(rand: RandomSource): ZwDraft {
  const [a, b, c] = waehle(rand, [2, 3, 4, 5, 6, 7, 8, 9], 3) as [number, number, number];
  // Die Basis null lässt nur positive Exponenten zu: Auch 0 hoch −n ist nicht definiert (Division durch null).
  const n = rand.int(0, 2) === 0 ? 0 : rand.int(1, 12);
  const richtig = pot(0, n === 0 ? 0 : -n);
  const falsch = [`0^{${a}}`, pot(-b, 0), pot(c, -rand.int(1, 3))];
  return {
    variant: 'nicht-definiert',
    params: { n: n === 0 ? 0 : -n, falsch },
    prompt: 'Wähle aus: Welcher Term ist nicht definiert?',
    antwort: { art: 'auswahl', optionen: optionen(richtig, falsch, { richtig, falsch }) },
    hint1: tip('Die Regeln für den Exponenten null und für negative Exponenten gelten nur für eine Basis, die nicht null ist.'),
    hint2: tip('Suche die Terme mit der Basis 0. Dort muss der Exponent positiv sein.'),
    solution: [
      ...(n > 0 ? [satz(`Ein negativer Exponent bedeutet: Kehrwert bilden. Hier müsste man durch 0 dividieren. Das geht nicht.`)] : [satz('Für die Basis 0 ist der Exponent 0 nicht erlaubt.')]),
      schritt('Nicht definiert ist:', richtig), schritt('Die anderen Terme haben einen Wert:', `${falsch[0]} = 0,\\quad ${falsch[1]} = 1,\\quad ${falsch[2]} = \\tfrac{1}{${falsch[2]!.replace('-', '')}}`),
    ],
  };
}

function bruchNegativerExponent(rand: RandomSource): ZwDraft {
  const [p, q] = rand.pick([[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 2], [3, 5], [4, 5], [5, 4], [5, 3], [2, 7], [3, 10], [1, 10]] as const);
  const n = rand.pick([1, 2, 2, 3]);
  const basis = `\\left(\\tfrac{${p}}{${q}}\\right)`;
  return {
    variant: 'bruch-negativer-exponent',
    params: { p, q, n: -n },
    prompt: 'Berechne den Potenzwert. Gib das Ergebnis als vollständig gekürzten Bruch oder als ganze Zahl an.',
    promptFormula: `${basis}^{-${n}}`,
    antwort: { art: 'gekuerzt', wert: r(q ** n, p ** n) },
    hint1: tip('Negativer Exponent: Bilde den Kehrwert der Basis, dann wird der Exponent positiv.'),
    hint2: tip('Der Kehrwert der Basis ist:', bruchK(r(q, p))),
    solution: [
      schritt('Kehrwert der Basis bilden:', `${basis}^{-${n}} = ${p === 1 ? `${q}^{${n}}` : `\\left(\\tfrac{${q}}{${p}}\\right)^{${n}}`}`),
      schritt('Potenzwert berechnen:', p === 1 ? `${q}^{${n}} = ${q ** n}` : `\\tfrac{${q}^{${n}}}{${p}^{${n}}} = \\tfrac{${q ** n}}{${p ** n}}`),
    ],
  };
}

function negativNegativ(rand: RandomSource): ZwDraft {
  const [b, n] = basisHoch(rand, [1, 2, 3, 4, 5]);
  const w = (-b) ** n;
  return {
    variant: 'negative-basis-negativer-exponent',
    params: { basis: -b, n: -n },
    prompt: 'Berechne den Potenzwert. Gib das Ergebnis als Bruch an.',
    promptFormula: pot(-b, -n),
    antwort: { art: 'gekuerzt', wert: r(1, w) },
    hint1: tip('Schreibe zuerst als Kehrwert mit positivem Exponenten.', `\\tfrac{1}{${pot(-b, n)}}`),
    hint2: tip(`Im Nenner steht eine Potenz mit negativer Basis und ${n % 2 === 0 ? 'geradem' : 'ungeradem'} Exponenten. Bestimme ihr Vorzeichen.`),
    solution: [schritt('Kehrwert bilden:', `${pot(-b, -n)} = \\tfrac{1}{${pot(-b, n)}}`), schritt('Nenner berechnen:', `${pot(-b, n)} = ${w}`), schritt('Ergebnis:', `${pot(-b, -n)} = ${bruchK(r(1, w))}`)],
  };
}

function summe(rand: RandomSource): ZwDraft {
  const [b, n] = basisHoch(rand, [1, 2]);
  const a = rand.int(2, 15);
  const minus = rand.bool();
  const wert = minus ? r(b ** n - 1, b ** n) : r(b ** n + 1, b ** n);
  const op = minus ? '-' : '+';
  return {
    variant: 'summe-potenzen',
    params: { a, b, n: -n, minus },
    prompt: 'Berechne den Wert des Terms. Gib das Ergebnis als vollständig gekürzten Bruch an.',
    promptFormula: `${a}^{0} ${op} ${pot(b, -n)}`,
    antwort: { art: 'gekuerzt', wert },
    hint1: tip('Berechne zuerst beide Potenzen einzeln.'),
    hint2: tip('Die Potenzwerte sind:', `${a}^{0} = 1,\\quad ${pot(b, -n)} = \\tfrac{1}{${b ** n}}`),
    solution: [schritt('Potenzwerte einsetzen:', `1 ${op} \\tfrac{1}{${b ** n}}`), schritt('Gleichnamig machen und berechnen:', `\\tfrac{${b ** n}}{${b ** n}} ${op} \\tfrac{1}{${b ** n}} = ${bruchK(wert)}`)],
  };
}

// ---------------------------------------------------------------------------------------------------------------------

type Basis = number | string;
const irgendeineBasis = (rand: RandomSource): Basis => (rand.int(0, 2) > 0 ? rand.int(2, 12) : rand.pick(['a', 'b', 'y', 'z']));
const nenner = (b: Basis): string => (typeof b === 'string' ? ` (${b} ≠ 0)` : '');

function gleicheBasis(rand: RandomSource, variant: 'gleiche-basis' | 'gleiche-basis-negativ'): ZwDraft {
  const b = irgendeineBasis(rand);
  const durch = rand.bool();
  let m: number;
  let n: number;
  if (variant === 'gleiche-basis') {
    n = rand.int(2, 7);
    m = durch ? n + rand.int(2, 6) : rand.int(2, 7);
  } else {
    m = ohneHochEins(rand.int(-6, 6) || 3);
    n = -rand.int(1, 6);
    if (rand.bool() && m < 0) [m, n] = [-m, n];
    m = ohneHochEins(m);
  }
  const e = durch ? m - n : m + n;
  const op = durch ? ':' : '\\cdot';
  return {
    variant: `${variant}-${durch ? 'quotient' : 'produkt'}`,
    params: { basis: b, m, n, durch },
    prompt: `Schreibe als eine Potenz und gib die Hochzahl an${durch ? nenner(b) : variant === 'gleiche-basis' ? '' : nenner(b)}.`,
    promptFormula: `${pot(b, m)} ${op} ${pot(b, n)}`,
    antwort: { art: 'hochzahl', basis: String(b), wert: e },
    hint1: tip(`Die Basen sind gleich. Beim ${durch ? 'Dividieren' : 'Multiplizieren'} bleibt die Basis erhalten.`),
    hint2: tip(`Die Exponenten werden ${durch ? 'subtrahiert' : 'addiert'}:`, `a^{m} ${op} a^{n} = a^{m ${durch ? '-' : '+'} n}`),
    solution: [schritt(`Exponenten ${durch ? 'subtrahieren' : 'addieren'}:`, `${m} ${durch ? '-' : '+'} ${kl(n)} = ${e}`), schritt('Ergebnis:', `${pot(b, m)} ${op} ${pot(b, n)} = ${potErgebnis(b, e)}`)],
  };
}

/** Die Hochzahl 1 steht nicht in Aufgabentermen: b¹ wird schulüblich als b geschrieben. */
function ohneHochEins(m: number): number {
  return m === 1 ? 2 : m;
}

/** Ergebnis als Potenz; bei Hochzahl 1 zusätzlich die Kurzschreibweise „a¹ = a“. */
function potErgebnis(b: number | string, e: number): string {
  return e === 1 ? `${pot(b, 1)} = ${b}` : pot(b, e);
}

function potenzPotenzieren(rand: RandomSource): ZwDraft {
  const b = irgendeineBasis(rand);
  const m = rand.int(2, 6) * (rand.int(0, 3) === 0 ? -1 : 1);
  const n = rand.int(2, 6);
  return {
    variant: 'potenz-potenzieren',
    params: { basis: b, m, n },
    prompt: `Schreibe als eine Potenz und gib die Hochzahl an${m < 0 ? nenner(b) : ''}.`,
    promptFormula: `\\left(${pot(b, m)}\\right)^{${n}}`,
    antwort: { art: 'hochzahl', basis: String(b), wert: m * n },
    hint1: tip('Eine Potenz wird potenziert: Die Basis bleibt erhalten.'),
    hint2: tip('Die Exponenten werden multipliziert:', '\\left(a^{m}\\right)^{n} = a^{m \\cdot n}'),
    solution: [schritt('Exponenten multiplizieren:', `${m} \\cdot ${n} = ${m * n}`), schritt('Ergebnis:', `\\left(${pot(b, m)}\\right)^{${n}} = ${pot(b, m * n)}`)],
  };
}

function gleicherExponent(rand: RandomSource): ZwDraft {
  const n = rand.int(3, 9);
  const durch = rand.bool();
  const c = rand.int(2, 6);
  const d = rand.int(2, 6);
  const [x, y, basis] = durch ? [c * d, c, d] : [c, d === c ? d + 1 : d, c * (d === c ? d + 1 : d)];
  const op = durch ? ':' : '\\cdot';
  return {
    variant: 'gleicher-exponent',
    params: { x, y, n, durch },
    prompt: `Fasse zu einer Potenz mit dem Exponenten ${n} zusammen. Wie lautet die Basis?`,
    promptFormula: `${x}^{${n}} ${op} ${y}^{${n}} = \\square^{${n}}`,
    antwort: { art: 'zahl', wert: basis },
    hint1: tip('Die Exponenten sind gleich. Der Exponent bleibt erhalten.'),
    hint2: tip(`Die Basen werden ${durch ? 'dividiert' : 'multipliziert'}:`, `a^{n} ${op} b^{n} = (a ${op} b)^{n}`),
    solution: [schritt(`Basen ${durch ? 'dividieren' : 'multiplizieren'}:`, `${x} ${op} ${y} = ${basis}`), schritt('Ergebnis:', `${x}^{${n}} ${op} ${y}^{${n}} = ${basis}^{${n}}`)],
  };
}

function kombiniert(rand: RandomSource): ZwDraft {
  const b = irgendeineBasis(rand);
  const m = rand.int(2, 5);
  const n = rand.int(2, 4);
  const durch = rand.bool();
  const k = rand.int(2, 9);
  const e = durch ? m * n - k : m * n + k;
  const op = durch ? ':' : '\\cdot';
  return {
    variant: 'gesetze-kombinieren',
    params: { basis: b, m, n, k, durch },
    prompt: `Schreibe als eine Potenz und gib die Hochzahl an${durch ? nenner(b) : ''}.`,
    promptFormula: `\\left(${pot(b, m)}\\right)^{${n}} ${op} ${pot(b, k)}`,
    antwort: { art: 'hochzahl', basis: String(b), wert: e },
    hint1: tip('Wende zwei Potenzgesetze nacheinander an. Löse zuerst die Klammer auf.'),
    hint2: tip('Nach dem ersten Schritt steht da:', `${pot(b, m * n)} ${op} ${pot(b, k)}`),
    solution: [
      schritt('Potenz potenzieren, Exponenten multiplizieren:', `\\left(${pot(b, m)}\\right)^{${n}} = ${pot(b, m * n)}`),
      schritt(`Gleiche Basis, Exponenten ${durch ? 'subtrahieren' : 'addieren'}:`, `${pot(b, m * n)} ${op} ${pot(b, k)} = ${potErgebnis(b, e)}`),
    ],
  };
}

function geschickt(rand: RandomSource): ZwDraft {
  const durch = rand.bool();
  const [x, y, basis] = durch
    ? rand.pick([[50, 5, 10], [60, 6, 10], [70, 7, 10], [30, 3, 10], [80, 8, 10], [36, 18, 2], [45, 15, 3], [60, 12, 5], [75, 15, 5], [48, 16, 3]] as const)
    : rand.pick([[2, 5, 10], [5, 2, 10], [4, 25, 100], [20, 5, 100], [50, 2, 100]] as const);
  const n = basis === 100 ? rand.pick([2, 3]) : basis === 10 ? rand.int(3, 6) : rand.int(3, 4);
  const op = durch ? ':' : '\\cdot';
  return {
    variant: 'geschickt-rechnen',
    params: { x, y, n, durch },
    prompt: 'Berechne geschickt mit einem Potenzgesetz.',
    promptFormula: `${x}^{${n}} ${op} ${y}^{${n}}`,
    antwort: { art: 'zahl', wert: basis ** n },
    hint1: tip('Die Exponenten sind gleich. Fasse zuerst die Basen zusammen.'),
    hint2: tip('So wird der Term einfach:', `(${x} ${op} ${y})^{${n}}`),
    solution: [schritt('Gleicher Exponent, Basen zusammenfassen:', `${x}^{${n}} ${op} ${y}^{${n}} = (${x} ${op} ${y})^{${n}} = ${basis}^{${n}}`), schritt('Potenzwert:', `${basis}^{${n}} = ${basis ** n}`)],
  };
}

function produktPotenzieren(rand: RandomSource, request: GeneratorRequest): ZwDraft {
  const v = rand.pick(['a', 'b', 'y', 'z']);
  const n = rand.pick([2, 2, 3]);
  const k = n === 2 ? rand.int(3, 12) : rand.pick([2, 3, 4, 5, 10]);
  const f = (x: number, hoch: number): string => koeff(x, hoch === 1 ? v : `${v}^{${hoch}}`, request);
  const richtig = f(k ** n, n);
  const falsch = [f(k, n), f(k * n, n), f(k ** n, 1)];
  const term = `(${koeff(k, v, request)})^{${n}}`;
  return {
    variant: 'produkt-potenzieren',
    params: { k, n, variable: v },
    prompt: 'Wähle aus: Welcher Term ist gleichwertig?',
    promptFormula: term,
    antwort: { art: 'auswahl', optionen: optionen(richtig, falsch, { richtig, falsch }) },
    hint1: tip('Jeder Faktor in der Klammer wird potenziert, die Zahl und die Variable.'),
    hint2: tip('Es gilt:', '(a \\cdot b)^{n} = a^{n} \\cdot b^{n}'),
    solution: [schritt('Beide Faktoren potenzieren:', `${term} = ${k}^{${n}} \\cdot ${v}^{${n}}`), schritt('Zahl berechnen:', `${term} = ${richtig}`)],
  };
}

export const pot01 = m07('M07-POT-01', LB7.potenzen, [
  eine(negativeBasis, negativeBasis, vorzeichen, exponentNull),
  eine(ohneKlammer, negativerExponent, nichtDefiniert),
  eine(bruchNegativerExponent, negativNegativ, summe),
]);

export const pot02 = m07('M07-POT-02', LB7.potenzen, [
  (rand) => gleicheBasis(rand, 'gleiche-basis'),
  eine((rand) => gleicheBasis(rand, 'gleiche-basis-negativ'), potenzPotenzieren, gleicherExponent),
  eine(kombiniert, geschickt, produktPotenzieren),
]);
