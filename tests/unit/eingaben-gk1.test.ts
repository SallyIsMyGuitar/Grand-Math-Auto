// GK-1: Eingabe und Auswertung von gemischter Zahl, Lösungsmenge, Gitterpunkten, mehreren Feldern, Reihenfolge,
// Schätzbereich und Gegenbeispiel.
import { describe, expect, it } from 'vitest';
import type { AnswerType, Eingabe } from '../../src/math/types';
import {
  validateFieldsAnswer,
  validateGridAnswer,
  validateMixedAnswer,
  validateOrderAnswer,
  validateSolutionSetAnswer,
  validateTaskAnswer,
} from '../../src/math/validation';
import { generateTask } from '../../src/math/registry';
import { EMPTY_INPUT, applyKey, emptyInput, keyToAction, serialize, type AnswerInput } from '../../src/ui/taskOverlay/answer';

const r = (n: number, d = 1) => ({ n, d });

function press(type: AnswerType, keys: readonly string[], start: AnswerInput = EMPTY_INPUT): AnswerInput {
  return keys.reduce((cur, key) => {
    const a = keyToAction(key, type);
    return a ? applyKey(cur, type, a) : cur;
  }, start);
}

describe('Gemischte Zahl (AF18)', () => {
  const start: AnswerInput = { ...EMPTY_INPUT, active: 'whole' };

  it('nimmt ganze Zahl, Zähler und Nenner auf; das Vorzeichen steht vor der ganzen Zahl', () => {
    expect(serialize(press('mixed', ['2', '/', '3', '/', '4'], start), 'mixed')).toBe('2|3|4');
    expect(serialize(press('mixed', ['2', 'ArrowRight', '3', '-', 'ArrowRight', '4'], start), 'mixed')).toBe('-2|3|4');
    expect(serialize(start, 'mixed')).toBe('');
  });

  it('Löschen springt aus leeren Feldern zurück, Leeren setzt alles zurück', () => {
    const i = press('mixed', ['2', '/', '3', 'Backspace', 'Backspace', 'Backspace'], start);
    expect(i).toMatchObject({ whole: '', num: '', active: 'whole' });
    expect(press('mixed', ['-', '2', '/', '3', 'Delete'], start)).toEqual(start);
  });

  it('prüft erst den Wert, dann die Form', () => {
    const w = r(11, 4);
    expect(validateMixedAnswer('2|3|4', w).state).toBe('correct');
    expect(validateMixedAnswer('2|6|8', w).state).toBe('needs_form');
    expect(validateMixedAnswer('1|7|4', w).state).toBe('needs_form');
    expect(validateMixedAnswer('11/4', w).state).toBe('needs_form');
    expect(validateMixedAnswer('2|1|4', w).state).toBe('incorrect');
    expect(validateMixedAnswer('9/4', w).state).toBe('incorrect');
    for (const raw of ['', '2||4', '2|3|', '|3|4', '2|3|0', '2|3', '2,75', 'a|3|4']) expect(validateMixedAnswer(raw, w).state, raw).toBe('invalid_input');
  });

  it('das Vorzeichen gilt für die gesamte gemischte Zahl', () => {
    expect(validateMixedAnswer('-2|3|4', r(-11, 4)).state).toBe('correct');
    expect(validateMixedAnswer('−2|3|4', r(-11, 4)).state).toBe('correct');
    expect(validateMixedAnswer('-2|3|4', r(-5, 4)).state).toBe('incorrect');
    expect(validateMixedAnswer('2|3|4', r(-11, 4)).state).toBe('incorrect');
  });
});

describe('Lösungsmenge (AF05)', () => {
  it('Zahl oder leere Menge; die leere Menge wird durch Tippen ersetzt', () => {
    expect(serialize(press('solution_set', ['l']), 'solution_set')).toBe('{}');
    expect(serialize(press('solution_set', ['l', '-', '4']), 'solution_set')).toBe('-4');
    expect(serialize(press('solution_set', ['l', 'l']), 'solution_set')).toBe('');
    expect(validateSolutionSetAnswer('{}', null).state).toBe('correct');
    expect(validateSolutionSetAnswer('{}', r(3)).state).toBe('incorrect');
    expect(validateSolutionSetAnswer('0', null).state).toBe('incorrect');
    expect(validateSolutionSetAnswer('-0,5', r(-1, 2)).state).toBe('correct');
    expect(validateSolutionSetAnswer('', null).state).toBe('invalid_input');
  });
});

