// Regressionstests der Qualitätsprüfung M05/M06: Fehlersuchen ohne Vorwegnahme, Schätzintervalle, Modellannahmen,
// Größenordnungen und Vielfalt der Rechnungen.
import { describe, expect, it } from 'vitest';
import { generateTask, generators } from '../../src/math/registry';
import { rechenkern } from '../../src/math/rechenkern';
import { ganzzahl } from '../../src/missions/szenen/bausteine';
import { numerus } from '../../src/missions/szenen/einkleidung';
import type { GeneratorId, MathTask } from '../../src/math/types';

type Niveau = 1 | 2 | 3;
const N = 300;
const aufgaben = (id: string, level: Niveau, variante?: string, n = N): MathTask[] =>
  Array.from({ length: n }, (_, i) => generateTask(id as GeneratorId, level, `qg56/${i}`)).filter((t) => variante === undefined || t.variant === variante);
const texte = (t: MathTask): string[] => [t.prompt, t.hint1.text, t.hint2.text, ...t.solution.map((s) => s.text), ...(t.choices ?? []).map((c) => c.text)];
const zahl = (t: MathTask, name: string): number => Number(t.params[name]);

describe('E2: Fehlersuche setzt keinen Fehler voraus', () => {
  it('Wer „Alle Zeilen sind richtig.“ wählen kann, wird offen gefragt (alle Familien)', { timeout: 60_000 }, () => {
    let gesehen = 0;
    for (const g of generators) {
      for (const level of [1, 2, 3] as const) {
        for (const t of aufgaben(g.generatorId, level, undefined, 40)) {
          if (!t.choices?.some((c) => c.text.includes('Alle Zeilen sind richtig'))) continue;
          gesehen++;
          expect(t.prompt, `${g.generatorId} ${t.seed}`).toContain('Prüfe die Rechnung. Sind alle Zeilen richtig? Falls nicht, wähle die erste fehlerhafte Zeile aus.');
          expect(t.prompt).not.toMatch(/In welcher Zeile steckt|Finde den Fehler/);
        }
      }
    }
    expect(gesehen).toBeGreaterThan(200);
  });
});

describe('A2: Schätzaufgaben', () => {
  it('jedes Intervall ist nicht leer und enthält den in der Lösung genannten Beispielwert', { timeout: 60_000 }, () => {
    let gesehen = 0;
    for (const g of generators.filter((x) => /^M0[56]-/.test(x.generatorId))) {
      for (const level of [1, 2, 3] as const) {
        for (const t of aufgaben(g.generatorId, level, undefined, 80)) {
          const e = t.eingabe as { art: string; min?: { n: number; d: number }; max?: { n: number; d: number } } | undefined;
          if (e?.art !== 'bereich') continue;
          gesehen++;
          const [min, max, wert] = [e.min!.n / e.min!.d, e.max!.n / e.max!.d, t.expected.n / t.expected.d];
          expect(min, t.seed).toBeLessThan(max);
          expect(wert, t.seed).toBeGreaterThanOrEqual(min);
          expect(wert, t.seed).toBeLessThanOrEqual(max);
        }
      }
    }
    expect(gesehen).toBeGreaterThan(30);
  });
});

describe('E4: Größenordnungen', () => {
  it('Haustiere und Sportarten werden nicht mehr einer einzelnen Klasse zugeschrieben', () => {
    for (const level of [1, 2, 3] as const) {
      for (const t of [...aufgaben('M05-GW-12', level), ...aufgaben('M05-DAT-01', level)]) {
        const alles = [...texte(t), JSON.stringify(t.figure ?? '')].join(' ');
        expect(alles).not.toMatch(/Haustiere (?:der|einer) (?:Schulklasse|Klasse)|Lieblingssportarten der Klasse/);
      }
    }
  });

  it('eine befragte Klasse hat höchstens 32 Kinder', () => {
    let gesehen = 0;
    for (const id of ['M05-DAT-02', 'M05-DAT-04']) {
      for (const level of [1, 2, 3] as const) {
        for (const t of aufgaben(id, level)) {
          const m = /(?:Klasse \d[a-z]?|Eine Klasse|einer Klasse)[^.]*?(\d+) (?:Kinder|Schülerinnen)/.exec(t.prompt);
          if (!m) continue;
          gesehen++;
          expect(Number(m[1]), t.prompt).toBeLessThanOrEqual(32);
        }
      }
    }
    expect(gesehen).toBeGreaterThan(20);
  });

  it('Temperaturen ändern sich an einem Vormittag höchstens um 12 °C, Start oder Ende ist negativ', () => {
    for (const t of aufgaben('M05-INT-01', 2, 'sachkontext-temperatur', 1000)) {
      const [start, delta] = [zahl(t, 'start'), zahl(t, 'delta')];
      expect(Math.abs(delta)).toBeLessThanOrEqual(12);
      expect(Math.min(start, start + delta)).toBeLessThan(0);
    }
  });

  it('plausible Angaben: Hinweis 2 nennt die Lösung nicht', () => {
    for (const t of aufgaben('M05-GRO-01', 2)) {
      const richtig = t.choices!.find((c) => c.id === t.expectedChoiceId)!.text;
      expect(` ${t.hint2.text} `, t.prompt).not.toMatch(new RegExp(`[^\\d,]${richtig.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^\\p{L}]`, 'u'));
    }
  });
});

