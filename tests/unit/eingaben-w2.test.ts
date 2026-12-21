// W2-4: Eingabe und Auswertung von Hochzahl, Koordinaten und Intervall.
import { describe, expect, it } from 'vitest';
import type { AnswerType, ExpectedInterval, ExpectedPair, MathTask } from '../../src/math/types';
import { validateIntervalAnswer, validatePairAnswer, validateTaskAnswer } from '../../src/math/validation';
import { EMPTY_INPUT, answerMeta, applyKey, keyToAction, serialize, type AnswerInput } from '../../src/ui/taskOverlay/answer';

const r = (n: number, d = 1) => ({ n, d });

function press(type: AnswerType, keys: readonly string[], start: AnswerInput = EMPTY_INPUT): AnswerInput {
  return keys.reduce((cur, key) => {
    const a = keyToAction(key, type);
    return a ? applyKey(cur, type, a) : cur;
  }, start);
}

describe('Koordinaten', () => {
  const v: ExpectedPair = { form: 'vektor', name: '\\vec{v}', x: r(-3), y: r(5, 2) };

  it('nimmt zwei Zahlen mit Vorzeichen und Komma auf', () => {
    const i = press('pair', ['3', '-', 'ArrowDown', '2', ',', '5']);
    expect(serialize(i, 'pair')).toBe('-3|2,5');
    expect(serialize(press('pair', ['3', '|', '4']), 'pair')).toBe('3|4');
    expect(serialize(press('pair', ['3']), 'pair')).toBe('');
  });

  it('Löschen springt aus dem leeren zweiten Feld ins erste, Leeren setzt alles zurück', () => {
    const i = press('pair', ['3', '|', '4', 'Backspace', 'Backspace', 'Backspace']);
    expect(i).toMatchObject({ num: '', den: '', active: 'num' });
    expect(press('pair', ['3', '|', '4', 'Delete'])).toEqual(EMPTY_INPUT);
  });

  it('wertet beide Koordinaten exakt aus', () => {
    expect(validatePairAnswer('-3|2,5', v).state).toBe('correct');
    expect(validatePairAnswer('−3|2.50', v).state).toBe('correct');
    expect(validatePairAnswer('2,5|-3', v).state).toBe('incorrect');
    expect(validatePairAnswer('-3|2', v).state).toBe('incorrect');
    for (const raw of ['', '-3', '-3|', '|2', '-|2', '1|2|3', '1/2|2']) expect(validatePairAnswer(raw, v).state, raw).toBe('invalid_input');
  });
});

describe('Intervall', () => {
  const bis3: ExpectedInterval = { links: null, rechts: r(3), linksDabei: false, rechtsDabei: true };

  it('nimmt Klammern, Zahlen und Unendlich je Rand auf', () => {
    const i = press('interval', [']', 'u', ';', '3', ']']);
    expect(serialize(i, 'interval')).toBe(']-∞;3]');
    expect(serialize(press('interval', ['[', '2', '-', 'ArrowRight', 'u', '[']), 'interval')).toBe('[-2;∞[');
    // Ziffern nach ∞ werden ignoriert, Löschen entfernt ∞ ganz, danach die Klammer
    expect(press('interval', ['u', '5']).num).toBe('-∞');
    expect(press('interval', [']', 'u', 'Backspace'])).toMatchObject({ num: '', open: ']' });
    expect(press('interval', [']', 'u', 'Backspace', 'Backspace']).open).toBeNull();
    // unvollständig: nicht prüfbar
    expect(serialize(press('interval', ['u', ';', '3']), 'interval')).toBe('');
  });

  it('unterscheidet Randwert, Zugehörigkeit und Form', () => {
    expect(validateIntervalAnswer(']-∞;3]', bis3).state).toBe('correct');
    expect(validateIntervalAnswer(']−∞;3,0]', bis3).state).toBe('correct');
    expect(validateIntervalAnswer('[-∞;3]', bis3).state).toBe('needs_form');
    expect(validateIntervalAnswer(']-∞;3[', bis3).state).toBe('incorrect');
    expect(validateIntervalAnswer('[-∞;3[', bis3).state).toBe('incorrect');
    expect(validateIntervalAnswer('[3;∞[', bis3).state).toBe('incorrect');
    for (const raw of ['', '3', ']-∞;3', ']∞;3]', ']-∞;-∞[', ']-∞;]', '];3]', ']-∞;x]', ']a;b;c[']) {
      expect(validateIntervalAnswer(raw, bis3).state, raw).toBe('invalid_input');
    }
  });
});

describe('Hochzahl und gemeinsame Auswertung', () => {
  it('Basis kommt aus den Parametern, das Feld bleibt eine Zahl', () => {
    const task = { answerType: 'number', params: { hochzahlBasis: 'x' } } as unknown as MathTask;
    expect(answerMeta(task).powerBase).toBe('x');
    expect(answerMeta({ answerType: 'number', params: {} } as unknown as MathTask).powerBase).toBeNull();
  });

  it('meldet Aufgaben ohne erwartetes Paar oder Intervall als Fehler', () => {
    for (const answerType of ['pair', 'interval'] as const) {
      expect(() => validateTaskAnswer('1|2', { answerType } as unknown as MathTask)).toThrow();
    }
  });
});
