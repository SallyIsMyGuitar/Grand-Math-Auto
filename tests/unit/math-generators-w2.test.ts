// W2-5/W2-6: Generatorfamilien der Jahrgangsstufe 7 und Aufträge der Lehrkräfte Termstadts.
import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { termstadtGenerators } from '../../src/math/generators/termstadt';
import { generateTask } from '../../src/math/registry';
import { validateChoiceAnswer, validateTaskAnswer } from '../../src/math/validation';
import { renderFigure } from '../../src/geometry/svgRenderer';
import type { DifficultyLevel, MathTask } from '../../src/math/types';
import { TERMSTADT_TEACHER_CHARACTERS } from '../../src/characters/termstadt';
import { entryMatches, generateMissionTasks, minVernetzend, MissionController, missionDefinition } from '../../src/missions';
import { termstadtMissionRecipes } from '../../src/missions/termstadtRecipes';
import { answerMeta } from '../../src/ui/taskOverlay/answer';
import { typedRaw } from './overlayTyping';

const N = 300;
/** Einheiten, die neben dem Eingabefeld stehen dürfen (Schlüssel `ziel`, `nach`, `einheit` in `params`). */
const EINHEITEN = /^(°|€|%|ℓ|FE|c?m²|c?m|min|Stunden|Tage|Stühle|°C|[kMGTmµnp]?(m|g|B|W|s|ℓ|Hz))$/;
const LEVELS: readonly DifficultyLevel[] = [1, 2, 3];
const texte = (t: MathTask): string[] => [t.prompt, t.hint1.text, t.hint2.text, ...t.solution.map((s) => s.text), ...(t.choices ?? []).map((c) => c.text)];
const formeln = (t: MathTask): string[] =>
  [t.promptFormula, t.hint1.formula, t.hint2.formula, ...t.solution.map((s) => s.formula), ...(t.choices ?? []).map((c) => c.formula ?? null)].filter((f): f is string => typeof f === 'string');

