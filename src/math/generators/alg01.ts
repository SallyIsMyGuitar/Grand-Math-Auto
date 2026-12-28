// M06-ALG-01: Terme und Termwerte (Jahrgangsstufe 6, P2.2.4 Teil A).
// LehrplanPLUS Realschule 6, Lernbereich 5 „Terme und Gleichungen“:
// „verwenden Terme mit Variablen, um Sachzusammenhänge zu strukturieren und zu
// abstrahieren … nutzen verschiedene Darstellungsformen (numerische und grafische
// Wertetabellen, Skizzen, Texte) … berechnen Termwerte durch Belegung der Variablen
// unter Berücksichtigung der Grundmenge“.
//
// Stufe 1: einfache Terme mit einer Variablen; Termwerte für natürliche und ganze
//          Zahlen; sprachliche Beschreibungen passenden Termen zuordnen.
// Stufe 2: Terme mit Klammern; negative Einsetzwerte; einfache rationale Zahlen und
//          Dezimalzahlen; Rechenreihenfolge und Sachkontexte.
// Stufe 3: fehlende Termwerte in Wertetabellen; Darstellungswechsel zwischen
//          Sachtext, Term und Tabelle; mehrere Rechenoperationen; einfache
//          geometrische und alltagsbezogene Zusammenhänge.
//
// Alle Termwerte werden exakt rational berechnet; negative Einsetzwerte erscheinen
// in Klartextketten geklammert. Wertetabellen folgen dem bestehenden Tabellenvertrag
// (TabelleFigure): genau eine gesuchte Zelle, keine doppelten Einsetzwerte.

import type {
  GeneratorDefinition,
  GeneratorRequest,
  Hint,
  MathTask,
  Rational,
  SolutionStep,
  TabelleFigure,
  TaskParamValue,
} from '../types';
import { add, fromInteger, isInteger, makeRational, mul } from '../rational';
import { MINUS } from '../formatting';
import { createRandom, type RandomSource } from '../random';
import {
  buildTask,
  choiceSet,
  levelOrThrow,
  plainInt,
  plainSigned,
  shuffle,
  type ChoiceDraft,
} from './helpers';
import { dezimal, linFromIntegers, linKatex, linEval, linPlain, type LinTerm } from './linTerm';
import { maszzahlText } from '../units';
import { geldText } from './groHelpers';

const GENERATOR_ID = 'M06-ALG-01';
const TOPIC_ID = 'RS-M6-LB5';

interface Alg1Draft {
  readonly variant: string;
  readonly params: Record<string, TaskParamValue | readonly TaskParamValue[]>;
  readonly prompt: string;
  readonly promptFormula: string | null;
  readonly figure?: TabelleFigure | null;
  readonly answerType: 'number';
  readonly expected: Rational;
  readonly hint1: Hint;
  readonly hint2: Hint;
  readonly solution: readonly SolutionStep[];
  /** Antwortmöglichkeiten (nur term-zuordnung), sonst null. */
  readonly drafts: readonly ChoiceDraft[] | null;
}

/** Formregel: ganze Ergebnisse verlangen eine ganze Zahl, Dezimalwerte „any“. */
function requiredForm(expected: Rational): 'integer' | 'any' {
  return isInteger(expected) ? 'integer' : 'any';
}

// ---------------------------------------------------------------------------
// Stufe 1
// ---------------------------------------------------------------------------

