// M06-ALG-02: Termumformungen und Termäquivalenz (Jahrgangsstufe 6, P2.2.4 Teil A).
// LehrplanPLUS Realschule 6, Lernbereich 5 „Terme und Gleichungen“:
// „zeigen die Äquivalenz von Termen durch geeignete Termwertberechnungen und einfache
// Umformungen mithilfe der Rechengesetze“.
//
// Stufe 1: gleichartige Summanden zusammenfassen; Kommutativ- und Assoziativgesetz;
//          einfache äquivalente Terme erkennen.
// Stufe 2: einfaches Ausmultiplizieren und Ausklammern; Distributivgesetz;
//          Summanden nach einfacher Umformung zusammenfassen.
// Stufe 3: einfache Rechengesetze kombinieren; Termäquivalenz untersuchen;
//          geeignete Gegenbeispiele auswählen; fehlerhafte Umformungen erkennen;
//          strukturelle Zusammenhänge zwischen Termen untersuchen.
//
// Ausschließlich Single Choice mit vier Antwortmöglichkeiten und genau einer
// mathematisch richtigen Option. Die interne Termdarstellung ist die strukturierte
// Linearform aus linTerm.ts (Koeffizient und konstanter Anteil, exakt rational);
// es gibt keine allgemeine Algebraengine, kein eval und kein new Function.
// Termäquivalenz wird ausschließlich strukturell (Normalform) geprüft, nie über
// einzelne Termwerte; ein korrektes Gegenbeispiel widerlegt Äquivalenz.

import type {
  GeneratorDefinition,
  GeneratorRequest,
  Hint,
  MathTask,
  SolutionStep,
  TaskParamValue,
} from '../types';
import { fromInteger } from '../rational';
import { createRandom, type RandomSource } from '../random';
import { MINUS } from '../formatting';
import { buildTask, choiceSet, levelOrThrow, type ChoiceDraft } from './helpers';
import {
  katexKlammer,
  linEq,
  linFromIntegers,
  linKatex,
  linPlain,
  plainKlammer,
  type LinTerm,
} from './linTerm';

const GENERATOR_ID = 'M06-ALG-02';
const TOPIC_ID = 'RS-M6-LB5';

interface Alg2Draft {
  readonly variant: string;
  readonly params: Record<string, TaskParamValue | readonly TaskParamValue[]>;
  readonly prompt: string;
  readonly promptFormula: string | null;
  readonly hint1: Hint;
  readonly hint2: Hint;
  readonly solution: readonly SolutionStep[];
  readonly drafts: readonly ChoiceDraft[];
}

/** Option als Term: Anzeigetext und KaTeX-Formel sind derselbe Term. */
function termOption(term: LinTerm, correct: boolean): ChoiceDraft {
  return { text: linPlain(term), formula: linKatex(term), correct };
}

/** Option als Gleichung (Behauptung „gilt für alle x“ oder Einzelvergleich). */
function gleichungOption(text: string, formula: string, correct: boolean): ChoiceDraft {
  return { text, formula, correct };
}

/**
 * Wählt drei Ablenker aus einer Kandidatenliste: strukturell verschieden vom Ziel
 * und untereinander (keine äquivalenten Doppelantworten). Begrenzte Kandidatenliste,
 * keine Zufallsschleife; ist die Liste unzureichend, liegt ein Konfigurationsfehler vor.
 */
function ablenkerWaehlen(rand: RandomSource, ziel: LinTerm, kandidaten: readonly LinTerm[]): readonly LinTerm[] {
  const gewaehlt: LinTerm[] = [];
  for (const k of kandidaten) {
    if (gewaehlt.length >= 3) {
      break;
    }
    if (linEq(k, ziel)) {
      continue;
    }
    if (gewaehlt.some((g) => linEq(g, k))) {
      continue;
    }
    gewaehlt.push(k);
  }
  if (gewaehlt.length < 3) {
    throw new Error('Nicht genügend strukturell verschiedene Ablenker.');
  }
  // Reihenfolge der Kandidaten mischen, damit bevorzugte Positionen nicht systematisch sind.
  for (let i = gewaehlt.length - 1; i > 0; i--) {
    const j = rand.int(0, i);
    const a = gewaehlt[i] as LinTerm;
    gewaehlt[i] = gewaehlt[j] as LinTerm;
    gewaehlt[j] = a;
  }
  return gewaehlt;
}

