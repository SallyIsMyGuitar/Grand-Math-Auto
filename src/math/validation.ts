// Mathematische Antwortvalidierung (P2.2.1, Nachbesserung P2.2.1.1).
// Deterministisch, exakt (rationale Arithmetik), ohne eval.
//
// Eingabevertrag (Parser):
// - Rohlänge höchstens 40 Zeichen (geprüft VOR trim()); danach wird getrimmt.
//   Keine Leerzeichen innerhalb der Eingabe.
// - Zulässige Zeichen: Ziffern, Tastaturminus '-', typografisches Minus '−',
//   Dezimalkomma ',', Dezimalpunkt '.', Bruchstrich '/'.
// - Minus nur am Anfang von Zähler bzw. Nenner (bzw. der Zahl).
// - Ganze Zahl: Ziffernfolge beliebiger Länge (führende Nullen erlaubt, solange die
//   Gesamtlänge ≤ 40 bleibt); es zählt der Wert: |Wert| ≤ 10^9.
// - Bruch (nur Antworttyp 'fraction'): genau ein '/'; Zähler und Nenner ganze Zahlen
//   mit |Wert| ≤ 10^9, Nenner ≠ 0; Vorzeichen des Nenners bleibt für die Formprüfung erhalten.
// - Dezimalzahl: genau ein Trennzeichen, Komma ODER Punkt gleichwertig (kein Tausenderpunkt),
//   1 bis 6 Nachkommastellen, mindestens eine Ziffer vor dem Trennzeichen.
//   Umwandlung exakt (BigInt), dann vollständige Kürzung, dann Grenzprüfung am gekürzten
//   Wert (|n| ≤ 10^9, d ≤ 10^9): „1001,000000“ und „1000000000,0“ sind gültig.
// - Keine Ausdrücke, keine Exponentialschreibweise, kein NaN/Infinity.
// Prüfreihenfolge: Syntax → Definitionsbereich → Wert → geforderte Darstellungsform.

import type { AnswerChoice, AnswerType, Eingabe, ExpectedInterval, ExpectedPair, MathTask, Rational, RequiredForm, ValidationState } from './types';
import { RATIONAL_LIMIT, reduceExact, valueEq } from './rational';

export interface ParsedInput {
  /** Kanonischer Wert der Eingabe (ggT = 1, Nenner positiv). */
  readonly value: Rational;
  readonly kind: 'integer' | 'decimal' | 'fraction';
  /** Ursprünglicher Zähler der Eingabe (bei Brüchen mit Vorzeichen, sonst der Wert). */
  readonly originalNumerator: number;
  /** Ursprünglicher Nenner MIT Vorzeichen (bei Brüchen); 1 bei ganzen Zahlen und Dezimalzahlen. */
  readonly originalDenominator: number;
}

export interface ValidationResult {
  readonly state: ValidationState;
  readonly message: string;
}

export const MAX_INPUT_LENGTH = 40;
export const MAX_DECIMALS = 6;

const LIMIT_BIG = BigInt(RATIONAL_LIMIT);

const VALID_CHARS = /^[0-9\-,./−]+$/;
const UNSIGNED_INT = /^[0-9]+$/;
const SIGNED_INT = /^-?[0-9]+$/;

function integerField(text: string, label: string): bigint {
  if (text === '' || text === '-') {
    throw new Error(`${label} fehlt.`);
  }
  if (!SIGNED_INT.test(text)) {
    throw new Error(`${label} muss eine ganze Zahl sein.`);
  }
  const value = BigInt(text);
  if ((value < 0n ? -value : value) > LIMIT_BIG) {
    throw new Error('Zahl außerhalb des erlaubten Bereichs.');
  }
  return value;
}

function canonical(n: bigint, d: bigint): Rational {
  try {
    return reduceExact(n, d);
  } catch {
    throw new Error('Zahl außerhalb des erlaubten Bereichs.');
  }
}

