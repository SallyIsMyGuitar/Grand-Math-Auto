// M06-ALG-03: Gleichungen und Sachaufgaben (Jahrgangsstufe 6, P2.2.4 Teil B).
// LehrplanPLUS Realschule 6, Lernbereich 5 „Terme und Gleichungen“:
// „bestimmen die Lösungsmengen von Gleichungen der Form a · x = c und x + b = c
// durch Äquivalenzumformungen unter Berücksichtigung verschiedener Grundmengen
// … lösen Sachaufgaben mithilfe von Gleichungen und bewerten dabei gewonnene
// Ergebnisse“ (Fachlehrplan, 05.12.2026 abgerufen; ergänzende ISB-Übersicht
// „Gleichungen“ – Serviceinformation l311733, Zuordnung Mathematik 6 LB 5).
//
// Verbindliche Grenzen: formale Äquivalenzumformungen (Umformungsstrich)
// ausschließlich bei x + b = c und a · x = c (a ≠ 0); mehrschrittige Gleichungen
// der Form a·x + b = c werden ausschließlich rückwärts gerechnet (Zahlrätsel,
// Sachaufgaben), nie formal umgeformt. Keine Variablen auf beiden Seiten, keine
// Bruchgleichungen mit Variablen im Nenner, keine quadratischen Gleichungen,
// Ungleichungen, Intervalle oder Gleichungssysteme, keine Inhalte späterer
// Jahrgangsstufen. Keine Gleichungen mit unendlich vielen Lösungen, keine
// Koeffizienten null (a ≠ 0; Division durch null ist ausgeschlossen).
//
// Grundmengen: ℕ = {1, 2, 3, …} (ohne 0; ℕ₀ würde die 0 enthalten, wird hier
// nicht als Grundmenge verwendet), ℤ = ganzen Zahlen, ℚ = rationalen Zahlen.
// Die rechnerische Lösung wird exakt rational bestimmt und gegen die Grundmenge
// geprüft: gehört sie nicht dazu, ist L = ∅ (Antwort als Single Choice).
// Renderer-Metadaten: `params.loesungsmenge` ist 'wert' (Anzeige „L = { Eingabefeld }“,
// der Schüler gibt nur den Wert ein) oder 'leer' (L = ∅, Single Choice).
// Der Wert der Grundmenge steht in `params.grundmenge` ('N' | 'Z' | 'Q').

import type {
  GeneratorDefinition,
  GeneratorRequest,
  Hint,
  MathTask,
  Rational,
  SolutionStep,
  TaskParamValue,
} from '../types';
import { abs, add, div, fromInteger, isInteger, makeRational, mul, negate, sub } from '../rational';
import { formatDecimalFromRational, MINUS } from '../formatting';
import { createRandom, type RandomSource } from '../random';
import { buildTask, choiceSet, levelOrThrow, type ChoiceDraft } from './helpers';

const GENERATOR_ID = 'M06-ALG-03';
const TOPIC_ID = 'RS-M6-LB5';

const N_ZEICHEN = '\u2115';
const Z_ZEICHEN = '\u2124';
const Q_ZEICHEN = '\u211A';
const LEER = '\u2205';
const ELEMENT = '\u2208';

type Grundmenge = 'N' | 'Z' | 'Q';

const GM_NAME: Readonly<Record<Grundmenge, string>> = {
  N: `${N_ZEICHEN} (natürliche Zahlen ohne null)`,
  Z: `${Z_ZEICHEN} (ganze Zahlen)`,
  Q: `${Q_ZEICHEN} (rationale Zahlen)`,
};

/** Sichtbare Zahl (Dezimalkomma) oder Bruch in KaTeX-Schreibweise, je nach Antworthtyp-Umfeld. */
function wertText(r: Rational): string {
  const text = formatDecimalFromRational(r);
  if (text !== null) {
    return text;
  }
  const sign = r.n < 0 ? MINUS : '';
  return `${sign}${Math.abs(r.n)} / ${r.d}`;
}

/** KaTeX-Zahl: Dezimal mit {,}, echter Bruch mit \tfrac. */
function wertKatex(r: Rational): string {
  if (isInteger(r)) {
    return r.n < 0 ? `(-${Math.abs(r.n)})` : String(r.n);
  }
  const dezimal = formatDecimalFromRational(r);
  if (dezimal !== null) {
    return dezimal.replace(',', '{,}').replace(/\u2212/g, '-');
  }
  const sign = r.n < 0 ? '-' : '';
  return `${sign}\\tfrac{${Math.abs(r.n)}}{${r.d}}`;
}

/** Einsetzung für Proben: negative Werte geklammert (KaTeX). */
function einsetzung(r: Rational): string {
  if (isInteger(r)) {
    return r.n < 0 ? `(${r.n})` : String(r.n);
  }
  return r.n < 0 ? `(${wertKatex(r)})` : wertKatex(r);
}

function loesungsmengeKatex(r: Rational): string {
  return `L = \\{${wertKatex(r)}\\}`;
}

