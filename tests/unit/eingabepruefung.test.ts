// QM-A3: Eingabeprüfung mit eigenen Fällen. Gleichwertige Schreibweisen dürfen nie als falsch gelten, und jede richtige Antwort
// muss sich über die Tasten des Aufgabenfensters eingeben lassen.
import { describe, expect, it } from 'vitest';
import { generators, generateTask } from '../../src/math/registry';
import type { AnswerType, MathTask, Rational } from '../../src/math/types';
import {
  validateAnswer,
  validateFieldsAnswer,
  validateGridAnswer,
  validateIntervalAnswer,
  validateMixedAnswer,
  validateOrderAnswer,
  validatePairAnswer,
  validateSolutionSetAnswer,
  validateTaskAnswer,
} from '../../src/math/validation';
import { applyKey, emptyInput, keyToAction, serialize, type AnswerInput } from '../../src/ui/taskOverlay/answer';
import { typedRaw } from './overlayTyping';

const r = (n: number, d = 1): Rational => ({ n, d });
const AUFGABEN: readonly MathTask[] = generators.flatMap((g) => ([1, 2, 3] as const).flatMap((l) => Array.from({ length: 40 }, (_, i) => generateTask(g.generatorId, l, `ep${i}`))));
const tippe = (type: AnswerType, start: AnswerInput, keys: readonly string[]): AnswerInput =>
  keys.reduce((cur, key) => {
    const a = keyToAction(key, type);
    return a === null ? cur : applyKey(cur, type, a);
  }, start);

/** Gleichwertige Schreibweisen einer Zahl: Punkt statt Komma, Nullen am Ende und am Anfang, typografisches Minus, −0. */
function schreibweisen(z: string): string[] {
  const komma = z.includes(',');
  const stellen = komma ? z.split(',')[1]!.length : 0;
  return [z.replace(',', '.'), z.replace('-', '−'), z.replace(/^(-?)/, '$100'), ` ${z} `, ...(stellen < 6 ? [komma ? `${z}0` : `${z},0`] : []), ...(z === '0' ? ['-0', '−0', '-0,0'] : [])];
}

/** Tastenfolge, mit der man die richtige Antwort eintippt; null, wenn nur Antippen möglich ist. */
function tasten(t: MathTask, raw: string): string[] | null {
  switch (t.answerType) {
    case 'number':
    case 'fraction':
    case 'pair':
    case 'fields':
      return [...raw];
    case 'solution_set':
      return raw === '{}' ? ['l'] : [...raw];
    case 'mixed':
      return [...raw.replaceAll('|', '/')];
    case 'interval':
      return [...raw.replace('-∞', 'u').replace('∞', 'u')];
    default:
      return null;
  }
}

