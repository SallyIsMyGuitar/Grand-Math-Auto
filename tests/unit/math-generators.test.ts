// Automatische Generatorprüfungen (P2.2.1 / P2.2.1.1):
// 5 Generatorfamilien × 3 Schwierigkeitsstufen × 1000 deterministische Seeds
// = 15000 geprüfte Aufgabeninstanzen. Je Instanz:
// - unabhängige BigInt-Referenz aus den Aufgabenparametern,
// - Übereinstimmung des präsentierten Ausdrucks (promptFormula bzw. Aufgabentext) mit den Parametern,
// - strenge Prüfung ALLER Rechenschritte der Musterlösung (kein Überspringen),
// - Strukturprüfung der Kürzungs-/Erweiterungsbehauptungen,
// - Endwert und Antwortform der Musterlösung,
// - Generatorgrenzen, Sonderfälle, aufgabenabhängige Hinweise, Textregeln,
// - Validatorprüfung der richtigen und mehrerer formverletzender Antworten,
// - JSON-Rundlauf und Determinismus.
// Natürliche Sprache wird NICHT vollständig geprüft; sprachliche Aussagen sind durch
// gezielte Strukturprüfungen abgesichert (siehe TESTING.md).

import { describe, expect, it } from 'vitest';
import type { MathTask } from '../../src/math/types';
import { generateTask, generators, getGenerator } from '../../src/math/registry';
import { canonicalSeed } from '../../src/math/random';
import { isInteger, isReduced, lcm, valueEq } from '../../src/math/rational';
import { validateAnswer } from '../../src/math/validation';
import { canonicalContentJson } from '../../src/math/fingerprint';
import { FRAC02_FALLBACKS } from '../../src/math/generators/frac02';
import { INT03_FALLBACK } from '../../src/math/generators/int03';
import { buildTask, simplifySteps } from '../../src/math/generators/helpers';
import {
  beq,
  bgcd,
  bmake,
  checkSolutionClaims,
  checkSolutionFormula,
  evaluateExact,
  fractionsIn,
  katexToPlain,
  referenceExpected,
  rightmostValue,
  type BigRat,
} from './mathReference';

const FAMILY_IDS = ['M05-INT-01', 'M05-INT-02', 'M05-INT-03', 'M06-FRAC-01', 'M06-FRAC-02'] as const;
/** Familien aus P2.2.2 (Größen); eigene Prüfdatei math-generators-gro.test.ts. */
const GRO_FAMILY_IDS = ['M05-GRO-01', 'M05-GRO-02', 'M05-GRO-03', 'M05-GRO-04', 'M05-GRO-05'] as const;
const LEVELS = [1, 2, 3] as const;
const INSTANCES = 1000;

/** Vorgesehene Generatorvarianten je Familie und Stufe; alle müssen tatsächlich auftreten. */
const EXPECTED_VARIANTS: Record<string, Record<number, string[]>> = {
  'M05-INT-01': {
    1: ['standard'],
    2: ['sachkontext-temperatur', 'sachkontext-hoehe', 'sachkontext-kontostand', 'sachkontext-zahlengerade'],
    3: ['kette'],
  },
  'M05-INT-02': {
    1: ['multiplikation', 'division'],
    2: ['sachkontext-gleichmaessige-aenderung', 'sachkontext-gesamt-aenderung'],
    3: ['kette'],
  },
  'M05-INT-03': {
    1: ['punkt-vor-strich'],
    2: ['sachkontext-quiz', 'sachkontext-konto'],
    3: ['klammern-produkt', 'klammer-produkt-minus', 'klammer-division'],
  },
  'M06-FRAC-01': {
    1: ['erweitern-faktor', 'kuerzen'],
    2: ['erweitern-zielnenner', 'bruchteil-kuerzen'],
    3: ['kuerzen-und-erweitern'],
  },
  'M06-FRAC-02': {
    1: ['gleichnamig-standard', 'gleichnamig-integer', 'gleichnamig-zero', 'gleichnamig-negative'],
    2: [
      'sachkontext-wanderung',
      'ungleichnamig-standard',
      'ungleichnamig-integer',
      'ungleichnamig-zero',
      'ungleichnamig-negative',
    ],
    3: ['drei-brueche-standard', 'drei-brueche-zero', 'drei-brueche-integer'],
  },
};

const MINUS = '−';

// ---------------------------------------------------------------------------
// Hilfsfunktionen der Prüfung
// ---------------------------------------------------------------------------

function toBig(task: MathTask): BigRat {
  return bmake(BigInt(task.expected.n), BigInt(task.expected.d));
}

function numbersInFormula(formula: string): number[] {
  return [...formula.matchAll(/\(-(\d+)\)|(\d+)/g)].map((m) => (m[1] !== undefined ? -Number(m[1]) : Number(m[2])));
}

function numbersInText(text: string): number[] {
  return [...text.matchAll(/[−-]?\d+/g)].map((m) => Number(m[0].replace(MINUS, '-')));
}

function numericParams(params: Record<string, unknown>): number[] {
  const out: number[] = [];
  const visit = (v: unknown): void => {
    if (typeof v === 'number') {
      out.push(v);
    } else if (Array.isArray(v)) {
      v.forEach(visit);
    } else if (v !== null && typeof v === 'object') {
      Object.values(v as Record<string, unknown>).forEach(visit);
    }
  };
  Object.values(params).forEach(visit);
  return out;
}

const sorted = (xs: number[]): number[] => [...xs].sort((a, b) => a - b);

/** Ausdruck links von „=“, „⇒“ oder dem Erweiterungspfeil in der Aufgabenformel. */
function leftExpression(formula: string): string {
  return formula.split(/=|\\Rightarrow|\\;\\xrightarrow/)[0] as string;
}

function allTexts(task: MathTask): string[] {
  return [task.prompt, task.hint1.text, task.hint2.text, ...task.solution.map((s) => s.text)];
}

