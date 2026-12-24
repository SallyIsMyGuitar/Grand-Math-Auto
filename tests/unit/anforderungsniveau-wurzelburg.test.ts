// NW-1: Anforderungsniveau Wurzelburg (Grundwissen 5 bis 9, Zielgruppe Jahrgangsstufe 10).
import { describe, expect, it } from 'vitest';
import { generateTask } from '../../src/math/registry';
import type { MathTask } from '../../src/math/types';
import { missionRecipes, spezialmissionenWelten } from '../../src/missions';
import { zugangsRezepte } from '../../src/missions/zugang';

const jgst = (id: string): number => Number(id.slice(1, 3));
const proben = (id: MathTask['generatorId'], niveau: 1 | 2 | 3, variante?: string): MathTask[] =>
  Array.from({ length: 400 }, (_, i) => generateTask(id, niveau, `nw-${i}`, niveau)).filter((t) => variante === undefined || t.variant === variante);

const lehrkraefte = missionRecipes.filter((r) => r.providerId.startsWith('wurzelburg-'));
const personen = missionRecipes.filter((r) => r.providerId.startsWith('npc-wb-'));
const raetsel = zugangsRezepte.filter((r) => r.pool.some((e) => jgst(e.generatorId) === 9));

describe('NW-1 Jahrgangsstufen der Aufgaben in Wurzelburg', () => {
  it('Lehrkräfte, Personen und Rätselorte stellen keine Aufgaben aus Jahrgangsstufe 5 oder 6', () => {
    expect(lehrkraefte).toHaveLength(60);
    expect(personen).toHaveLength(44);
    expect(raetsel).toHaveLength(8);
    for (const r of [...lehrkraefte, ...personen, ...raetsel]) for (const e of r.pool) expect(jgst(e.generatorId), `${r.id}: ${e.generatorId}`).toBeGreaterThanOrEqual(7);
  });

  it('jede Person und jeder Rätselort hat mindestens eine Familie aus Jahrgangsstufe 8 oder 9', () => {
    for (const r of [...personen, ...raetsel]) expect(Math.max(...r.pool.map((e) => jgst(e.generatorId))), r.id).toBeGreaterThanOrEqual(8);
  });

  it('Spezialmissionen verwenden nur Familien ab Jahrgangsstufe 7', () => {
    const missionen = spezialmissionenWelten.filter((m) => m.lehrkraft.startsWith('wurzelburg-'));
    expect(missionen).toHaveLength(20);
    for (const m of missionen) for (const s of m.schritte) for (const e of s.aufgaben?.pool ?? []) expect(jgst(e.generatorId), m.id).toBeGreaterThanOrEqual(7);
  });
});

describe('NW-1 Zahlen ohne Taschenrechner und passende Schwierigkeit', () => {
  it('Satz des Pythagoras: Quadrate bis 900, Raumdiagonalen bis 20 cm', () => {
    for (const n of [1, 2] as const) for (const t of proben('M09-PYT-01', n)) if (t.expected && !t.choices) expect(t.expected.n / t.expected.d, t.prompt).toBeLessThanOrEqual(30);
    for (const t of proben('M09-RAU-01', 2)) expect(t.expected.n, t.prompt).toBeLessThanOrEqual(20);
  });

  it('Leitern, Bretter und Balken haben glaubhafte Längen', () => {
    const t = proben('M09-PYT-01', 3, 'leiter');
    expect(t.length).toBeGreaterThan(20);
    for (const x of t) expect(Number(x.params['l']) > 10 ? x.prompt.includes(' dm') : x.prompt.includes('eine Leiter') && x.prompt.includes(' m'), x.prompt).toBe(true);
  });

  it('Hypotenuse als Wurzel: Quadratsumme stimmt, falsche Wege sind andere Zahlen', () => {
    const wert = (s: string): number => {
      const m = /c = (\d*)(?:\\sqrt\{(\d+)\})?\\ /.exec(s)!;
      return (m[1] === '' ? 1 : Number(m[1])) * Math.sqrt(m[2] === undefined ? 1 : Number(m[2]));
    };
    const alle = proben('M09-PYT-01', 2, 'hypotenuse-als-wurzel');
    expect(alle.length).toBeGreaterThan(20);
    for (const t of alle) {
      const c = Math.hypot(Number(t.params['a']), Number(t.params['b']));
      const texte = t.choices!.map((x) => ({ richtig: x.id === t.expectedChoiceId, w: wert(JSON.stringify(x).replaceAll('\\\\', '\\')) }));
      expect(texte.filter((x) => x.richtig)).toHaveLength(1);
      for (const x of texte) expect(Math.abs(x.w - c) < 1e-9, t.promptFormula ?? '').toBe(x.richtig);
    }
  });

  it('Raute, Winkel, Kreis und Tarife: unabhängig nachgerechnet', () => {
    for (const t of proben('M09-PYT-01', 3, 'raute-diagonalen')) {
      const [e, f] = [...t.prompt.matchAll(/(\d+) cm/g)].map((m) => Number(m[1]));
      expect(t.expected.n).toBe(Math.hypot(e! / 2, f! / 2) * (t.prompt.includes('Umfang') ? 4 : 1));
    }
    for (const t of proben('M09-TRI-01', 3, 'winkel-gesucht')) {
      const s = Object.fromEntries([...t.promptFormula!.matchAll(/([abc]) = (\d+)/g)].map((m) => [m[1], Number(m[2])])) as Record<string, number>;
      const w = s['c'] === undefined ? Math.atan(s['a']! / s['b']!) : s['a'] === undefined ? Math.acos(s['b']! / s['c']) : Math.asin(s['a'] / s['c']);
      expect((w * 180) / Math.PI).toBeCloseTo(t.expected.n, 9);
    }
    for (const t of proben('M09-KRE-01', 3, 'flaeche-aus-umfang')) expect(t.expected.n).toBe((Number(/u = (\d+)/.exec(t.promptFormula!)![1]) / 2) ** 2);
    for (const t of proben('M09-LIN-01', 3, 'tarife-vergleichen')) {
      const [g, a, b] = [...t.prompt.matchAll(/(\d+) €/g)].map((m) => Number(m[1]));
      expect(g! + a! * t.expected.n).toBe(b! * t.expected.n);
    }
  });

  it('Trigonometrie Stufe 1 wählt auch die passende Winkelfunktion', () => {
    const t = proben('M09-TRI-01', 1);
    expect(new Set(t.map((x) => x.variant))).toEqual(new Set(['verhaeltnis-benennen', 'funktion-waehlen']));
    expect(new Set(t.map((x) => x.fingerprint)).size).toBeGreaterThanOrEqual(25);
  });
});