interface GleichungForm {
  /** Koeffizient a (bei x + b = c ist a = 1). */
  readonly a: Rational;
  /** Konstante b (bei a · x = c ist b = 0). */
  readonly b: Rational;
  /** Rechte Seite c. */
  readonly c: Rational;
}

/** KaTeX-Angabe der Gleichung a·x + b = c (nur linke Seite eingliedrig). */
function angabeKatex(f: GleichungForm): string {
  const a = f.a;
  const b = f.b;
  // Koeffizient am Termanfang ohne Klammer: „-3x“; die Zahlfaktoren 1 und −1 werden nicht geschrieben.
  const aText = a.d === 1 && Math.abs(a.n) === 1 ? (a.n < 0 ? '-x' : 'x') : `${ohneKlammer(wertKatex(a))}x`;
  if (b.n === 0) {
    return `${aText} = ${wertKatex(f.c)}`;
  }
  const op = b.n < 0 ? '-' : '+';
  return `${aText} ${op} ${wertKatex({ n: Math.abs(b.n), d: b.d })} = ${wertKatex(f.c)}`;
}

const ohneKlammer = (k: string): string => k.replace(/^\((.*)\)$/, '$1');

/** KaTeX-Zahl, negative Werte geklammert (z. B. als Divisor: „: (-1{,}5)“). */
function geklammert(r: Rational): string {
  const k = wertKatex(r);
  return r.n < 0 && !k.startsWith('(') ? `(${k})` : k;
}

function umformungKatex(f: GleichungForm): string {
  if (f.b.n === 0) {
    return `${angabeKatex(f)} \\;|\\; : ${geklammert(f.a)}`;
  }
  const op = f.b.n < 0 ? '+' : '-';
  return `${angabeKatex(f)} \\;|\\; ${op} ${Math.abs(f.b.n)}`;
}

interface Alg3Draft {
  readonly variant: string;
  readonly params: Record<string, TaskParamValue | readonly TaskParamValue[]>;
  readonly prompt: string;
  readonly promptFormula: string | null;
  readonly grundmenge: Grundmenge;
  readonly form: GleichungForm;
  readonly loesung: Rational;
  readonly loesungsmenge: 'wert' | 'leer';
  readonly answerType: 'number' | 'fraction' | 'single_choice';
  readonly requiredForm: 'integer' | 'any' | 'fraction_reduced';
  readonly hint1: Hint;
  readonly hint2: Hint;
  readonly solution: readonly SolutionStep[];
  readonly drafts: readonly ChoiceDraft[] | null;
}

/** Vollständige Musterlösung einer einstufigen Umformungsaufgabe mit Strich und Probe. */
function umformungsLoesung(draft: Omit<Alg3Draft, 'solution' | 'hint1' | 'hint2' | 'drafts'>): readonly SolutionStep[] {
  const gmZeichen = draft.grundmenge === 'N' ? N_ZEICHEN : draft.grundmenge === 'Z' ? Z_ZEICHEN : Q_ZEICHEN;
  const schritte: SolutionStep[] = [
    {
      text: `Gleichung über der Grundmenge ${gmZeichen} lösen; auf beiden Seiten dieselbe zulässige Operation (Äquivalenzumformung, ⇔) anwenden:`,
      formula: umformungKatex(draft.form),
    },
    { text: 'Ergebnis der Umformung:', formula: `x = ${wertKatex(draft.loesung)}` },
    {
      text: 'Probe mit dem gefundenen Wert in der ursprünglichen Gleichung:',
      formula: `${probeKatex(draft.form, draft.loesung)}`,
    },
  ];
  if (draft.loesungsmenge === 'leer') {
    schritte.push(
      {
        text: `Der rechnerische Wert gehört nicht zur Grundmenge (G = ${gmZeichen}):`,
        formula: `${wertKatex(draft.loesung)} \\notin G`,
      },
      { text: `Damit lautet die Lösungsmenge:`, formula: `L = \\emptyset` },
    );
  } else {
    schritte.push(
      { text: `Der Wert gehört zur Grundmenge (G = ${gmZeichen}):`, formula: `${wertKatex(draft.loesung)} \\in G` },
      { text: 'Damit lautet die Lösungsmenge:', formula: loesungsmengeKatex(draft.loesung) },
    );
  }
  return schritte;
}

/** Probenformel: linke Seite mit eingesetzter Lösung gleich rechter Seite. */
function probeKatex(f: GleichungForm, x: Rational): string {
  const aText = f.a.n === 1 && f.a.d === 1 ? '' : `${wertKatex(f.a)} \\cdot `;
  if (f.b.n === 0) {
    return `${aText}${einsetzung(x)} = ${wertKatex(f.c)}`;
  }
  const op = f.b.n < 0 ? '-' : '+';
  return `${aText}${einsetzung(x)} ${op} ${wertKatex({ n: Math.abs(f.b.n), d: f.b.d })} = ${wertKatex(f.c)}`;
}

// ---------------------------------------------------------------------------
// Stufe 1: x + b = c und a · x = c mit einfachen Zahlen
// ---------------------------------------------------------------------------

