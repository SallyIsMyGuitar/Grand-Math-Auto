import { describe, expect, it } from 'vitest';
import { generators } from '../../src/math/registry';
import type { AnswerType } from '../../src/math/types';
import { typedCorrect, typedString } from './overlayTyping';
import { validateAnswer, validateChoiceAnswer } from '../../src/math/validation';
import {
  EMPTY_INPUT,
  answerMeta,
  applyKey,
  choiceShowsText,
  keyToAction,
  serialize,
  type AnswerInput,
  type KeyAction,
} from '../../src/ui/taskOverlay/answer';

function press(input: AnswerInput, type: AnswerType, text: string): AnswerInput {
  let cur = input;
  for (const key of text) {
    const action = keyToAction(key, type);
    if (action) cur = applyKey(cur, type, action);
  }
  return cur;
}

describe('Eingabelogik (reine Aufbereitung)', () => {
  it('number: Ziffern, Minus nur am Anfang, ein Dezimaltrennzeichen, Punkt wird zum Komma', () => {
    expect(press(EMPTY_INPUT, 'number', '-12,5').text).toBe('-12,5');
    expect(press(EMPTY_INPUT, 'number', '12.5').text).toBe('12,5');
    expect(press(EMPTY_INPUT, 'number', '1-2').text).toBe('12');
    expect(press(EMPTY_INPUT, 'number', '1,2,3').text).toBe('1,23');
    expect(press(EMPTY_INPUT, 'number', '−3').text).toBe('-3');
    expect(press(EMPTY_INPUT, 'number', '3/4').text).toBe('34'); // kein Bruchstrich bei number
    expect(press(EMPTY_INPUT, 'number', 'abc +*').text).toBe('');
  });

  it('number: Löschen einzelner Zeichen und Leeren', () => {
    let i = press(EMPTY_INPUT, 'number', '123');
    i = applyKey(i, 'number', { type: 'backspace' });
    expect(i.text).toBe('12');
    i = applyKey(i, 'number', { type: 'clear' });
    expect(i.text).toBe('');
    expect(applyKey(EMPTY_INPUT, 'number', { type: 'backspace' }).text).toBe('');
  });

  it('number: Länge bleibt unter der Validatorgrenze', () => {
    expect(press(EMPTY_INPUT, 'number', '1'.repeat(60)).text).toHaveLength(40);
  });

  it('fraction: zwei Felder, Feldwechsel, negative Brüche, kein Dezimaltrennzeichen', () => {
    let i = press(EMPTY_INPUT, 'fraction', '-3/4');
    expect(i).toMatchObject({ num: '-3', den: '4', active: 'den' });
    expect(serialize(i, 'fraction')).toBe('-3/4');
    i = applyKey(i, 'fraction', { type: 'field', field: 'num' });
    i = press(i, 'fraction', ',');
    expect(i.num).toBe('-3');
    i = applyKey(i, 'fraction', { type: 'backspace' });
    expect(i.num).toBe('-');
    expect(press(EMPTY_INPUT, 'fraction', '3/-4').den).toBe('-4');
    expect(applyKey(i, 'fraction', { type: 'clear' })).toMatchObject({ num: '', den: '', active: 'num' });
  });

  it('fraction: Pfeiltasten wechseln das Feld; Entf leert; Backspace wirkt auf das aktive Feld', () => {
    expect(keyToAction('ArrowRight', 'fraction')).toEqual({ type: 'field', field: 'den' });
    expect(keyToAction('ArrowLeft', 'fraction')).toEqual({ type: 'field', field: 'num' });
    expect(keyToAction('ArrowLeft', 'number')).toBeNull();
    expect(keyToAction('Delete', 'number')).toEqual({ type: 'clear' });
    expect(keyToAction('x', 'number')).toBeNull();
    expect(keyToAction('1', 'single_choice')).toBeNull();
  });

  it('serialize: unvollständige und leere Eingaben', () => {
    expect(serialize(EMPTY_INPUT, 'number')).toBe('');
    expect(serialize(EMPTY_INPUT, 'fraction')).toBe('');
    expect(serialize({ ...EMPTY_INPUT, num: '3' }, 'fraction')).toBe('3/');
    expect(serialize({ ...EMPTY_INPUT, choice: 'B' }, 'single_choice')).toBe('B');
    expect(serialize(EMPTY_INPUT, 'single_choice')).toBe('');
  });

  it('applyKey verändert den übergebenen Zustand nicht', () => {
    const before = Object.freeze({ ...EMPTY_INPUT, text: '12' });
    const action: KeyAction = { type: 'char', ch: '3' };
    expect(applyKey(before, 'number', action).text).toBe('123');
    expect(before.text).toBe('12');
  });
});