/** Parst eine Schülereingabe; wirft bei unzulässiger Eingabe einen Fehler mit Grund. */
export function parseInput(raw: string, answerType: AnswerType): ParsedInput {
  if (raw.length > MAX_INPUT_LENGTH) {
    throw new Error('Eingabe zu lang.');
  }
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error('Leere Eingabe.');
  }
  if (/\s/.test(trimmed)) {
    throw new Error('Keine Leerzeichen innerhalb der Eingabe.');
  }
  if (!VALID_CHARS.test(trimmed)) {
    throw new Error('Unzulässige Zeichen.');
  }
  const unified = trimmed.replaceAll('−', '-');

  if (unified.includes('/')) {
    if (answerType !== 'fraction') {
      throw new Error('Gib eine ganze Zahl oder eine Dezimalzahl ein, keinen Bruch.');
    }
    const parts = unified.split('/');
    if (parts.length !== 2) {
      throw new Error('Genau ein Bruchstrich erlaubt.');
    }
    const [numRaw, denRaw] = parts as [string, string];
    const n = integerField(numRaw, 'Zähler');
    const d = integerField(denRaw, 'Nenner');
    if (d === 0n) {
      throw new Error('Nenner darf nicht null sein.');
    }
    return {
      value: canonical(n, d),
      kind: 'fraction',
      originalNumerator: Number(n),
      originalDenominator: Number(d),
    };
  }

  const separators = unified.match(/[,.]/g) ?? [];
  if (separators.length === 0) {
    const n = integerField(unified, 'Eingabe');
    return {
      value: canonical(n, 1n),
      kind: 'integer',
      originalNumerator: Number(n),
      originalDenominator: 1,
    };
  }
  if (separators.length !== 1) {
    throw new Error('Nur ein Dezimaltrennzeichen erlaubt.');
  }
  const sepIndex = unified.search(/[,.]/);
  const intPart = unified.slice(0, sepIndex);
  const decPart = unified.slice(sepIndex + 1);
  if (!SIGNED_INT.test(intPart)) {
    throw new Error('Keine gültige Zahl vor dem Trennzeichen.');
  }
  if (!UNSIGNED_INT.test(decPart)) {
    throw new Error('Nachkommastellen müssen Ziffern sein.');
  }
  if (decPart.length > MAX_DECIMALS) {
    throw new Error('Höchstens sechs Nachkommastellen.');
  }
  const negative = intPart.startsWith('-');
  const digits = BigInt(`${negative ? intPart.slice(1) : intPart}${decPart}`);
  const value = canonical(negative ? -digits : digits, 10n ** BigInt(decPart.length));
  return { value, kind: 'decimal', originalNumerator: value.n, originalDenominator: 1 };
}

/**
 * Prüft eine Eingabe gegen die erwartete Antwort.
 * Reihenfolge: Syntax, Definitionsbereich (in parseInput), Wert, Form.
 */
export function validateAnswer(
  raw: string,
  answerType: AnswerType,
  expected: Rational,
  requiredForm: RequiredForm,
  targetDenominator: number | null,
): ValidationResult {
  if (answerType !== 'number' && answerType !== 'fraction') {
    throw new Error(`Antworten vom Typ ${answerType} werden mit validateTaskAnswer geprüft.`);
  }
  let parsed: ParsedInput;
  try {
    parsed = parseInput(raw, answerType);
  } catch (error) {
    return {
      state: 'invalid_input',
      message: error instanceof Error ? `Ungültige Eingabe: ${error.message}` : 'Ungültige Eingabe.',
    };
  }

  if (!valueEq(parsed.value, expected)) {
    return { state: 'incorrect', message: 'Das Ergebnis stimmt noch nicht. Prüfe deine Rechnung.' };
  }

  const formResult = checkForm(parsed, expected, requiredForm, targetDenominator);
  if (formResult !== null) {
    return formResult;
  }
  return { state: 'correct', message: 'Richtig!' };
}

function needsForm(message: string): ValidationResult {
  return { state: 'needs_form', message: `Richtig gerechnet – ${message}` };
}

function gcdAbs(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x;
}

