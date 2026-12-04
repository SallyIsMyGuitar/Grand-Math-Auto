// Unit-Tests: mathematische Antwortvalidierung (P2.2.1 / P2.2.1.1).
// Enthält die verbindlichen Referenzfälle für Form, Dezimalparser und Eingabegrenzen.

import { describe, expect, it } from 'vitest';
import { parseInput, validateAnswer } from '../../src/math/validation';
import { fromInteger, makeRational } from '../../src/math/rational';
import type { AnswerType, Rational, RequiredForm, ValidationState } from '../../src/math/types';

const half = makeRational(1, 2);
const twoThirds = makeRational(2, 3);

function state(
  raw: string,
  type: AnswerType,
  expected: Rational,
  form: RequiredForm,
  target: number | null = null,
): ValidationState {
  return validateAnswer(raw, type, expected, form, target).state;
}

function valid(raw: string, type: AnswerType = 'number'): boolean {
  try {
    parseInput(raw, type);
    return true;
  } catch {
    return false;
  }
}

describe('Formregel fraction_reduced (erwartet 2/3)', () => {
  const cases: [string, ValidationState][] = [
    ['2/3', 'correct'],
    ['4/6', 'needs_form'],
    ['-2/-3', 'needs_form'],
    ['−2/−3', 'needs_form'],
    ['2/-3', 'incorrect'],
    ['1/0', 'invalid_input'],
    ['0,6666', 'incorrect'],
  ];
  for (const [input, expectedState] of cases) {
    it(`${input} → ${expectedState}`, () => {
      expect(state(input, 'fraction', twoThirds, 'fraction_reduced')).toBe(expectedState);
    });
  }

  it('Rückmeldung passt zur tatsächlichen Abweichung', () => {
    const negDen = validateAnswer('-2/-3', 'fraction', twoThirds, 'fraction_reduced', null);
    expect(negDen.message).toContain('positiven Nenner');
    expect(negDen.message).not.toBe('Richtig gerechnet – kürze vollständig!');
    expect(validateAnswer('-4/-6', 'fraction', twoThirds, 'fraction_reduced', null).message).toContain('positiven Nenner');
    expect(validateAnswer('4/6', 'fraction', twoThirds, 'fraction_reduced', null).message).toBe(
      'Richtig gerechnet – kürze vollständig!',
    );
    // Eine richtig gerechnete Antwort wird nie als „falsch gerechnet“ bezeichnet.
    expect(negDen.state).toBe('needs_form');
    expect(negDen.message.startsWith('Richtig gerechnet')).toBe(true);
  });

  it('negative Ergebnisse, null und ganze Zahlen', () => {
    const negHalf = makeRational(-1, 2);
    expect(state('-1/2', 'fraction', negHalf, 'fraction_reduced')).toBe('correct');
    expect(state('−1/2', 'fraction', negHalf, 'fraction_reduced')).toBe('correct');
    expect(state('1/-2', 'fraction', negHalf, 'fraction_reduced')).toBe('needs_form');
    expect(state('2/-4', 'fraction', negHalf, 'fraction_reduced')).toBe('needs_form');
    expect(state('-2/4', 'fraction', negHalf, 'fraction_reduced')).toBe('needs_form');
    expect(state('0', 'fraction', fromInteger(0), 'fraction_reduced')).toBe('correct');
    expect(state('0/1', 'fraction', fromInteger(0), 'fraction_reduced')).toBe('correct');
    expect(state('0/5', 'fraction', fromInteger(0), 'fraction_reduced')).toBe('needs_form');
    expect(state('0/-1', 'fraction', fromInteger(0), 'fraction_reduced')).toBe('needs_form');
    expect(state('0,0', 'fraction', fromInteger(0), 'fraction_reduced')).toBe('needs_form');
    expect(state('2', 'fraction', fromInteger(2), 'fraction_reduced')).toBe('correct');
    expect(state('2/1', 'fraction', fromInteger(2), 'fraction_reduced')).toBe('correct');
    expect(state('4/2', 'fraction', fromInteger(2), 'fraction_reduced')).toBe('needs_form');
    expect(state('-2/-1', 'fraction', fromInteger(2), 'fraction_reduced')).toBe('needs_form');
    expect(state('2,0', 'fraction', fromInteger(2), 'fraction_reduced')).toBe('needs_form');
  });

  it('wertgleiche Dezimaldarstellung erfüllt den Bruchformzwang nicht', () => {
    expect(state('0,5', 'fraction', half, 'fraction_reduced')).toBe('needs_form');
    expect(state('0.5', 'fraction', half, 'fraction_reduced')).toBe('needs_form');
  });
});

