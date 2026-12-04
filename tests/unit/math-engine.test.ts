// Unit-Tests: rationale Arithmetik, deterministischer Zufall,
// Formatierung und Aufgabenfingerprint (P2.2.1).

import { describe, expect, it } from 'vitest';
import { add, div, eq, expandTo, fromInteger, gcd, isInteger, isReduced, lcm, makeRational, mul, sub, valueEq } from '../../src/math/rational';
import { canonicalSeed, createRandom } from '../../src/math/random';
import { formatInteger, fractionPlain, katexInteger } from '../../src/math/formatting';
import { taskFingerprint } from '../../src/math/fingerprint';

describe('Rationale Arithmetik', () => {
  it('kanonisiert Nenner und Vorzeichen', () => {
    expect(eq(makeRational(2, 4), makeRational(1, 2))).toBe(true);
    expect(eq(makeRational(-2, 4), makeRational(-1, 2))).toBe(true);
    expect(eq(makeRational(2, -4), makeRational(-1, 2))).toBe(true);
    expect(eq(makeRational(-2, -4), makeRational(1, 2))).toBe(true);
    expect(eq(makeRational(0, 7), fromInteger(0))).toBe(true);
    expect(() => makeRational(1, 0)).toThrow();
    expect(() => makeRational(1.5, 2)).toThrow();
  });

  it('rechnet exakt ohne Fließkommafehler', () => {
    const sum = add(makeRational(1, 10), makeRational(2, 10));
    expect(valueEq(sum, makeRational(3, 10))).toBe(true);
    expect(eq(sum, makeRational(3, 10))).toBe(true);
    expect(valueEq(add(makeRational(1, 3), makeRational(1, 6)), makeRational(1, 2))).toBe(true);
  });

  it('beherrscht Grundoperationen', () => {
    expect(eq(mul(makeRational(3, 4), makeRational(2, 9)), makeRational(1, 6))).toBe(true);
    expect(eq(div(makeRational(3, 4), makeRational(2, 9)), makeRational(27, 8))).toBe(true);
    expect(eq(sub(makeRational(5, 6), makeRational(1, 4)), makeRational(7, 12))).toBe(true);
    expect(() => div(makeRational(1, 2), fromInteger(0))).toThrow();
  });

  it('erkennt ganze Zahlen und vollständig gekürzte Brüche', () => {
    expect(isInteger(makeRational(8, 4))).toBe(true);
    expect(isInteger(makeRational(7, 4))).toBe(false);
    expect(isReduced(makeRational(7, 12))).toBe(true);
    expect(isReduced({ n: 4, d: 6 })).toBe(false);
    expect(isReduced(fromInteger(-3))).toBe(true);
  });

  it('erweitert exakt auf Vielfachnenner', () => {
    expect(expandTo(makeRational(2, 3), 30)).toEqual({ n: 20, d: 30 });
    expect(valueEq(expandTo(makeRational(2, 3), 30), makeRational(2, 3))).toBe(true);
    expect(() => expandTo(makeRational(2, 3), 25)).toThrow();
    expect(() => expandTo(makeRational(2, 3), 0)).toThrow();
  });

  it('berechnet ggT und kgV', () => {
    expect(gcd(12, 18)).toBe(6);
    expect(gcd(0, 5)).toBe(5);
    expect(lcm(4, 6)).toBe(12);
    expect(() => lcm(0, 5)).toThrow();
  });
});

describe('Deterministischer Zufall', () => {
  it('liefert für gleiche Seeds identische Folgen', () => {
    const a = createRandom('seed-x');
    const b = createRandom('seed-x');
    for (let i = 0; i < 100; i++) {
      expect(a.int(-20, 20)).toBe(b.int(-20, 20));
      expect(a.bool()).toBe(b.bool());
    }
  });

  it('unterscheidet verschiedene Seeds', () => {
    const a = createRandom('seed-a');
    const b = createRandom('seed-b');
    const seqA = Array.from({ length: 20 }, () => a.int(0, 1000));
    const seqB = Array.from({ length: 20 }, () => b.int(0, 1000));
    expect(seqA).not.toEqual(seqB);
  });

  it('respektiert Bereichsgrenzen', () => {
    const r = createRandom('bounds');
    for (let i = 0; i < 500; i++) {
      const v = r.int(-7, 7);
      expect(v).toBeGreaterThanOrEqual(-7);
      expect(v).toBeLessThanOrEqual(7);
    }
    expect(() => r.int(5, 2)).toThrow();
    expect(() => r.pick([])).toThrow();
    expect(() => createRandom('x'.repeat(300))).toThrow();
  });

  it('erzeugt kanonische Test-Seeds', () => {
    expect(canonicalSeed('M05-INT-01', 2, 42)).toBe('M05-INT-01#2#42');
  });
});

describe('Mathematische Formatierung', () => {
  it('verwendet typografisches Minus und Klammern', () => {
    expect(formatInteger(-8)).toBe('\u22128');
    expect(katexInteger(-8)).toBe('(-8)');
    expect(katexInteger(8)).toBe('8');
  });

  it('stellt Brüche im Klartext und als KaTeX dar', () => {
    expect(fractionPlain(makeRational(7, 12))).toBe('7/12');
    expect(fractionPlain(makeRational(-7, 12))).toBe('\u22127/12');
    expect(fractionPlain(fromInteger(5))).toBe('5');
  });
});

describe('Aufgabenfingerprint', () => {
  it('ist unabhängig vom Seed und stabil', () => {
    const params = { a: 5, b: 3, op: '+' };
    const f1 = taskFingerprint('G', 'v', 1, params, 'integer');
    const f2 = taskFingerprint('G', 'v', 1, { op: '+', b: 3, a: 5 }, 'integer');
    expect(f1).toBe(f2);
    expect(f1).toMatch(/^[0-9A-F]{16}$/);
  });

  it('unterscheidet inhaltlich verschiedene Aufgaben', () => {
    const f1 = taskFingerprint('G', 'v', 1, { a: 5 }, 'integer');
    const f2 = taskFingerprint('G', 'v', 1, { a: 6 }, 'integer');
    const f3 = taskFingerprint('G', 'v', 1, { a: 5 }, 'any');
    expect(f1).not.toBe(f2);
    expect(f1).not.toBe(f3);
  });
});
