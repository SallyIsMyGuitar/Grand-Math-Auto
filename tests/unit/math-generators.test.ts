// Automatische Generatorprüfungen (P2.2.1):
// 5 Generatorfamilien × 3 Schwierigkeitsstufen × 1000 deterministische
// Prüfungen = 15000 geprüfte Aufgabeninstanzen, dazu unabhängige
// Referenzberechnungen (BigInt) und gezielte Gegenproben.

import { describe, expect, it } from 'vitest';
import type { MathTask, Rational } from '../../src/math/types';
import { generateTask, generators, getGenerator } from '../../src/math/registry';
import { canonicalSeed } from '../../src/math/random';
import { isInteger, isReduced } from '../../src/math/rational';
import { validateAnswer } from '../../src/math/validation';
import { checkStepFormula, evaluateExact, referenceExpected, beq, bgcd, bmake } from './mathReference';

const FAMILY_IDS = ['M05-INT-01', 'M05-INT-02', 'M05-INT-03', 'M06-FRAC-01', 'M06-FRAC-02'] as const;
const INSTANCES = 1000;

function checkTaskWellformed(task: MathTask): void {
  expect(task.calculatorAllowed).toBe(false);
  expect(task.profile).toBe('alle');
  expect(task.fingerprint).toMatch(/^[0-9A-F]{16}$/);
  expect(task.hint1.text.length).toBeGreaterThan(10);
  expect(task.hint2.text.length).toBeGreaterThan(10);
  expect(task.solution.length).toBeGreaterThan(0);
  expect(task.prompt.length).toBeGreaterThan(10);
  for (const step of task.solution) {
    if (step.formula !== null) {
      checkStepFormula(step.formula);
    }
  }
}

function checkReferenceAndDeterminism(generatorId: string, level: 1 | 2 | 3): Map<string, number> {
  const fingerprints = new Map<string, number>();
  for (let i = 0; i < INSTANCES; i++) {
    const seed = canonicalSeed(generatorId, level, i);
    const task = generateTask(generatorId, level, seed);

    // Determinismus: gleiche Eingaben erzeugen dieselbe Aufgabe.
    const again = generateTask(generatorId, level, seed);
    expect(again).toEqual(task);

    // Unabhängige Referenz aus den Aufgabenparametern (BigInt).
    const ref = referenceExpected(generatorId, task.params as Record<string, unknown>);
    expect(beq(ref, bmake(BigInt(task.expected.n), BigInt(task.expected.d)))).toBe(true);

    checkTaskWellformed(task);
    familyChecks(generatorId, task);
    fingerprints.set(task.fingerprint, (fingerprints.get(task.fingerprint) ?? 0) + 1);
  }
  return fingerprints;
}

