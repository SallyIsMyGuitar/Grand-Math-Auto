// Interne strukturierte Darstellung linearer Terme a · x + b (P2.2.4, M06-ALG-01/02).
//
// Kleine, bewusst einfache Termdarstellung: Koeffizient und konstanter Anteil als
// exakte rationale Zahlen. Keine allgemeine Algebraengine, kein eval, kein new Function.
// Alle Operationen laufen über die bestehende rationale Arithmetik (rational.ts);
// Normalisierung ergibt sich exakt aus der Arithmetik (jedes Element ist bereits kanonisch).

import type { Rational } from '../types';
import { add, eq, fromInteger, isInteger, makeRational, mul, sub } from '../rational';
import { MINUS, formatDecimalFromRational } from '../formatting';

/** Linearer Term in Normalform: T(x) = a · x + b mit exakten rationalen a und b. */
export interface LinTerm {
  readonly a: Rational;
  readonly b: Rational;
}

/** Term aus ganzen Koeffizienten (a ≠ 0 nicht erzwungen). */
export function linFromIntegers(a: number, b: number): LinTerm {
  return { a: fromInteger(a), b: fromInteger(b) };
}

/** Term aus rationalen Koeffizienten. */
export function linFromRationals(a: Rational, b: Rational): LinTerm {
  return { a, b };
}

/** Exakte Addition zweier linearer Terme. */
export function linAdd(t1: LinTerm, t2: LinTerm): LinTerm {
  return { a: add(t1.a, t2.a), b: add(t1.b, t2.b) };
}

/** Exakte Subtraktion zweier linearer Terme. */
export function linSub(t1: LinTerm, t2: LinTerm): LinTerm {
  return { a: sub(t1.a, t2.a), b: sub(t1.b, t2.b) };
}

/** Multiplikation eines Terms mit einer rationalen Zahl (Skalierung). */
export function linScale(t: LinTerm, k: Rational): LinTerm {
  return { a: mul(t.a, k), b: mul(t.b, k) };
}

/** Termwert an einer rationalen Stelle, exakt. */
export function linEval(t: LinTerm, x: Rational): Rational {
  return add(mul(t.a, x), t.b);
}

/** Strukturelle Äquivalenz (gleiche Normalform, nicht nur einzelne Termwerte). */
export function linEq(t1: LinTerm, t2: LinTerm): boolean {
  return eq(t1.a, t2.a) && eq(t1.b, t2.b);
}

// ---------------------------------------------------------------------------
// Schulübliche Darstellung (KaTeX und Klartext)
// ---------------------------------------------------------------------------

/** KaTeX-Zahl aus einer rationalen Zahl (Komma als {,}, Minus als '-'). */
export function linKatexNumber(r: Rational): string {
  if (isInteger(r)) {
    return r.n < 0 ? `(-${Math.abs(r.n)})` : String(r.n);
  }
  const text = formatDecimalFromRational(r);
  if (text === null) {
    throw new Error('Koeffizient ist keine endliche Dezimalzahl.');
  }
  const sign = r.n < 0 ? '-' : '';
  return `${sign}${text.replace(',', '{,}')}`;
}

/** Klartextzahl mit typografischem Minus und deutschem Dezimalkomma. */
export function linPlainNumber(r: Rational): string {
  if (isInteger(r)) {
    return r.n < 0 ? `${MINUS}${Math.abs(r.n)}` : String(r.n);
  }
  const text = formatDecimalFromRational(r);
  if (text === null) {
    throw new Error('Koeffizient ist keine endliche Dezimalzahl.');
  }
  return text;
}

function coefficientKatex(a: Rational): string | null {
  if (a.n === 0) {
    return null;
  }
  if (isInteger(a)) {
    if (a.n === 1) {
      return '';
    }
    if (a.n === -1) {
      return '-';
    }
    return String(a.n);
  }
  return linKatexNumber(a);
}

/** KaTeX-Darstellung eines linearen Terms, z. B. „8x + 12“, „x − 4“, „1{,}5x − 2“. */
export function linKatex(t: LinTerm): string {
  const k = coefficientKatex(t.a);
  if (k === null) {
    return linKatexNumber(t.b);
  }
  const head = `${k}x`;
  if (t.b.n === 0) {
    return head;
  }
  const op = t.b.n < 0 ? '-' : '+';
  return `${head} ${op} ${linKatexNumber({ n: t.b.n < 0 ? -t.b.n : t.b.n, d: t.b.d })}`;
}

/** Klartext-Darstellung (typografisches Minus, Multiplikationspunkt), z. B. „8x − 12“. */
export function linPlain(t: LinTerm): string {
  const k = coefficientKatex(t.a);
  if (k === null) {
    return linPlainNumber(t.b);
  }
  const head = `${k}x`;
  if (t.b.n === 0) {
    return head;
  }
  const op = t.b.n < 0 ? MINUS : '+';
  return `${head} ${op} ${linPlainNumber({ n: t.b.n < 0 ? -t.b.n : t.b.n, d: t.b.d })}`;
}

/** KaTeX für k · (x + c) mit ganzen k, c; c kann negativ sein („k · (x − c)“). */
export function katexKlammer(k: number, c: number): string {
  const op = c < 0 ? '-' : '+';
  return `${k} \\cdot (x ${op} ${Math.abs(c)})`;
}

/** Klartext für k · (x + c). */
export function plainKlammer(k: number, c: number): string {
  const op = c < 0 ? MINUS : '+';
  return `${k} · (x ${op} ${Math.abs(c)})`;
}

/** Dezimalkoeffizient aus Zehnteln, z. B. 15 → 1,5; Alternative zu makeRational. */
export function dezimal(halbe: number): Rational {
  if (halbe % 2 === 0) {
    return fromInteger(halbe / 2);
  }
  return makeRational(halbe, 2);
}