describe.each(termstadtGenerators.map((g) => g.generatorId))('%s', (id) => {
  it.each(LEVELS)('Niveau %i: Vertrag, Antwort, Darstellung, Vielfalt', (level) => {
    const fps = new Set<string>();
    for (let s = 0; s < N; s++) {
      const t = generateTask(id, level, `w2-${s}`, level);
      const ort = `${id} L${level} ${t.seed} ${t.variant}`;
      fps.add(t.fingerprint);
      expect(t.grade, ort).toBe(7);
      const einheit = answerMeta(t).unit;
      if (einheit !== null) expect(einheit, ort).toMatch(EINHEITEN);
      for (const x of texte(t)) {
        expect(x, ort).not.toMatch(/undefined|NaN|\[object|Infinity/);
        // Typografisches Minus im Klartext; Ersatztexte von Formeloptionen dürfen KaTeX enthalten.
        if (!(t.choices ?? []).some((c) => c.formula && c.text === x)) expect(x, ort).not.toMatch(/(^|[\s(|])-\d/);
        expect(x.trim().length, ort).toBeGreaterThan(0);
      }
      for (const f of formeln(t)) {
        expect(f, ort).not.toMatch(/undefined|NaN|Infinity|\+ -|- -/);
        expect(() => katex.renderToString(f, { throwOnError: true, strict: 'ignore' }), `${ort}: ${f}`).not.toThrow();
      }
      if (t.answerType === 'single_choice') {
        expect(t.choices!.length, ort).toBeGreaterThanOrEqual(3);
        expect(validateChoiceAnswer(t.expectedChoiceId!, t.choices!, t.expectedChoiceId!).state, ort).toBe('correct');
      } else expect(validateTaskAnswer(typedRaw(t), t).state, `${ort} ${typedRaw(t)}`).toBe('correct');
      if (t.figure && t.figure.kind !== 'tabelle' && t.figure.kind !== 'teilflaechen-raster') {
        const r = renderFigure(t.figure, { id: 't' });
        expect(r, ort).not.toBeNull();
        expect(r!.svg, ort).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
    expect(fps.size).toBeGreaterThanOrEqual(30); // Großauftrag mit 10 Aufgaben ohne Wiederholung
  });
});

describe('unabhängige Nachrechnung ausgewählter Varianten', () => {
  const alle = (id: string, level: DifficultyLevel, variant: string): MathTask[] =>
    Array.from({ length: N }, (_, i) => generateTask(id, level, `nr-${i}`)).filter((t) => t.variant === variant);
  const p = (t: MathTask, k: string): number => t.params[k] as number;
  const wert = (t: MathTask): number => t.expected.n / t.expected.d;

  it('Prozent: verminderter und vermehrter Grundwert, zwei Änderungen', () => {
    for (const v of ['verminderter-grundwert', 'vermehrter-grundwert']) {
      for (const t of alle('M07-PRO-01', 2, v)) {
        const neu = Number(/jetzt (\d+) €/.exec(t.prompt)![1]);
        const prozent = Number(/um (\d+) %/.exec(t.prompt)![1]);
        expect(wert(t) * (1 + (v === 'vermehrter-grundwert' ? prozent : -prozent) / 100)).toBeCloseTo(neu, 9);
      }
    }
    for (const t of alle('M07-PRO-01', 3, 'zwei-aenderungen')) {
      const s = t.params['erstMehr'] ? 1 : -1;
      expect(wert(t)).toBeCloseTo(p(t, 'g') * (1 + (s * p(t, 'p1')) / 100) * (1 - (s * p(t, 'p2')) / 100), 9);
    }
  });

  it('Indirekte Proportionalität: Produktgleichheit; Restaufgabe über den Gesamtvorrat', () => {
    for (const [l, v] of [[1, 'sachaufgabe-vielfaches'], [2, 'sachaufgabe-dreisatz']] as const) {
      for (const t of alle('M07-IND-02', l, v)) expect(wert(t) * p(t, 'c')).toBe(p(t, 'a') * p(t, 'b'));
    }
    for (const t of alle('M07-IND-02', 3, 'rest-des-vorrats')) {
      expect(p(t, 'a') * p(t, 'vorbei') + (p(t, 'a') + p(t, 'dazu')) * wert(t)).toBe(p(t, 'a') * p(t, 'tage'));
    }
  });

  it('Kenngrößen aus den sichtbaren Werten', () => {
    const werte = (t: MathTask): number[] => t.params['werte'] as unknown as number[];
    for (const t of alle('M07-DAT-01', 2, 'arithmetisches-mittel')) expect(wert(t)).toBeCloseTo(werte(t).reduce((a, b) => a + b, 0) / werte(t).length, 9);
    for (const [l, v] of [[2, 'zentralwert'], [3, 'zentralwert-gerade-anzahl']] as const) {
      for (const t of alle('M07-DAT-01', l, v)) {
        const w = werte(t);
        const kleiner = w.filter((x) => x < wert(t)).length;
        const groesser = w.filter((x) => x > wert(t)).length;
        expect(Math.max(kleiner, groesser)).toBeLessThanOrEqual(w.length / 2);
      }
    }
  });
});

describe('Aufträge Termstadts (W2-6)', () => {
  it('36 Rezepte, drei je Lehrkraft, vorläufig angeboten, mit Stern', () => {
    expect(new Set(termstadtMissionRecipes.map((r) => r.id)).size).toBe(36);
    const c = new MissionController();
    for (const l of TERMSTADT_TEACHER_CHARACTERS) expect(c.getOffers(l.id).map((o) => o.id)).toEqual([1, 2, 3].map((s) => `${l.id}-s${s}`));
    for (const r of termstadtMissionRecipes) expect(r.awardsStar).toBeUndefined();
  });

  it('alle Größen fehlerfrei, ohne Dublette, Quote auf Stufe 3', { timeout: 120_000 }, () => {
    for (const r of termstadtMissionRecipes) {
      for (const n of [3, 5, 10] as const) {
        const def = missionDefinition(r, n);
        for (let s = 0; s < 60; s++) {
          const tasks = generateMissionTasks(def, `w2-${s}`);
          expect(new Set(tasks.map((t) => t.fingerprint)).size, r.id).toBe(n);
          if (r.stage === 3) expect(tasks.filter((t) => r.pool.some((e) => e.vernetzend && entryMatches(e, t))).length, r.id).toBeGreaterThanOrEqual(minVernetzend(n));
        }
      }
    }
  });
});