function loesenAddition(rand: RandomSource): Alg3Draft {
  const g = rand.pick(['N', 'Z', 'Q'] as const);
  let x: number;
  if (g === 'N') {
    x = rand.int(2, 12);
  } else if (g === 'Z') {
    x = rand.int(-9, 9);
  } else {
    x = rand.int(2, 12);
  }
  let b = 0;
  while (b === 0 || (g === 'N' && b < 0 && -b >= x)) {
    b = rand.int(g === 'N' ? 1 : -12, 12);
  }
  const c = x + b;
  const loesung = fromInteger(x);
  const form: GleichungForm = { a: fromInteger(1), b: fromInteger(b), c: fromInteger(c) };
  return {
    variant: 'loesen-addition',
    params: {
      art: 'addition',
      a: { n: 1, d: 1 },
      b: { n: b, d: 1 },
      c: { n: c, d: 1 },
      grundmenge: g,
      loesung: { n: x, d: 1 },
      loesungsmenge: 'wert',
    },
    prompt: `Löse die Gleichung über der Grundmenge G = ${GM_NAME[g]} und gib die Lösung an.`,
    promptFormula: angabeKatex(form),
    grundmenge: g,
    form,
    loesung,
    loesungsmenge: 'wert',
    answerType: 'number',
    requiredForm: 'integer',
    hint1: {
      text:
        b < 0
          ? 'Wende auf beiden Seiten die Umkehroperation der Subtraktion an (Äquivalenzumformung, ⇔): Addiere auf beiden Seiten dieselbe Zahl.'
          : 'Wende auf beiden Seiten die Umkehroperation der Addition an (Äquivalenzumformung, ⇔): Subtrahiere auf beiden Seiten dieselbe Zahl.',
      formula: null,
    },
    hint2: {
      text:
        b < 0
          ? `Addiere ${-b} auf beiden Seiten. Oder überlege: Von welcher Zahl musst du ${-b} subtrahieren, um ${wertText(fromInteger(c))} zu erhalten?`
          : `Subtrahiere ${b} auf beiden Seiten. Oder überlege: Zu welcher Zahl musst du ${b} addieren, um ${wertText(fromInteger(c))} zu erhalten?`,
      formula: null,
    },
    solution: [],
    drafts: null,
  };
}

function loesenMultiplikation(rand: RandomSource): Alg3Draft {
  const g = rand.pick(['N', 'Z', 'Q'] as const);
  let x: number;
  if (g === 'N') {
    x = rand.int(2, 12);
  } else if (g === 'Z') {
    x = rand.int(-9, 9);
  } else {
    x = rand.int(1, 12);
  }
  const a = rand.int(2, 9);
  const c = a * x;
  const loesung = fromInteger(x);
  const form: GleichungForm = { a: fromInteger(a), b: fromInteger(0), c: fromInteger(c) };
  return {
    variant: 'loesen-multiplikation',
    params: {
      art: 'multiplikation',
      a: { n: a, d: 1 },
      b: { n: 0, d: 1 },
      c: { n: c, d: 1 },
      grundmenge: g,
      loesung: { n: x, d: 1 },
      loesungsmenge: 'wert',
    },
    prompt: `Löse die Gleichung über der Grundmenge G = ${GM_NAME[g]} und gib die Lösung an.`,
    promptFormula: angabeKatex(form),
    grundmenge: g,
    form,
    loesung,
    loesungsmenge: 'wert',
    answerType: 'number',
    requiredForm: 'integer',
    hint1: {
      text: 'Wende auf beiden Seiten die Umkehroperation der Multiplikation an (Äquivalenzumformung, ⇔): Dividiere beide Seiten durch denselben Faktor (nicht durch null).',
      formula: null,
    },
    hint2: {
      text: `Dividiere beide Seiten durch ${a}: Welche Zahl multipliziert mit ${a} ergibt ${wertText(fromInteger(c))}?`,
      formula: null,
    },
    solution: [],
    drafts: null,
  };
}

// ---------------------------------------------------------------------------
// Stufe 2: Dezimalzahlen, Brüche, Grundmengenprüfung
// ---------------------------------------------------------------------------

const VORZEICHENREGEL = ' Beachte die Vorzeichenregel: Haben Dividend und Divisor verschiedene Vorzeichen, ist der Quotient negativ, sonst positiv.';

/** Q17 (N02): Hinweis 1 nach Aufgabenzweig – Addition, ganzzahliger oder Dezimaldivisor. */
function dezimalHinweis1(f: GleichungForm): string {
  if (f.b.n !== 0) {
    return 'Bringe die Zahl ohne x auf die andere Seite: Wende auf beiden Seiten die Umkehroperation an. Dezimalzahlen addierst und subtrahierst du stellengerecht (Komma unter Komma).';
  }
  const vz = f.a.n < 0 || f.c.n < 0 ? VORZEICHENREGEL : '';
  if (isInteger(f.a)) {
    return `Dividiere beide Seiten durch die Zahl vor x. Teilst du eine Dezimalzahl durch eine ganze Zahl, setzt du im Ergebnis das Komma, sobald du beim Dividieren das Komma überschreitest.${vz}`;
  }
  return `Dividiere beide Seiten durch die Zahl vor x. Bei einem Dezimaldivisor verschiebst du das Komma bei Dividend und Divisor um gleich viele Stellen nach rechts, bis der Divisor keine Nachkommastelle mehr hat; der Quotient bleibt dabei gleich.${vz}`;
}

