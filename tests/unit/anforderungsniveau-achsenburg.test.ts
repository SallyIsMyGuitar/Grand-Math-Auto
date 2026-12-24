// NA-1: Anforderungsniveau in Achsenburg (Grundwissen 5 bis 8 für die Zielgruppe Jahrgangsstufe 9).
// Prüft die Regeln NA-E1 bis NA-E5: Familien der Aufträge ab Jgst. 7, Aufgaben der Jgst. 8 auf dem Niveau der „Grundlegenden Inhalte 8“.
import { describe, expect, it } from 'vitest';
import { generateTask } from '../../src/math/registry';
import { renderBaumdiagramm } from '../../src/geometry/svgZusatz';
import type { MathTask } from '../../src/math/types';
import { missionRecipes, spezialmissionenWelten, welten34MissionRecipes } from '../../src/missions';
import { zugangsRezepte } from '../../src/missions/zugang';
import { ORTE_ACHSENBURG } from '../../src/progress/orteWelten';

const N = 400;
const reihe = (id: string, level: 1 | 2 | 3, variant: string): MathTask[] => {
  const alle = Array.from({ length: N }, (_, i) => generateTask(id, level, `na-${i}`, level)).filter((t) => t.variant === variant);
  expect(alle.length, `${id} ${variant}`).toBeGreaterThan(20);
  return alle;
};
const wert = (t: MathTask): number => t.expected.n / t.expected.d;
const richtig = (t: MathTask): string => t.choices!.find((c) => c.id === t.expectedChoiceId)!.text;

/** Flächenformeln der Vierecke und Oberflächen: in Jgst. 8 Grundlage für Vierecke und Schrägbilder, deshalb bewusst behalten (NA-E2). */
const AUS_JGST_6 = new Set(['M06-GEO-02', 'M06-GEO-03', 'M06-GEO-04', 'M06-GEO-06']);

describe('NA-E2 Familien der Lehrkraft-Aufträge und Spezialmissionen', () => {
  const rezepte = welten34MissionRecipes.filter((r) => r.providerId.startsWith('achsenburg-'));

  it('keine Familie der Jgst. 5; aus Jgst. 6 nur die vier begründeten Ausnahmen', () => {
    expect(rezepte).toHaveLength(48);
    for (const r of rezepte) for (const e of r.pool) expect(/^M0[78]-/.test(e.generatorId) || AUS_JGST_6.has(e.generatorId), `${r.id}: ${e.generatorId}`).toBe(true);
    for (const m of spezialmissionenWelten.filter((x) => x.lehrkraft.startsWith('achsenburg-'))) {
      for (const e of m.schritte.flatMap((s) => s.aufgaben?.pool ?? [])) expect(/^M0[78]-/.test(e.generatorId) || AUS_JGST_6.has(e.generatorId), `${m.id}: ${e.generatorId}`).toBe(true);
    }
  });

  it('jede Lehrkraft außer Herrn Zins (Zinsen gehören zu Jgst. 7) stellt auf Stufe 3 Aufgaben der Jgst. 8', () => {
    for (const r of rezepte.filter((x) => x.stage === 3 && x.providerId !== 'achsenburg-herr-zins')) {
      expect(r.pool.some((e) => e.generatorId.startsWith('M08-')), r.id).toBe(true);
    }
  });
});

describe('NA-E6 Personen in Gebäuden und Rätselorte', () => {
  const abJgst7 = (id: string): boolean => /^M0[78]-/.test(id);

  it('jede Person mischt eine Familie der Jgst. 5/6 mit einer der Jgst. 7/8', () => {
    const personen = missionRecipes.filter((r) => r.providerId.startsWith('npc-ab-'));
    expect(personen).toHaveLength(40);
    for (const r of personen) expect(r.pool.map((e) => abJgst7(e.generatorId)), r.id).toEqual([false, true]);
  });

  it('jeder Rätselort stellt mindestens eine Aufgabe der Jgst. 7/8', () => {
    const ids = new Set(ORTE_ACHSENBURG.filter((o) => o.raetsel).map((o) => `zugang-${o.id}`));
    const raetsel = zugangsRezepte.filter((r) => ids.has(r.id));
    expect(raetsel).toHaveLength(6);
    for (const r of raetsel) expect(r.pool.some((e) => abJgst7(e.generatorId)), r.id).toBe(true);
  });
});