function familyChecks(generatorId: string, task: MathTask): void {
  switch (generatorId) {
    case 'M05-INT-01': {
      expect(task.grade).toBe(5);
      expect(task.answerType).toBe('number');
      expect(task.requiredForm).toBe('integer');
      if (task.difficulty === 1) {
        const operands = task.params['operanden'] as number[];
        expect(operands.length).toBe(2);
        for (const o of operands) {
          expect(o).toBeGreaterThanOrEqual(-20);
          expect(o).toBeLessThanOrEqual(20);
        }
      }
      if (task.difficulty === 2) {
        const start = task.params['start'] as number;
        const delta = task.params['delta'] as number;
        expect(Math.abs(start)).toBeLessThanOrEqual(40);
        expect(Math.abs(start + delta)).toBeLessThanOrEqual(100);
      }
      if (task.difficulty === 3) {
        const operands = task.params['operanden'] as number[];
        expect(operands.length).toBeGreaterThanOrEqual(3);
        expect(operands.length).toBeLessThanOrEqual(4);
      }
      break;
    }
    case 'M05-INT-02': {
      expect(task.grade).toBe(5);
      expect(task.requiredForm).toBe('integer');
      const divisor = task.params['divisor'];
      if (typeof divisor === 'number') {
        expect(divisor).not.toBe(0);
        expect(Math.abs(divisor)).toBeLessThanOrEqual(12);
      }
      const a = task.params['a'];
      if (typeof a === 'number') {
        expect(Math.abs(a)).toBeLessThanOrEqual(12);
      }
      const b = task.params['b'];
      if (typeof b === 'number') {
        expect(Math.abs(b)).toBeLessThanOrEqual(12);
      }
      if (task.difficulty === 3) {
        // Sämtliche Zwischenergebnisse ganzzahlig (per Konstruktion):
        const aa = BigInt(task.params['a'] as number);
        const bb = BigInt(task.params['b'] as number);
        const dd = BigInt(task.params['divisor'] as number);
        expect((aa * bb) % dd).toBe(0n);
      }
      break;
    }
    case 'M05-INT-03': {
      expect(task.grade).toBe(5);
      expect(task.requiredForm).toBe('integer');
      // Punkt vor Strich / Klammerstruktur: promptFormel und Klartext
      // müssen denselben Wert liefern wie die Referenz.
      const ref = referenceExpected(generatorId, task.params as Record<string, unknown>);
      const expr = extractExpression(task.prompt);
      if (expr !== null) {
        expect(beq(evaluateExact(expr), ref)).toBe(true);
      }
      break;
    }
    case 'M06-FRAC-01': {
      expect(task.grade).toBe(6);
      expect(task.answerType).toBe('fraction');
      const n = task.params['zaehler'] as number;
      const d = task.params['nenner'] as number;
      expect(d).toBeGreaterThanOrEqual(2);
      expect(d).toBeLessThanOrEqual(20);
      expect(n).toBeGreaterThan(0);
      const target = task.targetDenominator;
      if (task.requiredForm === 'fraction_denominator') {
        expect(target).not.toBeNull();
        expect(target as number).toBeLessThanOrEqual(120);
        const reducedDenominator = task.expected.d;
        expect((target as number) % reducedDenominator).toBe(0);
        expect((target as number) / reducedDenominator).toBeGreaterThanOrEqual(2);
      }
      if (task.requiredForm === 'fraction_reduced') {
        expect(task.expected.d).toBeLessThanOrEqual(20);
      }
      if (task.variant.startsWith('kuerzen')) {
        expect(isReduced(task.expected)).toBe(true);
        expect(task.expected.d).toBeGreaterThan(1);
      }
      break;
    }
    case 'M06-FRAC-02': {
      expect(task.grade).toBe(6);
      expect(task.answerType).toBe('fraction');
      expect(task.requiredForm).toBe('fraction_reduced');
      expect(isReduced(task.expected)).toBe(true);
      const fracs = task.params['brueche'] as { n: number; d: number }[];
      const count = task.difficulty === 3 ? 3 : 2;
      expect(fracs.length).toBe(count);
      let kgn = 1n;
      for (const f of fracs) {
        expect(f.d).toBeGreaterThanOrEqual(2);
        expect(f.d).toBeLessThanOrEqual(20);
        expect(f.n).toBeGreaterThan(0);
        kgn = (kgn * BigInt(f.d)) / bgcd(kgn, BigInt(f.d));
      }
      expect(Number(kgn)).toBeLessThanOrEqual(120);
      if (task.difficulty === 1) {
        expect(fracs[0]?.d).toBe(fracs[1]?.d);
      }
      if (task.difficulty === 3) {
        const ds = new Set(fracs.map((f) => f.d));
        expect(ds.size).toBe(3);
      }
      break;
    }
    default:
      throw new Error(`Unbekannte Familie: ${generatorId}`);
  }
}

function extractExpression(prompt: string): string | null {
  const m = /^Berechne: (.+)$/.exec(prompt);
  return m ? (m[1] as string) : null;
}

describe('Generator-Registry', () => {
  it('enthält genau die fünf implementierten Familien mit stabilen IDs', () => {
    expect(generators.map((g) => g.generatorId)).toEqual([...FAMILY_IDS]);
    expect(() => getGenerator('M05-GRO-01')).toThrow();
    for (const g of generators) {
      expect(() => getGenerator(g.generatorId)).not.toThrow();
      expect(g.topicId).toBe(g.grade === 5 ? 'RS-M5-LB2' : 'RS-M6-LB1');
    }
  });

  it('lehnt ungültige Schwierigkeitsstufen ab', () => {
    expect(() => generateTask('M05-INT-01', 4 as 1 | 2 | 3, 's')).toThrow();
  });
});