describe('Gleichwertige Schreibweisen', () => {
  it('gelten bei keiner Aufgabe als falsch oder ungültig', () => {
    const fehler: string[] = [];
    for (const t of AUFGABEN) {
      const raw = typedRaw(t);
      let andere: string[] = [];
      if (t.answerType === 'number' || (t.answerType === 'solution_set' && raw !== '{}')) andere = schreibweisen(raw);
      else if (t.answerType === 'pair' || t.answerType === 'fields') {
        const trenner = t.answerType === 'pair' ? '|' : ';';
        const teile = raw.split(trenner);
        andere = [0, 1, 2, 3].map((k) => teile.map((z) => schreibweisen(z)[k]!).join(trenner));
      } else if (t.answerType === 'fraction') {
        const { n, d } = t.expected;
        andere = [`${2 * n}/${2 * d}`, `${-n}/${-d}`, `${n}/${d}`, ...(d === 1 ? [String(n)] : [])];
      } else if (t.answerType === 'mixed') {
        const { n, d } = t.expected;
        const [g, z, m] = raw.replace('-', '').split('|').map(Number) as [number, number, number];
        const vz = n < 0 ? '-' : '';
        andere = [`${n}/${d}`, `${vz}${g}|${2 * z}|${2 * m}`, `${vz}${g - 1}|${z + m}|${m}`, raw.replace('-', '−')];
      } else if (t.answerType === 'grid') andere = [raw.split(';').reverse().join(';')];
      for (const a of andere) {
        const v = validateTaskAnswer(a, t);
        if (v.state !== 'correct' && v.state !== 'needs_form') fehler.push(`${t.generatorId} ${t.variant}: ${raw} als „${a}“ → ${v.state} ${v.message}`);
      }
    }
    expect(fehler).toEqual([]);
  }, 60_000);

  it('jede richtige Antwort lässt sich mit den Tasten eingeben', () => {
    const fehler: string[] = [];
    for (const t of AUFGABEN) {
      const k = tasten(t, typedRaw(t));
      if (k === null) continue;
      const raw = serialize(tippe(t.answerType, emptyInput(t), k), t.answerType);
      const v = validateTaskAnswer(raw, t);
      if (v.state !== 'correct') fehler.push(`${t.generatorId} ${t.variant}: ${typedRaw(t)} getippt „${raw}“ → ${v.state}`);
    }
    expect(fehler).toEqual([]);
  }, 60_000);
});

