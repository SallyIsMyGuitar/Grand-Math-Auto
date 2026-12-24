// W3-4 und W4-4: Generatorfamilien der Jahrgangsstufen 8 und 9 – Vertrag, Darstellung und unabhängige Gegenrechnung.
import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { generateTask } from '../../src/math/registry';
import { generatorenJgst8, generatorenJgst9 } from '../../src/math/generators/welten34';
import { validateAnswer, validateChoiceAnswer } from '../../src/math/validation';
import { renderFigure } from '../../src/geometry/svgRenderer';
import type { MathTask } from '../../src/math/types';

const FAMILIEN = [...generatorenJgst8, ...generatorenJgst9];
const N = 300;

const texte = (t: MathTask): string[] => [t.prompt, t.hint1.text, t.hint2.text, ...t.solution.map((s) => s.text), ...(t.choices ?? []).map((c) => c.text)];
const formeln = (t: MathTask): string[] =>
  [t.promptFormula, t.hint1.formula, t.hint2.formula, ...t.solution.map((s) => s.formula), ...(t.choices ?? []).map((c) => c.formula ?? null)].filter((f): f is string => typeof f === 'string');

/** Klammerinhalt ab der öffnenden Klammer an Position i. */
function gruppe(s: string, i: number): [string, number] {
  let tiefe = 0;
  for (let k = i; k < s.length; k++) {
    if (s[k] === '{') tiefe++;
    if (s[k] === '}' && --tiefe === 0) return [s.slice(i + 1, k), k + 1];
  }
  throw new Error(s);
}
/** Übersetzt die in den Aufgaben verwendete KaTeX-Teilmenge in einen Rechenausdruck. */
function ausdruck(tex: string): string {
  let s = tex.replace(/\\cdot \{\}/g, '\\cdot ').replace(/\\ \\text\{(cm|m)\}(\^2)?/g, '').replace(/\{,\}/g, '.').replace(/\\cdot/g, '*').replace(/\\left|\\right|\\,|\\;|\\ /g, '').replace(/\[/g, '(').replace(/\]/g, ')');
  for (;;) {
    const w = s.indexOf('\\sqrt{');
    if (w < 0) break;
    const [a, e] = gruppe(s, w + 5);
    s = `${s.slice(0, w)}W(${a})${s.slice(e)}`;
  }
  for (;;) {
    const m = /\\t?frac\{/.exec(s);
    if (!m) break;
    const [a, e] = gruppe(s, m.index + m[0].length - 1);
    const [b, e2] = gruppe(s, e);
    s = `${s.slice(0, m.index)}((${a})/(${b}))${s.slice(e2)}`;
  }
  s = s.replace(/\\pi/g, 'P').replace(/\^\{([^{}]*)\}/g, '**($1)').replace(/\^(\d)/g, '**$1').replace(/\s+/g, '');
  s = s.replace(/([\d)xyPt])(?=[(xyWP])/g, '$1*').replace(/(\))(?=\d)/g, '$1*').replace(/([xy])(?=[xy(])/g, '$1*');
  // JavaScript verbietet -a**b ohne Klammern.
  return s.replace(/(^|[(=])-/g, '$10-');
}
function wert(tex: string, v: { x?: number; y?: number; t?: number } = {}): number {
  const a = ausdruck(tex);
  if (!/^[\d.xytWP+\-*/()]+$/.test(a)) throw new Error(`Nicht auswertbar: ${tex} → ${a}`);
  return new Function('x', 'y', 't', 'W', 'P', `return ${a};`)(v.x ?? 0, v.y ?? 0, v.t ?? 0, Math.sqrt, Math.PI) as number;
}
const gleich = (a: number, b: number): boolean => Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));
const STELLEN = [{ x: 1.3, y: 0.7 }, { x: 2.1, y: 1.9 }, { x: 3.7, y: 2.3 }];