/** Divisionskette mit Kommaverschiebung, z. B. 1{,}2 : 1{,}5 = 12 : 15 = 0{,}8 (GI 6 S. 9). */
function dezimalDivisionKatex(f: GleichungForm, x: Rational): string {
  const zehn = fromInteger(10);
  return `${wertKatex(f.c)} : ${geklammert(f.a)} = ${wertKatex(mul(f.c, zehn))} : ${geklammert(mul(f.a, zehn))} = ${wertKatex(x)}`;
}

function dezimalHinweis2(f: GleichungForm): Hint {
  if (f.b.n !== 0) {
    return { text: `${f.b.n < 0 ? `Addiere ${Math.abs(f.b.n)}` : `Subtrahiere ${f.b.n}`} auf beiden Seiten.`, formula: null };
  }
  if (isInteger(f.a)) {
    return { text: `Dividiere beide Seiten durch ${wertText(f.a)}.`, formula: null };
  }
  const klammer = (r: Rational): string => (r.n < 0 ? `(${wertText(r)})` : wertText(r));
  const zehn = fromInteger(10);
  return {
    text: `Verschiebe bei Dividend und Divisor das Komma um eine Stelle nach rechts: ${wertText(f.c)} : ${klammer(f.a)} = ${wertText(mul(f.c, zehn))} : ${klammer(mul(f.a, zehn))}.`,
    formula: null,
  };
}

function loesenDezimal(rand: RandomSource): Alg3Draft {
  const g: Grundmenge = 'Q';
  const mitAddition = rand.bool();
  let form: GleichungForm;
  let loesung: Rational;
  if (mitAddition) {
    const zehntel = rand.int(-39, 39);
    const x = makeRational(zehntel === 0 ? 1 : zehntel, 10);
    let b = 0;
    while (b === 0) {
      b = rand.int(-9, 9);
    }
    loesung = x;
    form = { a: fromInteger(1), b: fromInteger(b), c: makeRational(x.n + b * x.d, x.d) };
  } else {
    // Koeffizient 1 oder −1 (2 Halbe) ergäbe die triviale Gleichung „x = c“ bzw. „1x“.
    const gezogen = rand.int(1, 9);
    const halbe = gezogen === 2 ? 3 : gezogen;
    const negativ = rand.bool();
    const a = makeRational(negativ ? -halbe : halbe, 2);
    const zehntel = rand.int(-39, 39);
    const x = makeRational(zehntel === 0 ? 1 : zehntel, 10);
    loesung = x;
    form = { a, b: fromInteger(0), c: makeRational(a.n * x.n, a.d * x.d) };
  }
  return {
    variant: 'loesen-dezimal',
    params: {
      art: mitAddition ? 'addition' : 'multiplikation',
      a: { n: form.a.n, d: form.a.d },
      b: { n: form.b.n, d: form.b.d },
      c: { n: form.c.n, d: form.c.d },
      grundmenge: g,
      loesung: { n: loesung.n, d: loesung.d },
      loesungsmenge: 'wert',
    },
    prompt: `Löse die Gleichung über der Grundmenge G = ${Q_ZEICHEN} (rationale Zahlen) und gib die Lösung an.`,
    promptFormula: angabeKatex(form),
    grundmenge: g,
    form,
    loesung,
    loesungsmenge: 'wert',
    answerType: 'number',
    requiredForm: 'any',
    hint1: { text: dezimalHinweis1(form), formula: null },
    hint2: dezimalHinweis2(form),
    solution: [],
    drafts: null,
  };
}

function loesenBruch(rand: RandomSource): Alg3Draft {
  const g: Grundmenge = 'Q';
  const a = rand.pick([3, 7, 9]);
  const kandidaten: number[] = [];
  for (let c = 1; c < a; c++) {
    if (gcd(c, a) === 1) {
      kandidaten.push(c);
    }
  }
  const c = rand.pick(kandidaten);
  const loesung = makeRational(c, a);
  const form: GleichungForm = { a: fromInteger(a), b: fromInteger(0), c: fromInteger(c) };
  return {
    variant: 'loesen-bruch',
    params: {
      art: 'multiplikation',
      a: { n: a, d: 1 },
      b: { n: 0, d: 1 },
      c: { n: c, d: 1 },
      grundmenge: g,
      loesung: { n: loesung.n, d: loesung.d },
      loesungsmenge: 'wert',
    },
    prompt: `Löse die Gleichung über der Grundmenge G = ${Q_ZEICHEN} (rationale Zahlen) und gib die Lösung als vollständig gekürzten Bruch an.`,
    promptFormula: angabeKatex(form),
    grundmenge: g,
    form,
    loesung,
    loesungsmenge: 'wert',
    answerType: 'fraction',
    requiredForm: 'fraction_reduced',
    hint1: {
      text: 'Dividiere beide Seiten durch den Faktor vor x; ein Bruch lässt sich oft nicht als Dezimalzahl schreiben.',
      formula: null,
    },
    hint2: {
      text: `Dividiere beide Seiten durch ${a} und kürze das Ergebnis vollständig.`,
      formula: null,
    },
    solution: [],
    drafts: null,
  };
}

