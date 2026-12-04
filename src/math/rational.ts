// Exakte rationale Arithmetik mit Number-Ganzzahlen (P2.2.1).
// Alle auftretenden Aufgabenbereiche bleiben weit unter 2^53; die Grenzen
// werden von makeRational und den Generatoren garantiert. BigInt ist damit
// nicht erforderlich; der Datenvertrag bleibt JSON-kompatibel (n, d als Zahl).

import type { Rational } from './types';

/** Sicherheitsgrenze für Zähler und Nenner. */
export const RATIONAL_LIMIT = 1_000_000_000;

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) {
    throw new Error('kgV mit Null nicht definiert.');
  }
  const value = Math.abs(a * b) / gcd(a, b);
  if (!Number.isInteger(value)) {
    throw new Error('kgV-Überlauf.');
  }
  return value;
}

/** Erzeugt eine kanonische rationale Zahl: ggT(n, d) = 1, d > 0. */
export function makeRational(n: number, d: number): Rational {
  if (!Number.isInteger(n) || !Number.isInteger(d)) {
    throw new Error('Zähler und Nenner müssen ganze Zahlen sein.');
  }
  if (d === 0) {
    throw new Error('Nenner darf nicht null sein.');
  }
  if (Math.abs(n) > RATIONAL_LIMIT || Math.abs(d) > RATIONAL_LIMIT) {
    throw new Error('Zahl außerhalb des erlaubten Bereichs.');
  }
  if (n === 0) {
    return { n: 0, d: 1 };
  }
  const g = gcd(n, d);
  const sign = d < 0 ? -1 : 1;
  return { n: (n / g) * sign, d: (d / g) * sign };
}

export const zero: Rational = { n: 0, d: 1 };

export function fromInteger(n: number): Rational {
  return makeRational(n, 1);
}

export function eq(a: Rational, b: Rational): boolean {
  return a.n === b.n && a.d === b.d;
}

export function isInteger(r: Rational): boolean {
  return r.d === 1;
}

export function add(a: Rational, b: Rational): Rational {
  return makeRational(a.n * b.d + b.n * a.d, a.d * b.d);
}

export function sub(a: Rational, b: Rational): Rational {
  return makeRational(a.n * b.d - b.n * a.d, a.d * b.d);
}

export function mul(a: Rational, b: Rational): Rational {
  return makeRational(a.n * b.n, a.d * b.d);
}

export function div(a: Rational, b: Rational): Rational {
  if (b.n === 0) {
    throw new Error('Division durch null.');
  }
  return makeRational(a.n * b.d, a.d * b.n);
}

export function negate(a: Rational): Rational {
  return { n: -a.n, d: a.d };
}

export function abs(a: Rational): Rational {
  return { n: Math.abs(a.n), d: a.d };
}

/** Wertvergleich über Kreuzmultiplikation (exakt, ohne Fließkommazahlen). */
export function valueEq(a: Rational, b: Rational): boolean {
  return a.n * b.d === b.n * a.d;
}

/** Prüft, ob der Bruch bereits vollständig gekürzt ist (bei d > 1). */
export function isReduced(r: Rational): boolean {
  if (r.d === 1) {
    return true;
  }
  return gcd(r.n, r.d) === 1;
}

/** Erweitert einen Bruch exakt auf den Zielnenner (muss Vielfaches sein). */
export function expandTo(r: Rational, targetDenominator: number): Rational {
  if (!Number.isInteger(targetDenominator) || targetDenominator <= 0) {
    throw new Error('Ungültiger Zielnenner.');
  }
  if (targetDenominator % r.d !== 0) {
    throw new Error('Zielnenner ist kein Vielfaches des Nenners.');
  }
  const f = targetDenominator / r.d;
  return { n: r.n * f, d: targetDenominator };
}
