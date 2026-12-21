// AN-1: Anforderungsniveau in Zahlenheim (Grundwissen 5/6 für die Zielgruppe Jahrgangsstufe 7).
// Prüft die Regeln AN-E2 bis AN-E6: kein Grundschulniveau, keine Aufgaben ohne Rechenschritt, ohne Taschenrechner lösbar.
import { describe, expect, it } from 'vitest';
import { lcm } from '../../src/math/rational';
import { generateTask, generators } from '../../src/math/registry';
import type { MathTask } from '../../src/math/types';
import { getUnit } from '../../src/math/units';

const N = 500;
const reihe = (id: string, level: 1 | 2 | 3): MathTask[] => Array.from({ length: N }, (_, i) => generateTask(id, level, `an-${i}`));
const anteil = (tasks: readonly MathTask[], f: (t: MathTask) => boolean): number => tasks.filter(f).length / tasks.length;

describe('AN-E2 Ganze Zahlen verlangen negative Zahlen', () => {
  it('INT-01 Niveau 1: nie eine Summe oder ein nichtnegativer Unterschied zweier natürlicher Zahlen ungleich null', () => {
    for (const t of reihe('M05-INT-01', 1)) {
      const [a, b] = t.params['operanden'] as [number, number];
      expect(a < 0 || b < 0 || ((t.params['operationen'] as string[])[0] === '-' && a <= b), t.promptFormula!).toBe(true);
    }
  });

  it('INT-02 Niveau 1: keine Faktoren ±1, selten null, sonst mindestens eine negative Zahl', () => {
    const tasks = reihe('M05-INT-02', 1);
    for (const t of tasks) {
      const [a, b] = (t.variant === 'division' ? [t.params['dividend'], t.params['divisor']] : [t.params['a'], t.params['b']]) as [number, number];
      if (t.expected.n === 0) continue;
      expect(a < 0 || b < 0, t.promptFormula!).toBe(true);
      expect(Math.abs(b)).toBeGreaterThanOrEqual(2);
      expect(Math.abs(t.variant === 'division' ? t.expected.n : a)).toBeGreaterThanOrEqual(2);
    }
    expect(anteil(tasks, (t) => t.expected.n === 0)).toBeLessThan(0.1);
  });

  it('INT-02 Niveau 2: gleichmäßige Änderung ist immer eine Abnahme', () => {
    for (const t of reihe('M05-INT-02', 2)) expect(t.expected.n, t.prompt).toBeLessThan(0);
  });

  it('INT-03 Niveau 2: negative Ergebnisse kommen regelmäßig vor', () => {
    expect(anteil(reihe('M05-INT-03', 2), (t) => t.expected.n < 0)).toBeGreaterThan(0.3);
  });
});

describe('AN-E3 Brüche ohne Taschenrechner', () => {
  it.each([1, 2, 3] as const)('FRAC-02 Niveau %i: Hauptnenner höchstens 60, Nullergebnisse selten', (level) => {
    const tasks = reihe('M06-FRAC-02', level);
    for (const t of tasks) {
      expect((t.params['brueche'] as unknown as { d: number }[]).map((b) => b.d).reduce((x, y) => lcm(x, y))).toBeLessThanOrEqual(60);
    }
    expect(anteil(tasks, (t) => t.expected.n === 0)).toBeLessThan(0.12);
  });

  it.each([2, 3] as const)('FRAC-01 Niveau %i: Erweiterungsfaktor höchstens 12', (level) => {
    for (const t of reihe('M06-FRAC-01', level)) {
      if (t.targetDenominator !== null) expect(t.targetDenominator / t.expected.d).toBeLessThanOrEqual(12);
    }
  });
});

describe('AN-E4 Größen', () => {
  it('GRO-01 Niveau 1: Ablenker derselben Größenart, richtige Einheit eindeutig', () => {
    for (const t of reihe('M05-GRO-01', 1).filter((x) => x.variant === 'einheit-waehlen')) {
      const art = getUnit(String(t.params['einheit'])).kind;
      expect((t.params['optionen'] as string[]).filter((o) => getUnit(o).kind === art).length, t.prompt).toBeGreaterThanOrEqual(2);
    }
  });

  it('GRO-03 Niveau 1: große Einheiten in Kommaschreibweise, keine Cent-Beträge', () => {
    const ganz = ['g', 'mg', 'mm', 'mℓ', 's', 'min', 'h', 'd'];
    for (const t of reihe('M05-GRO-03', 1)) {
      const einheit = String(t.params['einheit']);
      expect(einheit).not.toBe('ct');
      if (ganz.includes(einheit)) continue;
      const werte = [...(t.params['operanden'] as { n: number; d: number }[]), t.expected];
      expect(werte.some((w) => w.d > 1), `${t.promptFormula}`).toBe(true);
    }
  });

  it('GRO-05 Niveau 1: gesuchte Anzahl ist nie die gegebene', () => {
    for (const t of reihe('M05-GRO-05', 1)) expect(t.params['menge2']).not.toBe(t.params['menge1']);
  });
});

describe('AN-E5 Rechenschritt statt Ablesen', () => {
  it('GEO-03 Niveau 1: Flächeninhalt ist nicht die Anzahl der Kästchen', () => {
    for (const t of reihe('M05-GEO-03', 1).filter((x) => x.variant === 'quadrate-zaehlen')) {
      const anzahl = (t.params['spalten'] as number[]).reduce((x, y) => x + y, 0);
      expect(t.expected).toEqual({ n: anzahl * (t.params['kaestchen'] as number) ** 2, d: 1 });
      expect(t.expected.n).not.toBe(anzahl);
    }
  });

  it('SYM-01 Niveau 3: Antwort zu Längen- und Winkeltreue steht nicht im Text', () => {
    for (const t of reihe('M06-SYM-01', 3)) {
      if (t.variant === 'laengentreue') {
        const [ab, bc, u] = [t.params['ab'], t.params['bc'], t.params['umfang']] as [number, number, number];
        const ca = u - ab - bc;
        expect(t.expected.n).toBe(ca);
        expect(ca < ab + bc && ab < bc + ca && bc < ab + ca, 'Dreiecksungleichung').toBe(true);
      }
      if (t.variant === 'winkeltreue') {
        expect(t.expected.n).toBe((t.params['alpha'] as number) - (t.params['teil'] as number));
        expect(t.expected.n).toBeGreaterThan(0);
      }
    }
  });

  it('DAT-01 Niveau 2: der Vergleich verlangt drei Werte und ist positiv', () => {
    for (const t of reihe('M05-DAT-01', 2).filter((x) => x.variant === 'zusammen-vergleich')) {
      const w = t.params['werte'] as number[];
      const [i, j, c] = [t.params['i'], t.params['j'], t.params['c']] as [number, number, number];
      expect(new Set([i, j, c]).size).toBe(3);
      expect(t.expected.n).toBe(w[i]! + w[j]! - w[c]!);
      expect(t.expected.n).toBeGreaterThan(0);
    }
  });
});

describe('AN-E6 Kontexte passen zu Jugendlichen der 7. Klasse', () => {
  it('kein Text nennt eine Klasse der Jahrgangsstufe 5 oder 6', () => {
    for (const g of generators) {
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < 60; i++) {
          const t = generateTask(g.generatorId, level, `an-${i}`);
          expect(JSON.stringify([t.prompt, t.figure, t.hint1, t.hint2, t.solution])).not.toMatch(/Klasse [56][a-d]|[56]\. Klasse|Fünftkl|Sechstkl/);
        }
      }
    }
  });
});