function gcd(x: number, y: number): number {
  let a = Math.abs(x);
  let b = Math.abs(y);
  while (b !== 0) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}

/** Zugehörigkeit einer rationalen Zahl zur Grundmenge (ℕ ohne null, ℤ, ℚ). */
function inGrundmenge(g: Grundmenge, r: Rational): boolean {
  if (g === 'Q') {
    return true;
  }
  return r.d === 1 && (g === 'Z' || r.n >= 1);
}

const gleicheZahl = (p: Rational, q: Rational): boolean => p.n * q.d === q.n * p.d;

/**
 * Begrenzte, feste Kandidatenliste typischer Fehlwerte (Rundung, Vorzeichen-, Umkehr-
 * und Operationsfehler). Die Reihenfolge ist fest; die Auswahl erfolgt deterministisch
 * als erster passender Kandidat, ohne Zufallsschleife.
 */
function fehlwertKandidaten(form: GleichungForm, loesung: Rational, abwaertsZuerst: boolean): readonly Rational[] {
  const { a, b, c } = form;
  const eins = fromInteger(1);
  const halb = makeRational(1, 2);
  return [
    fromInteger(Math.floor(loesung.n / loesung.d)),
    fromInteger(Math.ceil(loesung.n / loesung.d)),
    abwaertsZuerst ? sub(loesung, eins) : add(loesung, eins),
    abwaertsZuerst ? add(loesung, eins) : sub(loesung, eins),
    abs(loesung),
    negate(loesung),
    div(add(c, b), a),
    mul(sub(c, b), a),
    sub(c, b),
    c,
    b,
    div(c, add(a, eins)),
    add(loesung, halb),
    sub(loesung, halb),
    fromInteger(1),
    fromInteger(2),
    fromInteger(3),
    fromInteger(4),
  ];
}

/**
 * Antwortoptionen einer Grundmengenaufgabe: stets L = ∅ und drei einelementige Mengen,
 * davon genau zwei mit Werten aus der Grundmenge und eine mit einem Wert außerhalb.
 * Leere Lösungsmenge: die rechnerische (unzulässige) Lösung ist der Wert außerhalb,
 * zwei weitere Werte gehören zur Grundmenge, erfüllen die Gleichung aber nicht.
 * Nicht leere Lösungsmenge: die richtige Lösung und ein Fehlwert aus der Grundmenge,
 * dazu ein Fehlwert außerhalb der Grundmenge. Damit sind Anzahl und Art der Ablenker
 * in beiden Fällen gleich. Die Richtung des Fehlwerts aus G (x − 1 oder x + 1 zuerst) kommt aus dem
 * Seed-Zufall; ist sie unzulässig (z. B. unter der Grenze von ℕ), greift die andere.
 */
function grundmengenOptionen(
  g: Grundmenge,
  form: GleichungForm,
  loesung: Rational,
  mitglied: boolean,
  loesungAnzeige: string,
  abwaertsZuerst: boolean,
): ChoiceDraft[] {
  const benutzt: Rational[] = [loesung];
  const waehle = (innen: boolean, anzahl: number): Rational[] => {
    const gewaehlt: Rational[] = [];
    for (const k of fehlwertKandidaten(form, loesung, abwaertsZuerst)) {
      if (gewaehlt.length >= anzahl) {
        break;
      }
      if (inGrundmenge(g, k) !== innen || formatDecimalFromRational(k) === null) {
        continue;
      }
      if (benutzt.some((u) => gleicheZahl(u, k))) {
        continue;
      }
      gewaehlt.push(k);
      benutzt.push(k);
    }
    if (gewaehlt.length < anzahl) {
      throw new Error('Nicht genügend plausible Ablenker für die Grundmengenaufgabe.');
    }
    return gewaehlt;
  };
  const menge = (r: Rational, korrekt: boolean): ChoiceDraft => ({
    text: `L = {${r === loesung ? loesungAnzeige : wertText(r)}}`,
    formula: `L = \\{${wertKatex(r)}\\}`,
    correct: korrekt,
  });
  const leer: ChoiceDraft = { text: `L = ${LEER}`, formula: `L = \\emptyset`, correct: !mitglied };
  if (!mitglied) {
    const [innen1, innen2] = waehle(true, 2) as [Rational, Rational];
    return [leer, menge(loesung, false), menge(innen1, false), menge(innen2, false)];
  }
  const [innen] = waehle(true, 1) as [Rational];
  const [aussen] = waehle(false, 1) as [Rational];
  return [leer, menge(loesung, true), menge(innen, false), menge(aussen, false)];
}