// ---------------------------------------------------------------------------
// Stufe 1
// ---------------------------------------------------------------------------

function zusammenfassen(rand: RandomSource): Alg2Draft {
  const a1 = rand.int(2, 9);
  const a2 = rand.int(2, 9);
  const summe = a1 + a2;
  const ziel = linFromIntegers(summe, 0);
  const kandidaten = [
    linFromIntegers(a1 * a2, 0),
    linFromIntegers(summe, 1),
    linFromIntegers(Math.abs(a1 - a2), 0),
    linFromIntegers(0, summe),
    linFromIntegers(a1 + a2 + 1, 0),
  ];
  const ablenker = ablenkerWaehlen(rand, ziel, kandidaten);
  const prompt = 'Welcher Term ist gleich dem gegebenen Term? Fasse zusammen.';
  const drafts = [termOption(ziel, true), ...ablenker.map((t) => termOption(t, false))];
  return {
    variant: 'zusammenfassen',
    params: {
      art: 'zusammenfassen',
      a1,
      a2,
      zielA: summe,
      zielB: 0,
      optionen: drafts.map((d) => d.text),
    },
    prompt,
    promptFormula: `${a1}x + ${a2}x`,
    hint1: {
      text: 'Gleichartige Summanden (zwei Vielfache von x) fasst du zusammen, indem du ihre Koeffizienten addierst und die Variable beibehältst.',
      formula: null,
    },
    hint2: {
      text: `Addiere die Koeffizienten ${a1} und ${a2}; die Variable x bleibt erhalten.`,
      formula: null,
    },
    solution: [
      { text: 'Die Faktoren vor x werden addiert (Distributivgesetz rückwärts):', formula: `${a1}x + ${a2}x = (${a1} + ${a2}) \\cdot x` },
      { text: 'Summe der Koeffizienten berechnen:', formula: `(${a1} + ${a2}) \\cdot x = ${summe} \\cdot x` },
      { text: 'Ergebnis:', formula: `${a1}x + ${a2}x = ${summe}x` },
    ],
    drafts,
  };
}

function kommutativAssoziativ(rand: RandomSource): Alg2Draft {
  const k = rand.int(2, 9);
  const m = rand.int(2, 9);
  const richtige: readonly { text: string; formula: string; name: string }[] = [
    { text: `x + ${k} = ${k} + x gilt für alle Zahlen x.`, formula: `x + ${k} = ${k} + x`, name: 'kommutativ-addition' },
    { text: `${k} \u00b7 x = x \u00b7 ${k} gilt für alle Zahlen x.`, formula: `${k} \\cdot x = x \\cdot ${k}`, name: 'kommutativ-multiplikation' },
    { text: `(x + ${k}) + ${m} = x + (${k} + ${m}) gilt für alle Zahlen x.`, formula: `(x + ${k}) + ${m} = x + (${k} + ${m})`, name: 'assoziativ-addition' },
  ];
  const falsche: readonly { text: string; formula: string }[] = [
    { text: `x ${MINUS} ${k} = ${k} ${MINUS} x gilt für alle Zahlen x.`, formula: `x - ${k} = ${k} - x` },
    { text: `${k} + x = ${k} ${MINUS} x gilt für alle Zahlen x.`, formula: `${k} + x = ${k} - x` },
    { text: `${k} \u00b7 x = x + ${k} gilt für alle Zahlen x.`, formula: `${k} \\cdot x = x + ${k}` },
  ];
  const richtig = rand.pick(richtige);
  const drafts: ChoiceDraft[] = [
    gleichungOption(richtig.text, richtig.formula, true),
    ...falsche.map((f) => gleichungOption(f.text, f.formula, false)),
  ];
  return {
    variant: `rechengesetze-${richtig.name}`,
    params: { art: 'rechengesetze', gesetz: richtig.name, k, m, optionen: drafts.map((d) => d.text) },
    prompt: 'Welche Aussage über Rechengesetze gilt für alle Zahlen x?',
    promptFormula: null,
    hint1: {
      text: 'Vertauschen ist bei der Addition und bei der Multiplikation erlaubt, bei der Subtraktion nicht. Das Assoziativgesetz erlaubt bei Summen das Setzen von Klammern.',
      formula: null,
    },
    hint2: {
      text: 'Prüfe jede Aussage mit einer eingesetzten Zahl deiner Wahl; ein einziges Gegenbeispiel genügt, um eine Aussage zu widerlegen.',
      formula: null,
    },
    solution: [
      { text: `Die richtige Aussage ist das ${gesetzName(richtig.name)}:`, formula: richtig.formula },
      { text: 'Kontrolle mit einem Zahlenbeispiel (x = 1):', formula: richtigeGleichungKontrolle(richtig.formula) },
      { text: 'Ein einzelnes Beispiel beweist kein Gesetz, aber ein Gegenbeispiel widerlegt eine falsche Aussage, z. B. x \u2212 k = k \u2212 x mit x = 1.', formula: null },
    ],
    drafts,
  };
}