describe('Fachliche Korrekturen', () => {
  it('M06-ALG-01 termwert-dezimal enthält wirklich eine Dezimalzahl', () => {
    const alle = aufgaben('M06-ALG-01', 2, 'termwert-dezimal');
    expect(alle.length).toBeGreaterThan(20);
    for (const t of alle) expect([t.prompt, t.promptFormula].join(' '), t.seed).toMatch(/\d\{?,\}?5/);
  });

  it('M06-PROP-01 regel-zuordnen: Hinweis verlangt keine Division durch null, genau eine Vorschrift ist direkt proportional', () => {
    for (const t of aufgaben('M06-PROP-01', 1, 'regel-zuordnen')) {
      expect(t.hint2.text).not.toContain('x = 0');
      for (const c of t.choices!) expect(/^y = [\d{},]+ \\cdot x$/.test(c.formula!), c.formula!).toBe(c.id === t.expectedChoiceId);
    }
  });

  it('M06-KON-01 anwenden-lot: Beide Teilwinkel ergeben 90°', () => {
    const alle = aufgaben('M06-KON-01', 2, 'anwenden-lot', 600);
    expect(alle.length).toBeGreaterThan(20);
    for (const t of alle) expect(t.expected).toEqual({ n: 90 - Number(/und h ist (\d+)° groß/.exec(t.prompt)![1]), d: 1 });
  });

  it('M06-GW-12 kubikkilometer: genau die richtige Umrechnung zählt', () => {
    const L: Record<string, number> = { km: 1e6, m: 1e3, dm: 100, cm: 10, mm: 1 };
    const alle = aufgaben('M06-GW-12', 3, 'kubikkilometer');
    expect(alle.length).toBeGreaterThan(20);
    for (const t of alle) {
      const [a, b] = [String(t.params['von']), String(t.params['ziel'])].map((e) => L[e.replace('³', '')]! ** 3) as [number, number];
      const soll = `${(zahl(t, 'n') * a) / b}`;
      for (const c of t.choices!) expect(/= (\d+)/.exec(c.formula!)![1] === soll, c.formula!).toBe(c.id === t.expectedChoiceId);
    }
  });

  it('Größenunterschied in den Szenen: Gleichstand wird nicht als „höher“ erfragt', () => {
    const einkleider = ganzzahl({ minus: (a, b) => `${a} ist um wie viel höher als ${b}?` });
    let gleich = 0;
    for (let i = 0; i < 4000; i++) {
      const t = generateTask('M05-INT-01', 1, `gleich/${i}`);
      const [a, b] = t.params['operanden'] as readonly number[];
      const neu = einkleider(t, undefined as never);
      if (a === b) {
        gleich++;
        expect(neu).toBeNull();
      }
    }
    expect(gleich).toBeGreaterThan(0);
  });

  it('Einzahl bei der Maßzahl 1, Mehrzahl bei zwei Angaben und bei Dezimalzahlen', () => {
    expect(numerus('Im Kanister sind 1 ℓ.')).toBe('Im Kanister ist 1 ℓ.');
    expect(numerus('Es werden 1 kg Mehl und 2 kg Zucker abgewogen.')).toBe('Es werden 1 kg Mehl und 2 kg Zucker abgewogen.');
    expect(numerus('Im Sack sind 1,5 kg Hafer.')).toBe('Im Sack sind 1,5 kg Hafer.');
    expect(numerus('Im Sack sind 11 kg Hafer.')).toBe('Im Sack sind 11 kg Hafer.');
  });
});

describe('Vielfalt: erweiterte Varianten liefern mehrere wirklich verschiedene Rechnungen', () => {
  it.each([
    ['M05-GRO-01', 2, 'plausibel-geld', 8],
    ['M05-GRO-01', 2, 'plausibel-masse', 8],
    ['M05-GRO-01', 2, 'plausibel-laenge', 8],
    ['M05-GRO-01', 2, 'plausibel-zeit', 8],
    ['M05-GRO-01', 2, 'plausibel-hohlmass', 8],
    ['M05-FIG-04', 3, 'dreieck-seiten-und-winkel', 10],
    ['M05-GW-08', 2, 'steckbrief', 12],
    ['M06-PROP-01', 1, 'regel-zuordnen', 10],
    ['M06-KON-01', 2, 'anwenden-lot', 20],
    ['M06-KON-01', 2, 'anwenden-abstand', 14],
    ['M06-GEO-04', 2, 'relevante-groessen', 10],
    ['M06-GW-11', 1, 'fuellgraph-einfach', 10],
    ['M06-GW-11', 2, 'fuellgraph-gefaess', 10],
    ['M06-GW-16', 3, 'konstruktion-anwenden', 10],
    ['M06-GW-17', 2, 'grundmenge-waehlen', 12],
    ['M06-MUS-01', 2, 'term-zur-figurenfolge', 10],
  ] as const)('%s Niveau %i %s: mindestens %i', (id, level, variante, mindestens) => {
    const alle = aufgaben(id, level, variante, 1500).slice(0, 200);
    expect(alle.length).toBeGreaterThan(50);
    expect(new Set(alle.map((t) => rechenkern(t))).size).toBeGreaterThanOrEqual(mindestens);
  });
});