describe('Eigene Einzelfälle', () => {
  it('Null und minus null sind dieselbe Zahl', () => {
    for (const raw of ['0', '-0', '−0', '0,0', '-0,00', '000']) expect(validateAnswer(raw, 'number', r(0), 'any', null).state, raw).toBe('correct');
    for (const raw of ['0', '-0', '0/1', '-0/1']) expect(validateAnswer(raw, 'fraction', r(0), 'fraction_reduced', null).state, raw).toBe('correct');
    expect(validateAnswer('0/7', 'fraction', r(0), 'fraction_reduced', null).state).toBe('needs_form');
    expect(validatePairAnswer('-0|0,0', { form: 'punkt', name: 'P', x: r(0), y: r(0) }).state).toBe('correct');
    expect(validateGridAnswer('-0|3', [{ x: 0, y: 3 }]).state).toBe('correct');
    expect(validateFieldsAnswer('-0;0', [r(0), r(0)]).state).toBe('correct');
    expect(validateSolutionSetAnswer('-0', r(0)).state).toBe('correct');
  });

  it('Dezimalzahlen: 0,50 = 0,5 = 0.5; unvollständige Zahlen sind ungültig, nicht falsch', () => {
    for (const raw of ['0,5', '0,50', '0.5', '0.500', '00,5']) expect(validateAnswer(raw, 'number', r(1, 2), 'any', null).state, raw).toBe('correct');
    expect(validateAnswer('-0,5', 'number', r(1, 2), 'any', null).state).toBe('incorrect');
    expect(validateAnswer('-0,5', 'number', r(-1, 2), 'any', null).state).toBe('correct');
    for (const raw of [',5', '5,', '-', ',', '-,5', '1,2,3', '1.000,5', '5-', '--5', '1 000']) expect(validateAnswer(raw, 'number', r(1, 2), 'any', null).state, raw).toBe('invalid_input');
    // Exakt statt gerundet: 0,333333 ist nicht ein Drittel.
    expect(validateAnswer('0,333333', 'fraction', r(1, 3), 'any', null).state).toBe('incorrect');
  });

  it('Brüche: Vorzeichen im Zähler, im Nenner oder in beiden', () => {
    expect(validateAnswer('-3/4', 'fraction', r(-3, 4), 'fraction_reduced', null).state).toBe('correct');
    expect(validateAnswer('3/-4', 'fraction', r(-3, 4), 'fraction_reduced', null).state).toBe('needs_form');
    expect(validateAnswer('-3/-4', 'fraction', r(-3, 4), 'fraction_reduced', null).state).toBe('incorrect');
    expect(validateAnswer('0/0', 'fraction', r(0), 'fraction_reduced', null).state).toBe('invalid_input');
  });

  it('gemischte Zahlen: das Minus gilt für alles, ein Ganzes zu viel im Bruch ist nur ein Formfehler', () => {
    expect(validateMixedAnswer('-1|7|4', r(-11, 4)).state).toBe('needs_form');
    expect(validateMixedAnswer('-0|11|4', r(-11, 4)).state).toBe('needs_form');
    expect(validateMixedAnswer('002|3|4', r(11, 4)).state).toBe('correct');
    expect(validateMixedAnswer('2|-3|4', r(11, 4)).state).toBe('invalid_input');
    expect(validateMixedAnswer('-', r(11, 4)).state).toBe('invalid_input');
  });

  it('Intervalle: Rand, Klammer, Unendlich', () => {
    const halb = { links: null, rechts: r(3), linksDabei: false, rechtsDabei: true };
    expect(validateIntervalAnswer(']-∞;3,0]', halb).state).toBe('correct');
    expect(validateIntervalAnswer(']−∞;3]', halb).state).toBe('correct');
    expect(validateIntervalAnswer('[-∞;3]', halb).state).toBe('needs_form');
    expect(validateIntervalAnswer('[-∞;3[', halb).state).toBe('incorrect');
    expect(validateIntervalAnswer('[3;∞[', halb).state).toBe('incorrect');
    for (const raw of [']∞;3]', ']3;-∞[', ']-∞;]', '(-∞;3]', ']-∞;3', ']-∞;-]']) expect(validateIntervalAnswer(raw, halb).state, raw).toBe('invalid_input');
  });

  it('Lösungsmenge: leere Menge ist weder 0 noch eine leere Eingabe', () => {
    expect(validateSolutionSetAnswer('{}', null).state).toBe('correct');
    expect(validateSolutionSetAnswer('0', null).state).toBe('incorrect');
    expect(validateSolutionSetAnswer('{}', r(0)).state).toBe('incorrect');
    for (const raw of ['', ' ', '{', '{0}', '-']) expect(validateSolutionSetAnswer(raw, null).state, raw).toBe('invalid_input');
  });

  it('Felder, Gitter und Reihenfolge: ein unvollständiger Teil macht alles ungültig statt falsch', () => {
    expect(validateFieldsAnswer('1;-', [r(1), r(2)]).state).toBe('invalid_input');
    expect(validateFieldsAnswer('9;-', [r(1), r(2)]).state).toBe('invalid_input');
    expect(validateGridAnswer('1|2;1|2', [{ x: 1, y: 2 }, { x: 0, y: 0 }]).state).toBe('invalid_input');
    expect(validateGridAnswer('2|1', [{ x: 1, y: 2 }]).state).toBe('incorrect');
    const e = { art: 'reihenfolge', schritte: [{ id: 'A', text: 'a' }, { id: 'B', text: 'b' }], zulaessig: ['B,A'] } as const;
    expect(validateOrderAnswer('B,A', e).state).toBe('correct');
    expect(validateOrderAnswer('A,B', e).state).toBe('incorrect');
    expect(validateOrderAnswer('A', e).state).toBe('invalid_input');
  });

  it('Reihenfolge von Zahlen: gleiche Werte kommen nicht doppelt vor, sonst wäre die richtige Folge mehrdeutig', () => {
    for (const t of AUFGABEN) {
      if (t.eingabe?.art !== 'reihenfolge' || t.variant !== 'ordnen') continue;
      const werte = (t.params['zahlen'] ?? t.params['brueche']) as readonly (number | string)[];
      const alsZahl = werte.map((w) => (typeof w === 'number' ? w : Number(w.split(':')[0]) / Number(w.split(':')[1])));
      expect(new Set(alsZahl).size, `${t.generatorId} ${t.seed}`).toBe(alsZahl.length);
    }
  });
});