function gesetzName(name: string): string {
  if (name === 'kommutativ-addition') return 'Kommutativgesetz der Addition';
  if (name === 'kommutativ-multiplikation') return 'Kommutativgesetz der Multiplikation';
  return 'Assoziativgesetz der Addition';
}

/** Kontrollformel mit x = 1 für die Musterlösung (nur für wahre Gesetze sinnvoll). */
function richtigeGleichungKontrolle(formula: string): string {
  const links = formula.split(' = ')[0] ?? '';
  const rechts = formula.split(' = ')[1] ?? formula;
  return `${links.replace(/x/g, '1')} = ${rechts.replace(/x/g, '1')}`;
}

function aequivalenzEinfach(rand: RandomSource): Alg2Draft {
  const a = rand.int(2, 9);
  const b = rand.int(2, 9);
  const ziel = linFromIntegers(a, b);
  const kandidaten = [
    linFromIntegers(b, a),
    linFromIntegers(a + b, 0),
    linFromIntegers(a, -b),
    linFromIntegers(a + b, 1),
    linFromIntegers(a * b, 0),
  ];
  const ablenker = ablenkerWaehlen(rand, ziel, kandidaten);
  const prompt = 'Welcher der Terme ist zu dem gegebenen Term \u00e4quivalent?';
  const promptFormula = `${b} + ${a}x`;
  const ablenkerBeispiel = ablenker[0] ?? linFromIntegers(b, a);
  const drafts = [termOption(ziel, true), ...ablenker.map((t) => termOption(t, false))];
  return {
    variant: 'aequivalenz-einfach',
    params: {
      art: 'aequivalenz-einfach',
      a,
      b,
      zielA: a,
      zielB: b,
      optionen: drafts.map((d) => d.text),
    },
    prompt,
    promptFormula,
    hint1: {
      text: 'Zwei Terme sind \u00e4quivalent, wenn sie sich durch Umformen (z. B. Vertauschen von Summanden) ineinander \u00fcberf\u00fchren lassen. Pr\u00fcfe Koeffizient und konstanten Summanden.',
      formula: null,
    },
    hint2: {
      text: 'Additionen d\u00fcrfen vertauscht werden; die Zahl vor x und die Zahl ohne x d\u00fcrfen aber nicht den Platz tauschen.',
      formula: null,
    },
    solution: [
      { text: 'Beim Vertauschen der Summanden gilt das Kommutativgesetz der Addition:', formula: `${b} + ${a}x = ${a}x + ${b}` },
      { text: 'Koeffizient und konstanter Summand bleiben unver\u00e4ndert; nur die Reihenfolge \u00e4ndert sich.', formula: null },
      { text: `Ablenker wie ${linPlain(ablenkerBeispiel)} haben eine andere Bedeutung: Ein einziges eingesetztes x (z. B. x = 0) gen\u00fcgt als Gegenbeispiel.`, formula: null },
    ],
    drafts,
  };
}