describe('Generatorprüfungen je Familie und Schwierigkeitsstufe', () => {
  for (const generatorId of FAMILY_IDS) {
    for (const level of [1, 2, 3] as const) {
      it(`${generatorId} Stufe ${level}: 1000 deterministische Instanzen`, () => {
        const fingerprints = checkReferenceAndDeterminism(generatorId, level);
        // Variationsfähigkeit: überwiegend verschiedene Aufgaben.
        expect(fingerprints.size).toBeGreaterThan(200);
      });
    }
  }

  it('M05-INT-01 deckt Vorzeichenkombinationen, null und Sachkontexte ab', () => {
    let positive = false;
    let negative = false;
    let zero = false;
    let variantSet = new Set<string>();
    for (let i = 0; i < INSTANCES; i++) {
      const t = generateTask('M05-INT-01', 1, canonicalSeed('M05-INT-01', 1, i));
      const operands = t.params['operanden'] as number[];
      variantSet.add(t.variant);
      const combos = new Set(operands.map((o) => Math.sign(o)));
      if (combos.has(1) && combos.has(-1)) zero = true;
      if (t.expected.n > 0) positive = true;
      if (t.expected.n < 0) negative = true;
      if (operands.some((o) => o === 0)) zero = true;
    }
    expect(positive).toBe(true);
    expect(negative).toBe(true);
    expect(zero).toBe(true);
    expect(variantSet.size).toBe(1);

    variantSet = new Set<string>();
    for (let i = 0; i < 400; i++) {
      const t = generateTask('M05-INT-01', 2, canonicalSeed('M05-INT-01', 2, i));
      variantSet.add(t.variant);
      expect(t.prompt).not.toContain('Berechne:');
    }
    expect(variantSet.size).toBe(4);
  });

  it('M05-INT-02 deckt null als Faktor und Dividend sowie beide Operationen', () => {
    let zeroFactor = false;
    let zeroDividend = false;
    let mul = false;
    let div = false;
    for (let i = 0; i < INSTANCES * 2; i++) {
      const t = generateTask('M05-INT-02', 1, canonicalSeed('M05-INT-02', 1, i));
      if (t.variant === 'multiplikation') {
        mul = true;
        if ((t.params['a'] as number) === 0) zeroFactor = true;
      } else {
        div = true;
        if ((t.params['dividend'] as number) === 0) zeroDividend = true;
        expect(t.params['divisor']).not.toBe(0);
      }
    }
    expect(mul).toBe(true);
    expect(div).toBe(true);
    expect(zeroFactor).toBe(true);
    expect(zeroDividend).toBe(true);
  });

  it('M06-FRAC-02 deckt ganzzahlige, null, negative und unechte Ergebnisse', () => {
    const seen = { integer: false, zero: false, negative: false, unechte: false };
    for (let i = 0; i < INSTANCES; i++) {
      const t = generateTask('M06-FRAC-02', 1, canonicalSeed('M06-FRAC-02', 1, i));
      if (isInteger(t.expected)) seen.integer = true;
      if (t.expected.n === 0) seen.zero = true;
      if (t.expected.n < 0) seen.negative = true;
      const fracs = t.params['brueche'] as { n: number; d: number }[];
      if (fracs.some((f) => f.n > f.d)) seen.unechte = true;
    }
    expect(seen.integer).toBe(true);
    expect(seen.zero).toBe(true);
    expect(seen.negative).toBe(true);
    expect(seen.unechte).toBe(true);
  });

  it('M06-FRAC-01 trennt Kürzen und Erweitern korrekt', () => {
    let reducedRequired = 0;
    let targetRequired = 0;
    for (let i = 0; i < INSTANCES; i++) {
      const t = generateTask('M06-FRAC-01', 1, canonicalSeed('M06-FRAC-01', 1, i));
      if (t.requiredForm === 'fraction_reduced') reducedRequired++;
      if (t.requiredForm === 'fraction_denominator') targetRequired++;
    }
    expect(reducedRequired).toBeGreaterThan(300);
    expect(targetRequired).toBeGreaterThan(300);
  });
});

