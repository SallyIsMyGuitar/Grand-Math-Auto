// Unit-Tests: rationale Arithmetik, deterministischer Zufall,
// Formatierung und Aufgabenfingerprint (P2.2.1).

import { describe, expect, it } from 'vitest';
import { add, div, eq, expandTo, fromInteger, gcd, isInteger, isReduced, lcm, makeRational, mul, negate, sub, valueEq } from '../../src/math/rational';
import { canonicalSeed, createRandom } from '../../src/math/random';
import { formatInteger, fractionPlain, katexInteger } from '../../src/math/formatting';
import { canonicalContentJson, taskFingerprint, type FingerprintContent } from '../../src/math/fingerprint';
import { generateTask } from '../../src/math/registry';
import type { MathTask } from '../../src/math/types';
import { RATIONAL_LIMIT } from '../../src/math/rational';
import { bdiv, beq, bgcd, bmul, bsub, badd, type BigRat } from './mathReference';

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

const LIMIT = BigInt(RATIONAL_LIMIT);

function inLimit(r: BigRat): boolean {
  return (r.n < 0n ? -r.n : r.n) <= LIMIT && r.d <= LIMIT;
}

function big(r: { n: number; d: number }): BigRat {
  return { n: BigInt(r.n), d: BigInt(r.d) };
}