// ---------------------------------------------------------------------------
// Stufe 2
// ---------------------------------------------------------------------------

function ausmultiplizieren(rand: RandomSource): Alg2Draft {
  const k = rand.int(2, 5);
  const c = rand.int(2, 6);
  const ziel = linFromIntegers(k, k * c);
  const kandidaten = [
    linFromIntegers(k, c),
    linFromIntegers(k + c, 0),
    linFromIntegers(k * c, 0),
    linFromIntegers(1, k * c),
    linFromIntegers(k, k * c + 1),
    linFromIntegers(k + 1, k * c),
  ];
  const ablenker = ablenkerWaehlen(rand, ziel, kandidaten);
  const prompt = 'Multipliziere aus. Welcher Term ist gleich dem gegebenen Term?';
  const drafts = [termOption(ziel, true), ...ablenker.map((t) => termOption(t, false))];
  return {
    variant: 'ausmultiplizieren',
    params: { art: 'ausmultiplizieren', k, c, zielA: k, zielB: k * c, optionen: drafts.map((d) => d.text) },
    prompt,
    promptFormula: katexKlammer(k, c),
    hint1: {
      text: 'Beim Ausmultiplizieren verteilst du den Faktor vor der Klammer auf jeden Summanden in der Klammer (Distributivgesetz).',
      formula: null,
    },
    hint2: {
      text: `Berechne ${k} · x und ${k} · ${c} getrennt und fasse danach zusammen.`,
      formula: null,
    },
    solution: [
      { text: 'Faktor auf beide Summanden verteilen:', formula: `${katexKlammer(k, c)} = ${k} \\cdot x + ${k} \\cdot ${c}` },
      { text: 'Beide Produkte berechnen:', formula: `${k} \\cdot x = ${k}x,\\; ${k} \\cdot ${c} = ${k * c}` },
      { text: 'Zusammenfassen:', formula: `${katexKlammer(k, c)} = ${linKatex(ziel)}` },
    ],
    drafts,
  };
}

