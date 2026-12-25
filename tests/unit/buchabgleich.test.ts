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
  'M06-MUS-01': [
    ['figur-fortsetzen', 'term-zum-tarif'],
    ['nummer-der-figur', 'term-zur-figurenfolge'],
    ['platten-mit-rand', 'tarif-ab-wann'],
  ],
  'M07-MUS-01': [
    ['umfangsterm', 'ungleichung-zum-text'],
    ['term-zum-plattenmuster', 'zahlentrick'],
    ['groesste-figur', 'zahlentrick-umkehren'],
  ],
};
const N = 300;
const staebchen = (p: Record<string, unknown>, n: number): number => ({ Quadrate: 3 * n + 1, Dreiecke: 2 * n + 1, Häuser: 5 * n + 1 })[p['was'] as string]!;

type P = Record<string, number>;
/** Probe am Text: Der erwartete Wert x erfüllt die beschriebene Situation. */
const PROBE: Record<string, (p: P, x: number) => boolean> = {
  'zahlenraetsel-loesen': (p, x) => p['a']! * x - p['b']! === x + p['c']!,
  'quadrat-veraendert': (p, x) => (x + p['a']!) * (x - p['b']!) - x * x === p['d']! && x > p['b']!,
  'mischung-auffuellen': (p, x) => (p['s']! + x) * p['q']! === p['p']! * p['w']! && p['s']! > 0 && x > 0,
  'laenge-im-plan': (p, x) => x * p['n']! * p['f']! === p['k']! * p['f']! * p['n']! * p['g']!,
  einholen: (p, x) => p['w']! * x === p['v']! * (x + p['d']!) && x > 0,
  begegnen: (p, x) => p['v']! * (x + p['d']!) + p['w']! * x === p['s']! && x > 0,
  'figur-fortsetzen': (p, x) => x === staebchen(p, p['n']!),
  'nummer-der-figur': (p, x) => x === p['n'],
  'platten-mit-rand': (p, x) => (p['umkehr'] ? x === p['n'] : x === (p['n']! + 2) * 3 - p['n']!),
  'tarif-ab-wann': (p, x) => p['g']! + p['b']! * x < p['a']! * x && p['g']! + p['b']! * (x - 1) >= p['a']! * (x - 1),
  zahlentrick: (p, x) => [0, 1, 17].every((n) => (n + p['a']!) * p['k']! - p['k']! * n - p['c']! === x),
  'groesste-figur': (p, x) => p['je']! * x + p['fest']! <= p['s']! && p['je']! * (x + 1) + p['fest']! > p['s']!,
  'zahlentrick-umkehren': (p, x) => (x + p['a']!) * p['k']! - x === p['e'],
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
      if (/^M0[56]/.test(id)) expect(eintraege.length).toBeGreaterThan(0); // Zahlenheim: ganze Familien
      else expect(eintraege.flatMap((e) => e.variants ?? []).sort()).toEqual(varianten);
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

describe('Muster (BU-2)', () => {
  /** Verschiedene Strecken je Figur; Figuren sind durch Lücken getrennt. */
  const teile = (t: MathTask): { polygone: number; strecken: number }[] => {
    const f = t.figure;
    if (f?.kind !== 'geo-skizze') throw new Error('Skizze erwartet');
    const ort = new Map(f.punkte.map((p) => [p.name, p]));
    const formen = f.polygone.map((p) => p.punkte.map((n) => ort.get(n)!)).sort((a, b) => Math.min(...a.map((p) => p.x)) - Math.min(...b.map((p) => p.x)));
    const gruppen: (typeof formen)[] = [];
    let rechts = -1;
    for (const form of formen) {
      const xs = form.map((p) => p.x);
      if (Math.min(...xs) > rechts + 0.1) gruppen.push([]);
      gruppen.at(-1)!.push(form);
      rechts = Math.max(rechts, ...xs);
    }
    return gruppen.map((g) => ({
      polygone: g.length,
      strecken: new Set(g.flatMap((form) => form.map((p, i) => { const q = form[(i + 1) % form.length]!; return [`${p.x.toFixed(3)},${p.y.toFixed(3)}`, `${q.x.toFixed(3)},${q.y.toFixed(3)}`].sort().join('|'); }))).size,
    }));
  };
  const wert = (tex: string, x: number): number => seite(tex.replaceAll('\\cdot', '*'), x);

  it('Die gezeichneten Figuren 1 bis 3 passen zum richtigen Term, kein falscher Term passt zu allen drei', () => {
    let gesehen = 0;
    for (const [id, level] of [['M06-MUS-01', 2], ['M07-MUS-01', 2]] as const) {
      for (let s = 0; s < N; s++) {
        const t = generateTask(id, level, `m-${s}`);
        if (!/^term-zu/.test(t.variant)) continue;
        gesehen++;
        const anzahl = teile(t).map((g) => (id === 'M06-MUS-01' ? g.strecken : g.polygone));
        for (const o of t.choices!) expect([1, 2, 3].every((x) => wert(o.formula!, x) === anzahl[x - 1]), `${t.seed} ${o.formula} ${anzahl}`).toBe(o.id === t.expectedChoiceId);
      }
    }
    expect(gesehen).toBeGreaterThan(100);
  });

  it('Tarif und Umfang: nur der richtige Term liefert den nachgerechneten Wert', () => {
    for (let s = 0; s < N; s++) {
      for (const t of [generateTask('M06-MUS-01', 1, `t-${s}`), generateTask('M07-MUS-01', 1, `t-${s}`)]) {
        const p = t.params as P;
        const soll = t.variant === 'term-zum-tarif' ? (x: number) => p['g']! + x * p['k']! : t.variant === 'umfangsterm' ? (x: number) => 2 * x + 2 * (p['k']! * x + p['a']!) : null;
        if (soll) for (const o of t.choices!) expect([1, 2, 5].every((x) => wert(o.formula!, x) === soll(x)), `${t.seed} ${o.formula}`).toBe(o.id === t.expectedChoiceId);
      }
    }
  });
});
