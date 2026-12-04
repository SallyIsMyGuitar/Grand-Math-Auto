// Mathematische Formatierung nach dem offiziellen Zeichenkatalog (P2.2.1).
// Sichtbare Darstellung: deutsches Dezimalkomma, typografisches Minus (−),
// Multiplikationspunkt (·), Doppelpunkt für Division, senkrechter Bruchstrich
// in der KaTeX-Darstellung. Eingabesyntax bleibt hiervon unberührt.

import type { Rational } from './types';
import { isInteger } from './rational';

export const MINUS = '\u2212';
export const DOT = '\u00b7';
export const DIV = ':';

/** Ganze Zahl mit typografischem Minus (sichtbare Darstellung). */
export function formatInteger(n: number): string {
  return n < 0 ? `${MINUS}${Math.abs(n)}` : String(n);
}

/** Ganze Zahl mit Klammern bei negativen Werten, z. B. (−8) · 6. */
export function formatSignedInteger(n: number): string {
  return n < 0 ? `(${formatInteger(n)})` : String(n);
}

/** KaTeX-Formel für eine ganze Zahl. */
export function katexInteger(n: number): string {
  return n < 0 ? `(-${Math.abs(n)})` : String(n);
}

/** Klartext-Bruchdarstellung mit Schrägstrich (z. B. für Hinzweistexte). */
export function fractionPlain(r: Rational): string {
  if (isInteger(r)) {
    return formatInteger(r.n);
  }
  return `${formatInteger(r.n)}/${r.d}`;
}

/** KaTeX-Senkrechtdarstellung eines Bruchs. */
export function fractionKatex(r: Rational): string {
  if (isInteger(r)) {
    return katexInteger(r.n);
  }
  const sign = r.n < 0 ? '-' : '';
  return `${sign}\\tfrac{${Math.abs(r.n)}}{${r.d}}`;
}

/** KaTeX-Bruch in nicht gekürzter Form (Zähler/Nenner als Zahlen). */
export function fractionKatexRaw(n: number, d: number): string {
  if (d <= 0) {
    throw new Error('KaTeX-Bruch erfordert positiven Nenner.');
  }
  const sign = n < 0 ? '-' : '';
  return `${sign}\\tfrac{${Math.abs(n)}}{${d}}`;
}

/** Formuliert a op b als KaTeX-Kette, z. B. (-8) + 13. */
export function katexBinary(a: number, op: '+' | '\u2212' | '\u00b7' | ':', b: number): string {
  const left = katexInteger(a);
  const right = katexInteger(b);
  if (op === '+' || op === MINUS) {
    return `${left} ${op} ${right}`;
  }
  return `${left} ${op === DOT ? '\\cdot' : ':'} ${right}`;
}

/** Deutsche Dezimalzahl mit Komma aus einem Bruch mit Stufenzahlnenner. */
export function formatDecimalFromRational(r: Rational, maxDecimals = 6): string | null {
  if (isInteger(r)) {
    return formatInteger(r.n);
  }
  let scaled = r;
  for (let i = 0; i <= maxDecimals; i++) {
    if (scaled.d === 1) {
      const digits = String(Math.abs(scaled.n)).padStart(i + 1, '0');
      const intPart = digits.slice(0, digits.length - i);
      const decPart = i > 0 ? ',' + digits.slice(digits.length - i) : '';
      const sign = scaled.n < 0 ? MINUS : '';
      return `${sign}${intPart}${decPart}`;
    }
    scaled = { n: scaled.n * 10, d: scaled.d };
    const g = gcd10(scaled);
    scaled = { n: scaled.n / g, d: scaled.d / g };
  }
  return null;
}

function gcd10(r: { n: number; d: number }): number {
  let x = Math.abs(r.n);
  let y = r.d;
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

/** Antwortsatz für ganzzahlige Ergebnisse mit Einheit. */
export function answerSentenceInteger(value: number, unit: string | null, noun: string): string {
  const numberText = formatInteger(value);
  const withUnit = unit ? `${numberText} ${unit}` : numberText;
  return `${noun}: ${withUnit}.`;
}
