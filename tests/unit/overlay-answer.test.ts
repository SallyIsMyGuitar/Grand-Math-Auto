import { describe, expect, it } from 'vitest';
import { generateTask, generators } from '../../src/math/registry';
import type { AnswerType } from '../../src/math/types';
import { typedCorrect, typedRaw, typedString } from './overlayTyping';
import { validateAnswer, validateChoiceAnswer, validateTaskAnswer } from '../../src/math/validation';
import {
  EMPTY_INPUT,
  answerMeta,
  applyKey,
  choiceMode,
  choiceParts,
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
  it('number: Ziffern, Minus schaltet das Vorzeichen am Anfang, ein Dezimaltrennzeichen, Punkt wird zum Komma', () => {
    expect(press(EMPTY_INPUT, 'number', '-12,5').text).toBe('-12,5');
    expect(press(EMPTY_INPUT, 'number', '12.5').text).toBe('12,5');
    expect(press(EMPTY_INPUT, 'number', '1-2').text).toBe('-12');
    expect(press(EMPTY_INPUT, 'number', '-1-2').text).toBe('12');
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
    expect(applyKey(EMPTY_INPUT, 'number', { type: 'fraction' })).toEqual(EMPTY_INPUT);
  });

  it('number: Länge bleibt unter der Validatorgrenze', () => {
    expect(press(EMPTY_INPUT, 'number', '1'.repeat(60)).text).toHaveLength(40);
  });

  it('fraction (BR-E1): ohne Bruchtaste eine ganze Zahl – 0 und 1 ohne Nenner', () => {
    expect(serialize(press(EMPTY_INPUT, 'fraction', '0'), 'fraction')).toBe('0');
    expect(serialize(press(EMPTY_INPUT, 'fraction', '1'), 'fraction')).toBe('1');
    expect(serialize(press(EMPTY_INPUT, 'fraction', '-2'), 'fraction')).toBe('-2');
    expect(press(EMPTY_INPUT, 'fraction', '12')).toMatchObject({ template: false, num: '12', den: '' });
    expect(serialize(press(EMPTY_INPUT, 'fraction', '-'), 'fraction')).toBe('');
  });

  it('fraction (BR-E1): Bruchtaste übernimmt getippte Ziffern als Zähler und springt in den Nenner', () => {
    const i = press(EMPTY_INPUT, 'fraction', '3/4');
    expect(i).toMatchObject({ template: true, num: '3', den: '4', active: 'den', negative: false });
    expect(serialize(i, 'fraction')).toBe('3/4');
    // leere Zeile: leere Vorlage, Cursor im Zähler
    const e = applyKey(EMPTY_INPUT, 'fraction', { type: 'fraction' });
    expect(e).toMatchObject({ template: true, active: 'num' });
    expect(press(e, 'fraction', '5')).toMatchObject({ num: '5', den: '' });
    // erneute Bruchtaste in einer Vorlage: in den Nenner
    expect(applyKey(press(e, 'fraction', '5'), 'fraction', { type: 'fraction' }).active).toBe('den');
  });

  it('fraction (BR-E1): Minus steht vor dem Bruch, egal wann es getippt wird', () => {
    for (const keys of ['-1/17', '1/17-', '1-/17', '1/1-7']) {
      const i = press(EMPTY_INPUT, 'fraction', keys);
      expect(i, keys).toMatchObject({ negative: true, num: '1', den: '17' });
      expect(serialize(i, 'fraction'), keys).toBe('-1/17');
    }
    // zweimal Minus hebt das Vorzeichen wieder auf
    expect(serialize(press(EMPTY_INPUT, 'fraction', '-1/17-'), 'fraction')).toBe('1/17');
    // Zähler und Nenner enthalten nur Ziffern
    const i = press(EMPTY_INPUT, 'fraction', '-3/4,');
    expect(i.num).toBe('3');
    expect(i.den).toBe('4');
  });

  it('fraction (BR-E1): DEL wirkt auf das aktive Feld und löst eine leere Vorlage auf; AC leert alles', () => {
    let i = press(EMPTY_INPUT, 'fraction', '-3/4');
    i = applyKey(i, 'fraction', { type: 'backspace' });
    expect(i).toMatchObject({ template: true, num: '3', den: '', active: 'den' });
    expect(serialize(i, 'fraction')).toBe('-3/'); // unvollständig → Validator meldet „Nenner fehlt“
    i = applyKey(i, 'fraction', { type: 'backspace' });
    expect(i).toMatchObject({ template: false, num: '3', active: 'num' });
    expect(serialize(i, 'fraction')).toBe('-3');
    i = applyKey(i, 'fraction', { type: 'backspace' });
    expect(i).toMatchObject({ num: '', negative: true });
    i = applyKey(i, 'fraction', { type: 'backspace' });
    expect(i).toEqual(EMPTY_INPUT);
    // leerer Zähler bei gefülltem Nenner: Vorlage bleibt
    let j = press(EMPTY_INPUT, 'fraction', '/');
    j = applyKey(j, 'fraction', { type: 'field', field: 'den' });
    j = press(j, 'fraction', '5');
    j = applyKey(j, 'fraction', { type: 'field', field: 'num' });
    expect(applyKey(j, 'fraction', { type: 'backspace' })).toMatchObject({ template: true, den: '5' });
    expect(applyKey(press(EMPTY_INPUT, 'fraction', '-3/4'), 'fraction', { type: 'clear' })).toEqual(EMPTY_INPUT);
  });

  it('fraction: Feldwechsel nur mit Bruchvorlage', () => {
    expect(applyKey(press(EMPTY_INPUT, 'fraction', '3'), 'fraction', { type: 'field', field: 'den' }).active).toBe('num');
    expect(applyKey(press(EMPTY_INPUT, 'fraction', '3/4'), 'fraction', { type: 'field', field: 'num' }).active).toBe('num');
  });

  it('Tastenbelegung: Schrägstrich ist die Bruchtaste, Pfeiltasten wechseln das Feld, Entf leert', () => {
    expect(keyToAction('/', 'fraction')).toEqual({ type: 'fraction' });
    expect(keyToAction('/', 'number')).toBeNull();
    expect(keyToAction('ArrowRight', 'fraction')).toEqual({ type: 'field', field: 'den' });
    expect(keyToAction('ArrowDown', 'fraction')).toEqual({ type: 'field', field: 'den' });
    expect(keyToAction('ArrowLeft', 'fraction')).toEqual({ type: 'field', field: 'num' });
    expect(keyToAction('ArrowUp', 'fraction')).toEqual({ type: 'field', field: 'num' });
    expect(keyToAction('ArrowLeft', 'number')).toBeNull();
    expect(keyToAction('Delete', 'number')).toEqual({ type: 'clear' });
    expect(keyToAction('x', 'number')).toBeNull();
    expect(keyToAction('1', 'single_choice')).toBeNull();
  });

  it('serialize: unvollständige und leere Eingaben', () => {
    expect(serialize(EMPTY_INPUT, 'number')).toBe('');
    expect(serialize(EMPTY_INPUT, 'fraction')).toBe('');
    expect(serialize({ ...EMPTY_INPUT, template: true }, 'fraction')).toBe('');
    expect(serialize({ ...EMPTY_INPUT, template: true, num: '3' }, 'fraction')).toBe('3/');
    expect(serialize({ ...EMPTY_INPUT, template: true, den: '3' }, 'fraction')).toBe('/3');
    expect(serialize({ ...EMPTY_INPUT, choice: 'B' }, 'single_choice')).toBe('B');
    expect(serialize(EMPTY_INPUT, 'single_choice')).toBe('');
  });

  it('Bewertung der Rechner-Eingabe (Screenshots 19.12.2026): 0, 1 und −1/17', () => {
    const v = (keys: string, n: number, d: number) =>
      validateAnswer(serialize(press(EMPTY_INPUT, 'fraction', keys), 'fraction'), 'fraction', { n, d }, 'fraction_reduced', null);
    expect(v('0', 0, 1).state).toBe('correct');
    expect(v('1', 1, 1).state).toBe('correct');
    expect(v('-1/17', -1, 17).state).toBe('correct');
    // bisherige Schreibweisen bleiben gültig, ungekürzte bleiben Formfehler
    expect(v('0/1', 0, 1).state).toBe('correct');
    expect(v('1/1', 1, 1).state).toBe('correct');
    expect(v('6/6', 1, 1).state).toBe('needs_form');
    expect(v('0/5', 0, 1).state).toBe('needs_form');
    // unvollständige Vorlage: Hinweis, kein Fehlversuch
    const incomplete = v('3/', 3, 4);
    expect(incomplete.state).toBe('invalid_input');
    expect(incomplete.message).toContain('Nenner fehlt');
    // fester Nenner: ganze Zahl reicht nicht
    const fixed = validateAnswer('1', 'fraction', { n: 1, d: 1 }, 'fraction_denominator', 4);
    expect(fixed.state).toBe('needs_form');
  });

  it('applyKey verändert den übergebenen Zustand nicht', () => {
    const before = Object.freeze({ ...EMPTY_INPUT, text: '12' });
    const action: KeyAction = { type: 'char', ch: '3' };
    expect(applyKey(before, 'number', action).text).toBe('123');
    expect(before.text).toBe('12');
  });
});