describe('Gitterpunkte (AF07)', () => {
  const punkte = [{ x: 2, y: -1 }, { x: 0, y: 3 }];

  it('Reihenfolge ohne Bedeutung, Anzahl muss stimmen', () => {
    expect(validateGridAnswer('0|3;2|-1', punkte).state).toBe('correct');
    expect(validateGridAnswer('0|3;-1|2', punkte).state).toBe('incorrect');
    for (const raw of ['', '0|3', '0|3;0|3', '0|3;2|-1;1|1', 'x|3;2|-1']) expect(validateGridAnswer(raw, punkte).state, raw).toBe('invalid_input');
  });

  it('erneutes Antippen entfernt den Punkt, ein weiterer ersetzt den ältesten', () => {
    const tippe = (i: AnswerInput, id: string): AnswerInput => applyKey(i, 'grid', { type: 'pick', id, max: 2 });
    const zwei = tippe(tippe(EMPTY_INPUT, '1|1'), '2|2');
    expect(serialize(zwei, 'grid')).toBe('1|1;2|2');
    expect(serialize(tippe(zwei, '1|1'), 'grid')).toBe('2|2');
    expect(serialize(tippe(zwei, '3|3'), 'grid')).toBe('2|2;3|3');
  });
});

describe('Mehrere Felder (AF08)', () => {
  const start: AnswerInput = { ...EMPTY_INPUT, cells: ['', '', ''] };

  it('Pfeiltasten wechseln das Feld; erst vollständig prüfbar', () => {
    const i = press('fields', ['4', 'ArrowRight', '-', '2', ',', '5'], start);
    expect(serialize(i, 'fields')).toBe('');
    expect(serialize(press('fields', ['ArrowRight', '7'], i), 'fields')).toBe('4;-2,5;7');
    expect(press('fields', ['ArrowRight', 'ArrowRight', 'ArrowRight'], start).cell).toBe(2);
  });

  it('richtig nur, wenn alle Felder stimmen', () => {
    const werte = [r(4), r(-5, 2), r(7)];
    expect(validateFieldsAnswer('4;-2,5;7', werte).state).toBe('correct');
    expect(validateFieldsAnswer('4;-2,5;8', werte).state).toBe('incorrect');
    for (const raw of ['4;;7', '4;7', '4;x;7']) expect(validateFieldsAnswer(raw, werte).state, raw).toBe('invalid_input');
  });
});

describe('Reihenfolge (AF09)', () => {
  const e: Extract<Eingabe, { art: 'reihenfolge' }> = {
    art: 'reihenfolge',
    schritte: [{ id: 'A', text: 'a' }, { id: 'B', text: 'b' }, { id: 'C', text: 'c' }],
    zulaessig: ['B,A,C', 'A,B,C'],
  };

  it('jede hinterlegte Reihenfolge zählt, unvollständige ist nicht prüfbar', () => {
    for (const raw of e.zulaessig) expect(validateOrderAnswer(raw, e).state).toBe('correct');
    expect(validateOrderAnswer('C,A,B', e).state).toBe('incorrect');
    for (const raw of ['', 'A,B', 'A,A,B', 'A,B,D']) expect(validateOrderAnswer(raw, e).state, raw).toBe('invalid_input');
  });
});