function termwertNatuerlich(rand: RandomSource): Alg1Draft {
  const a = rand.int(2, 9);
  const b = rand.int(2, 15);
  const x = rand.int(2, 9);
  const term = linFromIntegers(a, b);
  const wert = linEval(term, fromInteger(x));
  return {
    variant: 'termwert-natuerlich',
    params: { art: 'termwert', a, b, x },
    // Q07: Grundmenge sichtbar; der Einsetzwert liegt in G (MB-5).
    prompt: `Die Grundmenge ist G = ℕ (natürliche Zahlen). Setze x = ${plainInt(x)} ein und berechne den Termwert.`,
    promptFormula: `T(x) = ${linKatex(term)}`,
    answerType: 'number',
    expected: wert,
    hint1: {
      text: 'Setze für die Variable die gegebene Zahl ein. Danach gilt: Punktrechnung vor Strichrechnung.',
      formula: null,
    },
    hint2: {
      text: `Berechne zuerst das Produkt ${a} · ${x} und addiere danach ${b}.`,
      formula: null,
    },
    solution: [
      { text: 'Der Einsetzwert gehört zur Grundmenge (G = ℕ):', formula: `${x} \\in G` },
      { text: 'Für x die gegebene Zahl einsetzen und zuerst multiplizieren:', formula: `T(${x}) = ${a} \\cdot ${x} + ${b}` },
      { text: 'Produkt berechnen:', formula: `${a} \\cdot ${x} = ${a * x}` },
      { text: 'Summe bilden:', formula: `${a * x} + ${b} = ${maszzahlKatex(wert)}` },
    ],
    drafts: null,
  };
}

function termwertGanzzahl(rand: RandomSource): Alg1Draft {
  const a = rand.int(2, 6);
  let b = 0;
  while (b === 0) {
    b = rand.int(-9, 9);
  }
  const x = rand.int(-9, -1);
  const term = linFromIntegers(a, b);
  const wert = linEval(term, fromInteger(x));
  return {
    variant: 'termwert-ganzzahl',
    params: { art: 'termwert', a, b, x },
    prompt: `Die Grundmenge ist G = ℤ (ganze Zahlen). Setze x = ${plainInt(x)} ein und berechne den Termwert. Achte auf das Vorzeichen.`,
    promptFormula: `T(x) = ${linKatex(term)}`,
    answerType: 'number',
    expected: wert,
    hint1: {
      text: 'Setze die negative Zahl in Klammern ein. Das Produkt aus einer positiven und einer negativen Zahl ist negativ.',
      formula: null,
    },
    hint2: {
      text: `Berechne zuerst ${a} · (${plainInt(x)}); addiere danach ${plainInt(b)}.`,
      formula: null,
    },
    solution: [
      { text: 'Der Einsetzwert gehört zur Grundmenge (G = ℤ):', formula: `(${x}) \\in G` },
      { text: 'Negative Einsetzwerte in Klammern einsetzen:', formula: `T(${x}) = ${a} \\cdot (${x}) + ${katexSigned(b)}` },
      { text: 'Produkt mit Vorzeichenregel berechnen:', formula: `${a} \\cdot (${x}) = ${a * x}` },
      { text: 'Summe bilden:', formula: `${a * x} + ${katexSigned(b)} = ${maszzahlKatex(wert)}` },
    ],
    drafts: null,
  };
}

function katexSigned(n: number): string {
  return n < 0 ? `(${n})` : String(n);
}

function termZuordnung(rand: RandomSource): Alg1Draft {
  const a = rand.int(2, 9);
  let b = a;
  while (b === a) {
    b = rand.int(2, 9);
  }
  const richtig = linFromIntegers(a, b);
  const klammer = linFromIntegers(a, a * b);
  const minus = linFromIntegers(a, -b);
  const vertauscht = linFromIntegers(b, a);
  const beschreibungen: readonly [string, LinTerm][] = [
    [`Addiere zum ${a}-fachen von x die Zahl ${b}.`, richtig],
    [`Multipliziere die Summe aus x und ${b} mit ${a}.`, klammer],
    [`Subtrahiere vom ${a}-fachen von x die Zahl ${b}.`, minus],
    [`Addiere zum ${b}-fachen von x die Zahl ${a}.`, vertauscht],
  ];
  const [prompt, ziel] = beschreibungen[0] as [string, LinTerm];
  const drafts: ChoiceDraft[] = beschreibungen.map(([, term]) => ({
    text: linPlain(term),
    formula: linKatex(term),
    correct: term === ziel,
  }));
  return {
    variant: 'term-zuordnung',
    params: {
      art: 'term-zuordnung',
      a,
      b,
      optionen: beschreibungen.map(([, term]) => linPlain(term)),
    },
    prompt: `${prompt} Welcher Term passt zu dieser Beschreibung?`,
    promptFormula: null,
    answerType: 'number',
    expected: fromInteger(0),
    hint1: {
      text: `Übersetze Wort für Wort: „Das ${a}-fache von x“ ist ${a} · x. „Addieren“ heißt plus, „subtrahieren“ heißt minus.`,
      formula: null,
    },
    hint2: {
      text: `Prüfe bei jedem Term, was mit der Zahl ${b} passiert: Wird sie addiert, subtrahiert oder mit x multipliziert?`,
      formula: null,
    },
    solution: [
      { text: `„Das ${a}-fache von x“ bedeutet ${a} · x; „addiere die Zahl ${b}“ bedeutet + ${b}.`, formula: null },
      { text: 'Zusammen ergibt das den Term:', formula: `T(x) = ${linKatex(richtig)}` },
      { text: `Die anderen Terme beschreiben andere Rechnungen, z. B. ${linPlain(klammer)} (erst die Summe bilden, dann multiplizieren).`, formula: null },
    ],
    drafts,
  };
}