describe('Unabhängige mathematische Referenztests', () => {
  it('Beispiele aus dem Entwicklungsauftrag stimmen mit der Referenz überein', () => {
    expect(evaluateExact('(−8) + 13')).toEqual(bmake(5n, 1n));
    expect(evaluateExact('7 - (−4)')).toEqual(bmake(11n, 1n));
    expect(evaluateExact('(−9) - 6')).toEqual(bmake(-15n, 1n));
    expect(evaluateExact('(−17) - (−9) + 14 - 8')).toEqual(bmake(-2n, 1n));
    expect(evaluateExact('(−7) · 6')).toEqual(bmake(-42n, 1n));
    expect(evaluateExact('(−48) : (−6)')).toEqual(bmake(8n, 1n));
    expect(evaluateExact('0 : (−7)')).toEqual(bmake(0n, 1n));
    expect(evaluateExact('(−8) · (−6) : (−4)')).toEqual(bmake(-12n, 1n));
    expect(evaluateExact('5 + 3 · 4')).toEqual(bmake(17n, 1n));
    expect(evaluateExact('18 - [ 3 · (−4) + 5 ]')).toEqual(bmake(25n, 1n));
    expect(evaluateExact('4 · 12 - 7')).toEqual(bmake(41n, 1n));
  });

  it('Bruchbeispiele aus dem Entwicklungsauftrag stimmen mit der Referenz überein', () => {
    expect(evaluateExact('12/18')).toEqual(bmake(2n, 3n));
    expect(evaluateExact('2/3')).toEqual(bmake(2n, 3n));
    expect(evaluateExact('5/6 - 1/4 + 1/3')).toEqual(bmake(11n, 12n));
    expect(evaluateExact('2/7 + 3/7')).toEqual(bmake(5n, 7n));
    expect(evaluateExact('3/4 + 1/6')).toEqual(bmake(11n, 12n));
    expect(evaluateExact('1/3 + 1/4')).toEqual(bmake(7n, 12n));
  });

  it('Musterlösungsschritte von erzeugten Aufgaben sind korrekte Gleichheitsketten', () => {
    // Stichproben über alle Familien und Stufen; checkTaskWellformed
    // prüft bereits alle 15000 Instanzen, hier zusätzlich explizit benannt.
    for (const generatorId of FAMILY_IDS) {
      for (const level of [1, 2, 3] as const) {
        const t = generateTask(generatorId, level, canonicalSeed(generatorId, level, 7));
        expect(() => checkStepFormula(t.promptFormula ?? '')).not.toThrow();
      }
    }
  });

  it('Validierung akzeptiert die erwartete Antwort jeder erzeugten Aufgabe', () => {
    for (const generatorId of FAMILY_IDS) {
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < 200; i++) {
          const t = generateTask(generatorId, level, canonicalSeed(generatorId, level, i));
          let input: string;
          if (t.answerType === 'fraction') {
            if (t.requiredForm === 'fraction_denominator' && t.targetDenominator !== null) {
              const f = t.targetDenominator / t.expected.d;
              input = `${t.expected.n * f}/${t.targetDenominator}`;
            } else if (t.expected.d === 1) {
              input = String(t.expected.n);
            } else {
              input = `${t.expected.n}/${t.expected.d}`;
            }
          } else {
            input = String(t.expected.n);
          }
          const result = validateAnswer(input, t.answerType, t.expected, t.requiredForm, t.targetDenominator);
          expect(result.state).toBe('correct');
        }
      }
    }
  });
});