describe('Schätzbereich und Gegenbeispiel', () => {
  const mit = (eingabe: Eingabe) => ({ ...generateTask('M05-GW-10', 1, 'regel'), eingabe });

  it('Schätzen: beide Grenzen gehören dazu', () => {
    const t = mit({ art: 'bereich', min: r(20), max: r(40), groesse: { art: 'kontinuierlich' } });
    for (const raw of ['20', '27,5', '40']) expect(validateTaskAnswer(raw, t).state, raw).toBe('correct');
    for (const raw of ['19,9', '41', '-30']) expect(validateTaskAnswer(raw, t).state, raw).toBe('incorrect');
    expect(validateTaskAnswer('', t).state).toBe('invalid_input');
  });

  it('Anzahl schätzen (QM-E1): nur ganzzahlige Werte, unabhängig von der Schreibweise, ohne Runden', () => {
    const t = mit({ art: 'bereich', min: r(20), max: r(40), groesse: { art: 'diskret', zaehlt: 'Autos' } });
    for (const raw of ['20', '27', '27,0', '27.000', '40']) expect(validateTaskAnswer(raw, t).state, raw).toBe('correct');
    for (const raw of ['27,5', '20,01', '39,999999']) {
      expect(validateTaskAnswer(raw, t), raw).toEqual({ state: 'needs_form', message: 'Hier wird eine Anzahl ganzer Autos gesucht. Gib eine ganze Zahl an.' });
    }
    for (const raw of ['19', '19,5', '40,5', '41', '-30']) expect(validateTaskAnswer(raw, t).state, raw).toBe('incorrect');
  });

  it('Stauaufgabe aus dem Spieltest: 6 km bei 5 bis 10 m je Auto sind 600 bis 1200 Autos (QM-E2)', () => {
    const t = generateTask('M05-GW-10', 3, '3ef897d091d4d77e373f882329011ab5#frau-mass-s3#3#0#0');
    expect(t.prompt).toContain('6 km lang im Stau');
    for (const raw of ['600', '750', '750,0', '1200']) expect(validateTaskAnswer(raw, t).state, raw).toBe('correct');
    expect(validateTaskAnswer('750,5', t).state).toBe('needs_form');
    for (const raw of ['480', '599', '1201']) expect(validateTaskAnswer(raw, t).state, raw).toBe('incorrect');
  });

  it('jede Schätzfrage: Annahmen des zweiten Hinweises liegen im angenommenen Bereich, Anzahlen sind als solche gekennzeichnet', () => {
    // Unabhängig nachgerechnet: kleinster und größter Wert aus den Annahmen des Hinweises, je Kilometer, Stunde bzw. Schultag.
    const annahmen: readonly (readonly [RegExp, number, number, boolean])[] = [
      [/Autos sind es ungefähr/, 1000 / 10, 1000 / 5, true],
      [/Schritte machst du/, 1000 / 0.8, 1000 / 0.5, true],
      [/Atemzüge/, 60 * 10, 60 * 25, true],
      [/20 Jugendlichen/, 20 * 0.5, 20 * 1.5, false],
    ];
    const gesehen = new Set<number>();
    for (let s = 0; s < 200; s++) {
      const t = generateTask('M05-GW-10', 3, `annahme-${s}`);
      const i = annahmen.findIndex(([muster]) => muster.test(t.prompt));
      const [, von, bis, anzahl] = annahmen[i]!;
      const n = t.params['n'] as number;
      gesehen.add(i);
      expect(t.eingabe).toMatchObject({ art: 'bereich', min: { n: von * n, d: 1 }, max: { n: bis * n, d: 1 }, groesse: { art: anzahl ? 'diskret' : 'kontinuierlich' } });
    }
    expect(gesehen.size).toBe(annahmen.length);
  });

  it('Gegenbeispiel: jede passende Zahl der Grundmenge (2x + 3 und 5x sind nur für x = 1 gleich)', () => {
    const t = mit({ art: 'gegenbeispiel', term1: [3, 2], term2: [0, 5], grundmenge: 'N' });
    for (const raw of ['2', '7', '100']) expect(validateTaskAnswer(raw, t).state, raw).toBe('correct');
    for (const raw of ['1', '0', '-2', '1,5']) expect(validateTaskAnswer(raw, t).state, raw).toBe('incorrect');
  });
});

describe('Leere Eingabe je Aufgabe', () => {
  it('gemischte Zahl beginnt bei der ganzen Zahl, Vorlagen haben je Wert ein Feld', () => {
    expect(emptyInput(generateTask('M06-GW-03', 1, 'leer')).active).toBe('whole');
    const t = generateTask('M05-GW-06', 2, 'leer');
    const felder = Array.from({ length: 40 }, (_, i) => generateTask('M05-GW-06', 2, `leer-${i}`)).find((x) => x.answerType === 'fields') ?? t;
    expect(emptyInput(felder).cells).toHaveLength(felder.eingabe?.art === 'felder' ? felder.eingabe.werte.length : -1);
  });
});