// ---------------------------------------------------------------------------
// Stufe 2
// ---------------------------------------------------------------------------

function termwertKlammer(rand: RandomSource): Alg1Draft {
  const f = rand.int(2, 5);
  let c = 0;
  while (c === 0) {
    c = rand.int(-6, 6);
  }
  let b = 0;
  while (b === 0) {
    b = rand.int(-6, 6);
  }
  const x = rand.int(-6, -1);
  const klammerWert = x + c;
  const produkt = f * klammerWert;
  const wert = fromInteger(produkt + b);
  const op = c < 0 ? '-' : '+';
  return {
    variant: 'termwert-klammer',
    params: { art: 'termwert-klammer', f, c, b, x },
    prompt: `Die Grundmenge ist G = ℤ (ganze Zahlen). Setze x = ${plainInt(x)} ein und berechne den Termwert. Beachte die Rechenreihenfolge.`,
    promptFormula: `T(x) = ${f} \\cdot (x ${op} ${Math.abs(c)}) + ${katexSigned(b)}`,
    answerType: 'number',
    expected: wert,
    hint1: {
      text: 'Klammern werden zuerst berechnet, danach wird multipliziert und zuletzt addiert bzw. subtrahiert.',
      formula: null,
    },
    hint2: {
      text: `Berechne zuerst die Klammer: (${plainInt(x)}) ${c < 0 ? MINUS : '+'} ${Math.abs(c)}.`,
      formula: null,
    },
    solution: [
      { text: 'Der Einsetzwert gehört zur Grundmenge (G = ℤ):', formula: `(${x}) \\in G` },
      { text: 'Einsetzen (negative Zahl in Klammern):', formula: `T(${x}) = ${f} \\cdot ((${x}) ${op} ${Math.abs(c)}) + ${katexSigned(b)}` },
      { text: 'Klammer zuerst berechnen:', formula: `(${x}) ${op} ${Math.abs(c)} = ${klammerWert}` },
      { text: 'Multiplizieren:', formula: `${f} \\cdot ${katexSigned(klammerWert)} = ${produkt}` },
      { text: 'Addieren bzw. subtrahieren:', formula: `${produkt} + ${katexSigned(b)} = ${maszzahlKatex(wert)}` },
    ],
    drafts: null,
  };
}