describe('Darstellung von Antwortmöglichkeiten (T141(b): Datenvertrag statt Wortfilter)', () => {
  it('Regel nach Generator-ID und Variante', () => {
    expect(choiceMode('M05-GRO-01', 'einheit-waehlen')).toBe('text');
    expect(choiceMode('M06-PROP-03', 'groesse-erkennen')).toBe('text');
    expect(choiceMode('M08-BRG-01', 'definitionsmenge')).toBe('formula');
    expect(choiceMode('M09-ZAH-01', 'kleinste-menge')).toBe('formula');
    expect(choiceMode('M06-ALG-01', 'term-zuordnung')).toBe('formula');
    expect(choiceMode('M06-ALG-03', 'grundmengenpruefung')).toBe('formula');
    expect(choiceMode('M06-PROP-02', 'verhaeltnisgleichung-auswahl')).toBe('formula');
    expect(choiceMode('M06-ALG-02', 'zusammenfassen')).toBe('formula');
    expect(choiceMode('M06-ALG-02', 'rechengesetze-kombinieren')).toBe('formula');
    expect(choiceMode('M06-ALG-02', 'rechengesetze-kommutativ-multiplikation')).toBe('text');
    expect(choiceMode('M06-ALG-02', 'gegenbeispiel')).toBe('text');
    expect(choiceMode('M06-ALG-02', 'fehler-erkennen')).toBe('text');
    expect(choiceMode('M06-PROP-01', 'regel-zuordnen')).toBe('context-formula');
    expect(choiceMode('M06-PROP-01', 'aussage-beurteilen')).toBe('text');
    expect(choiceMode('M06-PROP-01', 'gegenbeispiel')).toBe('text');
  });

  it('Bestandteile: nie ein mathematischer Ausdruck doppelt, Text ohne Formel immer sichtbar', () => {
    expect(choiceParts('text', 'x')).toEqual({ text: true, formula: false });
    expect(choiceParts('formula', 'x')).toEqual({ text: false, formula: true });
    expect(choiceParts('context-formula', 'x')).toEqual({ text: true, formula: true });
    for (const mode of ['text', 'formula', 'context-formula'] as const) {
      expect(choiceParts(mode, null)).toEqual({ text: true, formula: false });
      expect(choiceParts(mode, '')).toEqual({ text: true, formula: false });
    }
  });

  it('jede vorhandene Single-Choice-Variante: einheitlich je Aufgabe und ohne Doppelung der Aussage', () => {
    const seen = new Set<string>();
    for (const g of generators) {
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < 120; i++) {
          const t = generateTask(g.generatorId, level, `ov-mode-${i}`);
          if (t.answerType !== 'single_choice' || t.choices === null) continue;
          seen.add(`${g.generatorId}/${t.variant}`);
          const mode = choiceMode(t.generatorId, t.variant);
          const parts = t.choices.map((c) => choiceParts(mode, c.formula));
          // einheitlich: alle Optionen derselben Aufgabe haben denselben Aufbau
          expect(new Set(parts.map((p) => `${p.text}/${p.formula}`)).size, `${g.generatorId}/${t.variant}`).toBe(1);
          if (mode === 'context-formula') {
            // Kontext und Vorschrift: die Formel steht nicht schon im Text
            for (const c of t.choices) expect(c.text.includes('y ='), `${t.seed}`).toBe(false);
          }
        }
      }
    }
    expect(seen.size).toBeGreaterThanOrEqual(30);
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
          if (task.answerType === 'pair' || task.answerType === 'interval') {
            expect(validateTaskAnswer(typedRaw(task), task).state, `${g.generatorId} L${level} ans-${i}`).toBe('correct');
            continue; // Tastaturlogik beider Eingaben: eingaben-w2.test.ts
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
            expect(m).toEqual({ unit: null, scaleForm: null, solutionSet: false, powerBase: null, domain: null });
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