function checkTexts(task: MathTask): void {
  for (const text of allTexts(task)) {
    expect(text, `Bruch mit Schrägstrich im sichtbaren Text: ${text}`).not.toMatch(/\d\s*\/\s*\d/);
    expect(text, `ASCII-Minus vor Zahl: ${text}`).not.toMatch(/(^|[\s(])-\d/);
    expect(text, `Formelsyntax im Klartext: ${text}`).not.toContain('\\');
    expect(text).not.toMatch(/(^|[^A-Za-zÄÖÜäöüß])(zielnenner|nenner|zähler|ggt|kgv)([^A-Za-zÄÖÜäöüß]|$)/);
    for (const forbidden of ['Rechen schrittweise', 'Zähhler', 'kgN', 'verteiltst', 'Hinzweis']) {
      expect(text).not.toContain(forbidden);
    }
    expect(text, 'Unscharfe Vorzeichenregel ohne Kontext').not.toMatch(/Minus und Minus/);
  }
}

function checkPresentedExpression(task: MathTask): void {
  const params = task.params as Record<string, unknown>;
  const ref = referenceExpected(task.generatorId, params);
  const formula = task.promptFormula;
  if (task.generatorId === 'M06-FRAC-01') {
    if (task.variant === 'bruchteil-kuerzen') {
      expect(formula).toBeNull();
      return;
    }
    const f = fractionsIn(formula as string)[0];
    expect(f).toBeDefined();
    expect(f?.n).toBe(BigInt(params['zaehler'] as number));
    expect(f?.d).toBe(BigInt(params['nenner'] as number));
    if (task.variant === 'erweitern-faktor') {
      expect(formula).toContain(`\\cdot ${params['faktor'] as number}`);
      expect(task.prompt).toContain(`Faktor ${params['faktor'] as number}`);
      expect(task.targetDenominator).toBe((params['nenner'] as number) * (params['faktor'] as number));
    } else if (task.variant === 'kuerzen') {
      expect(task.targetDenominator).toBeNull();
    } else {
      const target = params['zielnenner'] as number;
      expect(formula).toContain(`{${target}}`);
      expect(task.prompt).toContain(`Nenner ${target}`);
      expect(task.targetDenominator).toBe(target);
    }
    expect(beq(evaluateExact(katexToPlain(leftExpression(formula as string))), ref)).toBe(true);
    return;
  }
  if (task.generatorId === 'M06-FRAC-02') {
    const fracs = params['brueche'] as { n: number; d: number }[];
    const ops = params['operationen'] as string[];
    const found = fractionsIn(formula as string);
    expect(found.map((f) => [Number(f.n), Number(f.d)])).toEqual(fracs.map((f) => [f.n, f.d]));
    if (task.variant === 'sachkontext-wanderung') {
      expect(ops).toEqual(['+']);
      expect(formula).toContain('\\text{Vormittag: }');
      expect(task.prompt).not.toMatch(/\d/);
      return;
    }
    const opsInFormula = [...(formula as string).matchAll(/\}\{\d+\}\s*([+-])\s*(?=\\tfrac|-\\tfrac)/g)].map((m) => m[1]);
    expect(opsInFormula).toEqual(ops);
    expect(beq(evaluateExact(katexToPlain(leftExpression(formula as string))), ref)).toBe(true);
    return;
  }
  // Ganzzahlfamilien
  if (formula === null) {
    // Sachaufgabe: alle Zahlen des Aufgabentexts entsprechen den Parametern.
    expect(sorted(numbersInText(task.prompt))).toEqual(sorted(numericParams(params)));
    return;
  }
  expect(sorted(numbersInFormula(leftExpression(formula)))).toEqual(sorted(numericParams(params)));
  expect(beq(evaluateExact(katexToPlain(leftExpression(formula))), ref)).toBe(true);
}

function checkSolution(task: MathTask): void {
  for (const step of task.solution) {
    if (step.formula !== null) {
      checkSolutionFormula(step.formula);
    }
  }
  checkSolutionClaims(task.solution);
  const formulas = task.solution.filter((s) => s.formula !== null && !s.formula.includes('ggT'));
  const last = formulas[formulas.length - 1];
  const expected = toBig(task);
  const isFractionFamily = task.generatorId.startsWith('M06');
  if (last) {
    const value = rightmostValue(last.formula as string);
    expect(beq({ n: value.n, d: value.d }, expected), `Endwert der Musterlösung: ${last.formula}`).toBe(true);
    if (task.requiredForm === 'integer' || task.requiredForm === 'fraction_reduced') {
      // vollständig vereinfacht: exakt kanonische Darstellung
      expect({ n: value.n, d: value.d }).toEqual({ n: expected.n, d: expected.d });
    }
  }
  if (task.requiredForm === 'fraction_denominator') {
    const value = rightmostValue((last as { formula: string }).formula);
    expect(value.d).toBe(BigInt(task.targetDenominator as number));
    expect(beq(value, expected)).toBe(true);
  }
  if (!isFractionFamily) {
    const lastStep = task.solution[task.solution.length - 1] as { text: string; formula: string | null };
    if (lastStep.formula === null) {
      // Schlusssatz eines Sachkontexts nennt den erwarteten Wert (typografisches Minus).
      const shown = task.expected.n < 0 ? `${MINUS}${Math.abs(task.expected.n)}` : String(task.expected.n);
      expect(lastStep.text).toContain(shown);
    }
  }
}

// --- aufgabenabhängige Hinweise (unabhängige Erwartung) ---------------------

function expectedInt01Hint1(a: number, op: string, b: number): string {
  if (op === '+') {
    if (a === 0 || b === 0) return 'Addieren von null';
    if (a === -b) return 'Gegenzahlen';
    if (a > 0 && b > 0) return 'Addiere die beiden positiven Zahlen';
    if (a < 0 && b < 0) return 'zweier negativer Zahlen';
    if (b < 0) return 'Addieren einer negativen Zahl';
    return 'verschiedene Vorzeichen';
  }
  if (b < 0) return 'Subtrahieren einer negativen Zahl entspricht dem Addieren ihrer Gegenzahl';
  if (b === 0) return 'Subtrahieren von null';
  return 'Subtraktion kannst du als Addition der Gegenzahl';
}

function checkHints(task: MathTask): void {
  const params = task.params as Record<string, unknown>;
  if (task.generatorId === 'M05-INT-01') {
    const [a, b] = task.difficulty === 2
      ? [params['start'] as number, params['delta'] as number]
      : [(params['operanden'] as number[])[0] as number, (params['operanden'] as number[])[1] as number];
    const op = task.difficulty === 2 ? '+' : (params['operationen'] as string[])[0];
    expect(task.hint1.text).toContain(expectedInt01Hint1(a, op as string, b));
    // Hinweis zur Subtraktion negativer Zahlen nur, wenn die erste Rechnung dies verlangt.
    if (!(op === '-' && b < 0)) {
      expect(task.hint1.text).not.toContain('Subtrahieren einer negativen Zahl');
    }
  }
  if (task.generatorId === 'M05-INT-02' && task.difficulty === 1) {
    const zeroResult = task.expected.n === 0;
    if (task.variant === 'multiplikation') {
      expect(task.hint1.text.includes('Nullregel')).toBe(zeroResult);
      expect(task.hint1.text.includes('Vorzeichenregeln')).toBe(!zeroResult);
    } else {
      expect(task.hint1.text.includes('Null dividiert')).toBe(zeroResult);
      expect(task.hint1.text.includes('Vorzeichenregeln')).toBe(!zeroResult);
    }
  }
  if (task.generatorId === 'M05-INT-02' && task.difficulty === 3) {
    expect(task.hint1.text).toContain('Multiplikation');
  }
}

// --- Generatorgrenzen und Sonderfälle ---------------------------------------

