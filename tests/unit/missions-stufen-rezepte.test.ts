// MS-4: Rezepte der Stufen 2 und 3 für Herrn Ziffer, Frau Maß, Frau Kubik, Herrn Komma und Herrn Unbekannt.
import { describe, expect, it } from 'vitest';
import { generateTask } from '../../src/math/registry';
import type { GeneratorId } from '../../src/math/types';
import {
  entryMatches,
  generateMissionTasks,
  getMissionRecipe,
  minVernetzend,
  missionDefinition,
  missionRecipes,
  MissionController,
  stufenMissionRecipes,
  VERNETZUNG,
} from '../../src/missions';

const LEHRKRAEFTE = ['frau-bruchmann', 'herr-ziffer', 'frau-mass', 'frau-kubik', 'herr-komma', 'herr-unbekannt', 'frau-zufall', 'herr-winkel'] as const;

describe('Einstufung der Niveau-3-Varianten (M-E15)', () => {
  it('deckt je Familie genau die tatsächlich erzeugten Niveau-3-Varianten ab, ohne Überschneidung', () => {
    for (const [id, v] of Object.entries(VERNETZUNG)) {
      const gesehen = new Set(Array.from({ length: 400 }, (_, i) => generateTask(id as GeneratorId, 3, `vz/${i}`).variant));
      expect([...v!.vernetzend, ...v!.uebrige].sort(), id).toEqual([...gesehen].sort());
      expect(v!.vernetzend.filter((x) => v!.uebrige.includes(x)), id).toEqual([]);
    }
  });
});

describe('Rezepte s2/s3 (MS-4)', () => {
  it('sechzehn Rezepte, im Katalog, angeboten (M-F6), Stufe und Niveau passend', () => {
    expect(stufenMissionRecipes.map((r) => r.id).sort()).toEqual(LEHRKRAEFTE.flatMap((l) => [`${l}-s2`, `${l}-s3`]).sort());
    for (const r of stufenMissionRecipes) {
      expect(missionRecipes).toContain(r);
      expect(r.offered).toBe(true); // M-F6
      expect(r.awardsStar).toBeUndefined();
      const s1 = getMissionRecipe(`${r.providerId}-s1`);
      expect(r.title).toBe(s1.title);
      expect(r.topicId).toBe(s1.topicId);
      // Frau Bruchmann ab Stufe 2 zusätzlich mit M06-FRAC-03 (M-E14).
      const erwartet = new Set(s1.pool.map((e) => e.generatorId));
      if (r.providerId === 'frau-bruchmann') erwartet.add('M06-FRAC-03');
      expect(new Set(r.pool.map((e) => e.generatorId))).toEqual(erwartet);
      expect(r.pool.every((e) => e.generatorLevel === r.stage)).toBe(true);
    }
  });

  it('Stufe 3: mindestens zwei vernetzende Varianten je Rezept', () => {
    for (const r of stufenMissionRecipes.filter((x) => x.stage === 3)) {
      const varianten = r.pool.filter((e) => e.vernetzend).flatMap((e) => e.variants ?? VERNETZUNG[e.generatorId]!.vernetzend);
      expect(varianten.length, r.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('alle Größen über 300 Seeds fehlerfrei, ohne Dublette, Quote auf Stufe 3, Malpunkt nach Stufe', { timeout: 120_000 }, () => {
    for (const r of stufenMissionRecipes) {
      for (const n of [3, 5, 10] as const) {
        const def = missionDefinition(r, n);
        for (let s = 0; s < 300; s++) {
          const tasks = generateMissionTasks(def, `ms4-${s}`);
          expect(new Set(tasks.map((t) => t.fingerprint)).size).toBe(n);
          if (r.stage === 3) {
            const v = tasks.filter((t) => r.pool.some((e) => e.vernetzend && entryMatches(e, t))).length;
            expect(v, `${r.id} ${n} ${s}`).toBeGreaterThanOrEqual(minVernetzend(n));
          }
          for (const t of tasks) expect(t.promptFormula ?? '').not.toMatch(/(?<![_\d{,])\d\s*\\cdot\s*x(?![A-Za-z])/);
        }
      }
    }
  });

  it('Angebote: Stufe 1 bleibt erstes Angebot, Stufen 2 und 3 folgen (M-F6)', () => {
    const c = new MissionController();
    for (const l of LEHRKRAEFTE) {
      expect(c.getOffers(l).map((o) => o.id)).toEqual([`${l}-s1`, `${l}-s2`, `${l}-s3`]);
      expect(c.getOffer(l)?.id).toBe(`${l}-s1`); // Dialog ohne Stufenwahl bleibt bei Stufe 1
    }
  });
});