function ausklammern(rand: RandomSource): Alg2Draft {
  const k = rand.int(2, 5);
  const c = rand.int(2, 6);
  const ziel = linFromIntegers(k, k * c);
  const prompt = 'Hebe den gemeinsamen Faktor aus. Welcher ausgeklammerte Term ist gleich dem gegebenen Term?';
  const promptFormula = linKatex(ziel);
  const kandidaten: readonly { text: string; formula: string; term: LinTerm }[] = [
    { text: plainKlammer(k, -c), formula: katexKlammer(k, -c), term: linFromIntegers(k, -(k * c)) },
    { text: plainKlammer(k, k * c), formula: katexKlammer(k, k * c), term: linFromIntegers(k, k * k * c) },
    { text: plainKlammer(k * c, 1), formula: katexKlammer(k * c, 1), term: linFromIntegers(k * c, k * c) },
    { text: plainKlammer(k, c + 1), formula: katexKlammer(k, c + 1), term: linFromIntegers(k, k * (c + 1)) },
  ];
  const ablenker: { text: string; formula: string; term: LinTerm }[] = [];
  for (const kandidat of kandidaten) {
    if (ablenker.length >= 3) {
      break;
    }
    if (linEq(kandidat.term, ziel)) {
      continue;
    }
    if (ablenker.some((a) => linEq(a.term, kandidat.term))) {
      continue;
    }
    ablenker.push(kandidat);
  }
  if (ablenker.length < 3) {
    throw new Error('Nicht gen\u00fcgend strukturell verschiedene Ablenker (ausklammern).');
  }
  for (let i = ablenker.length - 1; i > 0; i--) {
    const j = rand.int(0, i);
    const a = ablenker[i] as { text: string; formula: string; term: LinTerm };
    ablenker[i] = ablenker[j] as { text: string; formula: string; term: LinTerm };
    ablenker[j] = a;
  }
  const drafts: ChoiceDraft[] = [
    { text: plainKlammer(k, c), formula: katexKlammer(k, c), correct: true },
    ...ablenker.map((a) => gleichungOption(a.text, a.formula, false)),
  ];
  return {
    variant: 'ausklammern',
    params: { art: 'ausklammern', k, c, zielA: k, zielB: k * c, optionen: drafts.map((d) => d.text) },
    prompt,
    promptFormula,
    hint1: {
      text: 'Beim Ausklammern suchst du einen gemeinsamen Faktor beider Summanden und multiplizierst ihn mit der Summe der restlichen Faktoren.',
      formula: null,
    },
    hint2: {
      text: `Beide Summanden sind durch ${k} teilbar: der Koeffizient ${k} von x und der Summand ${k * c}. Schreibe ${k} vor die Klammer.`,
      formula: null,
    },
    solution: [
      { text: `Beide Summanden als Vielfache von ${k} schreiben:`, formula: `${linKatex(ziel)} = ${k} \\cdot x + ${k} \\cdot ${c}` },
      { text: 'Gemeinsamen Faktor vor die Klammer ziehen:', formula: `${k} \\cdot x + ${k} \\cdot ${c} = ${katexKlammer(k, c)}` },
      { text: 'Probe durch Ausmultiplizieren:', formula: `${katexKlammer(k, c)} = ${linKatex(ziel)}` },
    ],
    drafts,
  };
}

function summandenUmformen(rand: RandomSource): Alg2Draft {
  const a1 = rand.int(2, 6);
  // Kandidatenliste statt Zufallsschleife: a2 nie null, nie gleich a1, nie a1*a2 = a1+a2.
  const a2 = rand.pick([1, 2, 3, 4, 5, 6].filter((k) => k !== a1 && a1 * k !== a1 + k));
  const b1 = rand.int(2, 9);
  const b2 = rand.int(1, 9);
  const ziel = linFromIntegers(a1 + a2, b1 - b2);
  const kandidaten = [
    linFromIntegers(a1 + a2, b1 + b2),
    linFromIntegers(a1 * a2, b1 - b2),
    linFromIntegers(a1 - a2, b1 - b2),
    linFromIntegers(a1 + a2, b2 - b1),
    linFromIntegers(a1 + a2 + 1, b1 - b2),
  ];
  const ablenker = ablenkerWaehlen(rand, ziel, kandidaten);
  const prompt = 'Fasse zuerst zusammen. Welcher Term ist gleich dem gegebenen Term?';
  // Koeffizient 1 wird schulüblich nicht geschrieben: „x“ statt „1x“.
  const a2x = a2 === 1 ? 'x' : `${a2}x`;
  const promptFormula = `${a1}x + ${b1} + ${a2x} - ${b2}`;
  const drafts = [termOption(ziel, true), ...ablenker.map((t) => termOption(t, false))];
  return {
    variant: 'summanden-umformen',
    params: { art: 'summanden-umformen', a1, b1, a2, b2, zielA: a1 + a2, zielB: b1 - b2, optionen: drafts.map((d) => d.text) },
    prompt,
    promptFormula,
    hint1: {
      text: 'Fasse zuerst die x-Summanden zusammen, danach die Zahlen. Achte beim Subtrahieren auf das Vorzeichen.',
      formula: null,
    },
    hint2: {
      text: `Die Koeffizienten ${a1} und ${a2} werden addiert; von ${b1} wird ${b2} subtrahiert.`,
      formula: null,
    },
    solution: [
      { text: 'x-Summanden zusammenfassen:', formula: `${a1}x + ${a2x} = ${a1 + a2}x` },
      { text: 'Zahlen zusammenfassen:', formula: `${b1} - ${b2} = ${b1 - b2}` },
      { text: 'Ergebnis:', formula: `${promptFormula} = ${linKatex(ziel)}` },
    ],
    drafts,
  };
}

