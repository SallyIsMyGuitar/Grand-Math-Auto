// MA-5: fachliche Prüfvorlage je Rezept (M-E7).
import { describe, expect, it } from 'vitest';
import { getMissionRecipe } from '../../src/missions';
import { figureHtml, renderReviewSheet, reviewCounts, selectReviewTasks } from '../../src/testing/reviewSheet';
import { generateTask } from '../../src/math/registry';

const recipe = getMissionRecipe('frau-bruchmann-s1');

describe('Prüfvorlage Frau Bruchmann Stufe 1', () => {
  const items = selectReviewTasks(recipe);

  it('30 verschiedene Aufgaben, mindestens 4 aus jeder der sieben Familien, alle auf dem Rezeptniveau', () => {
    expect(items).toHaveLength(30);
    expect(new Set(items.map((i) => i.task.fingerprint)).size).toBe(items.length);
    expect(recipe.pool).toHaveLength(7);
    for (const e of recipe.pool) expect(items.filter((i) => i.task.generatorId === e.generatorId).length).toBeGreaterThanOrEqual(4);
    expect(items.every((i) => i.task.difficulty === 1)).toBe(true);
    expect(items.map((i) => i.nr)).toEqual(Array.from({ length: 30 }, (_, k) => k + 1));
  });

  it('deckt alle Varianten ab', () => {
    const variants = new Set(items.map((i) => `${i.task.generatorId}:${i.task.variant}`));
    expect([...variants].sort()).toEqual([
      'M06-FEH-01:bruch-mal-zahl',
      'M06-FEH-01:gleicher-nenner',
      'M06-FRAC-01:erweitern-faktor',
      'M06-FRAC-01:kuerzen',
      'M06-FRAC-02:gleichnamig-integer',
      'M06-FRAC-02:gleichnamig-negative',
      'M06-FRAC-02:gleichnamig-standard',
      'M06-FRAC-02:gleichnamig-zero',
      'M06-GW-01:echt-unecht',
      'M06-GW-01:in-gemischte-zahl',
      'M06-GW-01:in-unechten-bruch',
      'M06-GW-02:ablesen',
      'M06-GW-02:gleicher-nenner-oder-zaehler',
      'M06-GW-03:gemischt-und-bruch',
      'M06-GW-03:gleicher-nenner',
      'M06-GW-04:bruchteil-einer-groesse',
      'M06-GW-04:mehrere-ganze-verteilen',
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

describe('Prüfvorlage verallgemeinert (MB-0)', () => {
  it('verteilt 30 Aufgaben gleichmäßig auf die Pooleinträge', () => {
    expect(reviewCounts(2)).toEqual([15, 15]);
    expect(reviewCounts(3)).toEqual([10, 10, 10]);
    expect(reviewCounts(4)).toEqual([8, 8, 7, 7]);
    expect(reviewCounts(9)).toEqual([4, 4, 4, 3, 3, 3, 3, 3, 3]);
    for (const n of [1, 2, 3, 4, 5, 9]) expect(reviewCounts(n).reduce((a, b) => a + b, 0)).toBe(30);
  });

  it('stellt Abbildungen wie im Aufgabenoverlay dar (SVG, Tabelle, Raster)', () => {
    const geo = generateTask('M05-GEO-01', 1, 'abb');
    expect(figureHtml(geo.figure!, 'a1')).toMatch(/^<div class="abb"><svg/);
    const tab = generateTask('M05-GRO-03', 3, 'abb-5');
    const tabFig = tab.figure ?? generateTask('M05-GRO-03', 3, 'abb-6').figure!;
    expect(figureHtml(tabFig, 'a2')).toMatch(/<table class="abb-tabelle">|<svg/);
    const raster = generateTask('M06-FRAC-01', 2, 'r').figure ?? generateTask('M06-FRAC-01', 2, 'r2').figure!;
    expect(figureHtml(raster, 'a3')).toContain('<svg');
  });

  it('nennt den Dialogtext des Auftrags im Kopf', () => {
    const html = renderReviewSheet(recipe, selectReviewTasks(recipe), { katexCss: 'k.css', date: '2026-12-16' });
    expect(html).toContain(`Dialogtext (Beschreibung des Auftrags): „${recipe.description}“`);
  });
});

describe('Prüfvorlage mit Variantenfilter und Vernetzung (MS-1)', () => {
  const r = {
    ...recipe,
    id: 'test-s3',
    stage: 3 as const,
    pool: [
      { generatorId: 'M05-GRO-04' as const, generatorLevel: 3 as const, variants: ['karte-mehrschrittig', 'vergroesserung'], vernetzend: true as const },
      { generatorId: 'M05-GRO-04' as const, generatorLevel: 3 as const, variants: ['massstab-vergroesserung'] },
    ],
  };
  const items = selectReviewTasks(r);

  it('nur gefilterte Varianten, vernetzende Aufgaben gekennzeichnet', () => {
    expect(items).toHaveLength(30);
    expect(items.slice(0, 15).every((i) => i.vernetzend === true && ['karte-mehrschrittig', 'vergroesserung'].includes(i.task.variant))).toBe(true);
    expect(items.slice(15).every((i) => i.vernetzend === undefined && i.task.variant === 'massstab-vergroesserung')).toBe(true);
    const html = renderReviewSheet(r, items, { katexCss: 'k.css', date: '2026-12-16' });
    expect(html).toContain('nur karte-mehrschrittig, vergroesserung; vernetzend');
    expect(html).toContain('mindestens die Hälfte der Aufgaben');
    expect(html.match(/<b>vernetzend<\/b>/g)).toHaveLength(15);
  });
});
