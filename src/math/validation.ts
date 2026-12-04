// Mathematische Antwortvalidierung (P2.2.1).
// Deterministisch, exakt (rationale Arithmetik), ohne eval.
//
// Parsergrenzen (dokumentiert, um Überläufe und Präzisionsverluste auszuschließen):
// - Eingabelänge maximal 40 Zeichen; keine inneren Leerzeichen.
// - Zulässige Zeichen: Ziffern, Tastaturminus '-', typografisches Minus '−',
//   Dezimalkomma ',', Dezimalpunkt '.', Bruchstrich '/'.
// - Minus nur am Anfang von Zähler bzw. Nenner.
// - Bruch: genau ein '/'; Zähler und Nenner ganze Zahlen, |Wert| ≤ 1 000 000 000,
//   Nenner ≠ 0.
// - Dezimalzahl: genau ein Komma oder Punkt, 1 bis 6 Nachkommastellen.
//   Ein Dezimalpunkt mit genau drei Nachkommastellen wird abgelehnt
//   (möglicherweise ein Tausendertrennzeichen, z. B. „1.000“).
// - Keine Ausdrücke, keine Exponentialschreibweise, kein NaN/Infinity.

import type { AnswerType, Rational, RequiredForm, ValidationState } from './types';
import { makeRational, valueEq } from './rational';

export interface ParsedInput {
  /** Kanonischer Wert der Eingabe (ggT = 1, Nenner positiv). */
  readonly value: Rational;
  /** Ursprünglicher (vorzeichennormalisierter) Nenner der Eingabe. */
  readonly originalDenominator: number;
  readonly kind: 'integer' | 'fraction' | 'decimal';
}

export interface ValidationResult {
  readonly state: ValidationState;
  readonly message: string;
}

const MAX_INPUT_LENGTH = 40;
const MAX_ABS = 1_000_000_000;
const MAX_DECIMALS = 6;

const VALID_CHARS = /^[0-9\-,.\-\u2212/ ]+$/;
const UNSIGNED_INT = /^[0-9]{1,10}$/;
const SIGNED_INT = /^-?[0-9]{1,10}$/;

/** Parst eine Schülereingabe; wirft bei unzulässiger Eingabe einen Fehler mit Grund. */
export function parseInput(raw: string, answerType: AnswerType): ParsedInput {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error('Leere Eingabe.');
  }
  if (trimmed.length > MAX_INPUT_LENGTH) {
    throw new Error('Eingabe zu lang.');
  }
  if (!VALID_CHARS.test(trimmed)) {
    throw new Error('Unzulässige Zeichen.');
  }
  if (trimmed !== trimmed.trim() || /\s/.test(trimmed)) {
    throw new Error('Keine Leerzeichen innerhalb der Eingabe.');
  }
  const unified = trimmed.replaceAll('\u2212', '-');
  if (unified.indexOf('-') > 0 && !unified.includes('/')) {
    throw new Error('Minus nur am Anfang erlaubt.');
  }

  if (unified.includes('/')) {
    if (answerType !== 'fraction') {
      throw new Error('Brucheingabe hier nicht zulässig.');
    }
    const parts = unified.split('/');
    if (parts.length !== 2) {
      throw new Error('Genau ein Bruchstrich erlaubt.');
    }
    const [numRaw, denRaw] = parts as [string, string];
    if (!SIGNED_INT.test(numRaw) || !SIGNED_INT.test(denRaw)) {
      throw new Error('Zähler und Nenner müssen ganze Zahlen sein.');
    }
    const n = Number(numRaw);
    const d = Number(denRaw);
    if (d === 0) {
      throw new Error('Nenner darf nicht null sein.');
    }
    if (Math.abs(n) > MAX_ABS || Math.abs(d) > MAX_ABS) {
      throw new Error('Zahl außerhalb des erlaubten Bereichs.');
    }
    const value = makeRational(n, d);
    return { value, originalDenominator: Math.abs(d), kind: 'fraction' };
  }

  const sepIndex = unified.search(/[,.]/);
  if (sepIndex === -1) {
    if (!SIGNED_INT.test(unified)) {
      throw new Error('Keine gültige ganze Zahl.');
    }
    const n = Number(unified);
    if (Math.abs(n) > MAX_ABS) {
      throw new Error('Zahl außerhalb des erlaubten Bereichs.');
    }
    return { value: makeRational(n, 1), originalDenominator: 1, kind: 'integer' };
  }

  const sepCount = (unified.match(/[,./]/g) ?? []).length;
  if (sepCount !== 1) {
    throw new Error('Nur ein Dezimaltrennzeichen erlaubt.');
  }
  const separator = unified[sepIndex] as ',' | '.';
  const intPart = unified.slice(0, sepIndex);
  const decPart = unified.slice(sepIndex + 1);
  if (!SIGNED_INT.test(intPart)) {
    throw new Error('Keine gültige Zahl vor dem Trennzeichen.');
  }
  if (!UNSIGNED_INT.test(decPart) || decPart.length < 1) {
    throw new Error('Nachkommastellen müssen Ziffern sein.');
  }
  if (decPart.length > MAX_DECIMALS) {
    throw new Error('Höchstens sechs Nachkommastellen.');
  }
  if (separator === '.' && decPart.length === 3) {
    throw new Error('Dezimalpunkt mit drei Nachkommastellen ist unzulässig (Tausendertrennzeichen?).');
  }
  const intDigits = intPart.replace('-', '');
  const scale = 10 ** decPart.length;
  const n = Number(`${intDigits}${decPart}`) * (intPart.startsWith('-') ? -1 : 1);
  if (Math.abs(n) > MAX_ABS * scale) {
    throw new Error('Zahl außerhalb des erlaubten Bereichs.');
  }
  return { value: makeRational(n, scale), originalDenominator: 1, kind: 'decimal' };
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

function checkForm(
  parsed: ParsedInput,
  expected: Rational,
  requiredForm: RequiredForm,
  targetDenominator: number | null,
): ValidationResult | null {
  switch (requiredForm) {
    case 'any':
      return null;
    case 'integer': {
      if (parsed.originalDenominator === 1) {
        return null;
      }
      return {
        state: 'needs_form',
        message: 'Richtig gerechnet – gib das Ergebnis als ganze Zahl an.',
      };
    }
    case 'fraction_reduced': {
      if (parsed.kind === 'decimal') {
        return {
          state: 'needs_form',
          message: `Richtig gerechnet – gib das Ergebnis als ${
            expected.d === 1 ? 'ganze Zahl' : 'vollständig gekürzten Bruch'
          } an.`,
        };
      }
      if (parsed.originalDenominator === 1 && expected.d === 1) {
        return null;
      }
      const n = parsed.value.n;
      const d = parsed.value.d;
      const isReducedForm =
        parsed.value.n === 0
          ? parsed.originalDenominator === 1
          : gcd11(n, d) === 1 && parsed.value.d === parsed.originalDenominator;
      if (isReducedForm) {
        return null;
      }
      return {
        state: 'needs_form',
        message: 'Richtig gerechnet – kürze vollständig!',
      };
    }
    case 'fraction_denominator': {
      if (targetDenominator === null) {
        throw new Error('fraction_denominator erfordert einen Zielnenner.');
      }
      if (parsed.originalDenominator === targetDenominator) {
        return null;
      }
      return {
        state: 'needs_form',
        message: `Richtig gerechnet – gib den Bruch mit dem Nenner ${targetDenominator} an.`,
      };
    }
    default:
      return null;
  }
  function gcd11(a: number, b: number): number {
    return b === 0 ? Math.abs(a) : gcd11(b, a % b);
  }
}