describe('Exakte rationale Arithmetik im gesamten Wertebereich (R01)', () => {
  const a = makeRational(999_999_999, 1_000_000_000);
  const b = makeRational(999_999_998, 999_999_999);

  it('unterscheidet Werte, deren Kreuzprodukte sich um 1 unterscheiden', () => {
    expect(valueEq(a, b)).toBe(false);
    expect(valueEq(b, a)).toBe(false);
    expect(valueEq(a, makeRational(999_999_999, 1_000_000_000))).toBe(true);
    // nichtkanonische Darstellungen werden exakt verglichen
    expect(valueEq({ n: 2_000_000_000, d: 4_000_000_000 }, makeRational(1, 2))).toBe(true);
    expect(valueEq({ n: 9_007_199_254_740_991, d: 1 }, { n: 9_007_199_254_740_990, d: 1 })).toBe(false);
    expect(() => valueEq({ n: 1, d: 0 }, makeRational(1, 2))).toThrow();
  });

  it('liefert zulässige gekürzte Ergebnisse trotz großer Zwischenprodukte', () => {
    expect(add(a, { n: -a.n, d: a.d })).toEqual({ n: 0, d: 1 });
    expect(sub(a, a)).toEqual({ n: 0, d: 1 });
    expect(mul(a, makeRational(1_000_000_000, 999_999_999))).toEqual({ n: 1, d: 1 });
    expect(div(a, a)).toEqual({ n: 1, d: 1 });
    expect(div(b, b)).toEqual({ n: 1, d: 1 });
    expect(makeRational(2_000_000_000, 4_000_000_000)).toEqual({ n: 1, d: 2 });
  });

  it('wirft kontrolliert statt zu runden', () => {
    expect(() => mul(a, a)).toThrow(); // 999999998000000001/10^18 liegt außerhalb
    expect(() => add(a, b)).toThrow();
    expect(() => makeRational(1_000_000_001, 1)).toThrow();
    expect(() => makeRational(Number.MAX_SAFE_INTEGER + 1, 1)).toThrow();
    expect(() => makeRational(0.5, 1)).toThrow();
  });

  it('ggT und kgV für ganze Zahlen exakt', () => {
    expect(lcm(999_999_992, 999_999_992)).toBe(999_999_992);
    expect(() => lcm(999_999_999, 999_999_998)).toThrow(); // 999999997000000002 > 2^53 − 1
    expect(BigInt(lcm(94_906_265, 94_906_266))).toBe(94_906_265n * 94_906_266n);
    expect(lcm(3_000_000, 4_000_000)).toBe(12_000_000);
    expect(gcd(999_999_999, 999_999_998)).toBe(1);
    expect(gcd(2 ** 52, 2 ** 40)).toBe(2 ** 40);
    expect(() => gcd(2 ** 53, 2)).toThrow();
  });

  it('expandTo erzeugt exakte, absichtlich ungekürzte Darstellungen oder wirft', () => {
    expect(() => expandTo(fromInteger(999_999_999), 999_999_999)).toThrow(); // 999999998000000001 > 2^53 − 1
    expect(expandTo(fromInteger(999_999_999), 9_007)).toEqual({ n: 999_999_999 * 9_007, d: 9_007 });
    expect(expandTo(makeRational(1, 2), 4)).toEqual({ n: 2, d: 4 });
    expect(isReduced(expandTo(makeRational(1, 2), 4))).toBe(false);
    expect(valueEq(expandTo(makeRational(999_999_999, 1_000_000_000), 1_000_000_000), makeRational(999_999_999, 1_000_000_000))).toBe(true);
    const e = expandTo(makeRational(999_999_999, 1_000_000_000), 9_000_000_000);
    expect(BigInt(e.n)).toBe(999_999_999n * 9n);
    expect(Number.isSafeInteger(e.n)).toBe(true);
  });

  it('normalisiert −0', () => {
    expect(Object.is(negateZero(), 0)).toBe(true);
    expect(Object.is(fromInteger(-0).n, 0)).toBe(true);
  });

  it('stimmt über den gesamten Wertebereich mit einer unabhängigen BigInt-Referenz überein', () => {
    const rand = createRandom('r01-reference');
    const pickComponent = (): number => {
      switch (rand.int(0, 4)) {
        case 0:
          return rand.int(1, 20);
        case 1:
          return rand.int(1, 1_000_000_000);
        case 2:
          return 1_000_000_000 - rand.int(0, 50);
        case 3:
          return rand.int(1, 1_000_000_000) % 31_623;
        default:
          return rand.int(1, 1_000_000);
      }
    };
    const randomRational = (): { n: number; d: number } => {
      const d = Math.max(1, pickComponent());
      const n = pickComponent() * (rand.bool() ? 1 : -1);
      return makeRational(n, d);
    };
    let compared = 0;
    let beyondSafe = 0;
    let thrown = 0;
    for (let i = 0; i < 4000; i++) {
      const x = randomRational();
      // Jedes vierte Paar: y = d/m, damit sich große Faktoren beim Kürzen aufheben.
      const y = i % 4 === 0 ? makeRational(x.d, Math.max(1, pickComponent())) : randomRational();
      const bx = big(x);
      const by = big(y);
      expect(valueEq(x, y)).toBe(beq(bx, by));
      const cases: [string, () => { n: number; d: number }, () => BigRat | null][] = [
        ['add', () => add(x, y), () => badd(bx, by)],
        ['sub', () => sub(x, y), () => bsub(bx, by)],
        ['mul', () => mul(x, y), () => bmul(bx, by)],
        ['div', () => div(x, y), () => (y.n === 0 ? null : bdiv(bx, by))],
      ];
      for (const [, actual, reference] of cases) {
        const ref = reference();
        if (ref === null) {
          expect(actual).toThrow();
          continue;
        }
        if (inLimit(ref)) {
          const got = actual();
          expect(got).toEqual({ n: Number(ref.n), d: Number(ref.d) });
          compared++;
          if (bx.d * by.d > BigInt(Number.MAX_SAFE_INTEGER)) {
            beyondSafe++;
          }
        } else {
          expect(actual).toThrow();
          thrown++;
        }
      }
      if (x.n !== 0) {
        expect(makeRational(x.n * 2, x.d * 2)).toEqual(x);
      }
      expect(bgcd(BigInt(x.n), BigInt(x.d))).toBe(1n);
    }
    expect(compared).toBeGreaterThan(1500);
    // Zulässige Ergebnisse, deren ungekürzte Zwischenprodukte 2^53 − 1 überschreiten:
    expect(beyondSafe).toBeGreaterThan(50);
    expect(thrown).toBeGreaterThan(100);
  });
});

function negateZero(): number {
  return negate(fromInteger(0)).n;
}