// ---------------------------------------------------------------------------
// Stufe 3
// ---------------------------------------------------------------------------

function rechengesetzeKombinieren(rand: RandomSource): Alg2Draft {
  const k = rand.int(2, 5);
  const c = rand.int(2, 6);
  let b = 0;
  while (b === 0) {
    b = rand.int(-6, 6);
  }
  const ziel = linFromIntegers(k, k * c + b);
  const kandidaten = [
    linFromIntegers(k, c + b),
    linFromIntegers(k + c, b),
    linFromIntegers(k, -(k * c + b)),
    linFromIntegers(k, k * c + b + 1),
    linFromIntegers(k + 1, k * c + b),
  ];
  const ablenker = ablenkerWaehlen(rand, ziel, kandidaten);
  const op = b < 0 ? '-' : '+';
  const prompt = 'Forme den Term mit dem Distributivgesetz um. Welcher Term ist gleich dem gegebenen Term?';
  const promptFormula = `${katexKlammer(k, c)} ${op} ${Math.abs(b)}`;
  const drafts = [termOption(ziel, true), ...ablenker.map((t) => termOption(t, false))];
  return {
    variant: 'rechengesetze-kombinieren',
    params: { art: 'rechengesetze-kombinieren', k, c, b, zielA: k, zielB: k * c + b, optionen: drafts.map((d) => d.text) },
    prompt,
    promptFormula,
    hint1: {
      text: 'Multipliziere zuerst die Klammer aus; addiere oder subtrahiere erst danach die Zahl außerhalb.',
      formula: null,
    },
    hint2: {
      text: `Berechne ${k} · ${c} = ${k * c}; danach ${k * c} ${op} ${Math.abs(b)}.`,
      formula: null,
    },
    solution: [
      { text: 'Klammer ausmultiplizieren:', formula: `${katexKlammer(k, c)} = ${k}x + ${k * c}` },
      { text: 'Zahl außerhalb der Klammer anfügen:', formula: `${k}x + ${k * c} ${op} ${Math.abs(b)} = ${k}x + ${k * c + b}` },
      { text: 'Ergebnis:', formula: `${promptFormula} = ${linKatex(ziel)}` },
    ],
    drafts,
  };
}

interface GegenbeispielAussage {
  readonly x: number;
  readonly w1: number;
  readonly w2: number;
  /** Behauptung der Option: Termwerte gleich (true) oder verschieden (false). */
  readonly gleich: boolean;
  /** Nur die wahre Behauptung „verschieden“ mit richtigen Termwerten ist ein Gegenbeispiel. */
  readonly korrekt: boolean;
}

function gegenbeispielText(a: GegenbeispielAussage, klar: (z: number) => string): string {
  return `F\u00fcr x = ${klar(a.x)} sind die Termwerte ${a.gleich ? 'gleich' : 'verschieden'}: T\u2081(${klar(a.x)}) = ${klar(a.w1)} und T\u2082(${klar(a.x)}) = ${klar(a.w2)}.`;
}

function gegenbeispielFormel(a: GegenbeispielAussage): string {
  return `T_1(${a.x}) = ${a.w1},\\; T_2(${a.x}) = ${a.w2},\\; ${a.w1} ${a.gleich ? '=' : '\\neq'} ${a.w2}`;
}