describe('Darstellung von Antwortmöglichkeiten', () => {
  it('Klartext wird nur ergänzt, wenn er mehr als die Schreibweise der Formel enthält', () => {
    expect(choiceShowsText('3x + 8', '3x + 8')).toBe(false);
    expect(choiceShowsText('L = {−3}', 'L = \\{(-3)\\}')).toBe(false);
    expect(choiceShowsText('4 : 3 = 8 : x', '\\tfrac{4}{3} = \\tfrac{8}{x}')).toBe(false);
    expect(choiceShowsText('7 Flaschen gehören zu 10,5 l.', '10{,}5\\ \\text{l}')).toBe(true);
    expect(choiceShowsText('Der Proportionalitätsfaktor beträgt k = 2,5.', null)).toBe(true);
    expect(choiceShowsText('Richtig wäre 10x.', '5 \\cdot (x + 5) = 10x')).toBe(true);
  });
});

describe('Übergabe an die Mathematik-Engine über die Tastaturlogik', () => {
  for (const g of generators) {
    it(`${g.generatorId}: korrekt getippte Antworten aller Stufen werden vom Validator als richtig bewertet`, () => {
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < 25; i++) {
          const task = g.generate({ level, seed: `ans-${i}` });
          if (task.answerType === 'single_choice') {
            const input: AnswerInput = { ...EMPTY_INPUT, choice: task.expectedChoiceId };
            expect(validateChoiceAnswer(serialize(input, 'single_choice'), task.choices ?? [], task.expectedChoiceId as string).state).toBe('correct');
            continue;
          }
          const typed = press(EMPTY_INPUT, task.answerType, typedString(typedCorrect(task)));
          const result = validateAnswer(serialize(typed, task.answerType), task.answerType, task.expected, task.requiredForm, task.targetDenominator);
          expect(result.state, `${g.generatorId} L${level} ans-${i}: ${serialize(typed, task.answerType)}`).toBe('correct');
        }
      }
    });
  }
});

describe('Antwortmetadaten (strukturiert, ohne Textsuche)', () => {
  it('Einheit: ziel vor nach vor einheit; null und Nicht-Texte ergeben keine Einheit; Single Choice nie', () => {
    const seen = { unit: 0, none: 0, scale: new Set<string>(), set: 0, domains: new Set<string>() };
    for (const g of generators) {
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < 40; i++) {
          const t = g.generate({ level, seed: `meta-${i}` });
          const m = answerMeta(t);
          if (t.answerType === 'single_choice') {
            expect(m).toEqual({ unit: null, scaleForm: null, solutionSet: false, domain: null });
            continue;
          }
          const p = t.params;
          const key = (['ziel', 'nach', 'einheit'] as const).find((k) => k in p);
          const raw = key === undefined ? null : p[key];
          expect(m.unit).toBe(typeof raw === 'string' && raw !== '' ? raw : null);
          if (m.unit === null) seen.none++;
          else seen.unit++;
          if (m.scaleForm) seen.scale.add(m.scaleForm);
          if (m.solutionSet) seen.set++;
          if (m.domain) seen.domains.add(m.domain);
        }
      }
    }
    expect(seen.unit).toBeGreaterThan(0);
    expect(seen.none).toBeGreaterThan(0);
    expect([...seen.scale].sort()).toEqual(['1:?', '?:1']);
    expect(seen.set).toBeGreaterThan(0);
    expect([...seen.domains].sort()).toEqual(['N', 'Q', 'Z']);
  });
});