describe('Formregel fraction_denominator (erwartet 20/30, Zielnenner 30)', () => {
  const cases: [string, ValidationState][] = [
    ['20/30', 'correct'],
    ['-20/-30', 'needs_form'],
    ['2/3', 'needs_form'],
    ['40/60', 'needs_form'],
    ['20/-30', 'incorrect'],
    ['0,6', 'incorrect'],
  ];
  for (const [input, expectedState] of cases) {
    it(`${input} → ${expectedState}`, () => {
      expect(state(input, 'fraction', twoThirds, 'fraction_denominator', 30)).toBe(expectedState);
    });
  }

  it('Eingabe muss tatsächlich ein Bruch mit exaktem Zielnenner sein', () => {
    // Zielnenner 1: ganze Zahl oder Dezimalzahl ist kein Bruch.
    expect(state('5', 'fraction', fromInteger(5), 'fraction_denominator', 1)).toBe('needs_form');
    expect(state('5,0', 'fraction', fromInteger(5), 'fraction_denominator', 1)).toBe('needs_form');
    expect(state('5/1', 'fraction', fromInteger(5), 'fraction_denominator', 1)).toBe('correct');
    expect(state('0,6', 'fraction', makeRational(3, 5), 'fraction_denominator', 5)).toBe('needs_form');
    expect(() => validateAnswer('1/2', 'fraction', half, 'fraction_denominator', null)).toThrow();
  });

  it('Rückmeldung nennt den Zielnenner', () => {
    expect(validateAnswer('2/3', 'fraction', twoThirds, 'fraction_denominator', 30).message).toContain('Nenner 30');
    expect(validateAnswer('-20/-30', 'fraction', twoThirds, 'fraction_denominator', 30).message).toContain('Nenner 30');
  });
});

describe('Formregel integer (erwartet 5)', () => {
  it('nur eine syntaktisch ganze Zahl erfüllt die Form', () => {
    expect(state('5', 'number', fromInteger(5), 'integer')).toBe('correct');
    expect(state('5,0', 'number', fromInteger(5), 'integer')).toBe('needs_form');
    expect(state('5.0', 'number', fromInteger(5), 'integer')).toBe('needs_form');
    expect(state('5/1', 'number', fromInteger(5), 'integer')).toBe('invalid_input');
    expect(state('5/1', 'fraction', fromInteger(5), 'integer')).toBe('needs_form');
    expect(state('10/2', 'fraction', fromInteger(5), 'integer')).toBe('needs_form');
    expect(state('4', 'number', fromInteger(5), 'integer')).toBe('incorrect');
    expect(state('+5', 'number', fromInteger(5), 'integer')).toBe('invalid_input');
  });

  it('Rückmeldung verlangt eine ganze Zahl', () => {
    const r = validateAnswer('5,0', 'number', fromInteger(5), 'integer', null);
    expect(r.state).toBe('needs_form');
    expect(r.message).toContain('ganze Zahl');
  });
});

describe('Formregel any (erwartet 1/2)', () => {
  it('akzeptiert alle syntaktisch unterstützten wertgleichen Darstellungen', () => {
    expect(state('0,5', 'number', half, 'any')).toBe('correct');
    expect(state('0.5', 'number', half, 'any')).toBe('correct');
    expect(state('1/2', 'number', half, 'any')).toBe('invalid_input');
    expect(state('2/4', 'fraction', half, 'any')).toBe('correct');
    expect(state('-2/-4', 'fraction', half, 'any')).toBe('correct');
    expect(state('0,500000', 'fraction', half, 'any')).toBe('correct');
  });
});