function termwertDezimal(rand: RandomSource): Alg1Draft {
  const halbe = 2 * rand.int(0, 5) + 1; // immer eine Dezimalzahl: 0,5; 1,5; … 5,5
  const a = dezimal(halbe);
  let b = 0;
  while (b === 0) {
    b = rand.int(-6, 6);
  }
  let x = 0;
  while (x === 0) {
    x = rand.int(-4, 4);
  }
  const wert = add(mul(a, fromInteger(x)), fromInteger(b));
  return {
    variant: 'termwert-dezimal',
    params: { art: 'termwert-dezimal', a: { n: a.n, d: a.d }, b, x },
    prompt: `Die Grundmenge ist G = ℤ (ganze Zahlen). Setze x = ${plainInt(x)} ein und berechne den Termwert.`,
    promptFormula: `T(x) = ${linKatex({ a, b: fromInteger(b) })}`,
    answerType: 'number',
    expected: wert,
    hint1: {
      text: 'Setze die Zahl ein und multipliziere zuerst. Bei Dezimalzahlen reicht es, mit dem Zehnfachen zu rechnen und das Komma anschließend richtig zu setzen.',
      formula: null,
    },
    hint2: {
      text: `Berechne ${maszzahlText(a)} · ${plainSigned(x)} und addiere danach ${plainInt(b)}.`,
      formula: null,
    },
    solution: [
      { text: 'Der Einsetzwert gehört zur Grundmenge (G = ℤ):', formula: `${einsetzung(x)} \\in G` },
      { text: 'Einsetzen:', formula: `T(${x}) = ${maszzahlKatex(a)} \\cdot ${einsetzung(x)} ${b < 0 ? '-' : '+'} ${Math.abs(b)}` },
      { text: 'Produkt berechnen:', formula: `${maszzahlKatex(a)} \\cdot ${einsetzung(x)} = ${maszzahlKatex(mul(a, fromInteger(x)))}` },
      { text: 'Addieren bzw. subtrahieren:', formula: `${maszzahlKatex(mul(a, fromInteger(x)))} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${maszzahlKatex(wert)}` },
    ],
    drafts: null,
  };
}

function maszzahlKatex(r: Rational): string {
  return maszzahlText(r).replace(',', '{,}').replace(/\u2212/g, '-');
}

/** KaTeX-Einsetzung: negative Werte in Klammern. */
function einsetzung(x: number): string {
  return x < 0 ? `(${x})` : String(x);
}

const SACHKONTEXTE: readonly { readonly name: string; readonly text: (a: string, b: number, n: number) => string; readonly frage: string; readonly einheit: string; readonly antwort: string; readonly je: string; readonly anzahl: string; readonly fest: readonly [number, number]; readonly preis: readonly [number, number] }[] = [
  {
    name: 'kino',
    text: (a, b, n) => `Eine Kinokarte kostet ${a} €. Dazu kommt einmalig eine Buchungsgebühr von ${b} € für die Bestellung von ${n} Karten.`,
    frage: 'Wie viel Euro kostet die Bestellung insgesamt?',
    einheit: 'Euro',
    antwort: 'Die Bestellung kostet insgesamt',
    je: 'je Karte',
    anzahl: 'Anzahl der Karten',
    fest: [2, 5],
    preis: [7, 12],
  },
  {
    name: 'schwimmbad',
    text: (a, b, n) => `Der Eintritt ins Schwimmbad kostet ${a} € pro Person. Eine Schulgruppe aus ${n} Personen zahlt zusätzlich einmalig ${b} € für die Benutzung der Umkleiden.`,
    frage: 'Wie viel Euro zahlt die Gruppe insgesamt?',
    einheit: 'Euro',
    antwort: 'Die Gruppe zahlt insgesamt',
    je: 'je Person',
    anzahl: 'Anzahl der Personen',
    fest: [5, 15],
    preis: [2, 6],
  },
  {
    name: 'fahrrad',
    text: (a, b, n) => `Im Fahrradverleih kostet jede Stunde ${a} €. Lena leiht ein Fahrrad für ${n} Stunden und zahlt zusätzlich einmalig ${b} € für einen Leihhelm.`,
    frage: 'Wie viel Euro zahlt sie insgesamt?',
    einheit: 'Euro',
    antwort: 'Sie zahlt insgesamt',
    je: 'je Stunde',
    anzahl: 'Anzahl der Stunden',
    fest: [2, 5],
    preis: [2, 6],
  },
];

const geldTex = (r: Rational): string => geldText(r).replace(',', '{,}');

