// MS-1: Variantenfilter (E-01a), Vernetzungsquote (E-01b) und Malpunkt der Stufen 2 und 3 (E-03d, Q08).
import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { generateTask, generators } from '../../src/math/registry';
import { ohneMalpunktKatex, ohneMalpunktText } from '../../src/math/generators/malpunkt';
import type { MathTask } from '../../src/math/types';
import {
  checkTaskSequence,
  generateMissionTasks,
  aufgabentyp,
  maxMissionSeedLength,
  minVernetzend,
  missionDefinition,
  MissionGenerationError,
  type MissionRecipe,
} from '../../src/missions';

const rezept = (pool: MissionRecipe['pool'], stage: 1 | 2 | 3 = 3): MissionRecipe => ({
  id: 'test-ms1',
  type: 'math_challenge',
  providerId: 'test',
  topicId: null,
  title: 'Test',
  description: 'Test',
  stage,
  pool,
  distinctGenerators: false,
  offered: false,
});

const formeln = (t: MathTask): string[] =>
  [t.promptFormula, t.hint1.formula, t.hint2.formula, ...t.solution.map((s) => s.formula), ...(t.choices ?? []).map((c) => c.formula)].filter(
    (x): x is string => !!x,
  );
const texte = (t: MathTask): string[] => [t.prompt, t.hint1.text, t.hint2.text, ...t.solution.map((s) => s.text), ...(t.choices ?? []).map((c) => c.text)];

describe('Variantenfilter (E-01a)', () => {
  const r = rezept(
    [
      { generatorId: 'M05-GRO-04', generatorLevel: 3, variants: ['karte-mehrschrittig'] },
      { generatorId: 'M05-GRO-04', generatorLevel: 3, variants: ['massstab-vergroesserung', 'vergroesserung'] },
    ],
    2,
  );

  it('liefert nur Varianten aus dem Filter, nach Aufgabentyp ausgeglichen (AM-E1), ohne Dubletten (3/5/10, je 300 Seeds)', () => {
    for (const n of [3, 5, 10]) {
      for (let s = 0; s < 300; s++) {
        const tasks = generateMissionTasks(missionDefinition(r, n), `vf${s}`);
        const je = ['karte-mehrschrittig', 'massstab-vergroesserung', 'vergroesserung'].map((v) => tasks.filter((t) => t.variant === v).length);
        expect(tasks.every((t) => ['karte-mehrschrittig', 'massstab-vergroesserung', 'vergroesserung'].includes(t.variant))).toBe(true);
        expect(Math.max(...je) - Math.min(...je)).toBeLessThanOrEqual(1);
      }
    }
  });

  it('Folgeprüfung erkennt Aufgaben außerhalb des Filters', () => {
    const def = missionDefinition(r, 3);
    const fremd = generateTask('M05-GRO-04', 3, 'x');
    const tasks = [fremd, ...generateMissionTasks(def, 'vf').slice(1)];
    if (!['karte-mehrschrittig', 'massstab-vergroesserung', 'vergroesserung'].includes(fremd.variant)) {
      expect(checkTaskSequence(def, tasks).join()).toContain('Variantenfilter');
    }
    const ohneFilter = rezept([{ generatorId: 'M05-GRO-04', generatorLevel: 3, variants: ['karte-mehrschrittig'] }]);
    const t = Array.from({ length: 40 }, (_, i) => generateTask('M05-GRO-04', 3, `vfx${i}`)).find((x) => x.variant === 'modell' || x.variant === 'vergroesserung')!;
    expect(checkTaskSequence(missionDefinition(ohneFilter, 1), [t]).join()).toContain('Variantenfilter');
  });

  it('leerer Filter ist eine ungültige Definition; Seedlimit berücksichtigt 200 Versuche', () => {
    expect(() => generateMissionTasks(missionDefinition(rezept([{ generatorId: 'M05-GRO-04', generatorLevel: 3, variants: [] }]), 3), 's')).toThrow(
      MissionGenerationError,
    );
    const mitFilter = missionDefinition(r, 10);
    const ohne = missionDefinition(rezept([{ generatorId: 'M05-GRO-04', generatorLevel: 3 }]), 10);
    expect(maxMissionSeedLength(mitFilter)).toBe(maxMissionSeedLength(ohne) - 1);
  });
});