function checkFamily(task: MathTask): void {
  const params = task.params as Record<string, unknown>;
  switch (task.generatorId) {
    case 'M05-INT-01': {
      expect(task.grade).toBe(5);
      expect(task.answerType).toBe('number');
      expect(task.requiredForm).toBe('integer');
      if (task.difficulty === 1) {
        const operands = params['operanden'] as number[];
        expect(operands.length).toBe(2);
        for (const o of operands) expect(Math.abs(o)).toBeLessThanOrEqual(20);
      }
      if (task.difficulty === 2) {
        const start = params['start'] as number;
        const delta = params['delta'] as number;
        expect(Math.abs(start)).toBeLessThanOrEqual(100);
        expect(Math.abs(start + delta)).toBeLessThanOrEqual(100);
        expect(delta).not.toBe(0);
        // Niveau 2 verlangt negative Zahlen: Start oder Ergebnis liegt unter null (AN-E2).
        expect(start < 0 || start + delta < 0).toBe(true);
      }
      if (task.difficulty === 3) {
        const n = (params['operanden'] as number[]).length;
        expect(n === 3 || n === 4).toBe(true);
      }
      break;
    }
    case 'M05-INT-02': {
      expect(task.grade).toBe(5);
      expect(task.requiredForm).toBe('integer');
      const divisor = params['divisor'];
      if (typeof divisor === 'number') {
        expect(divisor).not.toBe(0);
        expect(Math.abs(divisor)).toBeLessThanOrEqual(12);
      }
      for (const key of ['a', 'b'] as const) {
        const v = params[key];
        if (typeof v === 'number') expect(Math.abs(v)).toBeLessThanOrEqual(12);
      }
      if (task.difficulty === 3) {
        const a = params['a'] as number;
        const b = params['b'] as number;
        const d = params['divisor'] as number;
        // Dokumentierte Grenzen der Vernetzungsstufe (R06): keine Nullfaktoren, keine Faktoren/Divisoren ±1,
        // ganzzahlige Zwischenergebnisse, mindestens ein negativer Operand, Ergebnis ungleich null.
        expect(Math.abs(a)).toBeGreaterThanOrEqual(2);
        expect(Math.abs(b)).toBeGreaterThanOrEqual(2);
        expect(Math.abs(d)).toBeGreaterThanOrEqual(2);
        expect((BigInt(a) * BigInt(b)) % BigInt(d)).toBe(0n);
        expect(a < 0 || b < 0 || d < 0).toBe(true);
        expect(task.expected.n).not.toBe(0);
      }
      break;
    }
    case 'M05-INT-03': {
      expect(task.grade).toBe(5);
      expect(task.requiredForm).toBe('integer');
      if (task.difficulty === 3) {
        if (task.variant === 'klammern-produkt') {
          // Dokumentierte Grenze (T53): Der Klammerwert darf nicht null sein.
          expect((params['b'] as number) * (params['minusC'] as number) + (params['d'] as number)).not.toBe(0);
        }
        if (task.variant === 'klammer-produkt-minus') {
          expect((params['a'] as number) + (params['b'] as number)).not.toBe(0);
        }
        if (task.variant === 'klammer-division') {
          const sum = (params['a'] as number) * (params['b'] as number) + (params['c'] as number);
          expect(sum).not.toBe(0);
          expect(params['d'] as number).toBeGreaterThanOrEqual(2);
          expect(sum % (params['d'] as number) === 0).toBe(true);
        }
      }
      break;
    }
    case 'M06-FRAC-01': {
      expect(task.grade).toBe(6);
      expect(task.answerType).toBe('fraction');
      const n = params['zaehler'] as number;
      const d = params['nenner'] as number;
      expect(d).toBeGreaterThanOrEqual(2);
      expect(d).toBeLessThanOrEqual(20);
      expect(n).toBeGreaterThan(0);
      if (task.requiredForm === 'fraction_denominator') {
        const target = task.targetDenominator as number;
        expect(target).toBeLessThanOrEqual(120);
        expect(target % task.expected.d).toBe(0);
        expect(target / task.expected.d).toBeGreaterThanOrEqual(2);
      }
      if (task.variant === 'kuerzen' || task.variant === 'bruchteil-kuerzen') {
        expect(task.requiredForm).toBe('fraction_reduced');
        expect(isReduced(task.expected)).toBe(true);
        expect(task.expected.d).toBeGreaterThan(1);
        expect(bgcd(BigInt(n), BigInt(d))).toBeGreaterThan(1n); // tatsächlich kürzbar
      }
      if (task.variant === 'kuerzen-und-erweitern') {
        const target = task.targetDenominator as number;
        // Zielform ≠ Ausgangsform und keine direkte Erweiterung des Ausgangsbruchs (Kürzen nötig).
        expect(target).not.toBe(d);
        expect(target % d).not.toBe(0);
        expect(bgcd(BigInt(n), BigInt(d))).toBeGreaterThan(1n);
      }
      break;
    }
    case 'M06-FRAC-02': {
      expect(task.grade).toBe(6);
      expect(task.answerType).toBe('fraction');
      expect(task.requiredForm).toBe('fraction_reduced');
      expect(isReduced(task.expected)).toBe(true);
      const fracs = params['brueche'] as { n: number; d: number }[];
      expect(fracs.length).toBe(task.difficulty === 3 ? 3 : 2);
      let common = 1;
      for (const f of fracs) {
        expect(f.d).toBeGreaterThanOrEqual(2);
        expect(f.d).toBeLessThanOrEqual(20);
        expect(f.n).toBeGreaterThanOrEqual(1);
        expect(f.n).toBeLessThanOrEqual(2 * f.d);
        expect(f.n, 'Operand mit Zähler = Nenner').not.toBe(f.d);
        common = lcm(common, f.d);
      }
      expect(common).toBeLessThanOrEqual(120);
      if (task.difficulty === 1) expect(fracs[0]?.d).toBe(fracs[1]?.d);
      if (task.difficulty === 3) expect(new Set(fracs.map((f) => f.d)).size).toBe(3);
      // Variantenbezeichnung muss zum tatsächlichen Ergebnis passen.
      if (task.variant.endsWith('-integer')) {
        expect(isInteger(task.expected)).toBe(true);
        expect(task.expected.n).not.toBe(0);
      }
      if (task.variant.endsWith('-zero')) expect(task.expected.n).toBe(0);
      if (task.variant.endsWith('-negative')) expect(task.expected.n).toBeLessThan(0);
      if (task.variant === 'sachkontext-wanderung') {
        expect(task.expected.n).toBeGreaterThan(0);
        expect(task.expected.n).toBeLessThan(task.expected.d);
      }
      break;
    }
    default:
      throw new Error(`Unbekannte Familie: ${task.generatorId}`);
  }
}

function checkFigure(task: MathTask): void {
  if (task.variant !== 'bruchteil-kuerzen') {
    expect(task.figure).toBeNull();
    return;
  }
  const params = task.params as Record<string, number>;
  const figure = task.figure;
  expect(figure).not.toBeNull();
  if (figure === null || figure.kind !== 'teilflaechen-raster') return;
  expect(figure.kind).toBe('teilflaechen-raster');
  const total = figure.zeilen * figure.spalten;
  expect(Number.isInteger(figure.zeilen) && figure.zeilen >= 1).toBe(true);
  expect(Number.isInteger(figure.spalten) && figure.spalten >= 1).toBe(true);
  expect(total).toBe(params['nenner']); // Anzahl gleich großer Teilflächen
  expect(figure.gefaerbt.length).toBe(params['zaehler']); // Anzahl eingefärbter Teilflächen
  expect(new Set(figure.gefaerbt).size).toBe(figure.gefaerbt.length);
  for (const index of figure.gefaerbt) {
    expect(Number.isInteger(index) && index >= 0 && index < total).toBe(true);
  }
  expect([...figure.gefaerbt]).toEqual([...figure.gefaerbt].sort((x, y) => x - y));
  // keine triviale Darstellung (nicht leer, nicht vollständig eingefärbt)
  expect(figure.gefaerbt.length).toBeGreaterThan(0);
  expect(figure.gefaerbt.length).toBeLessThan(total);
  expect(total).toBeGreaterThanOrEqual(2);
  expect(total).toBeLessThanOrEqual(20);
  // Abbildung und Antwort stimmen überein
  const fromFigure = bmake(BigInt(figure.gefaerbt.length), BigInt(total));
  expect(beq(fromFigure, toBig(task))).toBe(true);
  expect(bgcd(BigInt(figure.gefaerbt.length), BigInt(total))).toBeGreaterThan(1n);
  // Der Aufgabentext enthält keine Zahlenangaben, die der Abbildung widersprechen könnten.
  expect(task.prompt).not.toMatch(/\d/);
}

