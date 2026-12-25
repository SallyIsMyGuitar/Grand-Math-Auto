// BU: Aufgabentypen aus dem Abgleich mit den Schulbüchern. Die Lösungen werden aus den Parametern unabhängig nachgerechnet;
// die Schreibweisen prüft schreibweisen.test.ts für jede registrierte Familie.
import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { generateTask } from '../../src/math/registry';
import type { MathTask } from '../../src/math/types';
import { validateTaskAnswer } from '../../src/math/validation';
import { missionRecipes } from '../../src/missions';
import { typedRaw } from './overlayTyping';

const FAMILIEN: Record<string, readonly [string[], string[], string[]]> = {
  'M08-SAC-01': [
    ['gleichung-zum-zahlenraetsel', 'zahlenraetsel-loesen'],
    ['laenge-im-plan', 'mischung-auffuellen', 'quadrat-veraendert'],
    ['begegnen', 'einholen', 'raetsel-mit-quadraten'],
  ],
};
const N = 300;

type P = Record<string, number>;
/** Probe am Text: Der erwartete Wert x erfüllt die beschriebene Situation. */
const PROBE: Record<string, (p: P, x: number) => boolean> = {
  'zahlenraetsel-loesen': (p, x) => p['a']! * x - p['b']! === x + p['c']!,
  'quadrat-veraendert': (p, x) => (x + p['a']!) * (x - p['b']!) - x * x === p['d']! && x > p['b']!,
  'mischung-auffuellen': (p, x) => (p['s']! + x) * p['q']! === p['p']! * p['w']! && p['s']! > 0 && x > 0,
  'laenge-im-plan': (p, x) => x * p['n']! * p['f']! === p['k']! * p['f']! * p['n']! * p['g']!,
  einholen: (p, x) => p['w']! * x === p['v']! * (x + p['d']!) && x > 0,
  begegnen: (p, x) => p['v']! * (x + p['d']!) + p['w']! * x === p['s']! && x > 0,
  'raetsel-mit-quadraten': (p, x) => (x + p['a']!) ** 2 === x * x + p['d']!,
};

const formeln = (t: MathTask): string[] =>
  [t.promptFormula, t.hint1.formula, t.hint2.formula, ...t.solution.map((s) => s.formula), ...(t.choices ?? []).map((c) => c.formula)].filter((f): f is string => typeof f === 'string');

/** Wert einer Seite einer linearen Gleichung (Schreibweise der Auswahloptionen) an der Stelle x. */
const seite = (tex: string, x: number): number => {
  const js = tex.replace(/(\d)([x(])/g, '$1*$2');
  if (!/^[\d x*+()-]+$/.test(js)) throw new Error(`Unerwartete Schreibweise: ${tex}`);
  return Number(new Function('x', `return ${js}`)(x));
};

describe.each(Object.entries(FAMILIEN))('%s', (id, stufen) => {
  it.each([1, 2, 3] as const)('Niveau %i: Vertrag, Antwort, Darstellung, Varianten', { timeout: 30_000 }, (level) => {
    const varianten = new Set<string>();
    for (let s = 0; s < N; s++) {
      const t = generateTask(id, level, `bu-${s}`);
      varianten.add(t.variant);
      expect(generateTask(id, level, `bu-${s}`)).toEqual(t);
      for (const f of formeln(t)) katex.renderToString(f, { throwOnError: true, strict: 'ignore' });
      expect(validateTaskAnswer(typedRaw(t), t).state, `${t.variant} ${t.seed}`).toBe('correct');
      if (t.choices) expect(new Set(t.choices.map((c) => c.formula ?? c.text)).size).toBe(4);
      else expect(PROBE[t.variant]!(t.params as P, t.expected.n / t.expected.d), `${t.variant} ${t.seed}`).toBe(true);
    }
    expect([...varianten].sort()).toEqual(stufen[level - 1]);
  });

  it('jede Variante gehört auf ihrem Niveau zu einem Lehrkraft-Auftrag derselben Stufe', () => {
    stufen.forEach((varianten, i) => {
      const eintraege = missionRecipes.filter((r) => r.stage === i + 1).flatMap((r) => r.pool).filter((e) => e.generatorId === id);
      expect(eintraege.every((e) => e.generatorLevel === i + 1)).toBe(true);
      expect(eintraege.flatMap((e) => e.variants ?? []).sort()).toEqual(varianten);
    });
  });
});

describe('Gleichung zum Text', () => {
  it('nur die richtige Option hat die Lösung des Zahlenrätsels', () => {
    for (let s = 0; s < N; s++) {
      const t = generateTask('M08-SAC-01', 1, `g-${s}`);
      if (t.variant !== 'gleichung-zum-zahlenraetsel') continue;
      const { a, b, c, d } = t.params as { a: number; b: number; c: number; d: number };
      const x = (b + c) / (a - d);
      for (const o of t.choices!) {
        const [links, rechts] = o.formula!.split(' = ') as [string, string];
        expect(Math.abs(seite(links, x) - seite(rechts, x)) < 1e-9, `${t.seed} ${o.formula}`).toBe(o.id === t.expectedChoiceId);
      }
    }
  });
});

describe('Korrektur M08-BRG-01 (BU-E2)', () => {
  it('loesung-ausgeschlossen: rechts steht nie ein Bruch mit dem Zähler 0', () => {
    for (let s = 0; s < 600; s++) {
      const t = generateTask('M08-BRG-01', 3, `n-${s}`);
      if (t.variant === 'loesung-ausgeschlossen') expect(t.params['x'], t.seed).not.toBe(0);
    }
  });
});