function checkForm(
  parsed: ParsedInput,
  expected: Rational,
  requiredForm: RequiredForm,
  targetDenominator: number | null,
): ValidationResult | null {
  switch (requiredForm) {
    case 'any':
      return null;
    case 'integer':
      // Nur eine syntaktisch ganze Zahl; wertgleiche Dezimal- oder Brucheingaben nicht.
      return parsed.kind === 'integer' ? null : needsForm('gib das Ergebnis als ganze Zahl an.');
    case 'fraction_reduced': {
      if (parsed.kind === 'integer') {
        return null;
      }
      if (parsed.kind === 'decimal') {
        return needsForm(
          `gib das Ergebnis als ${expected.d === 1 ? 'ganze Zahl' : 'vollständig gekürzten Bruch'} an.`,
        );
      }
      const negativeDenominator = parsed.originalDenominator < 0;
      const reduced = gcdAbs(parsed.originalNumerator, parsed.originalDenominator) === 1;
      if (!negativeDenominator && reduced) {
        return null;
      }
      if (negativeDenominator && reduced) {
        return needsForm('verwende einen positiven Nenner (das Vorzeichen gehört in den Zähler).');
      }
      if (negativeDenominator) {
        return needsForm('kürze vollständig und verwende einen positiven Nenner.');
      }
      return needsForm('kürze vollständig!');
    }
    case 'fraction_denominator': {
      if (targetDenominator === null) {
        throw new Error('fraction_denominator erfordert einen Zielnenner.');
      }
      if (parsed.kind === 'fraction' && parsed.originalDenominator === targetDenominator) {
        return null;
      }
      if (parsed.kind === 'fraction' && parsed.originalDenominator === -targetDenominator) {
        return needsForm(`verwende den positiven Nenner ${targetDenominator}.`);
      }
      return needsForm(`gib den Bruch mit dem Nenner ${targetDenominator} an.`);
    }
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// Single-Choice-Antworten (P2.2.2)
// ---------------------------------------------------------------------------
//
// Bewertet wird ausschließlich die stabile Antwort-ID, nie der Anzeigetext:
// - unbekannte oder leere ID -> invalid_input
// - ID der richtigen Antwortmöglichkeit -> correct
// - ID einer anderen präsentierten Antwortmöglichkeit -> incorrect
// Es gibt keine Teiltreffer und keine Toleranzen.

/** Prüft eine Single-Choice-Antwort anhand der Antwort-ID. */
export function validateChoiceAnswer(
  answerId: string,
  choices: readonly AnswerChoice[],
  expectedChoiceId: string,
): ValidationResult {
  if (choices.length === 0) {
    throw new Error('Single-Choice-Aufgabe ohne Antwortmöglichkeiten.');
  }
  const known = choices.some((choice) => choice.id === expectedChoiceId);
  if (!known) {
    throw new Error(`Richtige Antwort-ID ${expectedChoiceId} ist keine Antwortmöglichkeit.`);
  }
  const selected = choices.find((choice) => choice.id === answerId);
  if (selected === undefined) {
    return { state: 'invalid_input', message: 'Diese Antwortmöglichkeit gibt es nicht.' };
  }
  if (selected.id === expectedChoiceId) {
    return { state: 'correct', message: 'Richtig!' };
  }
  return { state: 'incorrect', message: 'Das ist noch nicht die richtige Antwortmöglichkeit.' };
}

// ---------------------------------------------------------------------------
// Zahlenpaare und Intervalle (W2-4)
// ---------------------------------------------------------------------------
//
// Zahlenpaar: „x|y“, jede Koordinate nach dem Zahlenvertrag von parseInput.
// Intervall: Klammer, linker Rand, „;“, rechter Rand, Klammer, z. B. „]-∞;3]“ oder „[-2;5[“.
//   „[“ links und „]“ rechts: Randwert gehört dazu; umgekehrt gewendete Klammer: Randwert gehört nicht dazu.
//   −∞ ist nur links, ∞ nur rechts zulässig. Eine zum Rand gewendete Klammer bei ∞ ist ein Formfehler.

function invalid(message: string): ValidationResult {
  return { state: 'invalid_input', message: `Ungültige Eingabe: ${message}` };
}

const reason = (error: unknown): string => (error instanceof Error ? error.message : 'Eingabe nicht lesbar.');

/** Prüft ein Zahlenpaar „x|y“. */
export function validatePairAnswer(raw: string, expected: ExpectedPair): ValidationResult {
  const parts = raw.split('|');
  if (parts.length !== 2) return invalid('Gib beide Koordinaten an.');
  const [xRaw, yRaw] = parts as [string, string];
  if (xRaw.trim() === '') return invalid('Die x-Koordinate fehlt.');
  if (yRaw.trim() === '') return invalid('Die y-Koordinate fehlt.');
  let x: Rational;
  let y: Rational;
  try {
    x = parseInput(xRaw, 'number').value;
    y = parseInput(yRaw, 'number').value;
  } catch (error) {
    return invalid(reason(error));
  }
  if (valueEq(x, expected.x) && valueEq(y, expected.y)) return { state: 'correct', message: 'Richtig!' };
  return { state: 'incorrect', message: 'Mindestens eine Koordinate stimmt noch nicht. Prüfe deine Rechnung.' };
}

const INTERVAL = /^([[\]])([^;[\]]*);([^;[\]]*)([[\]])$/;

/** Prüft ein Intervall „[a;b]“ mit offenen oder geschlossenen Rändern und −∞ bzw. ∞. */
export function validateIntervalAnswer(raw: string, expected: ExpectedInterval): ValidationResult {
  const m = INTERVAL.exec(raw.trim().replaceAll('−', '-'));
  if (m === null) return invalid('Gib beide Klammern und beide Ränder an.');
  const [, open, leftRaw, rightRaw, close] = m as unknown as [string, string, string, string, string];
  if (leftRaw === '') return invalid('Der linke Rand fehlt.');
  if (rightRaw === '') return invalid('Der rechte Rand fehlt.');
  if (leftRaw === '∞') return invalid('Links steht −∞ oder eine Zahl.');
  if (rightRaw === '-∞') return invalid('Rechts steht ∞ oder eine Zahl.');
  let left: Rational | null;
  let right: Rational | null;
  try {
    left = leftRaw === '-∞' ? null : parseInput(leftRaw, 'number').value;
    right = rightRaw === '∞' ? null : parseInput(rightRaw, 'number').value;
  } catch (error) {
    return invalid(reason(error));
  }
  const same = (a: Rational | null, b: Rational | null): boolean => (a === null || b === null ? a === b : valueEq(a, b));
  if (!same(left, expected.links) || !same(right, expected.rechts)) {
    return { state: 'incorrect', message: 'Das Intervall stimmt noch nicht. Prüfe die Ränder.' };
  }
  const leftClosed = open === '[';
  const rightClosed = close === ']';
  if ((left !== null && leftClosed !== expected.linksDabei) || (right !== null && rightClosed !== expected.rechtsDabei)) {
    return { state: 'incorrect', message: 'Die Ränder stimmen. Prüfe, ob der Randwert zur Lösungsmenge gehört.' };
  }
  if ((left === null && leftClosed) || (right === null && rightClosed)) {
    return needsForm('bei −∞ und ∞ zeigt die Klammer immer nach außen.');
  }
  return { state: 'correct', message: 'Richtig!' };
}

// ---------------------------------------------------------------------------
// Eingabeformen des Grundwissenskatalogs (GK-1)
// ---------------------------------------------------------------------------
//
// Gemischte Zahl: drei Felder „[-]Ganze|Zähler|Nenner“ oder reiner Bruch „[-]Zähler/Nenner“. Das Vorzeichen gilt für die
//   gesamte gemischte Zahl (R02). Erst der Wert, dann die Form: gleichwertiger unechter Bruch, unechter oder ungekürzter
//   Bruchanteil → needs_form.
// Lösungsmenge: Zahl oder „{}“ für die leere Menge.
// Gitterpunkte: „x|y;x|y“, Reihenfolge ohne Bedeutung.
// Mehrere Felder: „a;b;c“; richtig nur, wenn alle Felder stimmen.
// Reihenfolge: „B,A,C“; richtig ist jede hinterlegte zulässige Reihenfolge.

const DIGITS = /^[0-9]+$/;

/** Prüft eine gemischte Zahl. */
export function validateMixedAnswer(raw: string, expected: Rational): ValidationResult {
  const text = raw.trim().replaceAll('−', '-');
  if (text.length > MAX_INPUT_LENGTH) return invalid('Eingabe zu lang.');
  const falsch: ValidationResult = { state: 'incorrect', message: 'Das Ergebnis stimmt noch nicht. Prüfe deine Rechnung.' };
  if (!text.includes('|')) {
    try {
      const p = parseInput(text, 'fraction');
      if (p.kind === 'decimal') return invalid('Gib eine gemischte Zahl an.');
      return valueEq(p.value, expected) ? needsForm('gib das Ergebnis als gemischte Zahl an.') : falsch;
    } catch (error) {
      return invalid(reason(error));
    }
  }
  const negative = text.startsWith('-');
  const parts = (negative ? text.slice(1) : text).split('|');
  if (parts.length !== 3) return invalid('Gib die ganze Zahl, den Zähler und den Nenner an.');
  const namen = ['Die ganze Zahl', 'Der Zähler', 'Der Nenner'];
  for (const [i, p] of parts.entries()) {
    if (p === '') return invalid(`${namen[i]} fehlt.`);
    if (!DIGITS.test(p)) return invalid(`${namen[i]} darf nur Ziffern enthalten.`);
    if (BigInt(p) > LIMIT_BIG) return invalid('Zahl außerhalb des erlaubten Bereichs.');
  }
  const [g, n, d] = parts.map(BigInt) as [bigint, bigint, bigint];
  if (d === 0n) return invalid('Der Nenner darf nicht null sein.');
  let value: Rational;
  let teil: Rational;
  try {
    const betrag = g * d + n;
    value = canonical(negative ? -betrag : betrag, d);
    teil = canonical(n, d);
  } catch (error) {
    return invalid(reason(error));
  }
  if (!valueEq(value, expected)) return falsch;
  if (n >= d) return needsForm('der Bruch neben der ganzen Zahl muss kleiner als 1 sein.');
  if (BigInt(teil.d) !== d) return needsForm('kürze den Bruch neben der ganzen Zahl vollständig!');
  return { state: 'correct', message: 'Richtig!' };
}

/** Prüft eine Lösungsmenge mit einem Element oder die leere Menge. */
export function validateSolutionSetAnswer(raw: string, wert: Rational | null): ValidationResult {
  const falsch: ValidationResult = { state: 'incorrect', message: 'Die Lösungsmenge stimmt noch nicht. Beachte die Grundmenge.' };
  if (raw.trim() === '{}') return wert === null ? { state: 'correct', message: 'Richtig!' } : falsch;
  try {
    const p = parseInput(raw, 'number');
    return wert !== null && valueEq(p.value, wert) ? { state: 'correct', message: 'Richtig!' } : falsch;
  } catch (error) {
    return invalid(reason(error));
  }
}

const GITTERPUNKT = /^(-?\d{1,3})\|(-?\d{1,3})$/;

/** Prüft angetippte Gitterpunkte. */
export function validateGridAnswer(raw: string, punkte: readonly { readonly x: number; readonly y: number }[]): ValidationResult {
  const teile = raw.trim() === '' ? [] : raw.trim().split(';');
  const gesetzt = new Set<string>();
  for (const t of teile) {
    const m = GITTERPUNKT.exec(t);
    if (m === null) return invalid('Gitterpunkt nicht lesbar.');
    gesetzt.add(`${Number(m[1])}|${Number(m[2])}`);
  }
  if (gesetzt.size !== punkte.length) return invalid(punkte.length === 1 ? 'Setze genau einen Punkt.' : `Setze genau ${punkte.length} Punkte.`);
  if (punkte.every((p) => gesetzt.has(`${p.x}|${p.y}`))) return { state: 'correct', message: 'Richtig!' };
  return {
    state: 'incorrect',
    message: punkte.length === 1 ? 'Der Punkt liegt noch nicht richtig.' : 'Mindestens ein Punkt liegt noch nicht richtig.',
  };
}

/** Prüft mehrere Felder; die Aufgabe ist nur richtig, wenn alle Felder stimmen. */
export function validateFieldsAnswer(raw: string, werte: readonly Rational[]): ValidationResult {
  const teile = raw.split(';');
  if (teile.length !== werte.length || teile.some((t) => t.trim() === '')) return invalid('Fülle alle Felder aus.');
  let alle = true;
  for (const [i, t] of teile.entries()) {
    try {
      if (!valueEq(parseInput(t, 'number').value, werte[i]!)) alle = false;
    } catch (error) {
      return invalid(`Feld ${i + 1}: ${reason(error)}`);
    }
  }
  return alle ? { state: 'correct', message: 'Richtig!' } : { state: 'incorrect', message: 'Mindestens ein Feld stimmt noch nicht. Prüfe jedes Feld.' };
}

/** Prüft eine Reihenfolge „B,A,C“ gegen alle zulässigen Reihenfolgen. */
export function validateOrderAnswer(raw: string, eingabe: Extract<Eingabe, { art: 'reihenfolge' }>): ValidationResult {
  const ids = raw.split(',');
  const bekannt = new Set(eingabe.schritte.map((s) => s.id));
  if (ids.length !== bekannt.size || new Set(ids).size !== ids.length || ids.some((id) => !bekannt.has(id))) return invalid('Ordne alle Schritte.');
  return eingabe.zulaessig.includes(raw)
    ? { state: 'correct', message: 'Richtig!' }
    : { state: 'incorrect', message: 'Die Reihenfolge stimmt noch nicht. Überlege, was jeder Schritt voraussetzt.' };
}

/** Prüft eine Begründung mit Lücken „B,A,D“ gegen alle schlüssigen Belegungen (AF19c). */
export function validateGapsAnswer(raw: string, eingabe: Extract<Eingabe, { art: 'luecken' }>): ValidationResult {
  const ids = raw.split(',');
  const bekannt = new Set(eingabe.bausteine.map((b) => b.id));
  const luecken = eingabe.zulaessig[0]!.split(',').length;
  if (ids.length !== luecken || new Set(ids).size !== ids.length || ids.some((id) => !bekannt.has(id))) return invalid('Fülle alle Lücken.');
  return eingabe.zulaessig.includes(raw)
    ? { state: 'correct', message: 'Richtig!' }
    : { state: 'incorrect', message: 'Die Begründung ist noch nicht schlüssig. Lies sie mit deinen Bausteinen noch einmal von vorn.' };
}

/** Termwert eines Polynoms (Koeffizienten aufsteigend) an der Stelle p/q, mit q^grad multipliziert (exakt). */
function polynomWert(term: readonly number[], x: Rational, grad: number): bigint {
  const [p, q] = [BigInt(x.n), BigInt(x.d)];
  return term.reduce((s, k, i) => s + BigInt(k) * p ** BigInt(i) * q ** BigInt(grad - i), 0n);
}

/** Prüft Schätzwerte (Bereich) und Gegenbeispiele (exakt nachgerechnet). */
function validateRuleAnswer(raw: string, eingabe: Extract<Eingabe, { art: 'bereich' | 'gegenbeispiel' }>): ValidationResult {
  let x: Rational;
  try {
    x = parseInput(raw, 'number').value;
  } catch (error) {
    return invalid(reason(error));
  }
  if (eingabe.art === 'bereich') {
    const kleinerGleich = (a: Rational, b: Rational): boolean => BigInt(a.n) * BigInt(b.d) <= BigInt(b.n) * BigInt(a.d);
    if (!kleinerGleich(eingabe.min, x) || !kleinerGleich(x, eingabe.max)) {
      return { state: 'incorrect', message: 'Dein Schätzwert liegt zu weit weg. Vergleiche noch einmal mit der bekannten Größe.' };
    }
    // Anzahl (QM-E1): Es zählt der Wert, nicht die Schreibweise. 750,0 ist ganzzahlig, 750,5 nicht; gerundet wird nie.
    if (eingabe.groesse.art === 'diskret' && x.d !== 1) {
      return { state: 'needs_form', message: `Hier wird eine Anzahl ganzer ${eingabe.groesse.zaehlt} gesucht. Gib eine ganze Zahl an.` };
    }
    return { state: 'correct', message: 'Richtig!' };
  }
  if ((eingabe.grundmenge === 'N' && (x.d !== 1 || x.n < 1)) || (eingabe.grundmenge === 'Z' && x.d !== 1)) {
    return { state: 'incorrect', message: 'Diese Zahl gehört nicht zur Grundmenge.' };
  }
  if (eingabe.mehrAls !== undefined && x.n <= eingabe.mehrAls * x.d) {
    return { state: 'incorrect', message: `Der Wert muss größer als ${eingabe.mehrAls} sein, damit die Voraussetzung der Behauptung erfüllt ist.` };
  }
  const grad = Math.max(eingabe.term1.length, eingabe.term2.length) - 1;
  return polynomWert(eingabe.term1, x, grad) !== polynomWert(eingabe.term2, x, grad)
    ? { state: 'correct', message: 'Richtig!' }
    : { state: 'incorrect', message: eingabe.mehrAls === undefined ? 'Für diese Zahl haben beide Terme denselben Wert. Suche eine andere Zahl.' : 'Mit diesem Wert stimmt die Behauptung. Suche einen anderen Wert.' };
}

/** Prüft eine Antwort im Validatorformat gegen eine Aufgabe (alle Antworttypen). */
export function validateTaskAnswer(raw: string, task: MathTask): ValidationResult {
  switch (task.answerType) {
    case 'single_choice':
      if (task.expectedChoiceId === null) throw new Error('Single-Choice-Aufgabe ohne richtige Antwort-ID');
      return validateChoiceAnswer(raw, task.choices ?? [], task.expectedChoiceId);
    case 'pair':
      if (task.expectedPair === undefined) throw new Error('Koordinatenaufgabe ohne erwartetes Zahlenpaar');
      return validatePairAnswer(raw, task.expectedPair);
    case 'interval':
      if (task.expectedInterval === undefined) throw new Error('Intervallaufgabe ohne erwartetes Intervall');
      return validateIntervalAnswer(raw, task.expectedInterval);
    case 'mixed':
      return validateMixedAnswer(raw, task.expected);
    case 'solution_set':
      return validateSolutionSetAnswer(raw, eingabeVon(task, 'loesungsmenge').wert);
    case 'grid':
      return validateGridAnswer(raw, eingabeVon(task, 'gitter').punkte);
    case 'fields':
      return validateFieldsAnswer(raw, eingabeVon(task, 'felder').werte);
    case 'order':
      return validateOrderAnswer(raw, eingabeVon(task, 'reihenfolge'));
    case 'gaps':
      return validateGapsAnswer(raw, eingabeVon(task, 'luecken'));
    default:
      if (task.eingabe?.art === 'bereich' || task.eingabe?.art === 'gegenbeispiel') return validateRuleAnswer(raw, task.eingabe);
      return validateAnswer(raw, task.answerType, task.expected, task.requiredForm, task.targetDenominator);
  }
}

/** Eingabestruktur der erwarteten Art; ihr Fehlen ist ein Fehler des Generators. */
export function eingabeVon<A extends Eingabe['art']>(task: MathTask, art: A): Extract<Eingabe, { art: A }> {
  if (task.eingabe?.art !== art) throw new Error(`${task.generatorId}: Aufgabe vom Typ ${task.answerType} ohne Eingabestruktur „${art}“`);
  return task.eingabe as Extract<Eingabe, { art: A }>;
}