function sachkontext(rand: RandomSource): Alg1Draft {
  const szenario = rand.pick(SACHKONTEXTE);
  // Stückpreis mit 50 ct: Dezimalzahl im Produkt, noch ohne Taschenrechner rechenbar (AN-E5).
  const a = makeRational(2 * rand.int(szenario.preis[0], szenario.preis[1]) + 1, 2);
  const b = rand.int(szenario.fest[0], szenario.fest[1]);
  const n = rand.int(3, 9);
  const produkt = mul(a, fromInteger(n));
  const wert = add(produkt, fromInteger(b));
  const aTex = geldTex(a);
  return {
    variant: `sachkontext-${szenario.name}`,
    params: { art: 'sachkontext', kontext: szenario.name, preisProStueck: a, grundpreis: b, anzahl: n, ziel: szenario.einheit },
    prompt: `${szenario.text(geldText(a), b, n)} ${szenario.frage}`,
    promptFormula: null,
    answerType: 'number',
    expected: wert,
    hint1: {
      text: `Beschreibe den Sachverhalt zuerst durch einen Term: Festbetrag plus Preis ${szenario.je} mal ${szenario.anzahl}.`,
      formula: null,
    },
    hint2: {
      text: `Der Term lautet ${b} + ${geldText(a)} · n mit n = ${n}. Berechne das Produkt zuerst.`,
      formula: null,
    },
    solution: [
      { text: `Term aufstellen (n: ${szenario.anzahl}, G = ℕ; hier n = ${n}, ${b} € Festbetrag, ${geldText(a)} € ${szenario.je}):`, formula: `K(n) = ${b} + ${aTex} \\cdot n` },
      { text: 'Produkt berechnen (Punkt vor Strich):', formula: `${aTex} \\cdot ${n} = ${geldTex(produkt)}` },
      { text: 'Festbetrag addieren:', formula: `${b} + ${geldTex(produkt)} = ${geldTex(wert)}` },
      { text: `Antwort: ${szenario.antwort} ${geldText(wert)} ${szenario.einheit}.`, formula: null },
    ],
    drafts: null,
  };
}

// ---------------------------------------------------------------------------
// Stufe 3
// ---------------------------------------------------------------------------

function wertetabelle(rand: RandomSource): Alg1Draft {
  const a = rand.int(2, 5);
  const b = rand.int(2, 12);
  const kandidaten = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], rand);
  const xWerte = kandidaten.slice(0, 4).sort((p, q) => p - q);
  const gesuchtIndex = rand.int(0, 3);
  const gesuchtX = xWerte[gesuchtIndex] as number;
  const term = linFromIntegers(a, b);
  const zeilen: string[][] = xWerte.map((x) => [String(x), maszzahlText(linEval(term, fromInteger(x)))]);
  zeilen[gesuchtIndex] = [String(gesuchtX), '?'];
  const figure: TabelleFigure = { kind: 'tabelle', spalten: ['x', 'T(x)'], zeilen };
  const wert = linEval(term, fromInteger(gesuchtX));
  return {
    variant: 'wertetabelle',
    params: { art: 'wertetabelle', a, b, xWerte, gesuchtX },
    prompt: 'Die Grundmenge ist G = ℕ₀ (natürliche Zahlen mit null). Die Wertetabelle gehört zu dem gegebenen Term. Berechne den fehlenden Termwert.',
    promptFormula: `T(x) = ${linKatex(term)}`,
    figure,
    answerType: 'number',
    expected: wert,
    hint1: {
      text: 'In jeder Zeile der Wertetabelle steht links der eingesetzte x-Wert und rechts der zugehörige Termwert.',
      formula: null,
    },
    hint2: {
      text: `Setze x = ${gesuchtX} in den Term ein und berechne Punkt vor Strich.`,
      formula: null,
    },
    solution: [
      { text: 'Allgemeiner Term (gilt f\u00fcr jede Belegung von x aus G = ℕ₀):', formula: `T(x) = ${linKatex(term)}` },
      { text: `Gesucht ist der konkrete Termwert an der Stelle x = ${gesuchtX}; einsetzen und multiplizieren:`, formula: `T(${gesuchtX}) = ${a} \\cdot ${gesuchtX} + ${b}` },
      { text: 'Produkt und Summe berechnen:', formula: `${a * gesuchtX} + ${b} = ${maszzahlKatex(wert)}` },
    ],
    drafts: null,
  };
}