describe('NA-E3 Terme und Gleichungen', () => {
  it('Potenzen: negative Exponenten auf Niveau 3', () => {
    for (const t of reihe('M08-POT-01', 3, 'negativer-exponent')) expect(richtig(t)).toMatch(/⁻/);
    expect(reihe('M08-POT-01', 3, 'exponent-gesucht').some((t) => wert(t) < 0)).toBe(true);
  });

  it('Gleichungen: Produkte von Summen mit x auf beiden Seiten, binomische Formel mit Minusklammer', () => {
    for (const t of reihe('M08-GLE-01', 2, 'produkt-von-summen')) expect(t.promptFormula!.split('=')[1]).toContain('x');
    for (const t of reihe('M08-GLE-01', 3, 'mit-binomischer-formel')) expect(t.promptFormula!).toMatch(/\)\^2 - \(/);
  });

  it('Sonderfälle der Lösungsmenge: beide Fälle kommen vor', () => {
    const l = new Set(reihe('M08-GLE-01', 3, 'sonderfall').map(richtig));
    expect(l.size).toBe(2);
  });

  it('Extremwerte: beide Arten und Faktoren vor der Klammer', () => {
    const t = reihe('M08-EXT-01', 3, 'ergaenzung-mit-faktor').map((x) => x.prompt);
    expect(t.some((p) => p.includes('größten'))).toBe(true);
    expect(t.some((p) => p.includes('kleinsten'))).toBe(true);
  });
});

describe('NA-E4 Funktionen und Daten', () => {
  it('Funktionswert: quadratischer Term statt reinem Einsetzen in ax + t', () => {
    for (const t of reihe('M08-FKT-01', 1, 'funktionswert')) expect(t.promptFormula!).toContain('x^2');
  });

  it('Vierfeldertafel: nie nur eine Differenz, auf Niveau 2 relative Häufigkeit', () => {
    for (const t of reihe('M08-DAT-01', 1, 'tafel-ergaenzen')) expect(t.solution.length).toBeGreaterThanOrEqual(3);
    for (const t of reihe('M08-DAT-01', 2, 'tafel-anteil')) expect(Number.isInteger(wert(t)) && wert(t) > 0 && wert(t) < 100).toBe(true);
  });

  it('Baumdiagramm: Jeder Ast läuft trotz langer Beschriftung sichtbar nach rechts', () => {
    for (const t of reihe('M08-DAT-01', 2, 'baum-mit-haeufigkeiten')) {
      const svg = JSON.stringify(renderBaumdiagramm(t.figure as Parameters<typeof renderBaumdiagramm>[0], 'b')).replaceAll('\\"', '"');
      const aeste = [...svg.matchAll(/<line x1="([\d.]+)" y1="[\d.]+" x2="([\d.]+)"/g)];
      expect(aeste).toHaveLength(6);
      for (const [, x1, x2] of aeste) expect(Number(x2) - Number(x1)).toBeGreaterThanOrEqual(20);
    }
  });

  it('Gewinnchance: Die größere Anzahl an Gewinnen entscheidet nicht immer', () => {
    const urteile = reihe('M08-DAT-01', 3, 'gewinnchance').map((t) => {
      const [a, , c] = [...t.prompt.matchAll(/(\d+) (Spielen|Gewinne)/g)].map((m) => Number(m[1])).filter((_, i) => i !== 0) as [number, number, number];
      return (a > c) === richtig(t).startsWith('An Stand A');
    });
    expect(urteile).toContain(false);
  });
});

describe('NA-E5 Geometrie', () => {
  it('Konstruktion: der dritte Winkel ist im Text nicht als Ziel verraten', () => {
    for (const t of reihe('M08-DRE-02', 3, 'dritter-winkel-zuerst')) expect(t.prompt).not.toMatch(/γ/);
  });
  it('Trapez: Winkel über eine Gleichung, kein einfaches Ergänzen zu 180°', () => {
    for (const t of reihe('M08-VIE-01', 2, 'winkel-trapez')) expect(t.solution.length).toBeGreaterThanOrEqual(3);
  });
});