describe('Aufgabenfingerprint (inhaltsbezogen)', () => {
  const content: FingerprintContent = {
    prompt: 'Berechne.',
    promptFormula: '3 + 5 = \;?',
    figure: null,
    answerType: 'number',
    requiredForm: 'integer',
    targetDenominator: null,
  };

  it('ist stabil und hat 16 Hex-Zeichen', () => {
    expect(taskFingerprint(content)).toMatch(/^[0-9A-F]{16}$/);
    expect(taskFingerprint({ ...content })).toBe(taskFingerprint(content));
  });

  it('unterscheidet Inhalt, Antwortform, Zielnenner und Abbildung', () => {
    const f = taskFingerprint(content);
    expect(taskFingerprint({ ...content, promptFormula: '3 + 6 = \;?' })).not.toBe(f);
    expect(taskFingerprint({ ...content, promptFormula: '5 + 3 = \;?' })).not.toBe(f);
    expect(taskFingerprint({ ...content, requiredForm: 'any' })).not.toBe(f);
    expect(taskFingerprint({ ...content, targetDenominator: 30 })).not.toBe(taskFingerprint({ ...content, targetDenominator: 60 }));
    const fig = { kind: 'teilflaechen-raster', zeilen: 1, spalten: 6, gefaerbt: [0, 1, 2, 3] } as const;
    expect(taskFingerprint({ ...content, figure: fig })).not.toBe(f);
    expect(taskFingerprint({ ...content, figure: { ...fig, gefaerbt: [0, 1, 2] } })).not.toBe(taskFingerprint({ ...content, figure: fig }));
  });

  it('kanonische Objektschlüsselreihenfolge, auch verschachtelt', () => {
    const a = { ...content, figure: { kind: 'teilflaechen-raster', zeilen: 2, spalten: 3, gefaerbt: [0] } } as FingerprintContent;
    const b = {
      figure: { gefaerbt: [0], spalten: 3, zeilen: 2, kind: 'teilflaechen-raster' },
      targetDenominator: null,
      requiredForm: 'integer',
      answerType: 'number',
      promptFormula: '3 + 5 = \;?',
      prompt: 'Berechne.',
    } as FingerprintContent;
    expect(canonicalContentJson(a)).toBe(canonicalContentJson(b));
    expect(taskFingerprint(a)).toBe(taskFingerprint(b));
  });

  it('R07: öffentlich auf eine vollständige MathTask angewendet – nur die sechs Inhaltsfelder zählen', () => {
    // Identisch präsentierte Aufgaben mit gleicher Antwortform (Seeds seit AN-E3 neu gesucht; vorher review/41 und review/54).
    const a = generateTask('M06-FRAC-02', 1, 'review/74');
    const b = generateTask('M06-FRAC-02', 1, 'review/102');
    expect(a.promptFormula).toBe(b.promptFormula);
    expect(taskFingerprint(a)).toBe(taskFingerprint(b));
    expect(taskFingerprint(a)).toBe(a.fingerprint);
    expect(taskFingerprint(b)).toBe(b.fingerprint);

    const clone = (changes: Partial<MathTask>): MathTask => ({ ...a, ...changes });
    const reference = taskFingerprint(a);
    // Änderung allein des Seeds / der Generator-ID / der Stufe / der internen Variante
    // / der Hinweise / der Musterlösung verändert den öffentlichen Fingerprint nicht.
    expect(taskFingerprint(clone({ seed: 'other' }))).toBe(reference);
    expect(taskFingerprint(clone({ generatorId: 'M99-XX-00' }))).toBe(reference);
    expect(taskFingerprint(clone({ difficulty: 3 }))).toBe(reference);
    expect(taskFingerprint(clone({ variant: 'interne-andere-variante' }))).toBe(reference);
    expect(taskFingerprint(clone({ hint1: { text: 'Völlig anderer Hinweis.', formula: null } }))).toBe(reference);
    expect(taskFingerprint(clone({ solution: [{ text: 'Andere Lösung.', formula: null }] }))).toBe(reference);
    expect(taskFingerprint(clone({ params: { andere: [1, 2, 3] } }))).toBe(reference);
    // zusätzliche Laufzeit-Eigenschaften am Objekt haben keinen Einfluss
    expect(taskFingerprint({ ...a, extra: 'metadaten' } as MathTask)).toBe(reference);

    // unterschiedliche mathematische Aufgaben und Antwortformen bleiben unterscheidbar
    expect(taskFingerprint(clone({ promptFormula: '3 + 6 = \\;?' }))).not.toBe(reference);
    expect(taskFingerprint(clone({ requiredForm: 'any' }))).not.toBe(reference);
    expect(taskFingerprint(generateTask('M06-FRAC-02', 1, 'review/42'))).not.toBe(reference);
    expect(taskFingerprint(generateTask('M05-INT-01', 1, 'review/41'))).not.toBe(reference);
  });
});
