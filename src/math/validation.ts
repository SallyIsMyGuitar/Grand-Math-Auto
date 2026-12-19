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

import type { AnswerChoice, AnswerType, Rational, RequiredForm, ValidationState } from './types';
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
      throw new Error('Brucheingabe hier nicht zulässig.');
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
  if (answerType === 'single_choice') {
    throw new Error('Single-Choice-Antworten werden mit validateChoiceAnswer geprüft.');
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