describe('Vernetzungsquote (E-01b)', () => {
  const r = rezept([
    { generatorId: 'M05-INT-01', generatorLevel: 3 },
    { generatorId: 'M05-INT-02', generatorLevel: 3 },
    { generatorId: 'M05-INT-03', generatorLevel: 3, vernetzend: true },
  ]);

  it('2 von 3, 3 von 5, 5 von 10', () => {
    expect([3, 5, 10].map(minVernetzend)).toEqual([2, 3, 5]);
  });

  it('mindestens ⌈n/2⌉ vernetzende Aufgaben, mehr nur bei aufgebrauchten Typen (AM-E1), gemischte Reihenfolge, deterministisch (je 1000 Seeds)', { timeout: 60_000 }, () => {
    const positionen = new Set<number>();
    for (const n of [3, 5, 10]) {
      const def = missionDefinition(r, n);
      for (let s = 0; s < 1000; s++) {
        const tasks = generateMissionTasks(def, `vq${s}`);
        expect(checkTaskSequence(def, tasks)).toEqual([]);
        const v = tasks.filter((t) => t.generatorId === 'M05-INT-03').length;
        expect(v).toBeGreaterThanOrEqual(minVernetzend(n));
        if (n < 10) expect(v).toBe(minVernetzend(n));
        const uebrige = tasks.filter((t) => t.generatorId !== 'M05-INT-03');
        // Über alle Einträge hinweg kommt kein Typ mehr als einmal häufiger vor als ein anderer.
        const je = [...new Set(tasks.map(aufgabentyp))].map((typ) => tasks.filter((t) => aufgabentyp(t) === typ).length);
        expect(Math.max(...je) - Math.min(...je)).toBeLessThanOrEqual(1);
        const a = uebrige.filter((t) => t.generatorId === 'M05-INT-01').length;
        expect(Math.abs(a - (n - v - a))).toBeLessThanOrEqual(1);
        if (n === 5) positionen.add(tasks.findIndex((t) => t.generatorId === 'M05-INT-03'));
      }
      expect(generateMissionTasks(def, 'gleich').map((t) => t.fingerprint)).toEqual(generateMissionTasks(def, 'gleich').map((t) => t.fingerprint));
    }
    expect(positionen.size).toBe(3);
  });

  it('nur vernetzende Einträge: alle Aufgaben daraus', () => {
    const nurV = rezept([{ generatorId: 'M05-INT-03', generatorLevel: 3, vernetzend: true }]);
    expect(generateMissionTasks(missionDefinition(nurV, 5), 'v').every((t) => t.generatorId === 'M05-INT-03')).toBe(true);
  });

  it('Folgeprüfung erkennt eine zu geringe Quote', () => {
    const def = missionDefinition(r, 3);
    const tasks = ['a', 'b', 'c'].map((s) => generateTask('M05-INT-01', 3, s));
    expect(checkTaskSequence(def, tasks).join()).toContain('vernetzende Aufgaben');
  });
});

describe('Q08: Malpunkt auf den Stufen 2 und 3 (E-03d)', () => {
  it('Regel: Koeffizient vor Variable und Zahl vor Klammer mit Variable ohne Malpunkt; Zahl mal Zahl bleibt', () => {
    expect(ohneMalpunktKatex('T(x) = 5 \\cdot x + 2')).toBe('T(x) = 5x + 2');
    expect(ohneMalpunktKatex('3{,}5 \\cdot x - 1')).toBe('3{,}5x - 1');
    expect(ohneMalpunktKatex('\\tfrac{1}{2} \\cdot x')).toBe('\\tfrac{1}{2}x');
    expect(ohneMalpunktKatex('3 \\cdot (x + 2) = 3 \\cdot x + 3 \\cdot 2')).toBe('3(x + 2) = 3x + 3 \\cdot 2');
    expect(ohneMalpunktKatex('3 \\cdot (-4) + 2 \\cdot (5 - 1)')).toBe('3 \\cdot (-4) + 2 \\cdot (5 - 1)');
    expect(ohneMalpunktKatex('x \\cdot 3 = 12')).toBe('x \\cdot 3 = 12');
    expect(ohneMalpunktKatex('3 \\cdot x = 3x,\\; 3 \\cdot 5 = 15')).toBe('3 \\cdot 5 = 15');
    expect(ohneMalpunktText('Berechne 4 · x und 4 · 3 getrennt.')).toBe('Berechne 4x und 4 · 3 getrennt.');
    expect(ohneMalpunktText('2 · (x + 1) und 2 · (−3)')).toBe('2(x + 1) und 2 · (−3)');
  });

  it('alle Familien und Niveaus: kein Malpunkt zwischen Zahl und x, Aufgabe sonst gleich, Antwortoptionen verschieden (je 100 Seeds)', { timeout: 180_000 }, () => {
    for (const g of generators) {
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < 100; i++) {
          const alt = generateTask(g.generatorId, level, `q08s23/${i}`);
          for (const stage of [2, 3] as const) {
            const t = generateTask(g.generatorId, level, `q08s23/${i}`, stage);
            const ort = `${g.generatorId} N${level} S${stage} q08s23/${i}`;
            for (const f of formeln(t)) {
              expect(f, ort).not.toMatch(/(?<![_\d{,])\d\s*\\cdot\s*x(?![A-Za-z])/);
              expect(() => katex.renderToString(f, { throwOnError: true, strict: 'ignore' }), ort).not.toThrow();
              for (const teil of f.split(',\\; ')) {
                const seiten = teil.split(' = ');
                // Wahre Zahlaussagen („12 = 12“ in der Probe, „−4 = −4“ beim Vergleichen) sind Teil des Rechenwegs.
                if (seiten.length === 2 && !/^-?[\d{},]+$/.test(seiten[0]!.trim())) expect(seiten[0]!.trim(), `${ort}: ${f}`).not.toBe(seiten[1]!.trim());
              }
            }
            for (const s of texte(t)) expect(s, ort).not.toMatch(/(?<![A-Za-zÄÖÜäöüß])\d\s*·\s*x(?![A-Za-zÄÖÜäöüß])/);
            expect({ ...t, fingerprint: '', prompt: '', promptFormula: '', hint1: null, hint2: null, solution: null, choices: null, eingabe: null }, ort).toEqual({
              ...alt,
              fingerprint: '',
              prompt: '',
              promptFormula: '',
              hint1: null,
              hint2: null,
              solution: null,
              choices: null,
              eingabe: null, // Vorlagen und Schritte folgen derselben Malpunktregel (GK-1)
            });
            if (t.choices) {
              expect(new Set(t.choices.map((c) => `${c.text}|${c.formula ?? ''}`)).size, ort).toBe(t.choices.length);
            }
          }
        }
      }
    }
  });
});