describe('Dezimalparser (R04)', () => {
  it('Komma und Punkt sind gleichwertige Trennzeichen (exakt 1/8)', () => {
    for (const input of ['0,125', '0.125', '0,125000', '0.125000']) {
      expect(parseInput(input, 'number').value).toEqual({ n: 1, d: 8 });
      expect(state(input, 'number', makeRational(1, 8), 'any')).toBe('correct');
    }
  });

  it('große, aber kürzbare Zwischenprodukte werden nicht abgewiesen', () => {
    expect(parseInput('1001,000000', 'number').value).toEqual({ n: 1001, d: 1 });
    expect(parseInput('1000000000,0', 'number').value).toEqual({ n: 1_000_000_000, d: 1 });
    expect(parseInput('-1000000000,000000', 'number').value).toEqual({ n: -1_000_000_000, d: 1 });
    expect(parseInput('999,999999', 'number').value).toEqual({ n: 999_999_999, d: 1_000_000 });
    expect(valid('999999999,999999')).toBe(false); // gekürzt außerhalb von 10^9
    expect(state('1001,000000', 'number', fromInteger(1001), 'any')).toBe('correct');
    expect(state('1000000000,0', 'number', fromInteger(1_000_000_000), 'any')).toBe('correct');
  });

  it('Punkt ist kein Tausendertrennzeichen; keine Sonderregel für drei Nachkommastellen', () => {
    expect(parseInput('1.000', 'number').value).toEqual({ n: 1, d: 1 });
    expect(parseInput('1.234', 'number').value).toEqual({ n: 617, d: 500 });
    expect(parseInput('1,234', 'number').value).toEqual({ n: 617, d: 500 });
    expect(state('1.000', 'number', fromInteger(1), 'any')).toBe('correct');
    expect(state('1.000', 'number', fromInteger(1), 'integer')).toBe('needs_form');
    expect(valid('1.000.000')).toBe(false);
    expect(valid('1.000,5')).toBe(false);
    expect(valid('1,000.5')).toBe(false);
    expect(valid('1,5,5')).toBe(false);
  });

  it('lehnt unzulässige Eingaben ab', () => {
    for (const bad of ['', '   ', '2 + 3', '1e3', '1E3', 'NaN', 'Infinity', '1 000', '1,', ',5', '.25', '12,3456789', '--5', '5-', '+5', '1,2,3', '0x10', '½']) {
      expect(valid(bad), bad).toBe(false);
    }
    expect(valid('12,345678')).toBe(true);
    expect(valid('1/2/3', 'fraction')).toBe(false);
    expect(valid('3/0', 'fraction')).toBe(false);
    expect(valid('3//4', 'fraction')).toBe(false);
    expect(valid('1/2', 'number')).toBe(false);
    expect(valid('1.5/2', 'fraction')).toBe(false);
    expect(valid('1000000001', 'number')).toBe(false);
    expect(valid('1000000001/3', 'fraction')).toBe(false);
    expect(valid('1000000000,000001', 'number')).toBe(false);
  });

  it('Eingabelänge wird auf der Rohlänge vor trim() begrenzt (40 Zeichen)', () => {
    expect(valid('5')).toBe(true);
    expect(valid(`${' '.repeat(39)}5`)).toBe(true); // 40 Zeichen
    expect(valid(`${' '.repeat(40)}5`)).toBe(false); // 41 Zeichen
    expect(valid(`${' '.repeat(60)}5`)).toBe(false);
    expect(valid('9'.repeat(41))).toBe(false);
    expect(valid('x'.repeat(50))).toBe(false);
    expect(valid(`${'0'.repeat(39)}5`)).toBe(true); // führende Nullen zählen nur zur Länge
    expect(parseInput(`${'0'.repeat(30)}5`, 'number').value).toEqual({ n: 5, d: 1 });
    expect(valid(`${'0'.repeat(40)}5`)).toBe(false);
    expect(parseInput('0000000005/0000000010', 'fraction').value).toEqual({ n: 1, d: 2 });
  });

  it('akzeptiert äußere Leerzeichen, beide Minus-Varianten', () => {
    expect(parseInput('  5 ', 'number').value).toEqual({ n: 5, d: 1 });
    expect(parseInput('-5', 'number').value).toEqual({ n: -5, d: 1 });
    expect(parseInput('−5', 'number').value).toEqual({ n: -5, d: 1 });
    expect(parseInput('-0,5', 'number').value).toEqual({ n: -1, d: 2 });
    expect(Object.is(parseInput('-0', 'number').value.n, 0)).toBe(true);
  });

  it('ursprüngliches Nennerzeichen bleibt für die Formprüfung erhalten', () => {
    expect(parseInput('-2/-3', 'fraction').originalDenominator).toBe(-3);
    expect(parseInput('2/-3', 'fraction').originalDenominator).toBe(-3);
    expect(parseInput('2/3', 'fraction').originalDenominator).toBe(3);
    expect(parseInput('-2/-3', 'fraction').value).toEqual({ n: 2, d: 3 });
  });
});

