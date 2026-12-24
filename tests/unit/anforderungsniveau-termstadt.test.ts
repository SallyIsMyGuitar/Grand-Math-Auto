// AT: Anforderungsniveau in Termstadt (Grundwissen 7 nach LehrplanPLUS, gemeinsam für I und II/III).
// Rechnet die geänderten Varianten aus dem sichtbaren Text nach und prüft die Regeln AT-E1 bis AT-E5.
import { describe, expect, it } from 'vitest';
import { generateTask, generators } from '../../src/math/registry';
import type { MathTask } from '../../src/math/types';
import { generateMissionTasks } from '../../src/missions/generation';
import { weltMissionRecipes } from '../../src/missions/npcRecipes';

const alle = (id: string, level: 1 | 2 | 3, variant: string): MathTask[] => {
  const t = Array.from({ length: 600 }, (_, i) => generateTask(id, level, `at-${i}`, level)).filter((x) => x.variant === variant);
  expect(t.length, `${id} ${variant}`).toBeGreaterThan(20);
  return t;
};
const zahlen = (s: string): number[] => (s.replaceAll('−', '-').match(/-?\d+/g) ?? []).map(Number);
const wert = (t: MathTask): number => t.expected.n / t.expected.d;

describe('AT-E1 Gleichungen, deren Seiten zuerst zusammengefasst werden (GI 7 II/III S. 13)', () => {
  it('die Lösung erfüllt die angezeigte Gleichung', () => {
    for (const t of alle('M07-ALG-02', 2, 'gleichung-zusammenfassen')) {
      const [links, rechts] = t.promptFormula!.split(' = ') as [string, string];
      const glied = (s: string): number => (/^-?x$/.test(s) ? Number(s.replace('x', '1')) : s.endsWith('x') ? Number(s.slice(0, -1)) : NaN);
      const summe = links.replaceAll('- ', '+ -').split(' + ').reduce((a, s) => a + (s.endsWith('x') ? glied(s) * wert(t) : Number(s)), 0);
      const [m, p, q] = zahlen(rechts) as [number, number, number];
      expect(summe, t.promptFormula!).toBe(m + p * q);
      expect((links.match(/x/g) ?? []).length).toBe(2);
    }
  });
});

describe('AT-E2 Rechenschritt statt Ablesen', () => {
  it('Punkt verschieben: eine Koordinate ist negativ, Ergebnis stimmt', () => {
    for (const t of alle('M07-PAR-01', 1, 'punkt-schieben')) {
      const [x, y, dx, dy] = zahlen(t.prompt) as [number, number, number, number];
      expect(Math.min(x, y), t.prompt).toBeLessThan(0);
      expect(t.expectedPair!.x.n).toBe(x + (t.prompt.includes('links') ? -dx : dx));
      expect(t.expectedPair!.y.n).toBe(y + (t.prompt.includes('unten') ? -dy : dy));
    }
  });

  it('Bildrechteck: Umfang oder Flächeninhalt, nie eine Zahl aus dem Text', () => {
    for (const t of alle('M07-PAR-01', 2, 'bildrechteck')) {
      const [a, b, c] = zahlen(t.prompt) as [number, number, number];
      expect(wert(t)).toBe(t.prompt.includes('Flächeninhalt') ? a * b : 2 * (a + b));
      expect([a, b, c]).not.toContain(wert(t));
    }
  });

  it('Winkelhalbierendenpaar: nie nur die gegebene Zahl halbieren', () => {
    for (const t of alle('M07-ORT-01', 3, 'winkelhalbierendenpaar')) {
      const w = zahlen(t.prompt)[0]!;
      expect(wert(t)).toBe(t.prompt.includes('stumpfen') ? (180 - w) / 2 : 90 - w);
      expect(wert(t)).not.toBe(w / 2);
      expect(wert(t)).not.toBe(w);
    }
  });

  it('Umkreis und Inkreis: Teildreieck, das es geben kann', () => {
    for (const t of alle('M07-ERG-01', 2, 'umkreis-inkreis-abstand')) {
      const [d, c] = zahlen(t.prompt) as [number, number];
      const um = t.prompt.includes('Umkreis');
      expect(wert(t)).toBe(um ? 2 * d + c : (c * d) / 2);
      expect(um ? c < 2 * d : c > 2 * d, t.prompt).toBe(true);
    }
  });

  it('Koeffizient: nur ±1 oder negativ; gleichartige Terme eindeutig', () => {
    for (const t of alle('M07-ALG-01', 1, 'koeffizient')) expect(wert(t) === 1 || wert(t) < 0).toBe(true);
    for (const t of alle('M07-ALG-01', 1, 'gleichartig-erkennen')) {
      const kern = (f: string): string => f.replace(/^-?\d* ?(\\cdot )?/, '');
      const treffer = t.choices!.filter((c) => kern(c.formula!) === kern(t.promptFormula!));
      expect(treffer.map((c) => c.id), t.promptFormula!).toEqual([t.expectedChoiceId]);
      expect(t.choices).toHaveLength(4);
    }
  });

  it('Indirekte Proportionalität: die Antwort steht nicht im Text', () => {
    for (const [l, v] of [[1, 'sachaufgabe-vielfaches'], [2, 'sachaufgabe-dreisatz']] as const) {
      for (const t of alle('M07-IND-02', l, v)) expect(t.params['c'], t.prompt).not.toBe(t.params['b']);
    }
  });
});

describe('AT-E3 ohne Taschenrechner', () => {
  it('Kapital aus dem Endbetrag: ganze Prozentsätze', () => {
    for (const t of alle('M07-ZIN-01', 3, 'kapital-aus-endbetrag')) expect(t.prompt).not.toMatch(/\d,\d+ %/);
  });
});

describe('AT-E4 Kontexte passen zu Jugendlichen', () => {
  it('keine Klassen der Jahrgangsstufen 5 und 6, auch nicht in den Antworten', () => {
    for (const g of generators.filter((x) => x.generatorId.startsWith('M07-'))) {
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < 100; i++) {
          const t = generateTask(g.generatorId, level, `at-${i}`);
          expect(JSON.stringify([t.prompt, t.figure, t.choices, t.solution])).not.toMatch(/Klasse [56][a-d]|[56]\. Klasse/);
        }
      }
    }
  });
});

describe('AT-E5 Personen in den Gebäuden', () => {
  it('jede Person stellt je eine Aufgabenart aus Jahrgangsstufe 5/6 und 7, eigene Szene, beide in einem Auftrag mit fünf Aufgaben', () => {
    const personen = weltMissionRecipes.filter((r) => r.providerId.startsWith('npc-ts-'));
    expect(personen).toHaveLength(27);
    for (const r of personen) {
      expect(r.pool.map((e) => e.generatorId.slice(0, 3)).sort().join(' '), r.id).toMatch(/^M0[56] M07$/);
      expect(r.pool.every((e) => e.szene!.startsWith('ts-') && e.generatorLevel === 1), r.id).toBe(true);
      expect(r.description, r.id).not.toMatch(/M0\d-/);
      const arten = new Set(['a', 'b', 'c'].flatMap((seed) => generateMissionTasks({ ...r, taskCount: 5 }, seed)).map((t) => t.generatorId));
      expect(arten.size, r.id).toBe(2);
    }
  });
});