function grundmengenPruefung(rand: RandomSource): Alg3Draft {
  // Grundmengenprüfung als Single Choice unabhängig vom Ergebnis: zulässige und
  // unzulässige rechnerische Lösungen in derselben Grundmenge und Aufgabenstruktur;
  // Optionen sind immer L = ∅ und drei einelementige Mengen.
  const muster = rand.int(0, 3);
  let form: GleichungForm;
  let g: Grundmenge;
  let loesung: Rational;
  if (muster === 0) {
    // a · x = c mit ungeradem c über G = ℤ: rechnerisch eine halbe Zahl.
    const a = 2;
    const c = 2 * rand.int(1, 8) + 1;
    form = { a: fromInteger(a), b: fromInteger(0), c: fromInteger(c) };
    g = 'Z';
    loesung = makeRational(c, a);
  } else if (muster === 1) {
    // x + b = c mit rechnerischer Lösung 0 über G = ℕ (ℕ ohne null).
    const b = rand.int(2, 9);
    form = { a: fromInteger(1), b: fromInteger(b), c: fromInteger(b) };
    g = 'N';
    loesung = fromInteger(0);
  } else if (muster === 2) {
    // x + b = c mit negativer rechnerischer Lösung über G = ℕ.
    const x = -rand.int(1, 9);
    const b = rand.int(3, 12);
    form = { a: fromInteger(1), b: fromInteger(b), c: fromInteger(x + b) };
    g = 'N';
    loesung = fromInteger(x);
  } else if (rand.bool()) {
    // zulässig: x + b = c über G = ℕ mit Lösung ≥ 1.
    const x = rand.int(1, 9);
    const b = rand.int(2, 12);
    form = { a: fromInteger(1), b: fromInteger(b), c: fromInteger(x + b) };
    g = 'N';
    loesung = fromInteger(x);
  } else {
    // zulässig: a · x = c über G = ℤ mit ganzzahliger Lösung.
    const a = rand.int(2, 6);
    const x = rand.int(-6, 6);
    form = { a: fromInteger(a), b: fromInteger(0), c: fromInteger(a * x) };
    g = 'Z';
    loesung = fromInteger(x);
  }
  const mitglied = loesung.d === 1 && (g === 'Z' || loesung.n >= 1);
  const loesungsmenge: 'wert' | 'leer' = mitglied ? 'wert' : 'leer';
  const loesungAnzeige = formatDecimalFromRational(loesung);
  if (loesungAnzeige === null) {
    throw new Error('Rechnerische Lösung ist keine endliche Dezimalzahl (Konfigurationsfehler).');
  }
  const optionen = grundmengenOptionen(g, form, loesung, mitglied, loesungAnzeige, rand.bool());
  const base: Omit<Alg3Draft, 'solution' | 'hint1' | 'hint2' | 'drafts' | 'answerType' | 'requiredForm' | 'prompt'> = {
    variant: 'grundmengenpruefung',
    params: {
      art: form.b.n === 0 ? 'multiplikation' : 'addition',
      a: { n: form.a.n, d: form.a.d },
      b: { n: form.b.n, d: form.b.d },
      c: { n: form.c.n, d: form.c.d },
      grundmenge: g,
      loesung: { n: loesung.n, d: loesung.d },
      loesungsmenge,
    },
    promptFormula: angabeKatex(form),
    grundmenge: g,
    form,
    loesung,
    loesungsmenge,
  };
  return {
    ...base,
    params: { ...base.params, optionen: optionen.map((o) => o.text) },
    prompt: `Löse die Gleichung rechnerisch und entscheide die Lösungsmenge über der Grundmenge G = ${GM_NAME[g]}.`,
    answerType: 'single_choice',
    requiredForm: 'any',
    hint1: {
      text: 'Löse zuerst rechnerisch wie gewohnt und prüfe erst danach, ob der gefundene Wert zur Grundmenge gehört.',
      formula: null,
    },
    hint2: {
      text: 'Bestimme den Wert von x durch die passende Umkehroperation. Prüfe anschließend, ob er zur Grundmenge gehört.',
      formula: null,
    },
    solution: [],
    drafts: optionen,
  };
}



// ---------------------------------------------------------------------------
// Stufe 3: Zahlrätsel und Sachaufgaben (Rückwärtsrechnen, keine Strichumformung)
// ---------------------------------------------------------------------------

