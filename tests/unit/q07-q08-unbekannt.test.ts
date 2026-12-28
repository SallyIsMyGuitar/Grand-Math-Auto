// MB-5: Qualitätsbefunde im Niveau-1-Pool von Herrn Unbekannt (docs/spiel/REQUIREMENTS.md Q07, Q08; E-03d).
import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { generateTask, generators } from '../../src/math/registry';
import { malpunktKatex, malpunktText } from '../../src/math/generators/malpunkt';
import { generateMissionTasks, getMissionRecipe, missionDefinition } from '../../src/missions';
import type { MathTask } from '../../src/math/types';

const formeln = (t: MathTask): string[] =>
  [t.promptFormula, t.hint1.formula, t.hint2.formula, ...t.solution.map((s) => s.formula), ...(t.choices ?? []).map((c) => c.formula)].filter(
    (x): x is string => !!x,
  );
const texte = (t: MathTask): string[] => [t.prompt, t.hint1.text, t.hint2.text, ...t.solution.map((s) => s.text), ...(t.choices ?? []).map((c) => c.text)];
const ohne = (t: MathTask): unknown => {
  const { fingerprint: _f, prompt: _p, promptFormula: _pf, hint1: _h1, hint2: _h2, solution: _s, eingabe: _e, choices, ...rest } = t;
  // Die Basis der Hochzahl-Eingabe (W2-4) ist sichtbarer Text und folgt derselben Malpunktregel.
  const basis = rest.params['hochzahlBasis'];
  const params = typeof basis === 'string' ? { ...rest.params, hochzahlBasis: basis.replaceAll(' \\cdot ', '') } : rest.params;
  return { ...rest, params, choiceIds: choices?.map((c) => c.id) ?? null };
};

describe('Q08: Malpunkt nach Missionsstufe (E-03d)', () => {
  it('Regel: Koeffizient vor Variable und Zahl vor Klammer, Funktionsschreibweise unverändert', () => {
    expect(malpunktKatex('T(x) = 5x + 2')).toBe('T(x) = 5 \\cdot x + 2');
    expect(malpunktKatex('3{,}5x - 1')).toBe('3{,}5 \\cdot x - 1');
    expect(malpunktKatex('(-3)x = -6{,}3')).toBe('(-3) \\cdot x = -6{,}3');
    expect(malpunktKatex('\\tfrac{1}{2}x')).toBe('\\tfrac{1}{2} \\cdot x');
    expect(malpunktKatex('3(x + 2)')).toBe('3 \\cdot (x + 2)');
    expect(malpunktKatex('T_1(x) = 2 \\cdot x,\; T(4) = 8')).toBe('T_1(x) = 2 \\cdot x,\; T(4) = 8');
    expect(malpunktKatex('x + 4 = 4 + x')).toBe('x + 4 = 4 + x');
    expect(malpunktKatex('\\begin{pmatrix} x_S - x_R \\\\ 1 \\end{pmatrix}')).toBe('\\begin{pmatrix} x_S - x_R \\\\ 1 \\end{pmatrix}');
    expect(malpunktKatex('T_{\\min} = -4 \\text{ für } x = -4')).toBe('T_{\\min} = -4 \\text{ für } x = -4');
    expect(malpunktKatex('\\begin{aligned} x + y &= 64 \\end{aligned}')).toBe('\\begin{aligned} x + y &= 64 \\end{aligned}');
    expect(malpunktText('2x − 4')).toBe('2 · x − 4');
    expect(malpunktText('Setze x = 2 ein; das 2-fache von x')).toBe('Setze x = 2 ein; das 2-fache von x');
  });

  it('Stufe 1: in allen Familien und Niveaus kein Produkt aus Zahl und x ohne Malpunkt; Inhalt sonst unverändert (je 150 Seeds)', { timeout: 180_000 }, () => {
    for (const g of generators) {
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < 150; i++) {
          const ohneStufe = generateTask(g.generatorId, level, `q08/${i}`);
          const t = generateTask(g.generatorId, level, `q08/${i}`, 1);
          const ort = `${g.generatorId} Niveau ${level} q08/${i}`;
          for (const f of formeln(t)) {
            expect(f, ort).not.toMatch(/(?:[\d)]|(?<!\{|\\(?:begin|end|text)\{[^{}]*)\})\s*x(?![A-Za-z])/);
            expect(() => katex.renderToString(f, { throwOnError: true, strict: 'ignore' }), ort).not.toThrow();
          }
          for (const s of texte(t)) expect(s, ort).not.toMatch(/(?<![A-Za-zÄÖÜäöüß])(\d|\))x(?![A-Za-zÄÖÜäöüß])/);
          expect(ohne(t), ort).toEqual(ohne(ohneStufe));
        }
      }
    }
  });

  it('ohne Stufenangabe bleibt die bisherige Darstellung (Beispiel)', () => {
    expect(generateTask('M06-ALG-03', 1, 'q08-alt').promptFormula).not.toContain('\\cdot x');
  });

  it('Missionen und Prüfvorlage von Herrn Unbekannt nutzen Stufe 1', () => {
    const def = missionDefinition(getMissionRecipe('herr-unbekannt-s1'), 10);
    for (let s = 0; s < 30; s++) {
      for (const t of generateMissionTasks(def, `q08-m-${s}`)) {
        for (const f of formeln(t)) expect(f).not.toMatch(/\d\s*x(?![A-Za-z])/);
      }
    }
  });
});

describe('Q07: Grundmenge bei Termwertaufgaben (M06-ALG-01, Niveau 1)', () => {
  it('Grundmenge sichtbar, Einsetzwert liegt in G, Musterlösung nennt dieselbe Grundmenge (1000 Seeds)', () => {
    let n = 0;
    for (let i = 0; i < 1000; i++) {
      const t = generateTask('M06-ALG-01', 1, `q07/${i}`, 1);
      if (!t.variant.startsWith('termwert')) continue;
      n++;
      const g = /Die Grundmenge ist G = (ℕ|ℤ) \((natürliche|ganze) Zahlen\)\./.exec(t.prompt)?.[1];
      expect(g, t.prompt).toBeDefined();
      const x = Number(/Setze x = (−?-?\d+) ein/.exec(t.prompt)?.[1]?.replace('−', '-'));
      if (g === 'ℕ') expect(x).toBeGreaterThanOrEqual(1);
      expect(Number.isInteger(x)).toBe(true);
      expect(t.solution[0]?.text).toBe(`Der Einsetzwert gehört zur Grundmenge (G = ${g}):`);
      expect(t.solution[0]?.formula).toBe(`${x} \\in G`);
      // Keine Doppelklammer beim Einsetzen negativer Zahlen (Q01-Regel, MB-5): T(-9), nicht T((-9)).
      for (const s of t.solution) expect(s.formula ?? '').not.toContain('((');
    }
    expect(n).toBeGreaterThan(500);
  });
});