describe('Prüfreihenfolge und exakter Vergleich', () => {
  it('Syntax vor Wert vor Form', () => {
    const r = validateAnswer('abc', 'number', fromInteger(3), 'integer', null);
    expect(r.state).toBe('invalid_input');
    expect(r.message).toContain('Ungültige Eingabe');
    expect(state('4', 'number', fromInteger(3), 'integer')).toBe('incorrect');
    expect(state('3,0', 'number', fromInteger(3), 'integer')).toBe('needs_form');
  });

  it('vergleicht exakt, ohne Fließkommatoleranz', () => {
    expect(state('0,1', 'number', makeRational(1, 10), 'any')).toBe('correct');
    expect(state('0,2', 'number', makeRational(1, 10), 'any')).toBe('incorrect');
    expect(state('0,3', 'number', makeRational(3, 10), 'any')).toBe('correct');
    expect(state('0,1 + 0,2 ergibt 0,3', 'number', makeRational(3, 10), 'any')).toBe('invalid_input');
  });

  it('akzeptiert den Beinahe-Wert nicht (R01-Regression im Validator)', () => {
    const a = makeRational(999_999_999, 1_000_000_000);
    expect(state('999999998/999999999', 'fraction', a, 'any')).toBe('incorrect');
    expect(state('999999999/1000000000', 'fraction', a, 'any')).toBe('correct');
    expect(state('999999998/999999999', 'fraction', a, 'fraction_reduced')).toBe('incorrect');
  });
});

describe('Alle Endzustände in Abhängigkeit von der geforderten Form', () => {
  const forms: RequiredForm[] = ['integer', 'fraction_reduced', 'fraction_denominator', 'any'];
  // Erwartet 1/2 bzw. 2 (je Form passend); Eingabe → [integer, reduced, denominator(4), any]
  const table: { expected: Rational; input: string; type: AnswerType; results: ValidationState[] }[] = [
    { expected: fromInteger(2), input: '2', type: 'fraction', results: ['correct', 'correct', 'needs_form', 'correct'] },
    { expected: fromInteger(2), input: '2,0', type: 'fraction', results: ['needs_form', 'needs_form', 'needs_form', 'correct'] },
    { expected: fromInteger(2), input: '2/1', type: 'fraction', results: ['needs_form', 'correct', 'needs_form', 'correct'] },
    { expected: fromInteger(2), input: '8/4', type: 'fraction', results: ['needs_form', 'needs_form', 'correct', 'correct'] },
    { expected: fromInteger(2), input: '-8/-4', type: 'fraction', results: ['needs_form', 'needs_form', 'needs_form', 'correct'] },
    { expected: fromInteger(2), input: '3', type: 'fraction', results: ['incorrect', 'incorrect', 'incorrect', 'incorrect'] },
    { expected: fromInteger(2), input: '2/0', type: 'fraction', results: ['invalid_input', 'invalid_input', 'invalid_input', 'invalid_input'] },
  ];
  for (const row of table) {
    it(`erwartet ${row.expected.n}/${row.expected.d}, Eingabe ${row.input}`, () => {
      forms.forEach((form, index) => {
        expect(state(row.input, row.type, row.expected, form, form === 'fraction_denominator' ? 4 : null), form).toBe(
          row.results[index],
        );
      });
    });
  }
});
