// Mutationsproben der unabhängigen Referenzprüfung (P2.2.5.1, K08).
//
// Zwei Produktmutationen blieben im Review unerkannt:
//   1. verdoppelte sichtbare y-Teilstrichwerte im SVG (Seed abnahme-M06-PROP-01-L2-0),
//   2. eine falsche Masse im Sachtext – 1500 g statt 750 g (Seed abnahme-M06-PROP-02-L3-2).
// Beide werden hier als Produktmutation (der Renderer bzw. der Aufgabentext liefert falsche
// sichtbare Inhalte, die Abbildungsdaten und Parameter bleiben unverändert) eingespielt und
// müssen von pruefePropTask erkannt werden.

import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MathTask } from '../../src/math/types';

let mutation: ((svg: string) => string) | null = null;

vi.mock('../../src/geometry/svgRenderer', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../src/geometry/svgRenderer')>();
  return {
    ...original,
    renderFigure: (...args: Parameters<typeof original.renderFigure>) => {
      const ergebnis = original.renderFigure(...args);
      return ergebnis !== null && mutation !== null ? { ...ergebnis, svg: mutation(ergebnis.svg) } : ergebnis;
    },
  };
});

const { generateTask } = await import('../../src/math/registry');
const { pruefePropTask, pruefeGraphSvg } = await import('./propChecks');
const { renderFigure } = await import('../../src/geometry/svgRenderer');

afterEach(() => {
  mutation = null;
});

/** Verdoppelt die sichtbaren Zahlen der y-Teilstriche (rechtsbündige Texte links der y-Achse). */
function verdoppleYTeilstriche(svg: string): string {
  return svg.replace(/(<text x="[-\d.]+" y="[-\d.]+" text-anchor="end"[^>]*>)(\d+(?:,\d+)?)(<\/text>)/g, (_alle, kopf, zahl, ende) => {
    const wert = Number(String(zahl).replace(',', '.')) * 2;
    return `${kopf}${String(wert).replace('.', ',')}${ende}`;
  });
}

describe('Mutation 1: verdoppelte sichtbare y-Teilstrichwerte (abnahme-M06-PROP-01-L2-0)', () => {
  const task = generateTask('M06-PROP-01', 2, 'abnahme-M06-PROP-01-L2-0');

  it('Ausgangsaufgabe ist ein Ablesegraph und fehlerfrei', () => {
    expect(task.variant).toBe('graph-ablesen');
    expect(pruefePropTask(task)).toEqual([]);
  });

  it('pruefeGraphSvg erkennt die verdoppelten Teilstrichwerte am gezeichneten SVG', () => {
    if (task.figure?.kind !== 'zuordnungsgraph') {
      throw new Error('Graph erwartet');
    }
    const svg = renderFigure(task.figure, { id: 'x' })?.svg ?? '';
    expect(pruefeGraphSvg(task.figure, svg)).toEqual([]);
    const mutiert = verdoppleYTeilstriche(svg);
    expect(mutiert).not.toBe(svg);
    const befunde = pruefeGraphSvg(task.figure, mutiert);
    expect(befunde.length).toBeGreaterThan(0);
    expect(befunde.some((befund) => befund.includes('abgelesen'))).toBe(true);
  });

  it('pruefePropTask erkennt die Produktmutation im Renderer', () => {
    mutation = verdoppleYTeilstriche;
    const befunde = pruefePropTask(task);
    expect(befunde.some((befund) => befund.startsWith('Abbildung:') && befund.includes('abgelesen'))).toBe(true);
  });

  it('auch verdoppelte x-Teilstriche und vertauschte Skala werden erkannt', () => {
    if (task.figure?.kind !== 'zuordnungsgraph') {
      throw new Error('Graph erwartet');
    }
    const svg = renderFigure(task.figure, { id: 'x' })?.svg ?? '';
    const xMutiert = svg.replace(/(<text x="[-\d.]+" y="[-\d.]+" text-anchor="middle"[^>]*>)(\d+(?:,\d+)?)(<\/text>)/g, (_alle, kopf, zahl, ende) => {
      return `${kopf}${String(Number(String(zahl).replace(',', '.')) * 2).replace('.', ',')}${ende}`;
    });
    expect(pruefeGraphSvg(task.figure, xMutiert).length).toBeGreaterThan(0);
  });
});

describe('Mutation 2: Sachtext mit falscher Masse (abnahme-M06-PROP-02-L3-2)', () => {
  const task = generateTask('M06-PROP-02', 3, 'abnahme-M06-PROP-02-L3-2');

  it('Ausgangsaufgabe ist die Mehlaufgabe und fehlerfrei', () => {
    expect(task.variant).toBe('dreisatz-einheiten');
    expect(pruefePropTask(task)).toEqual([]);
  });

  it('verdoppelte Masse im Sachtext wird erkannt (Ergebnis und Rechenmodell)', () => {
    const gramm = (task.params as Record<string, number>)['gesamt1'] as number;
    expect(task.prompt).toContain(`${gramm} g`);
    const mutiert: MathTask = { ...task, prompt: task.prompt.replace(`${gramm} g`, `${gramm * 2} g`) };
    expect(mutiert.prompt).not.toBe(task.prompt);
    const befunde = pruefePropTask(mutiert);
    expect(befunde.some((befund) => befund.startsWith('Erwarteter Wert'))).toBe(true);
    expect(befunde.some((befund) => befund.includes('Masse in g weicht vom Rechenmodell ab'))).toBe(true);
  });

  it('falsche Einheit und falsche Personenzahl im Sachtext werden erkannt', () => {
    const personen = (task.params as Record<string, number>)['personen2'] as number;
    const ohneEinheit: MathTask = { ...task, prompt: task.prompt.replace(/ g Mehl/, ' kg Mehl') };
    expect(pruefePropTask(ohneEinheit).length).toBeGreaterThan(0);
    const andereZahl: MathTask = { ...task, prompt: task.prompt.replace(`für ${personen} Personen?`, `für ${personen + 1} Personen?`) };
    expect(pruefePropTask(andereZahl).length).toBeGreaterThan(0);
  });

  it('weitere Dreisatz-Sachtexte: verändertes Zahlwort oder veränderte Angabe wird erkannt', () => {
    for (const [level, seed] of [
      [1, 'abnahme-M06-PROP-02-L1-0'],
      [1, 'abnahme-M06-PROP-02-L1-3'],
      [1, 'abnahme-M06-PROP-02-L1-5'],
    ] as const) {
      const t = generateTask('M06-PROP-02', level, seed);
      const einheit = (t.params as Record<string, unknown>)['einheit'] as string;
      const treffer = /(\d+(?:,\d+)?) (€|kg|min|l)\./.exec(t.prompt);
      expect(treffer, seed).not.toBeNull();
      const mutiert: MathTask = { ...t, prompt: t.prompt.replace(treffer![0], `${treffer![1]}1 ${einheit}.`) };
      expect(pruefePropTask(mutiert).length, seed).toBeGreaterThan(0);
    }
  });
});
