// Exakte rationale Arithmetik (P2.2.1, Nachbesserung P2.2.1.1).
//
// Öffentlicher Datentyp: { n: number, d: number } (JSON-kompatibel, keine BigInt-Werte).
// Intern werden alle Zwischenrechnungen mit BigInt exakt ausgeführt, vollständig
// gekürzt und erst danach gegen die Grenzen geprüft. Erst dann erfolgt die
// Rückkonvertierung zu Number (exakt darstellbar, da ≤ 10^9 < 2^53).
//
// Dokumentierte Grenzen:
// - Kanonische Werte (Rational): ggT(n, d) = 1, d > 0, |n| ≤ 10^9, d ≤ 10^9.
//   makeRational/add/sub/mul/div prüfen die Grenze am gekürzten Ergebnis; ein Ergebnis
//   außerhalb des Bereichs führt zu einem kontrollierten Fehler (nie zu einem gerundeten Wert).
// - Nichtkanonische Darstellungen (Fraction, z. B. expandTo): Zähler und Nenner
//   müssen sichere ganze Zahlen sein (|x| ≤ 2^53 − 1); Ergebnisse darüber werfen einen Fehler.
// - Ganzzahlige Hilfsfunktionen gcd/lcm: Eingaben und Ergebnis sind sichere ganze Zahlen.
// - valueEq vergleicht beliebige Fractions mit sicheren ganzzahligen Komponenten exakt.

import type { Fraction, Rational } from './types';

/** Grenze für Zähler und Nenner kanonischer Werte. */
export const RATIONAL_LIMIT = 1_000_000_000;

const LIMIT_BIG = BigInt(RATIONAL_LIMIT);
const MAX_SAFE_BIG = BigInt(Number.MAX_SAFE_INTEGER);

function requireSafeInteger(value: number, label: string): void {
  if (!Number.isSafeInteger(value)) {
    throw new Error(`${label} muss eine sichere ganze Zahl sein.`);
  }
}

function bigAbs(x: bigint): bigint {
  return x < 0n ? -x : x;
}

function bigGcd(a: bigint, b: bigint): bigint {
  let x = bigAbs(a);
  let y = bigAbs(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

/**
 * Exakte Kürzung mit BigInt; Grenzprüfung erst am gekürzten Ergebnis.
 * Einzige Stelle, an der kanonische Werte erzeugt werden.
 */
export function reduceExact(n: bigint, d: bigint): Rational {
  if (d === 0n) {
    throw new Error('Nenner darf nicht null sein.');
  }
  if (n === 0n) {
    return { n: 0, d: 1 };
  }
  const g = bigGcd(n, d);
  let rn = n / g;
  let rd = d / g;
  if (rd < 0n) {
    rn = -rn;
    rd = -rd;
  }
  if (bigAbs(rn) > LIMIT_BIG || rd > LIMIT_BIG) {
    throw new Error('Ergebnis außerhalb des unterstützten Bereichs.');
  }
  return { n: Number(rn), d: Number(rd) };
}

/** Größter gemeinsamer Teiler (sichere ganze Zahlen, Ergebnis ≥ 0). */
export function gcd(a: number, b: number): number {
  requireSafeInteger(a, 'Argument');
  requireSafeInteger(b, 'Argument');
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

/** Kleinstes gemeinsames Vielfaches; Ergebnis muss eine sichere ganze Zahl sein. */
export function lcm(a: number, b: number): number {
  requireSafeInteger(a, 'Argument');
  requireSafeInteger(b, 'Argument');
  if (a === 0 || b === 0) {
    throw new Error('kgV mit Null nicht definiert.');
  }
  const x = BigInt(a);
  const y = BigInt(b);
  const value = (bigAbs(x) / bigGcd(x, y)) * bigAbs(y);
  if (value > MAX_SAFE_BIG) {
    throw new Error('kgV außerhalb des exakt darstellbaren Bereichs.');
  }
  return Number(value);
}

/** Erzeugt eine kanonische rationale Zahl: ggT(n, d) = 1, d > 0 (Grenzen siehe oben). */
export function makeRational(n: number, d: number): Rational {
  requireSafeInteger(n, 'Zähler');
  requireSafeInteger(d, 'Nenner');
  return reduceExact(BigInt(n), BigInt(d));
}

export const zero: Rational = { n: 0, d: 1 };

export function fromInteger(n: number): Rational {
  return makeRational(n, 1);
}

/** Strukturelle Gleichheit kanonischer Werte (Zähler und Nenner identisch). */
export function eq(a: Rational, b: Rational): boolean {
  return a.n === b.n && a.d === b.d;
}

export function isInteger(r: Rational): boolean {
  return r.d === 1;
}

const big = (r: Fraction): { n: bigint; d: bigint } => ({ n: BigInt(r.n), d: BigInt(r.d) });

export function add(a: Rational, b: Rational): Rational {
  const x = big(a);
  const y = big(b);
  return reduceExact(x.n * y.d + y.n * x.d, x.d * y.d);
}

export function sub(a: Rational, b: Rational): Rational {
  const x = big(a);
  const y = big(b);
  return reduceExact(x.n * y.d - y.n * x.d, x.d * y.d);
}

export function mul(a: Rational, b: Rational): Rational {
  const x = big(a);
  const y = big(b);
  return reduceExact(x.n * y.n, x.d * y.d);
}

export function div(a: Rational, b: Rational): Rational {
  if (b.n === 0) {
    throw new Error('Division durch null.');
  }
  const x = big(a);
  const y = big(b);
  return reduceExact(x.n * y.d, x.d * y.n);
}

export function negate(a: Rational): Rational {
  return { n: a.n === 0 ? 0 : -a.n, d: a.d };
}

export function abs(a: Rational): Rational {
  return { n: Math.abs(a.n), d: a.d };
}

/** Exakter Wertvergleich beliebiger Darstellungen (Kreuzmultiplikation mit BigInt). */
export function valueEq(a: Fraction, b: Fraction): boolean {
  if (a.d === 0 || b.d === 0) {
    throw new Error('Nenner darf nicht null sein.');
  }
  return BigInt(a.n) * BigInt(b.d) === BigInt(b.n) * BigInt(a.d);
}

/** Prüft, ob Zähler und Nenner teilerfremd sind (ggT = 1; null nur als 0/1). */
export function isReduced(r: Fraction): boolean {
  return gcd(r.n, r.d) === 1;
}

/**
 * Erweitert einen Bruch exakt auf den Zielnenner (muss Vielfaches des Nenners sein).
 * Absichtlich nichtkanonisch (ungekürzt); Komponenten müssen sichere ganze Zahlen sein.
 */
export function expandTo(r: Rational, targetDenominator: number): Fraction {
  if (!Number.isSafeInteger(targetDenominator) || targetDenominator <= 0) {
    throw new Error('Ungültiger Zielnenner.');
  }
  if (targetDenominator % r.d !== 0) {
    throw new Error('Zielnenner ist kein Vielfaches des Nenners.');
  }
  const factor = BigInt(targetDenominator / r.d);
  const numerator = BigInt(r.n) * factor;
  if (bigAbs(numerator) > MAX_SAFE_BIG) {
    throw new Error('Erweiterter Zähler außerhalb des exakt darstellbaren Bereichs.');
  }
  return { n: Number(numerator), d: targetDenominator };
}