function zahlraetsel(rand: RandomSource): Alg3Draft {
  const a = rand.int(2, 5);
  const x = rand.int(2, 12);
  const b = rand.int(2, 9);
  const vermehrt = rand.bool();
  const c = vermehrt ? a * x + b : a * x - b;
  const op = vermehrt ? '+' : '-';
  const form: GleichungForm = { a: fromInteger(a), b: fromInteger(vermehrt ? b : -b), c: fromInteger(c) };
  const loesung = fromInteger(x);
  const erst = vermehrt ? c - b : c + b;
  return {
    variant: 'zahlraetsel',
    params: {
      art: 'zahlraetsel',
      a: { n: a, d: 1 },
      b: { n: vermehrt ? b : -b, d: 1 },
      c: { n: c, d: 1 },
      grundmenge: 'N',
      loesung: { n: x, d: 1 },
      loesungsmenge: 'wert',
    },
    prompt: `Das ${a}-fache einer natürlichen Zahl, ${vermehrt ? 'vermehrt' : 'vermindert'} um ${b}, ergibt ${c}. Wie heißt die Zahl? Rechne rückwärts und gib die Zahl an.`,
    promptFormula: `${a} \\cdot x ${op} ${b} = ${c}`,
    grundmenge: 'N',
    form,
    loesung,
    loesungsmenge: 'wert',
    answerType: 'number',
    requiredForm: 'integer',
    hint1: {
      text: 'Rechne rückwärts: Mache die letzte Operation zuerst rückgängig, dann die erste (Umkehraufgabe).',
      formula: null,
    },
    hint2: {
      text: vermehrt
        ? `Ziehe zuerst ${b} ab und dividiere danach durch ${a}.`
        : `Addiere zuerst ${b} und dividiere danach durch ${a}.`,
      formula: null,
    },
    solution: [
      { text: 'Gleichung aufstellen (die gesuchte Zahl heißt x):', formula: `${a} \\cdot x ${op} ${b} = ${c}` },
      { text: 'Rückwärtsrechnen, letzte Operation zuerst rückgängig machen:', formula: `${c} ${vermehrt ? '-' : '+'} ${b} = ${erst}` },
      { text: 'Danach die Multiplikation umkehren:', formula: `${erst} : ${a} = ${x}` },
      { text: 'Probe an der ursprünglichen Gleichung:', formula: `${a} \\cdot ${x} ${op} ${b} = ${c}` },
      { text: `${x} ${ELEMENT} G (G = ${N_ZEICHEN}); die Lösungsmenge lautet:`, formula: loesungsmengeKatex(loesung) },
      { text: `Antwort: Die gesuchte Zahl ist ${x}.`, formula: null },
    ],
    drafts: null,
  };
}

interface SachKontext {
  readonly name: string;
  readonly text: (n: number, b: number, c: number) => string;
  readonly frage: string;
  readonly einheit: string;
  readonly antwort: (x: number, einheit: string) => string;
  /** Bedeutung von x, Zusatzgröße, Gesamtgröße und Anzahlwort im jeweiligen Sachtext. */
  readonly gesucht: string;
  readonly zusatz: string;
  readonly gesamt: string;
  readonly anzahlWort: string;
  readonly abzug: string;
}

const SACH_KONTEXTE: readonly SachKontext[] = [
  {
    name: 'ticket',
    text: (n, b, c) =>
      `Eine Gruppe kauft ${n} gleich teure Eintrittskarten und zahlt einmalig eine Buchungsgebühr von ${b} €. Der Gesamtpreis einschließlich der Gebühr beträgt ${c} €.`,
    frage: 'Wie viel Euro kostet eine Eintrittskarte?',
    einheit: 'Euro',
    gesucht: 'Preis einer Eintrittskarte in Euro',
    zusatz: 'die Buchungsgebühr',
    gesamt: 'Gesamtpreis',
    anzahlWort: 'Eintrittskarten',
    abzug: 'die Buchungsgebühr',
    antwort: (x) => `Antwort: Eine Eintrittskarte kostet ${x} €; der Wert ist positiv und passt zum Sachverhalt.`,
  },
  {
    name: 'kiste',
    text: (n, b, c) =>
      `Eine leere Kiste wiegt ${b} kg. Gefüllt mit ${n} gleich schweren Teilen wiegt die Kiste insgesamt ${c} kg.`,
    frage: 'Wie viel kg wiegt ein Teil?',
    einheit: 'kg',
    gesucht: 'Gewicht eines Teils in kg',
    zusatz: 'das Gewicht der leeren Kiste',
    gesamt: 'Gesamtgewicht',
    anzahlWort: 'Teile',
    abzug: 'das Gewicht der leeren Kiste',
    antwort: (x) => `Antwort: Ein Teil wiegt ${x} kg; der Wert ist positiv und passt zum Sachverhalt.`,
  },
  {
    name: 'fass',
    text: (n, b, c) =>
      `Ein Fass enthält ${c} ℓ Wasser. Daraus werden ${n} Eimer vollständig gefüllt; alle Eimer sind gleich groß. Danach bleiben ${b} ℓ im Fass übrig.`,
    frage: 'Wie viel Liter fasst ein Eimer?',
    einheit: 'ℓ',
    gesucht: 'Inhalt eines Eimers in ℓ',
    zusatz: 'die im Fass verbleibende Wassermenge',
    gesamt: 'Wassermenge im Fass zu Beginn',
    anzahlWort: 'Eimer',
    abzug: 'die im Fass verbleibende Wassermenge',
    antwort: (x) => `Antwort: Ein Eimer fasst ${x} ℓ; der Wert ist positiv und passt zum Sachverhalt.`,
  },
];