describe.each(FAMILIEN.map((g) => [g.generatorId, g] as const))('%s', (id, g) => {
  it.each([1, 2, 3] as const)('Niveau %i: Vertrag, Antwort und Darstellung', (level) => {
    const fps = new Set<string>();
    for (let s = 0; s < N; s++) {
      const t = generateTask(id, level, `w34-${s}`, level);
      fps.add(t.fingerprint);
      expect(t.grade).toBe(id.startsWith('M08') ? 8 : 9);
      expect(t.topicId).toBe(g.topicId);
      for (const text of texte(t)) {
        expect(text, `${id} ${t.seed}`).not.toMatch(/undefined|NaN|null\b|\[object|Infinity|  /);
        expect(text.trim().length).toBeGreaterThan(0);
      }
      for (const f of formeln(t)) {
        expect(f, `${id} ${t.seed}`).not.toMatch(/\^\d\d|undefined|NaN|\+ -|- -|(?<![\d.}^])1x|\+ 0(?![\d{])/);
        expect(() => katex.renderToString(f, { throwOnError: true, strict: 'ignore' }), f).not.toThrow();
      }
      if (t.answerType === 'single_choice') {
        expect(t.choices!.length, `${id} ${t.variant}`).toBeGreaterThanOrEqual(3);
        expect(new Set(t.choices!.map((c) => c.text)).size).toBe(t.choices!.length);
        expect(validateChoiceAnswer(t.expectedChoiceId!, t.choices!, t.expectedChoiceId!).state).toBe('correct');
      } else {
        const { n, d } = t.expected;
        const raw = d === 1 ? String(n) : `${n}/${d}`;
        expect(validateAnswer(raw.replace('-', '−'), t.answerType, t.expected, t.requiredForm, t.targetDenominator).state, `${t.seed} ${raw}`).toBe('correct');
        // Hilfen verraten die Lösung nicht als eigenständige Zuweisung.
        for (const h of [t.hint1, t.hint2]) expect(h.formula ?? '', `${id} ${t.variant}`).not.toMatch(new RegExp(`= ${raw}$`));
      }
      if (t.figure && t.figure.kind !== 'tabelle' && t.figure.kind !== 'teilflaechen-raster') {
        const r = renderFigure(t.figure, { id: 't' });
        expect(r, `${id} ${t.seed}`).not.toBeNull();
        expect(r!.svg).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
    // Eine Mission umfasst bis zu 10 Aufgaben aus mehreren Familien.
    expect(fps.size, `${id} L${level}`).toBeGreaterThanOrEqual(10);
  });
});

/** Termumformungen: genau eine Antwort ist gleichwertig zum Aufgabenterm. */
const UMFORMUNGEN: Record<string, readonly string[]> = {
  'M08-POT-01': ['produkt', 'potenz-einer-klammer', 'zwei-variablen', 'klammer-mal-potenz', 'negativer-exponent'],
  'M08-ALG-01': ['gleichartige-terme', 'plusklammer', 'minusklammer', 'zwei-variablen', 'klammer-in-klammer'],
  'M08-BIN-01': ['ausmultiplizieren', 'ausklammern', 'summen-multiplizieren', 'variable-ausklammern'],
  'M08-BIN-02': ['quadrat-einer-summe', 'summe-mal-differenz', 'mit-koeffizient', 'faktorisieren', 'hohe-potenzen'],
  'M08-EXT-01': ['quadratisch-ergaenzen'],
  'M09-WUR-02': ['teilweise-radizieren', 'gleiche-wurzeln', 'mit-variablen'],
};
/** Gleichungen in x: Die erwartete Zahl erfüllt die Aufgabengleichung. */
const GLEICHUNGEN: Record<string, readonly string[]> = {
  'M08-GLE-01': ['variable-auf-beiden-seiten', 'mit-klammer', 'produkt-von-summen', 'mit-binomischer-formel'],
  'M08-BRG-01': ['einfache-bruchgleichung', 'ueber-kreuz', 'zwei-nenner'],
  'M09-WUR-01': ['gleichung-umstellen'],
};
/** Nullstellen: Der Funktionsterm hat an der erwarteten Stelle den Wert 0. */
const NULLSTELLEN: Record<string, readonly string[]> = { 'M08-GER-01': ['nullstelle'], 'M09-LIN-01': ['nullstelle-berechnen'] };

describe('Unabhängige Gegenrechnung', () => {
  const alle = (id: string, varianten: readonly string[], pruefe: (t: MathTask) => void): void => {
    const gesehen = new Set<string>();
    for (const level of [1, 2, 3] as const)
      for (let s = 0; s < N; s++)
        for (const stage of [1, 3] as const) {
          const t = generateTask(id, level, `gegen-${s}`, stage);
          if (!varianten.includes(t.variant)) continue;
          gesehen.add(t.variant);
          pruefe(t);
        }
    expect([...gesehen].sort()).toEqual([...varianten].sort());
  };
  it.each(Object.entries(UMFORMUNGEN))('%s: genau eine gleichwertige Antwort', (id, varianten) => {
    alle(id, varianten, (t) => {
      const aufgabe = t.promptFormula!.replace(/\\quad.*$/, '');
      for (const c of t.choices!) {
        const passt = STELLEN.every((v) => gleich(wert(aufgabe, v), wert(c.formula!, v)));
        // „So viel wie möglich ausklammern“: Unvollständig ausgeklammerte Terme sind gleichwertig, aber nicht gesucht.
        if (t.variant === 'variable-ausklammern' && passt && c.id !== t.expectedChoiceId) {
          expect(c.formula).not.toMatch(/^\d+( \\cdot )?x/);
          continue;
        }
        expect(passt, `${aufgabe} | ${c.formula}`).toBe(c.id === t.expectedChoiceId);
      }
    });
  });
  it.each(Object.entries(GLEICHUNGEN))('%s: Lösung erfüllt die Gleichung', (id, varianten) => {
    alle(id, varianten, (t) => {
      const [l, r] = t.promptFormula!.replace(/, \\quad.*$/, '').split(' = ') as [string, string];
      const x = t.expected.n / t.expected.d;
      expect(gleich(wert(l, { x }), wert(r, { x })), `${t.promptFormula} x=${x}`).toBe(true);
    });
  });
  it.each(Object.entries(NULLSTELLEN))('%s: Nullstelle', (id, varianten) => {
    alle(id, varianten, (t) => expect(gleich(wert(t.promptFormula!.slice(4), { x: t.expected.n / t.expected.d }), 0), t.promptFormula!).toBe(true));
  });
  it('Extremwerte stimmen mit einer Rastersuche überein', () => {
    alle('M08-EXT-01', ['extremwert-berechnen', 'ergaenzung-mit-faktor'], (t) => {
      const w = Array.from({ length: 41 }, (_v, i) => wert(t.promptFormula!, { x: i - 20 }));
      const groesst = t.prompt.includes('größten');
      expect(groesst ? Math.max(...w) : Math.min(...w)).toBe(t.expected.n);
    });
  });
  it('Gleichungssysteme: Lösungspaar und Einzelwerte erfüllen beide Gleichungen', () => {
    const systeme = (f: string): [string, string][] => [...f.matchAll(/&\\ (.*?) (?:\\\\|\\end)/g)].map((m) => m[1]!.split(' = ') as [string, string]);
    const paar = (f: string): [number, number] => {
      const m = /\((-?\d+) \\mid (-?\d+)\)/.exec(f)!;
      return [Number(m[1]), Number(m[2])];
    };
    const ok = (s: [string, string][], x: number, y: number): boolean => s.every(([l, r]) => gleich(wert(l, { x, y }), wert(r, { x, y })));
    alle('M09-LGS-01', ['probe', 'schnittpunkt'], (t) => {
      const s = systeme(t.promptFormula!);
      expect(s).toHaveLength(2);
      for (const c of t.choices!) expect(ok(s, ...paar(c.formula!)), `${t.promptFormula} ${c.formula}`).toBe(c.id === t.expectedChoiceId);
    });
    const einzeln = (id: string, v: readonly string[], xGefragt: (t: MathTask) => boolean): void =>
      alle(id, v, (t) => {
        const s = systeme(t.promptFormula!);
        const w = t.expected.n;
        const loesungen = Array.from({ length: 81 }, (_v, i) => i - 40).filter((k) => (xGefragt(t) ? ok(s, w, k) : ok(s, k, w)));
        expect(loesungen, t.promptFormula!).toHaveLength(1);
      });
    einzeln('M09-LGS-01', ['gleichsetzen-einfach', 'einsetzen', 'einsetzen-mit-umstellen'], (t) => t.prompt.includes('Gib x an'));
    einzeln('M09-LGS-02', ['addieren', 'mit-faktor'], () => true);
  });
  it('Mit und ohne Anzahl der Lösungen: Gleichungssystem und Parameter', () => {
    alle('M09-LGS-02', ['anzahl-der-loesungen'], (t) => {
      const { m, t: a, i, f } = t.params as Record<string, number>;
      expect(t.choices!.find((c) => c.id === t.expectedChoiceId)!.text).toBe(['genau eine Lösung', 'keine Lösung', 'unendlich viele Lösungen'][i!]);
      expect([m, a, f].every((k) => k !== 0)).toBe(true);
    });
  });
  it('Vierfeldertafel: Der gesuchte Wert ergänzt alle Summen', () => {
    alle('M08-DAT-01', ['tafel-ergaenzen'], (t) => {
      if (t.figure?.kind !== 'tabelle') throw new Error('Tabelle fehlt');
      const w = t.figure.zeilen.map((r) => r.slice(1).map((v) => (v === '' ? null : Number(v))));
      // Gegeben sind a∧b, die Summen von a und b und die Gesamtzahl; der gesuchte Wert folgt aus der Siebformel.
      expect(w.flat().filter((v) => v !== null)).toHaveLength(4);
      expect(t.expected.n).toBe(w[2]![2]! - w[0]![2]! - w[2]![0]! + w[0]![0]!);
    });
  });
});