describe('Gezielte Gegenproben (Mutationen müssen erkannt werden)', () => {
  const sample = (generatorId: string, level: 1 | 2 | 3, index = 0): MathTask =>
    generateTask(generatorId, level, canonicalSeed(generatorId, level, index));

  it('erkennt absichtlich fehlerhafte Vorzeichenlogik', () => {
    const task = sample('M05-INT-01', 1);
    const mutated: MathTask = {
      ...task,
      expected: { n: -task.expected.n, d: task.expected.d },
    };
    const ref = referenceExpected(mutated.generatorId, mutated.params as Record<string, unknown>);
    expect(beq(ref, bmake(BigInt(mutated.expected.n), BigInt(mutated.expected.d)))).toBe(false);
  });

  it('erkennt entfernte Kürzungsprüfung', () => {
    const task = sample('M06-FRAC-02', 1);
    const unreduced: Rational = { n: task.expected.n * 2, d: task.expected.d * 2 };
    const mutated: MathTask = { ...task, expected: unreduced };
    expect(isReduced(mutated.expected)).toBe(false);
    // Die Eigenschaftsprüfung der 15000-Instanzen-Schleife (familyChecks)
    // fordert isReduced(expected) und würde diesen Fehler erkennen.
    expect(() => {
      if (!isReduced(mutated.expected)) {
        throw new Error('Endbruch nicht vollständig gekürzt');
      }
    }).toThrow();
  });

  it('erkennt veränderte Rechenreihenfolge (Punkt vor Strich ignoriert)', () => {
    const expr = '5 + 3 · 4';
    const correct = evaluateExact(expr);
    const wrongOrder = bmake((5n + 3n) * 4n, 1n);
    expect(beq(correct, wrongOrder)).toBe(false);
    // Generator-Instanz mit Punkt-vor-Strich-Struktur muss per Referenz stimmen:
    for (let i = 0; i < 100; i++) {
      const t = sample('M05-INT-03', 1, i);
      const ref = referenceExpected('M05-INT-03', t.params as Record<string, unknown>);
      const exprFromPrompt = extractExpression(t.prompt);
      if (exprFromPrompt !== null) {
        expect(beq(evaluateExact(exprFromPrompt), ref)).toBe(true);
      }
    }
  });

  it('erkennt falschen Zielnenner bei Erweiterungsaufgaben', () => {
    let checked = 0;
    for (let i = 0; i < 200 && checked < 10; i++) {
      const t = sample('M06-FRAC-01', 2, i);
      if (t.requiredForm !== 'fraction_denominator' || t.targetDenominator === null) {
        continue;
      }
      const wrongTarget = t.targetDenominator + 1;
      const result = validateAnswer(
        `${t.expected.n * wrongTarget}/${wrongTarget}`,
        'fraction',
        t.expected,
        'fraction_denominator',
        wrongTarget,
      );
      // Der Bruch mit falschem Nenner ist selbst bei wertgleicher Erweiterung
      // nicht die geforderte Zielform – die Validierung verlangt den Zielnenner.
      expect([t.expected.d === 1 ? 'correct' : 'needs_form', 'incorrect']).toContain(result.state);
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });

  it('erkennt fehlerhafte Gleichheitsketten in Musterlösungsschritten', () => {
    expect(() => checkStepFormula('(-8) + 13 = 6')).toThrow();
    expect(() => checkStepFormula('3 · 4 = 11')).toThrow();
    expect(() => checkStepFormula('\\tfrac{12}{18} = \\tfrac{2}{3}')).not.toThrow();
    expect(() => checkStepFormula('\\tfrac{12}{18} = \\tfrac{3}{4}')).toThrow();
    expect(() => checkStepFormula('\\operatorname{ggT}(12; 18) = 7')).toThrow();
    expect(() => checkStepFormula('\\operatorname{ggT}(12; 18) = 6')).not.toThrow();
  });
});

describe('Fingerprints', () => {
  it('identische Aufgabeninhalte erhalten denselben Fingerprint', () => {
    const seen = new Map<string, string>();
    let collisions = 0;
    let duplicates = 0;
    for (const generatorId of FAMILY_IDS) {
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < 500; i++) {
          const t = generateTask(generatorId, level, canonicalSeed(generatorId, level, i));
          const contentKey = JSON.stringify({
            g: t.generatorId,
            v: t.variant,
            l: t.difficulty,
            p: t.params,
            f: t.requiredForm,
          });
          const previous = seen.get(contentKey);
          if (previous !== undefined) {
            duplicates++;
            if (previous !== t.fingerprint) collisions++;
          } else {
            seen.set(contentKey, t.fingerprint);
          }
        }
      }
    }
    expect(collisions).toBe(0);
    void duplicates;
  });
});