function correctInput(task: MathTask): string {
  if (task.answerType === 'number') {
    return String(task.expected.n);
  }
  if (task.requiredForm === 'fraction_denominator') {
    const f = (task.targetDenominator as number) / task.expected.d;
    return `${task.expected.n * f}/${task.targetDenominator as number}`;
  }
  return task.expected.d === 1 ? String(task.expected.n) : `${task.expected.n}/${task.expected.d}`;
}

/** Wertrichtige Eingaben mit verletzter Form: müssen needs_form liefern (nicht incorrect). */
function wrongFormInputs(task: MathTask): string[] {
  const out: string[] = [];
  const { n, d } = task.expected;
  if (task.requiredForm === 'integer') {
    out.push(`${n},0`, `${n}.0`);
  }
  if (task.requiredForm === 'fraction_reduced' && task.answerType === 'fraction') {
    // wertgleich, aber negativer Nenner bzw. ungekürzt
    out.push(`${-n}/${-d}`, `${2 * n}/${2 * d}`);
  }
  if (task.requiredForm === 'fraction_denominator' && task.targetDenominator !== null) {
    const t = task.targetDenominator;
    const f = t / d;
    out.push(`${-n * f}/${-t}`, `${n * f * 2}/${t * 2}`);
    if (d !== t) out.push(`${n}/${d}`);
  }
  return out;
}

function checkValidator(task: MathTask): void {
  const ok = validateAnswer(correctInput(task), task.answerType, task.expected, task.requiredForm, task.targetDenominator);
  expect(ok.state, `${task.generatorId} ${task.variant} ${correctInput(task)}`).toBe('correct');
  for (const input of wrongFormInputs(task)) {
    const r = validateAnswer(input, task.answerType, task.expected, task.requiredForm, task.targetDenominator);
    expect(r.state, `${task.generatorId} ${task.variant} erwartet ${task.expected.n}/${task.expected.d}, Eingabe ${input}`).toBe('needs_form');
  }
  // falscher Wert wird als falsch (nicht als Formfehler) erkannt
  const wrong =
    task.answerType === 'number'
      ? String(task.expected.n + 1)
      : task.requiredForm === 'fraction_denominator'
        ? `${task.expected.n * ((task.targetDenominator as number) / task.expected.d) + 1}/${task.targetDenominator as number}`
        : `${task.expected.n + task.expected.d}/${task.expected.d}`;
  expect(validateAnswer(wrong, task.answerType, task.expected, task.requiredForm, task.targetDenominator).state).toBe('incorrect');
}

