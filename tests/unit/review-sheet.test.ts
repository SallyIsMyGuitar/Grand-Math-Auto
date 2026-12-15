// MA-5: fachliche Prüfvorlage je Rezept (M-E7).
import { describe, expect, it } from 'vitest';
import { getMissionRecipe } from '../../src/missions';
import { renderReviewSheet, selectReviewTasks, TASKS_PER_ENTRY } from '../../src/testing/reviewSheet';

const recipe = getMissionRecipe('frau-bruchmann-s1');

describe('Prüfvorlage Frau Bruchmann Stufe 1', () => {
  const items = selectReviewTasks(recipe);

  it('30 verschiedene Aufgaben, je 15 aus FRAC-01 und FRAC-02, alle auf dem Rezeptniveau', () => {
    expect(items).toHaveLength(2 * TASKS_PER_ENTRY);
    expect(new Set(items.map((i) => i.task.fingerprint)).size).toBe(items.length);
    for (const id of ['M06-FRAC-01', 'M06-FRAC-02']) expect(items.filter((i) => i.task.generatorId === id)).toHaveLength(15);
    expect(items.every((i) => i.task.difficulty === 1)).toBe(true);
    expect(items.map((i) => i.nr)).toEqual(Array.from({ length: 30 }, (_, k) => k + 1));
  });

  it('deckt alle Varianten ab', () => {
    const variants = new Set(items.map((i) => `${i.task.generatorId}:${i.task.variant}`));
    expect([...variants].sort()).toEqual([
      'M06-FRAC-01:erweitern-faktor',
      'M06-FRAC-01:kuerzen',
      'M06-FRAC-02:gleichnamig-integer',
      'M06-FRAC-02:gleichnamig-negative',
      'M06-FRAC-02:gleichnamig-standard',
      'M06-FRAC-02:gleichnamig-zero',
    ]);
  });

  it('ist reproduzierbar', () => {
    expect(selectReviewTasks(recipe).map((i) => i.task.seed)).toEqual(items.map((i) => i.task.seed));
  });

  it('HTML enthält je Aufgabe Antwort, beide Hinweise, Musterlösung und Befundspalte; kein „ggT“ (Q16)', () => {
    const html = renderReviewSheet(recipe, items, { katexCss: 'katex/katex.min.css', date: '2026-12-15' });
    expect(html.match(/<tr>/g)).toHaveLength(items.length + 1);
    expect(html.match(/☐ freigegeben/g)).toHaveLength(items.length);
    for (const { task } of items) {
      expect(html).toContain(task.seed);
      expect(html).toContain(task.hint2.text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
    }
    expect(html).not.toMatch(/ggT|größte[nrs]?\s+gemeinsame[nr]?\s+Teiler/i);
    expect(html).not.toContain('katex-error');
  });
});