function sachaufgabe(rand: RandomSource): Alg3Draft {
  const kontext = rand.pick(SACH_KONTEXTE);
  const n = rand.int(3, 6);
  const x = rand.int(2, 12);
  const b = rand.int(2, 9);
  const c = n * x + b;
  const loesung = fromInteger(x);
  const form: GleichungForm = { a: fromInteger(n), b: fromInteger(b), c: fromInteger(c) };
  return {
    variant: `sachaufgabe-${kontext.name}`,
    params: {
      art: 'sachaufgabe',
      kontext: kontext.name,
      a: { n: n, d: 1 },
      b: { n: b, d: 1 },
      c: { n: c, d: 1 },
      grundmenge: 'Q',
      loesung: { n: x, d: 1 },
      loesungsmenge: 'wert',
      ziel: kontext.einheit,
    },
    prompt: `${kontext.text(n, b, c)} ${kontext.frage} Gib den Betrag in ${kontext.einheit} an.`,
    promptFormula: null,
    grundmenge: 'Q',
    form,
    loesung,
    loesungsmenge: 'wert',
    answerType: 'number',
    requiredForm: 'integer',
    hint1: {
      text: `Stelle eine Gleichung der Form „Anzahl · ${kontext.gesucht.replace(/ in (Euro|kg|ℓ)$/, '')} + ${kontext.zusatz.replace(/^(die|das) /, '')} = ${kontext.gesamt}“ auf und rechne dann rückwärts (letzte Operation zuerst umkehren).`,
      formula: null,
    },
    hint2: {
      text: `Ziehe zuerst ${kontext.abzug} (${b} ${kontext.einheit === 'Euro' ? '€' : kontext.einheit}) ab und dividiere danach durch ${n}. Prüfe den gefundenen Wert im Sachzusammenhang.`,
      formula: null,
    },
    solution: [
      { text: `Gleichung aufstellen (x = ${kontext.gesucht}):`, formula: `${n} \\cdot x + ${b} = ${c}` },
      { text: `Rückwärtsrechnen, zuerst ${kontext.abzug} abziehen:`, formula: `${c} - ${b} = ${c - b}` },
      { text: `Danach durch die Anzahl der ${kontext.anzahlWort} teilen:`, formula: `${c - b} : ${n} = ${x}` },
      { text: 'Probe an der ursprünglichen Gleichung:', formula: `${n} \\cdot ${x} + ${b} = ${c}` },
      { text: `${x} ${ELEMENT} G (G = ${Q_ZEICHEN}); die Lösungsmenge lautet:`, formula: loesungsmengeKatex(loesung) },
      { text: kontext.antwort(x, kontext.einheit), formula: null },
    ],
    drafts: null,
  };
}

// ---------------------------------------------------------------------------
// Generator
// ---------------------------------------------------------------------------

function level1(request: GeneratorRequest): Alg3Draft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  return rand.bool() ? loesenAddition(rand) : loesenMultiplikation(rand);
}

function level2(request: GeneratorRequest): Alg3Draft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const art = rand.int(0, 2);
  if (art === 0) return loesenDezimal(rand);
  if (art === 1) return loesenBruch(rand);
  return grundmengenPruefung(rand);
}

function level3(request: GeneratorRequest): Alg3Draft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  return rand.bool() ? zahlraetsel(rand) : sachaufgabe(rand);
}

/** Ergänzt die Musterlösung der einstufigen Umformungsaufgaben (Stufen 1 und 2). */
function mitLoesungsweg(draft: Alg3Draft): Alg3Draft {
  if (draft.solution.length > 0) {
    return draft;
  }
  const schritte = [...umformungsLoesung(draft)];
  // Q17 (N02): Division durch einen Dezimaldivisor mit quotientengleicher Kommaverschiebung (GI 6 S. 9).
  if (draft.variant === 'loesen-dezimal' && draft.form.b.n === 0 && !isInteger(draft.form.a)) {
    schritte.splice(1, 0, {
      text: 'Durch die Dezimalzahl dividieren: Komma bei Dividend und Divisor um eine Stelle nach rechts verschieben, bis der Divisor kommafrei ist:',
      formula: dezimalDivisionKatex(draft.form, draft.loesung),
    });
  }
  return { ...draft, solution: schritte };
}

function generate(request: GeneratorRequest): MathTask {
  const level = levelOrThrow(request.level);
  const raw = level === 1 ? level1(request) : level === 2 ? level2(request) : level3(request);
  const draft = mitLoesungsweg(raw);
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
    answerType: draft.answerType,
    expected: draft.loesung,
    requiredForm: draft.requiredForm,
    targetDenominator: null,
    hint1: draft.hint1,
    hint2: draft.hint2,
    solution: draft.solution,
  });
}

export const alg03: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: TOPIC_ID,
  grade: 6,
  generate,
};
