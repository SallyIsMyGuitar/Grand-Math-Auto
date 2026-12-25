// ZW-1 bis ZW-3: Aufträge von Frau Zufall und Herrn Winkel, Stufe 1 (docs/mathe/MISSIONEN_ZAHLENHEIM.md Abschnitt 6).
// Nach Abnahme von Prüfvorlage und Dialogtext durch den Game Director angeboten (ZW-F1).
import { describe, expect, it } from 'vitest';
import { generateMissionTasks, getMissionRecipe, missionDefinition, MissionController, MISSION_SIZES } from '../../src/missions';
import { renderReviewSheet, selectReviewTasks } from '../../src/testing/reviewSheet';

const RECIPES: Record<string, { provider: string; familien: string[] }> = {
  'frau-zufall-s1': { provider: 'frau-zufall', familien: ['M05-DAT-01', 'M05-DAT-02', 'M05-DAT-03', 'M05-DAT-04', 'M05-KOM-01', 'M05-GW-12'] },
  'herr-winkel-s1': {
    provider: 'herr-winkel',
    familien: [
      'M05-FIG-01', 'M05-FIG-02', 'M05-FIG-03', 'M05-FIG-04', 'M05-WIN-01', 'M05-WIN-02', 'M05-KOS-01', 'M06-SYM-01', 'M06-SYM-02', 'M06-KON-01',
      'M05-GW-11', 'M06-GW-15', 'M06-GW-16',
    ],
  },
};

describe.each(Object.entries(RECIPES))('%s', (id, spec) => {
  const recipe = getMissionRecipe(id);

  it('Stufe 1, Pool auf Generatorniveau 1, angeboten (ZW-F1)', () => {
    expect(recipe.providerId).toBe(spec.provider);
    expect(recipe.stage).toBe(1);
    expect(recipe.offered).toBe(true);
    expect(recipe.pool).toEqual(spec.familien.map((generatorId) => ({ generatorId, generatorLevel: 1 })));
    expect(new MissionController().getOffers(spec.provider).map((r) => r.id)).toEqual([id, id.replace('-s1', '-s2'), id.replace('-s1', '-s3')]); // M-F6
    expect(new MissionController().accept(spec.provider)).toMatchObject({ ok: true });
  });

  it.each(MISSION_SIZES)('Größe %i: 200 Missionsseeds ohne Fehler und ohne Dublette', (size) => {
    const def = missionDefinition(recipe, size);
    for (let s = 0; s < 200; s++) {
      const tasks = generateMissionTasks(def, `zw-${s}`);
      expect(tasks).toHaveLength(size);
      expect(new Set(tasks.map((t) => t.fingerprint)).size).toBe(size);
      for (const t of tasks) {
        expect(spec.familien).toContain(t.generatorId);
        expect(t.difficulty).toBe(1);
      }
    }
  });

  it('Prüfvorlage: 30 verschiedene Aufgaben aus allen Familien, fehlerfrei gerendert', () => {
    const items = selectReviewTasks(recipe);
    expect(items).toHaveLength(30);
    expect(new Set(items.map((i) => i.task.fingerprint)).size).toBe(30);
    expect(new Set(items.map((i) => i.task.generatorId))).toEqual(new Set(spec.familien));
    const html = renderReviewSheet(recipe, items, { katexCss: 'k.css', date: '2026-12-16' });
    expect(html).not.toContain('katex-error');
    expect(html).not.toContain('class="abb-fehler"');
    expect(html).toContain(recipe.description);
  });
});