function checkTask(task: MathTask, generatorId: string, level: 1 | 2 | 3, seed: string): void {
  expect(task.generatorId).toBe(generatorId);
  expect(task.difficulty).toBe(level);
  expect(task.seed).toBe(seed);
  expect(task.calculatorAllowed).toBe(false);
  expect(task.profile).toBe('alle');
  expect(task.fingerprint).toMatch(/^[0-9A-F]{16}$/);
  expect(task.hint1.text.length).toBeGreaterThan(10);
  expect(task.hint2.text.length).toBeGreaterThan(10);
  expect(task.hint1.text).not.toBe(task.hint2.text);
  expect(task.solution.length).toBeGreaterThan(0);
  expect(task.prompt.length).toBeGreaterThan(5);

  // verlustfreier JSON-Rundlauf (insbesondere kein −0) und Determinismus
  expect(JSON.parse(JSON.stringify(task))).toEqual(task);
  expect(JSON.stringify(task)).not.toContain('-0,');
  expect(generateTask(generatorId, level, seed)).toEqual(task);

  const ref = referenceExpected(generatorId, task.params as Record<string, unknown>);
  expect(beq(ref, toBig(task))).toBe(true);

  checkPresentedExpression(task);
  checkSolution(task);
  checkTexts(task);
  checkHints(task);
  checkFamily(task);
  checkFigure(task);
  checkValidator(task);
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('Generator-Registry', () => {
  it('enthält die zehn Familien aus P2.2.1/P2.2.2 mit stabilen IDs (Geometrie: eigene Prüfdatei)', () => {
    const ids = generators.map((g) => g.generatorId);
    expect(ids.slice(0, 10)).toEqual([...FAMILY_IDS, ...GRO_FAMILY_IDS]);
    expect(() => getGenerator('M99-XXX-01')).toThrow();
    const themen: Record<string, string> = {};
    for (const id of [...FAMILY_IDS, ...GRO_FAMILY_IDS]) {
      themen[id] = id.startsWith('M06') ? 'RS-M6-LB1' : id.startsWith('M05-INT') ? 'RS-M5-LB2' : 'RS-M5-LB4';
    }
    for (const g of generators.slice(0, 10)) {
      expect(g.topicId).toBe(themen[g.generatorId]);
      expect(g.grade).toBe(g.generatorId.startsWith('M06') ? 6 : 5);
    }
  });

  it('lehnt ungültige Schwierigkeitsstufen ab', () => {
    expect(() => generateTask('M05-INT-01', 4 as 1 | 2 | 3, 's')).toThrow();
  });
});

describe('Generatorprüfungen je Familie und Schwierigkeitsstufe (5 × 3 × 1000 = 15000)', () => {
  for (const generatorId of FAMILY_IDS) {
    for (const level of LEVELS) {
      it(`${generatorId} Stufe ${level}: ${INSTANCES} Instanzen, alle vorgesehenen Varianten treten auf`, () => {
        const seen = new Map<string, number>();
        const fingerprints = new Set<string>();
        for (let i = 0; i < INSTANCES; i++) {
          const seed = canonicalSeed(generatorId, level, i);
          const task = generateTask(generatorId, level, seed);
          checkTask(task, generatorId, level, seed);
          seen.set(task.variant, (seen.get(task.variant) ?? 0) + 1);
          fingerprints.add(task.fingerprint);
        }
        const expectedVariants = (EXPECTED_VARIANTS[generatorId] as Record<number, string[]>)[level] as string[];
        expect([...seen.keys()].sort()).toEqual([...expectedVariants].sort());
        expect(fingerprints.size).toBeGreaterThan(200);
      });
    }
  }
});

describe('Variantenabdeckung und Sonderfälle', () => {
  const sample = (generatorId: string, level: 1 | 2 | 3, count: number, prefix = 'cover'): MathTask[] =>
    Array.from({ length: count }, (_, i) => generateTask(generatorId, level, `${prefix}/${i}`));

  it('M06-FRAC-01 Stufe 2: Bruchteil-Variante tritt häufig genug auf, Erweiterungsvariante bleibt erhalten', () => {
    const tasks = sample('M06-FRAC-01', 2, INSTANCES);
    const parts = tasks.filter((t) => t.variant === 'bruchteil-kuerzen');
    const expand = tasks.filter((t) => t.variant === 'erweitern-zielnenner');
    expect(parts.length).toBeGreaterThan(350);
    expect(expand.length).toBeGreaterThan(350);
    expect(parts.length + expand.length).toBe(INSTANCES);
    // alle zulässigen Ausgangsnenner und mehrere Rasterformen kommen vor
    expect(new Set(parts.map((t) => t.params['nenner'])).size).toBeGreaterThanOrEqual(9);
    expect(new Set(parts.map((t) => (t.figure as { zeilen: number }).zeilen)).size).toBeGreaterThanOrEqual(2);
  });

  it('M05-INT-01 deckt Vorzeichenkombinationen ab; Niveau 1 ohne Null als Zahl (BU-E2)', () => {
    let positive = false;
    let negative = false;
    for (const t of sample('M05-INT-01', 1, INSTANCES)) {
      const operands = t.params['operanden'] as number[];
      if (t.expected.n > 0) positive = true;
      if (t.expected.n < 0) negative = true;
      expect(operands).not.toContain(0);
    }
    expect([positive, negative]).toEqual([true, true]);
  });

  it('M05-INT-03 Stufe 1: keine Null und kein Faktor 1 oder −1 (BU-E2)', () => {
    for (const t of sample('M05-INT-03', 1, INSTANCES)) {
      expect(t.params['a']).not.toBe(0);
      for (const f of ['b', 'c']) expect(Math.abs(t.params[f] as number)).toBeGreaterThan(1);
    }
  });

  it('M05-INT-02 Stufe 1: Null bleibt als Faktor, Dividend und Ergebnis erhalten', () => {
    const tasks = sample('M05-INT-02', 1, INSTANCES * 2);
    expect(tasks.some((t) => t.variant === 'multiplikation' && t.params['a'] === 0)).toBe(true);
    expect(tasks.some((t) => t.variant === 'division' && t.params['dividend'] === 0)).toBe(true);
    expect(tasks.some((t) => t.expected.n === 0)).toBe(true);
  });

  it('M05-INT-02 Stufe 3: keine trivialen Vernetzungsaufgaben', () => {
    const tasks = sample('M05-INT-02', 3, INSTANCES);
    expect(tasks.filter((t) => t.params['a'] === 0 || t.params['b'] === 0)).toHaveLength(0);
    expect(tasks.filter((t) => Math.abs(t.params['divisor'] as number) === 1)).toHaveLength(0);
    // Vorzeichenkombinationen sind abwechslungsreich
    const combos = new Set(
      tasks.map((t) => [t.params['a'], t.params['b'], t.params['divisor']].map((v) => ((v as number) < 0 ? '-' : '+')).join('')),
    );
    expect(combos.size).toBeGreaterThanOrEqual(6);
  });

  it('M06-FRAC-02 deckt ganzzahlige, Null-, negative und unechte Ergebnisse in Stufe 1 ab', () => {
    const tasks = sample('M06-FRAC-02', 1, INSTANCES);
    expect(tasks.some((t) => isInteger(t.expected) && t.expected.n !== 0)).toBe(true);
    expect(tasks.some((t) => t.expected.n === 0)).toBe(true);
    expect(tasks.some((t) => t.expected.n < 0)).toBe(true);
    expect(
      tasks.some((t) => (t.params['brueche'] as { n: number; d: number }[]).some((f) => f.n > f.d)),
    ).toBe(true);
  });

  it('M06-FRAC-02: ganzzahlige Ergebnisse bleiben zulässig, Ausgangsoperanden nie n = d (alle Stufen)', () => {
    for (const level of LEVELS) {
      const tasks = sample('M06-FRAC-02', level, INSTANCES, 'operands');
      expect(tasks.some((t) => isInteger(t.expected))).toBe(true);
      for (const t of tasks) {
        for (const f of t.params['brueche'] as { n: number; d: number }[]) {
          expect(f.n).not.toBe(f.d);
        }
      }
    }
    // Seeds aus dem Review (alter Stand erzeugte hier 5/5, 6/3 + 11/11, 5/5 …)
    for (const [level, index] of [[1, 9], [2, 14], [3, 21]] as const) {
      const t = generateTask('M06-FRAC-02', level, `review/${index}`);
      for (const f of t.params['brueche'] as { n: number; d: number }[]) {
        expect(f.n).not.toBe(f.d);
      }
    }
  });

  it('M06-FRAC-01 Stufe 3: Zielnenner ist nie Ausgangsnenner und nie Vielfaches davon', () => {
    for (const t of sample('M06-FRAC-01', 3, INSTANCES)) {
      expect(t.targetDenominator).not.toBe(t.params['nenner']);
      expect((t.targetDenominator as number) % (t.params['nenner'] as number)).not.toBe(0);
    }
    // Review-Seed: 2/10 wurde früher wieder auf 10 erweitert
    const t = generateTask('M06-FRAC-01', 3, 'review/25');
    expect(t.targetDenominator).not.toBe(t.params['nenner']);
  });

  it('Deterministische Fallbacks erfüllen die Generatorgrenzen', () => {
    for (const draft of Object.values(FRAC02_FALLBACKS)) {
      let common = 1;
      for (const term of draft.terms) {
        expect(term.d).toBeGreaterThanOrEqual(2);
        expect(term.d).toBeLessThanOrEqual(20);
        expect(term.n).toBeGreaterThanOrEqual(1);
        expect(term.n).toBeLessThanOrEqual(2 * term.d);
        expect(term.n).not.toBe(term.d);
        common = lcm(common, term.d);
      }
      expect(common).toBeLessThanOrEqual(60);
    }
    expect(FRAC02_FALLBACKS['drei-brueche'].terms).toHaveLength(3);
    expect(new Set(FRAC02_FALLBACKS['drei-brueche'].terms.map((t) => t.d)).size).toBe(3);
    const { a, b, c, d } = INT03_FALLBACK;
    const sum = a * b + c;
    expect(sum).not.toBe(0);
    expect(d).toBeGreaterThanOrEqual(2);
    expect(sum % d).toBe(0);
  });
});

function checkBoth(steps: { text: string; formula: string | null }[]): void {
  for (const step of steps) {
    if (step.formula !== null) checkSolutionFormula(step.formula);
  }
  checkSolutionClaims(steps);
}

describe('Referenzprüfer erkennt Fehler (Prüfer-Sensitivität)', () => {
  it('Gleichheitsketten und ggT-Schritte werden vollständig geprüft', () => {
    expect(() => checkSolutionFormula('(-8) + 13 = 6')).toThrow();
    expect(() => checkSolutionFormula('3 \\cdot 4 = 11')).toThrow();
    expect(() => checkSolutionFormula('\\tfrac{12}{18} = \\tfrac{2}{3}')).not.toThrow();
    expect(() => checkSolutionFormula('\\tfrac{12}{18} = \\tfrac{3}{4}')).toThrow();
    expect(() => checkSolutionFormula('\\operatorname{ggT}(12; 18) = 7')).toThrow();
    expect(() => checkSolutionFormula('\\operatorname{ggT}(12; 18) = 6')).not.toThrow();
    // weitere Gleichungen im selben Schritt werden NICHT übersprungen (Review R10)
    expect(() => checkSolutionFormula('\\operatorname{ggT}(12; 18) = 6, \\quad \\tfrac{12}{18} = \\tfrac{3}{4}')).toThrow();
    expect(() => checkSolutionFormula('\\text{falsch} 2 = 3')).toThrow();
    expect(() => checkSolutionFormula('2 = ?')).toThrow();
  });

  it('Kürzungsbehauptungen werden gegen den tatsächlichen Bruch geprüft', () => {
    // Originalfehler (Review R03): 11/11 wurde als „bereits vollständig gekürzt“ bezeichnet.
    expect(() =>
      checkBoth([
        { text: 'Gleichnamige Brüche zusammenfassen:', formula: '\\tfrac{21}{11} - \\tfrac{10}{11} = \\tfrac{11}{11}' },
        { text: 'Der Bruch ist bereits vollständig gekürzt.', formula: null },
      ]),
    ).toThrow();
    expect(() =>
      checkBoth([
        { text: 'Zusammenfassen:', formula: '\\tfrac{21}{11} - \\tfrac{10}{11} = \\tfrac{11}{11}' },
        { text: 'Zähler 11 und Nenner 11 haben keinen gemeinsamen Teiler außer 1; der Bruch ist bereits vollständig gekürzt:', formula: '\\tfrac{11}{11}' },
      ]),
    ).toThrow();
    expect(() =>
      checkBoth([
        { text: 'Zusammenfassen:', formula: '\\tfrac{5}{6} - \\tfrac{1}{6} = \\tfrac{4}{6}' },
        { text: 'Zähler 4 und Nenner 6 haben keinen gemeinsamen Teiler außer 1; der Bruch ist bereits vollständig gekürzt:', formula: '\\tfrac{4}{6}' },
      ]),
    ).toThrow();
    expect(() =>
      checkBoth([
        { text: 'Zusammenfassen:', formula: '\\tfrac{5}{6} - \\tfrac{1}{6} = \\tfrac{4}{6}' },
        { text: 'Zähler 4 und Nenner 6 sind beide durch 2 teilbar; mit 2 kürzt du in einem Schritt vollständig:', formula: '4 : 2 = 2, \\quad 6 : 2 = 3' },
        { text: 'Zähler und Nenner durch den Kürzungsfaktor 2 dividieren:', formula: '\\tfrac{4}{6} = \\tfrac{2}{3}' },
      ]),
    ).not.toThrow();
    // Teilbarkeitsbegründung mit anderem Faktor als die Kürzung wird erkannt.
    expect(() =>
      checkBoth([
        { text: 'Zähler 12 und Nenner 18 sind beide durch 3 teilbar; mit 3 kürzt du in einem Schritt vollständig:', formula: '12 : 3 = 4, \\quad 18 : 3 = 6' },
        { text: 'Zähler und Nenner durch den Kürzungsfaktor 6 dividieren:', formula: '\\tfrac{12}{18} = \\tfrac{2}{3}' },
      ]),
    ).toThrow();
    // Unvollständige Kürzung (Faktor 2 statt 6) und falsche Teilbarkeit werden erkannt.
    expect(() =>
      checkBoth([
        { text: 'Zähler und Nenner durch den Kürzungsfaktor 2 dividieren:', formula: '\\tfrac{12}{18} = \\tfrac{6}{9}' },
      ]),
    ).toThrow();
    expect(() =>
      checkBoth([
        { text: 'Zähler 4 und Nenner 9 sind beide durch 2 teilbar; mit 2 kürzt du in einem Schritt vollständig:', formula: '4 : 2 = 2, \\quad 9 : 2 = 4,5' },
      ]),
    ).toThrow();
    expect(() =>
      checkBoth([
        { text: 'Der Nenner 11 teilt den Zähler 11; der Bruch lässt sich zu einer ganzen Zahl vereinfachen:', formula: '\\tfrac{11}{11} = 11 : 11 = 1' },
      ]),
    ).not.toThrow();
  });

  it('Beispiele aus dem Entwicklungsauftrag stimmen mit der Referenz überein', () => {
    expect(evaluateExact('(−8) + 13')).toEqual(bmake(5n, 1n));
    expect(evaluateExact('7 - (−4)')).toEqual(bmake(11n, 1n));
    expect(evaluateExact('(−17) - (−9) + 14 - 8')).toEqual(bmake(-2n, 1n));
    expect(evaluateExact('(−48) : (−6)')).toEqual(bmake(8n, 1n));
    expect(evaluateExact('0 : (−7)')).toEqual(bmake(0n, 1n));
    expect(evaluateExact('(−8) · (−6) : (−4)')).toEqual(bmake(-12n, 1n));
    expect(evaluateExact('5 + 3 · 4')).toEqual(bmake(17n, 1n));
    expect(evaluateExact('18 - [ 3 · (−4) + 5 ]')).toEqual(bmake(25n, 1n));
    expect(evaluateExact('5/6 - 1/4 + 1/3')).toEqual(bmake(11n, 12n));
    expect(evaluateExact('21/11 - 10/11')).toEqual(bmake(1n, 1n));
  });

  it('Reihenfolge Punkt vor Strich wird erkannt', () => {
    expect(beq(evaluateExact('5 + 3 · 4'), bmake((5n + 3n) * 4n, 1n))).toBe(false);
  });
});

describe('Regressionen aus dem Review (R03, Kürzungserklärung)', () => {
  const claimText = 'bereits vollständig gekürzt';

  it('21/11 − 10/11 wird zu 11/11 = 1 vereinfacht, ohne falsche Behauptung', () => {
    // Seeds, die im Review genannt wurden; unabhängig vom Generator-Stand wird jede Instanz geprüft.
    for (const level of LEVELS) {
      for (let i = 0; i < 300; i++) {
        const t = generateTask('M06-FRAC-02', level, `review/${i}`);
        const claims = t.solution.filter((s) => s.text.includes(claimText));
        for (const claim of claims) {
          const zn = /Zähler (\d+) und Nenner (\d+)/.exec(claim.text);
          expect(zn).not.toBeNull();
          expect(bgcd(BigInt(zn?.[1] ?? '0'), BigInt(zn?.[2] ?? '0'))).toBe(1n);
        }
      }
    }
  });

  it('Vereinfachungsschritte für die Referenzfälle des Auftrags', () => {
    const render = (n: number, d: number): string[] =>
      simplifySteps(n, d).map((step) => step.formula as string);
    expect(render(11, 11)).toEqual(['\\tfrac{11}{11} = 11 : 11 = 1']);
    expect(render(4, 4)).toEqual(['\\tfrac{4}{4} = 4 : 4 = 1']);
    expect(render(4, 6)).toEqual(['4 : 2 = 2, \\quad 6 : 2 = 3', '\\tfrac{4}{6} = \\tfrac{2}{3}']);
    expect(render(0, 7)).toEqual(['\\tfrac{0}{7} = 0']);
    expect(render(18, 18)).toEqual(['\\tfrac{18}{18} = 18 : 18 = 1']);
    expect(render(120, 60)).toEqual(['\\tfrac{120}{60} = 120 : 60 = 2']);
    expect(render(-18, 12)).toEqual(['18 : 6 = 3, \\quad 12 : 6 = 2', '-\\tfrac{18}{12} = -\\tfrac{3}{2}']);
    expect(render(5, 6)).toEqual(['\\tfrac{5}{6}']);
    for (const [n, d] of [[11, 11], [4, 4], [4, 6], [0, 7], [18, 18], [120, 60], [-18, 12], [5, 6], [-12, 12]] as const) {
      const steps = simplifySteps(n, d);
      for (const step of steps) checkSolutionFormula(step.formula as string);
      checkSolutionClaims([{ text: 'Ausgangsbruch:', formula: `${n < 0 ? '-' : ''}\\tfrac{${Math.abs(n)}}{${d}}` }, ...steps]);
      expect(steps.some((x) => x.text.includes(claimText))).toBe(bgcd(BigInt(Math.abs(n)), BigInt(d)) === 1n && n !== 0);
    }
  });
});

describe('Regressionen P2.2.1.2 (Review-Abschlussbefunde R06 und R08)', () => {
  it('R06: M05-INT-03 Stufe 3 – Klammerwert nie null, Review-Seeds review/493 und review/721', () => {
    for (const seed of ['review/493', 'review/721']) {
      const t = generateTask('M05-INT-03', 3, seed);
      expect(t.variant).toBe('klammern-produkt');
      const p = t.params as Record<string, number>;
      expect((p['b'] as number) * (p['minusC'] as number) + (p['d'] as number)).not.toBe(0);
      // präsentierte Klammer enthält keinen verschwindenden Wert
      expect(t.promptFormula).not.toBeNull();
    }
    // systematisch über alle Stufe-3-Varianten
    for (let i = 0; i < INSTANCES; i++) {
      const t = generateTask('M05-INT-03', 3, `regr06/${i}`);
      const p = t.params as Record<string, number>;
      if (t.variant === 'klammern-produkt') {
        expect((p['b'] as number) * (p['minusC'] as number) + (p['d'] as number)).not.toBe(0);
      } else if (t.variant === 'klammer-produkt-minus') {
        expect((p['a'] as number) + (p['b'] as number)).not.toBe(0);
      } else {
        expect((p['a'] as number) * (p['b'] as number) + (p['c'] as number)).not.toBe(0);
      }
    }
  });

  it('R08: M05-INT-01 – Gegenzahlen erhalten den Aufhebungshinweis (Review-Seeds review/48, review/131, review/110)', () => {
    const cases: [1 | 2 | 3, string][] = [
      [1, 'review/48'],
      [2, 'review/71'], // neu gesucht nach engerem Temperaturbereich; vorher review/109
      [3, 'review/110'],
    ];
    for (const [level, seed] of cases) {
      const t = generateTask('M05-INT-01', level, seed);
      const params = t.params as Record<string, unknown>;
      const [a, b] = level === 2
        ? [params['start'] as number, params['delta'] as number]
        : [(params['operanden'] as number[])[0] as number, (params['operanden'] as number[])[1] as number];
      // erste Rechnung ist die Gegenzahlen-Summe null (Stufe 3: erster Teilschritt der Kette)
      expect(a).toBe(-b);
      if (level !== 3) expect(t.expected.n).toBe(0);
      expect(t.hint1.text).toContain('Gegenzahlen');
      expect(t.hint1.text).toContain('Summe ist null');
      expect(t.hint1.text).not.toContain('größeren Betrag');
    }
    // systematisch: jede erste Rechnung a + b mit a = −b in allen Stufen
    let found = 0;
    for (const level of LEVELS) {
      for (let i = 0; i < INSTANCES; i++) {
        const t = generateTask('M05-INT-01', level, `regr08/${level}/${i}`);
        const params = t.params as Record<string, unknown>;
        const [a, b] = level === 2
          ? [params['start'] as number, params['delta'] as number]
          : [(params['operanden'] as number[])[0] as number, (params['operanden'] as number[])[1] as number];
        const op = level === 2 ? '+' : ((params['operationen'] as string[])[0] as string);
        if (op === '+' && a !== 0 && a === -b) {
          found++;
          expect(t.hint1.text).toContain('Gegenzahlen');
          expect(t.hint1.text).not.toContain('größeren Betrag');
        }
      }
    }
    expect(found).toBeGreaterThan(10);
  });
});

describe('Aufgabenfingerprints (R07)', () => {
  const base: Parameters<typeof buildTask>[0] = {
    request: { level: 1, seed: 'a' },
    generatorId: 'G-A',
    topicId: 'T',
    grade: 5,
    variant: 'v1',
    params: { x: 1 },
    prompt: 'Berechne.',
    promptFormula: '3 + 5 = \\;?',
    answerType: 'number',
    expected: { n: 8, d: 1 },
    requiredForm: 'integer',
    targetDenominator: null,
    hint1: { text: 'Hinweis eins ist lang genug.', formula: null },
    hint2: { text: 'Hinweis zwei ist lang genug.', formula: null },
    solution: [{ text: 'Rechne.', formula: null }],
  };
  const fp = (override: Partial<Parameters<typeof buildTask>[0]> = {}): string => buildTask({ ...base, ...override }).fingerprint;

  it('Seed, Generator-ID, Stufe und Variantenbezeichnung allein ändern den Fingerprint nicht', () => {
    const reference = fp();
    expect(fp({ request: { level: 1, seed: 'völlig-anderer-seed' } })).toBe(reference);
    expect(fp({ request: { level: 3, seed: 'a' } })).toBe(reference);
    expect(fp({ generatorId: 'G-B' })).toBe(reference);
    expect(fp({ variant: 'andere-variante' })).toBe(reference);
    expect(fp({ params: { y: [1, 2] } })).toBe(reference);
    expect(fp({ hint1: { text: 'Ganz anderer Hinweis eins.', formula: null } })).toBe(reference);
  });

  it('unterscheidet Aufgabeninhalt, Antwortform, Zielnenner; Operandenreihenfolge zählt', () => {
    const reference = fp();
    expect(fp({ promptFormula: '5 + 3 = \\;?' })).not.toBe(reference);
    expect(fp({ promptFormula: '3 + 6 = \\;?' })).not.toBe(reference);
    expect(fp({ requiredForm: 'any' })).not.toBe(reference);
    expect(fp({ answerType: 'fraction' })).not.toBe(reference);
    expect(fp({ requiredForm: 'fraction_denominator', targetDenominator: 30 })).not.toBe(
      fp({ requiredForm: 'fraction_denominator', targetDenominator: 60 }),
    );
    // gleiches Ergebnis, andere Aufgabe
    expect(fp({ promptFormula: '4 + 4 = \\;?', expected: { n: 8, d: 1 } })).not.toBe(reference);
  });

  it('M06-FRAC-02: review/41 und review/54 sowie weitere inhaltlich identische Aufgaben haben denselben Fingerprint', () => {
    const byContent = new Map<string, MathTask[]>();
    for (const level of LEVELS) {
      for (let i = 0; i < INSTANCES; i++) {
        const t = generateTask('M06-FRAC-02', level, `review/${i}`);
        const key = canonicalContentJson({
          prompt: t.prompt,
          promptFormula: t.promptFormula,
          figure: t.figure,
          answerType: t.answerType,
          requiredForm: t.requiredForm,
          targetDenominator: t.targetDenominator,
        });
        byContent.set(key, [...(byContent.get(key) ?? []), t]);
      }
    }
    let crossVariant = 0;
    let duplicates = 0;
    for (const group of byContent.values()) {
      expect(new Set(group.map((t) => t.fingerprint)).size).toBe(1);
      if (group.length > 1) duplicates++;
      if (new Set(group.map((t) => t.variant)).size > 1) crossVariant++;
    }
    expect(duplicates).toBeGreaterThan(0);
    // Gleicher Inhalt aus unterschiedlichen Erzeugungszweigen wird tatsächlich erreicht.
    expect(crossVariant).toBeGreaterThan(0);
  });

  it('Fingerprints verschiedener Inhalte kollidieren nicht (alle Familien, 3 × 5 × 1000 Aufgaben)', () => {
    const owner = new Map<string, string>();
    for (const generatorId of FAMILY_IDS) {
      for (const level of LEVELS) {
        for (let i = 0; i < INSTANCES; i++) {
          const t = generateTask(generatorId, level, canonicalSeed(generatorId, level, i));
          const key = canonicalContentJson({
            prompt: t.prompt,
            promptFormula: t.promptFormula,
            figure: t.figure,
            answerType: t.answerType,
            requiredForm: t.requiredForm,
            targetDenominator: t.targetDenominator,
          });
          const previous = owner.get(t.fingerprint);
          if (previous !== undefined) {
            expect(previous).toBe(key);
          }
          owner.set(t.fingerprint, key);
        }
      }
    }
  });

  it('Bruchteil-Aufgaben mit gleichem Ergebnis, aber anderer Abbildung unterscheiden sich', () => {
    const tasks = Array.from({ length: INSTANCES }, (_, i) => generateTask('M06-FRAC-01', 2, `fig/${i}`)).filter(
      (t) => t.variant === 'bruchteil-kuerzen',
    );
    const byValue = new Map<string, Set<string>>();
    for (const t of tasks) {
      const key = `${t.expected.n}/${t.expected.d}`;
      byValue.set(key, (byValue.get(key) ?? new Set()).add(t.fingerprint));
    }
    // z. B. 2/3 aus 4/6, 6/9, 8/12 …: mehrere verschiedene Abbildungen
    expect([...byValue.values()].some((s) => s.size > 1)).toBe(true);
  });
});

describe('Hilfetexte und Darstellung (R08/R09), gezielte Referenzfälle', () => {
  it('Additionen positiver Zahlen erhalten keinen Hinweis zu negativen Zahlen', () => {
    let found = 0;
    for (let i = 0; i < INSTANCES; i++) {
      // Niveau 1 stellt seit AN-E2 keine Summe zweier natürlicher Zahlen mehr; der Hinweis bleibt für Ketten (Niveau 3).
      const [p, q] = generateTask('M05-INT-01', 1, `hint/${i}`).params['operanden'] as [number, number];
      expect(p < 0 || q < 0 || p <= q).toBe(true);
      const t = generateTask('M05-INT-01', 3, `hint/${i}`);
      const [a, b] = t.params['operanden'] as number[];
      if ((t.params['operationen'] as string[])[0] === '+' && (a as number) > 0 && (b as number) > 0) {
        found++;
        expect(t.hint1.text).toBe('Addiere die beiden positiven Zahlen.');
        expect(t.hint1.text + t.hint2.text).not.toMatch(/negativ|Gegenzahl|Minus/);
      }
    }
    expect(found).toBeGreaterThan(50);
  });

  it('Subtraktion einer negativen Zahl und Nullregeln haben passende Hinweise', () => {
    let sub = 0;
    let zeroMul = 0;
    let zeroDiv = 0;
    for (let i = 0; i < INSTANCES * 2; i++) {
      const t = generateTask('M05-INT-01', 1, `hint/${i}`);
      const [, b] = t.params['operanden'] as number[];
      if ((t.params['operationen'] as string[])[0] === '-' && (b as number) < 0) {
        sub++;
        expect(t.hint1.text).toBe('Das Subtrahieren einer negativen Zahl entspricht dem Addieren ihrer Gegenzahl.');
      }
      const m = generateTask('M05-INT-02', 1, `hint/${i}`);
      if (m.variant === 'multiplikation' && m.expected.n === 0) {
        zeroMul++;
        expect(m.hint1.text).toContain('Null multipliziert');
      }
      if (m.variant === 'division' && m.expected.n === 0) {
        zeroDiv++;
        expect(m.hint1.text).toBe('Null dividiert durch eine von null verschiedene Zahl ergibt null.');
      }
    }
    expect(sub).toBeGreaterThan(20);
    expect(zeroMul).toBeGreaterThan(5);
    expect(zeroDiv).toBeGreaterThan(5);
  });

  it('M06-FRAC-01: Regeln schließen den Faktor 0 aus und nennen den Kürzungsteiler', () => {
    const expand = generateTask('M06-FRAC-01', 1, 'rule/expand-search');
    void expand;
    for (let i = 0; i < 50; i++) {
      const t = generateTask('M06-FRAC-01', 1, `rule/${i}`);
      if (t.variant === 'erweitern-faktor') expect(t.hint1.text).toContain('von null verschieden');
      if (t.variant === 'kuerzen') expect(t.hint1.text).toContain('die beide teilt');
    }
  });

  it('sichtbare Fachbegriffe sind ausgeschrieben (kein kgN; „kleinster gemeinsamer Nenner“)', () => {
    let seen = false;
    for (let i = 0; i < 100; i++) {
      const t = generateTask('M06-FRAC-02', 2, `term/${i}`);
      if (t.solution.some((s) => /kleinste gemeinsame Nenner/.test(s.text))) seen = true;
      for (const text of allTexts(t)) expect(text).not.toMatch(/kgN/i);
    }
    expect(seen).toBe(true);
  });
});

describe('Gleichwertigkeit zur Wertprüfung', () => {
  it('valueEq der Engine stimmt mit der BigInt-Referenz für alle Aufgabenwerte überein', () => {
    for (const generatorId of FAMILY_IDS) {
      for (const level of LEVELS) {
        for (let i = 0; i < 100; i++) {
          const t = generateTask(generatorId, level, `eq/${i}`);
          const u = generateTask(generatorId, level, `eq/${i + 1}`);
          expect(valueEq(t.expected, u.expected)).toBe(beq(toBig(t), toBig(u)));
        }
      }
    }
  });
});