function gegenbeispiel(rand: RandomSource): Alg2Draft {
  // Gegenbeispielaufgabe: zwei verschiedene lineare Terme haben h\u00f6chstens eine
  // Belegung mit gleichem Termwert. Konstruktion \u00fcber den ganzzahligen Schnitt
  // xGleich; die zweite Belegung xAnders ist verschieden und liefert verschiedene Werte.
  const a1 = rand.int(2, 5);
  const a2 = rand.pick([2, 3, 4, 5].filter((k) => k !== a1));
  const xGleich = rand.int(-3, 6);
  const wertGleich = rand.int(-9, 15);
  const b1 = wertGleich - a1 * xGleich;
  const b2 = wertGleich - a2 * xGleich;
  const xAnders = rand.pick([-4, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].filter((k) => k !== xGleich));
  const t1 = linFromIntegers(a1, b1);
  const t2 = linFromIntegers(a2, b2);
  const w1 = a1 * xAnders + b1;
  const w2 = a2 * xAnders + b2;
  const klar = (z: number): string => (z < 0 ? `\u2212${Math.abs(z)}` : String(z));
  const prompt =
    'Untersuche, ob die beiden Terme \u00e4quivalent sind. Welche Aussage beschreibt ein g\u00fcltiges Gegenbeispiel mit einer konkreten Belegung?';
  const promptFormula = `T_1(x) = ${linKatex(t1)},\\; T_2(x) = ${linKatex(t2)}`;
  // Jede Option ist eine strukturierte Aussage; Klartext und KaTeX-Formel werden
  // aus denselben Feldern erzeugt (K02: keine Widersprüche zwischen den Darstellungen).
  const aussagen: readonly GegenbeispielAussage[] = [
    { x: xGleich, w1: wertGleich, w2: wertGleich, gleich: true, korrekt: false },
    { x: xAnders, w1, w2, gleich: false, korrekt: true },
    { x: xGleich, w1: wertGleich, w2: wertGleich, gleich: false, korrekt: false },
    { x: xAnders, w1, w2, gleich: true, korrekt: false },
  ];
  const drafts: ChoiceDraft[] = aussagen.map((aussage) =>
    gleichungOption(gegenbeispielText(aussage, klar), gegenbeispielFormel(aussage), aussage.korrekt),
  );
  return {
    variant: 'gegenbeispiel',
    params: {
      art: 'gegenbeispiel',
      a1,
      b1,
      a2,
      b2,
      xGleich,
      xAnders,
      wertGleich,
      optionen: drafts.map((d) => d.text),
    },
    prompt,
    promptFormula,
    hint1: {
      text: 'Zwei verschiedene lineare Terme k\u00f6nnen h\u00f6chstens an einer Stelle gleiche Termwerte haben. Werte beide Terme an den angebotenen Stellen aus und vergleiche die Termwerte.',
      formula: null,
    },
    hint2: {
      text: 'Setze die jeweilige Zahl f\u00fcr x in beide Terme ein und berechne beide Termwerte getrennt; ein einziger abweichender Termwert gen\u00fcgt als Gegenbeispiel.',
      formula: null,
    },
    solution: [
      {
        text: `Beide Terme an der Stelle x = ${klar(xGleich)} auswerten (gleiche Termwerte):`,
        formula: `T_1(${xGleich}) = ${wertGleich},\\; T_2(${xGleich}) = ${wertGleich}`,
      },
      {
        text: `Beide Terme an der Stelle x = ${klar(xAnders)} auswerten (ungleiche Termwerte):`,
        formula: `T_1(${xAnders}) = ${w1},\\; T_2(${xAnders}) = ${w2}`,
      },
      {
        text: `F\u00fcr x = ${klar(xAnders)} sind die Termwerte verschieden (${klar(w1)} \u2260 ${klar(w2)}); das ist das Gegenbeispiel, das die \u00c4quivalenz widerlegt.`,
        formula: null,
      },
    ],
    drafts,
  };
}