function darstellungswechsel(rand: RandomSource): Alg1Draft {
  const grund = rand.int(2, 12);
  const pro = rand.int(2, 9);
  const kandidaten = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rand);
  const xWerte = kandidaten.slice(0, 4).sort((p, q) => p - q);
  const gesuchtIndex = rand.int(0, 3);
  const gesuchtX = xWerte[gesuchtIndex] as number;
  const zeilen: string[][] = xWerte.map((x) => [String(x), `${grund + pro * x} €`]);
  zeilen[gesuchtIndex] = [String(gesuchtX), '?'];
  const figure: TabelleFigure = { kind: 'tabelle', spalten: ['Anzahl', 'Kosten'], zeilen };
  const wert = fromInteger(grund + pro * gesuchtX);
  return {
    variant: 'darstellungswechsel',
    params: { art: 'darstellungswechsel', grundpreis: grund, preisProStueck: pro, xWerte, gesuchtX, ziel: 'Euro' },
    prompt: `Ein Anbieter berechnet eine Grundpauschale von ${grund} € und zusätzlich ${pro} € pro Artikel. Die Tabelle zeigt einige Werte. Berechne die fehlenden Kosten.`,
    promptFormula: null,
    figure,
    answerType: 'number',
    expected: wert,
    hint1: {
      text: 'Beschreibe den Zusammenhang zuerst als Term: Grundpauschale plus Preis pro Artikel mal Anzahl.',
      formula: null,
    },
    hint2: {
      text: `Der Term lautet K(n) = ${grund} + ${pro} · n. Setze n = ${gesuchtX} ein.`,
      formula: null,
    },
    solution: [
      { text: `Term aus dem Sachtext aufstellen (n: Anzahl der Artikel, G = ℕ):`, formula: `K(n) = ${grund} + ${pro} \\cdot n` },
      { text: 'Einsetzen:', formula: `K(${gesuchtX}) = ${grund} + ${pro} \\cdot ${gesuchtX}` },
      { text: 'Produkt berechnen und addieren:', formula: `${grund} + ${pro * gesuchtX} = ${maszzahlKatex(wert)}` },
      { text: `Antwort: Die Kosten betragen ${maszzahlText(wert)} €.`, formula: null },
    ],
    drafts: null,
  };
}

function termwertMehrfach(rand: RandomSource): Alg1Draft {
  const f = rand.int(2, 4);
  const c = rand.int(2, 5);
  const g = rand.int(2, 4);
  let b = 0;
  while (b === 0) {
    b = rand.int(-6, 6);
  }
  const x = rand.int(-6, -1);
  const klammerWert = x + c;
  const wert = fromInteger(f * klammerWert + g * x + b);
  const op = b < 0 ? '-' : '+';
  return {
    variant: 'termwert-mehrfach',
    params: { art: 'termwert-mehrfach', f, c, g, b, x },
    prompt: `Die Grundmenge ist G = ℤ (ganze Zahlen). Setze x = ${plainInt(x)} ein und berechne den Termwert. Beachte Klammer zuerst, dann Punkt vor Strich.`,
    promptFormula: `T(x) = ${f} \\cdot (x + ${c}) + ${g}x ${op} ${Math.abs(b)}`,
    answerType: 'number',
    expected: wert,
    hint1: {
      text: 'Berechne zuerst die Klammer, dann beide Produkte und fasse zuletzt alles zusammen.',
      formula: null,
    },
    hint2: {
      text: `Klammer: (${plainInt(x)}) + ${c}. Danach ${f} · (Klammerwert) und ${g} · (${plainInt(x)}).`,
      formula: null,
    },
    solution: [
      { text: 'Der Einsetzwert gehört zur Grundmenge (G = ℤ):', formula: `(${x}) \\in G` },
      { text: 'Einsetzen (negative Zahl in Klammern):', formula: `T(${x}) = ${f} \\cdot ((${x}) + ${c}) + ${g} \\cdot (${x}) ${op} ${Math.abs(b)}` },
      { text: 'Klammer berechnen:', formula: `(${x}) + ${c} = ${klammerWert}` },
      { text: 'Beide Produkte berechnen:', formula: `${f} \\cdot ${katexSigned(klammerWert)} = ${f * klammerWert},\\; ${g} \\cdot (${x}) = ${g * x}` },
      { text: 'Zusammenfassen:', formula: `${f * klammerWert} + ${katexSigned(g * x)} ${op} ${Math.abs(b)} = ${maszzahlKatex(wert)}` },
    ],
    drafts: null,
  };
}

