// Unit-Tests: mathematische Antwortvalidierung (P2.2.1).
// Enthält die verbindlichen Referenzfälle aus dem Entwicklungsauftrag.

import { describe, expect, it } from 'vitest';
import { parseInput, validateAnswer } from '../../src/math/validation';
import { fromInteger, makeRational } from '../../src/math/rational';

const half = makeRational(1, 2);

describe('Verbindliche Referenzfälle', () => {
  it('1/2 erwartet (gekürzte Bruchform)', () => {
    expect(validateAnswer('1/2', 'fraction', half, 'fraction_reduced', null).state).toBe('correct');
    expect(validateAnswer('2/4', 'fraction', half, 'fraction_reduced', null).state).toBe('needs_form');
    expect(validateAnswer('1/0', 'fraction', half, 'fraction_reduced', null).state).toBe('invalid_input');
    expect(validateAnswer('2/3', 'fraction', half, 'fraction_reduced', null).state).toBe('incorrect');
    expect(validateAnswer('0,5', 'fraction', half, 'fraction_reduced', null).state).toBe('needs_form');
  });

  it('Wert 1/2 ohne Formzwang', () => {
    expect(validateAnswer('0,5', 'number', half, 'any', null).state).toBe('correct');
    expect(validateAnswer('1/2', 'number', half, 'any', null).state).toBe('invalid_input');
  });

  it('Zielnenner 30, erwartet 20/30', () => {
    const expected = makeRational(2, 3);
    expect(validateAnswer('2/3', 'fraction', expected, 'fraction_denominator', 30).state).toBe('needs_form');
    expect(validateAnswer('20/30', 'fraction', expected, 'fraction_denominator', 30).state).toBe('correct');
    expect(validateAnswer('40/60', 'fraction', expected, 'fraction_denominator', 30).state).toBe('needs_form');
  });

  it('Rückmeldung bei fehlender Kürzung', () => {
    const result = validateAnswer('2/4', 'fraction', half, 'fraction_reduced', null);
    expect(result.state).toBe('needs_form');
    expect(result.message).toBe('Richtig gerechnet – kürze vollständig!');
  });

  it('Rückmeldung passt zur konkreten Abweichung', () => {
    const result = validateAnswer('2/3', 'fraction', makeRational(2, 3), 'fraction_denominator', 30);
    expect(result.message).toContain('Nenner 30');
    const intResult = validateAnswer('10/5', 'fraction', fromInteger(2), 'integer', null);
    expect(intResult.state).toBe('needs_form');
    expect(intResult.message).toContain('ganze Zahl');
  });
});

describe('Formregeln für besondere Ergebnisformen', () => {
  it('ganzzahlige Ergebnisse aus Bruchrechnung', () => {
    const two = fromInteger(2);
    expect(validateAnswer('2', 'fraction', two, 'fraction_reduced', null).state).toBe('correct');
    expect(validateAnswer('2/1', 'fraction', two, 'fraction_reduced', null).state).toBe('correct');
    expect(validateAnswer('4/2', 'fraction', two, 'fraction_reduced', null).state).toBe('needs_form');
  });

  it('null als Ergebnis', () => {
    const zero = fromInteger(0);
    expect(validateAnswer('0', 'fraction', zero, 'fraction_reduced', null).state).toBe('correct');
    expect(validateAnswer('0/5', 'fraction', zero, 'fraction_reduced', null).state).toBe('needs_form');
  });

  it('negative Brüche und negative Nenner', () => {
    const negHalf = makeRational(-1, 2);
    expect(validateAnswer('-1/2', 'fraction', negHalf, 'fraction_reduced', null).state).toBe('correct');
    expect(validateAnswer('1/-2', 'fraction', negHalf, 'fraction_reduced', null).state).toBe('correct');
    expect(validateAnswer('−1/2', 'fraction', negHalf, 'fraction_reduced', null).state).toBe('correct');
    expect(validateAnswer('2/-4', 'fraction', negHalf, 'fraction_reduced', null).state).toBe('needs_form');
  });

  it('bevorzugt bei fehlendem Formzwang wertgleiche Darstellungen', () => {
    expect(validateAnswer('0,25', 'number', makeRational(1, 4), 'any', null).state).toBe('correct');
    expect(validateAnswer('.25', 'number', makeRational(1, 4), 'any', null).state).toBe('invalid_input');
  });
});