function fehlerErkennen(rand: RandomSource): Alg2Draft {
  const k = rand.int(2, 5);
  const c = rand.int(2, 6);
  const prompt = 'Ein Schüler behauptet die folgende Umformung. Welche Aussage ist richtig?';
  const promptFormula = `${katexKlammer(k, c)} = ${k}x + ${c}`;
  const drafts: ChoiceDraft[] = [
    gleichungOption(
      `Die Behauptung ist falsch; richtig ist ${linPlain(linFromIntegers(k, k * c))}.`,
      `${katexKlammer(k, c)} = ${linKatex(linFromIntegers(k, k * c))}`,
      true,
    ),
    gleichungOption(
      'Die Behauptung ist richtig.',
      `${katexKlammer(k, c)} = ${k}x + ${c}`,
      false,
    ),
    gleichungOption(
      `Richtig wäre ${linPlain(linFromIntegers(k + c, 0))}.`,
      `${katexKlammer(k, c)} = ${linKatex(linFromIntegers(k + c, 0))}`,
      false,
    ),
    gleichungOption(
      `Richtig wäre ${linPlain(linFromIntegers(1, k * c))}.`,
      `${katexKlammer(k, c)} = ${linKatex(linFromIntegers(1, k * c))}`,
      false,
    ),
  ];
  return {
    variant: 'fehler-erkennen',
    params: { art: 'fehler-erkennen', k, c, optionen: drafts.map((d) => d.text) },
    prompt,
    promptFormula,
    hint1: {
      text: 'Beim Ausmultiplizieren muss der Faktor vor der Klammer mit jedem Summanden in der Klammer multipliziert werden.',
      formula: null,
    },
    hint2: {
      text: `Prüfe mit einem Zahlenbeispiel, z. B. x = 1: Links steht ${k} · (1 + ${c}), rechts behauptet der Schüler ${k} + ${c}.`,
      formula: null,
    },
    solution: [
      { text: 'Richtig ausmultiplizieren:', formula: `${katexKlammer(k, c)} = ${k} \\cdot x + ${k} \\cdot ${c}` },
      { text: 'Produkte berechnen:', formula: `${katexKlammer(k, c)} = ${linKatex(linFromIntegers(k, k * c))}` },
      { text: `Der Schüler hat den Faktor ${k} nur mit x multipliziert, nicht mit ${c}. Ein Gegenbeispiel (x = 1) zeigt den Fehler.`, formula: null },
    ],
    drafts,
  };
}

// ---------------------------------------------------------------------------
// Generator
// ---------------------------------------------------------------------------

function level1(request: GeneratorRequest): Alg2Draft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  const art = rand.int(0, 2);
  if (art === 0) return zusammenfassen(rand);
  if (art === 1) return kommutativAssoziativ(rand);
  return aequivalenzEinfach(rand);
}

function level2(request: GeneratorRequest): Alg2Draft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const art = rand.int(0, 2);
  if (art === 0) return ausmultiplizieren(rand);
  if (art === 1) return ausklammern(rand);
  return summandenUmformen(rand);
}

function level3(request: GeneratorRequest): Alg2Draft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const art = rand.int(0, 2);
  if (art === 0) return rechengesetzeKombinieren(rand);
  if (art === 1) return gegenbeispiel(rand);
  return fehlerErkennen(rand);
}

function generate(request: GeneratorRequest): MathTask {
  const level = levelOrThrow(request.level);
  const draft = level === 1 ? level1(request) : level === 2 ? level2(request) : level3(request);
  const rand = createRandom(`${GENERATOR_ID}|Auswahl|L${level}|${request.seed}`);
  const gewaehlt = choiceSet(draft.drafts, rand);
  return buildTask({
    generatorId: GENERATOR_ID,
    topicId: TOPIC_ID,
    grade: 6,
    request,
    variant: draft.variant,
    params: draft.params,
    prompt: draft.prompt,
    promptFormula: draft.promptFormula,
    figure: null,
    answerType: 'single_choice',
    expected: fromInteger(gewaehlt.expectedIndex),
    requiredForm: 'any',
    targetDenominator: null,
    choices: gewaehlt.choices,
    expectedChoiceId: gewaehlt.expectedChoiceId,
    hint1: draft.hint1,
    hint2: draft.hint2,
    solution: draft.solution,
  });
}

export const alg02: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: TOPIC_ID,
  grade: 6,
  generate,
};