function geometrieZusammenhang(rand: RandomSource): Alg1Draft {
  const c = rand.int(2, 6);
  const f = rand.int(2, 9);
  const x = rand.int(2, 9);
  const wert = fromInteger(2 * (x + c) + 2 * f);
  return {
    variant: 'geometrie-zusammenhang',
    params: { art: 'geometrie-zusammenhang', c, f, x, ziel: 'cm' },
    prompt: `Ein Rechteck ist (x + ${c}) cm lang und ${f} cm breit; x steht für eine Maßzahl in Zentimetern (G = ℕ). Berechne den Umfang für x = ${x}. Gib das Ergebnis in Zentimetern (cm) an.`,
    promptFormula: `u(x) = 2 \\cdot (x + ${c}) + 2 \\cdot ${f}`,
    answerType: 'number',
    expected: wert,
    hint1: {
      text: 'Der Umfang eines Rechtecks ist die Summe aller vier Seiten: Länge + Länge + Breite + Breite.',
      formula: null,
    },
    hint2: {
      text: `Setze x = ${x}: Die Länge ist ${x + c} cm. Berechne 2 · ${x + c} + 2 · ${f}.`,
      formula: null,
    },
    solution: [
      { text: `Länge für x = ${x} berechnen:`, formula: `${x} + ${c} = ${x + c}` },
      { text: 'Umfangsterm einsetzen:', formula: `u(${x}) = 2 \\cdot (${x} + ${c}) + 2 \\cdot ${f}` },
      { text: 'Beide Produkte berechnen:', formula: `2 \\cdot ${x + c} = ${2 * (x + c)},\\; 2 \\cdot ${f} = ${2 * f}` },
      { text: 'Summe bilden:', formula: `${2 * (x + c)} + ${2 * f} = ${maszzahlKatex(wert)}` },
      { text: `Antwort: Der Umfang beträgt ${maszzahlText(wert)} cm.`, formula: null },
    ],
    drafts: null,
  };
}

// ---------------------------------------------------------------------------
// Generator
// ---------------------------------------------------------------------------

function level1(request: GeneratorRequest): Alg1Draft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  const art = rand.int(0, 2);
  if (art === 0) return termwertNatuerlich(rand);
  if (art === 1) return termwertGanzzahl(rand);
  return termZuordnung(rand);
}

function level2(request: GeneratorRequest): Alg1Draft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const art = rand.int(0, 2);
  if (art === 0) return termwertKlammer(rand);
  if (art === 1) return termwertDezimal(rand);
  return sachkontext(rand);
}

function level3(request: GeneratorRequest): Alg1Draft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const art = rand.int(0, 3);
  if (art === 0) return wertetabelle(rand);
  if (art === 1) return darstellungswechsel(rand);
  if (art === 2) return termwertMehrfach(rand);
  return geometrieZusammenhang(rand);
}

function generate(request: GeneratorRequest): MathTask {
  const level = levelOrThrow(request.level);
  const draft = level === 1 ? level1(request) : level === 2 ? level2(request) : level3(request);
  const rand = createRandom(`${GENERATOR_ID}|Auswahl|L${level}|${request.seed}`);
  if (draft.drafts !== null) {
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
      figure: draft.figure ?? null,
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
  return buildTask({
    generatorId: GENERATOR_ID,
    topicId: TOPIC_ID,
    grade: 6,
    request,
    variant: draft.variant,
    params: draft.params,
    prompt: draft.prompt,
    promptFormula: draft.promptFormula,
    figure: draft.figure ?? null,
    answerType: draft.answerType,
    expected: draft.expected,
    requiredForm: requiredForm(draft.expected),
    targetDenominator: null,
    hint1: draft.hint1,
    hint2: draft.hint2,
    solution: draft.solution,
  });
}

export const alg01: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: TOPIC_ID,
  grade: 6,
  generate,
};