describe('Eingaberegeln', () => {
  it('akzeptiert äußere Leerzeichen, beide Minus-Varianten, Komma und Punkt', () => {
    expect(parseInput('  5 ', 'number').value).toEqual({ n: 5, d: 1 });
    expect(parseInput('-5', 'number').value).toEqual({ n: -5, d: 1 });
    expect(parseInput('\u22125', 'number').value).toEqual({ n: -5, d: 1 });
    expect(parseInput('0,5', 'number').value).toEqual({ n: 1, d: 2 });
    expect(parseInput('0.5', 'number').value).toEqual({ n: 1, d: 2 });
  });

  it('lehnt unzulässige Eingaben ab', () => {
    expect(parseInputSafe('', 'number')).toBe('invalid');
    expect(parseInputSafe('2 + 3', 'number')).toBe('invalid');
    expect(parseInputSafe('1e3', 'number')).toBe('invalid');
    expect(parseInputSafe('NaN', 'number')).toBe('invalid');
    expect(parseInputSafe('Infinity', 'number')).toBe('invalid');
    expect(parseInputSafe('1.000', 'number')).toBe('invalid');
    expect(parseInputSafe('1,000', 'number')).toBe('valid');
    expect(parseInputSafe('1 000', 'number')).toBe('invalid');
    expect(parseInputSafe('12,3456789', 'number')).toBe('invalid');
    expect(parseInputSafe('1/2/3', 'fraction')).toBe('invalid');
    expect(parseInputSafe('3/0', 'fraction')).toBe('invalid');
    expect(parseInputSafe('3//4', 'fraction')).toBe('invalid');
    expect(parseInputSafe('1/2', 'number')).toBe('invalid');
    expect(parseInputSafe('x'.repeat(50), 'number')).toBe('invalid');
    expect(parseInputSafe('9'.repeat(41), 'number')).toBe('invalid');
    expect(parseInputSafe('123456789012', 'number')).toBe('invalid');
  });

  it('prüft in der vorgegebenen Reihenfolge: Syntax vor Wert vor Form', () => {
    const r = validateAnswer('abc', 'number', fromInteger(3), 'integer', null);
    expect(r.state).toBe('invalid_input');
    expect(r.message).toContain('Ungültige Eingabe');
  });

  it('vergleicht Dezimalwerte exakt (keine Fließkommarentoleranz)', () => {
    expect(validateAnswer('0,1', 'number', makeRational(1, 10), 'any', null).state).toBe('correct');
    expect(validateAnswer('0,2', 'number', makeRational(1, 10), 'any', null).state).toBe('incorrect');
    expect(validateAnswer('0,3', 'number', makeRational(3, 10), 'any', null).state).toBe('correct');
    expect(validateAnswer('0,1 + 0,2 ergibt 0,3', 'number', makeRational(3, 10), 'any', null).state).toBe('invalid_input');
  });

  it('tausendstel-Komma ist zulässig, tausendstel-Punkt nicht', () => {
    expect(parseInputSafe('1,234', 'number')).toBe('valid');
    expect(parseInputSafe('1.234', 'number')).toBe('invalid');
    expect(parseInputSafe('1234', 'number')).toBe('valid');
  });
});

function parseInputSafe(raw: string, answerType: 'number' | 'fraction'): 'valid' | 'invalid' {
  try {
    parseInput(raw, answerType);
    return 'valid';
  } catch {
    return 'invalid';
  }
}

