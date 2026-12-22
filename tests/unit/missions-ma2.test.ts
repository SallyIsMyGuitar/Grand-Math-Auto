// MA-2: Rezeptmodell, Missionsgröße 3/5/10 bei Annahme, Stufe unabhängig vom Generatorniveau (E-01, M-E2, M-E3).
import { testMissionCatalog, testMissionDefinition } from '../../src/testing/fixtureMissions';
import { describe, expect, it } from 'vitest';
import { generateTask } from '../../src/math/registry';
import {
  checkTaskSequence,
  DEFAULT_MISSION_SIZE,
  findOffersForProvider,
  generateMissionTasks,
  getMissionDefinition,
  getMissionRecipe,
  IDLE,
  isMissionSize,
  maxMissionSeedLength,
  MISSION_SIZES,
  missionDefinition,
  MissionController,
  MissionGenerationError,
  type MissionRecipe,
} from '../../src/missions';

const BRUCHMANN = getMissionRecipe('frau-bruchmann-s1');
const fps = (tasks: { fingerprint: string }[]) => tasks.map((t) => t.fingerprint);

describe('Missionsgrößen', () => {
  it('erlaubt genau 3, 5 und 10, Standard 5', () => {
    expect(MISSION_SIZES).toEqual([3, 5, 10]);
    expect(DEFAULT_MISSION_SIZE).toBe(5);
    for (const v of [0, 1, 4, 6, 11, '5', null, 5.5]) expect(isMissionSize(v)).toBe(false);
  });

  it.each([3, 5, 10] as const)('Frau Bruchmann Stufe 1, Größe %i: gültige Folge ohne Dubletten', (size) => {
    const def = getMissionDefinition(BRUCHMANN.id, size);
    for (let i = 0; i < 50; i++) {
      const tasks = generateMissionTasks(def, `ma2-${size}-${i}`);
      expect(tasks).toHaveLength(size);
      expect(new Set(fps(tasks)).size).toBe(size);
      expect(tasks.every((t) => t.difficulty === 1)).toBe(true);
      expect(checkTaskSequence(def, tasks)).toEqual([]);
    }
  });

  it.each(MISSION_SIZES)('Größe %i verteilt die Aufgaben ausgewogen auf die Pool-Einträge', (size) => {
    const def = getMissionDefinition(BRUCHMANN.id, size);
    const tasks = generateMissionTasks(def, 'verteilung');
    const counts = def.pool.map((e) => tasks.filter((t) => t.generatorId === e.generatorId).length);
    expect(counts.reduce((a, b) => a + b, 0)).toBe(size);
    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
  });

  it('ist je Größe reproduzierbar, und die Größen sind voneinander unabhängig', () => {
    for (const size of MISSION_SIZES) {
      const def = getMissionDefinition(BRUCHMANN.id, size);
      expect(fps(generateMissionTasks(def, 'fest'))).toEqual(fps(generateMissionTasks(def, 'fest')));
    }
    const folgen = new Set(MISSION_SIZES.map((n) => fps(generateMissionTasks(getMissionDefinition(BRUCHMANN.id, n), 'fest')).slice(0, 3).join()));
    expect(folgen.size).toBe(3);
  });

  it('Seedlimit hängt von ID und Größe ab und wird eingehalten', () => {
    expect(maxMissionSeedLength(testMissionDefinition('mission-lehrkraft-01-brueche', 5))).toBe(197);
    expect(maxMissionSeedLength(testMissionDefinition('mission-lehrkraft-01-brueche', 10))).toBe(196);
    for (const size of MISSION_SIZES) {
      const def = getMissionDefinition(BRUCHMANN.id, size);
      const max = maxMissionSeedLength(def);
      expect(generateMissionTasks(def, 'x'.repeat(max))).toHaveLength(size);
      expect(() => generateMissionTasks(def, 'x'.repeat(max + 1))).toThrow(MissionGenerationError);
    }
  });

  it('Generierung lehnt keine positive ganze Anzahl ab (Testansicht), die Größenregel sitzt in der Annahme', () => {
    for (const n of [0, -1, 2.5]) {
      expect(() => generateMissionTasks(missionDefinition(BRUCHMANN, n), 's')).toThrow(MissionGenerationError);
    }
    for (const size of [1, 4, 6, 11]) {
      expect(new MissionController({ recipes: testMissionCatalog }).accept('lehrkraft-01', { size: size as never })).toMatchObject({ ok: false, reason: 'invalid_choice' });
    }
  });
});

describe('Stufe und Generatorniveau sind entkoppelt (E-01)', () => {
  const stufe2: MissionRecipe = {
    ...BRUCHMANN,
    id: 'test-stufe2',
    stage: 2,
    pool: [
      { generatorId: 'M06-FRAC-01', generatorLevel: 1 },
      { generatorId: 'M06-FRAC-02', generatorLevel: 2 },
    ],
  };

  it('Stufe-2-Rezept mit Niveau-1-Einträgen erzeugt Aufgaben auf dem Niveau des Rezepteintrags', () => {
    const def = missionDefinition(stufe2, 10);
    const tasks = generateMissionTasks(def, 'entkoppelt');
    expect(checkTaskSequence(def, tasks)).toEqual([]);
    for (const t of tasks) expect(t.difficulty).toBe(t.generatorId === 'M06-FRAC-01' ? 1 : 2);
  });

  it('Aufgabe auf einem im Rezept nicht vorgesehenen Niveau wird abgelehnt', () => {
    const def = missionDefinition(stufe2, 3);
    const tasks = [generateTask('M06-FRAC-01', 1, 'a'), generateTask('M06-FRAC-02', 2, 'b'), generateTask('M06-FRAC-01', 3, 'c')];
    expect(checkTaskSequence(def, tasks).join()).toMatch(/Generatorniveau 3, das im Rezept nicht vorgesehen ist/);
  });

  it('lehnt Rezepte mit leerem Pool, doppelten Einträgen oder unzulässigem Niveau ab', () => {
    const bad: MissionRecipe[] = [
      { ...stufe2, pool: [] },
      { ...stufe2, pool: [stufe2.pool[0]!, stufe2.pool[0]!] },
      { ...stufe2, pool: [{ generatorId: 'M06-FRAC-01', generatorLevel: 4 as never }] },
    ];
    for (const r of bad) expect(() => generateMissionTasks(missionDefinition(r, 3), 's')).toThrow(MissionGenerationError);
  });
});

describe('Angebot und Annahme mit Größe', () => {
  it('nicht angebotene Rezepte erscheinen bei keinem Anbieter', () => {
    const hidden = [{ ...BRUCHMANN, offered: false }];
    expect(findOffersForProvider('frau-bruchmann', hidden)).toEqual([]);
    expect(new MissionController({ recipes: hidden }).getOffer('frau-bruchmann')).toBeNull();
    expect(new MissionController({ recipes: hidden }).accept('frau-bruchmann')).toMatchObject({ ok: false, reason: 'no_offer' });
  });

  it('MA-4/M-F5: jede Lehrkraft mit Rezept bietet genau ihr Rezept an; Diedorf nichts; seit ZW-F1 auch Herr Winkel und Frau Zufall', () => {
    const c = new MissionController();
    for (const id of ['frau-bruchmann', 'herr-ziffer', 'frau-mass', 'frau-kubik', 'herr-komma', 'herr-unbekannt', 'herr-winkel', 'frau-zufall']) {
      expect(c.getOffers(id).map((r) => r.id), id).toEqual([`${id}-s1`, `${id}-s2`, `${id}-s3`]); // M-F6: Stufe 1 zuerst
    }
    for (const id of ['lehrkraft-01', 'terminal-01']) {
      expect(c.getOffers(id), id).toEqual([]);
    }
  });

  it.each([3, 5, 10] as const)('accept mit Größe %i erzeugt genau so viele Aufgaben', (size) => {
    const c = new MissionController({ recipes: testMissionCatalog });
    const r = c.accept('lehrkraft-01', { size });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.event.definition.taskCount).toBe(size);
    expect(r.event.mission.tasks).toHaveLength(size);
    expect(r.event.mission.stage).toBe(1);
  });

  it('ohne Größe gilt die Vorauswahl 5', () => {
    const r = new MissionController({ recipes: testMissionCatalog }).accept('lehrkraft-01');
    expect(r.ok && r.event.mission.tasks.length).toBe(5);
  });

  it('ungültige Größe oder fremdes Rezept: invalid_choice, Zustand bleibt idle', () => {
    for (const choice of [{ size: 4 as never }, { recipeId: 'frau-bruchmann-s1' }, { recipeId: 'gibt-es-nicht' }]) {
      const c = new MissionController({ recipes: testMissionCatalog });
      expect(c.accept('lehrkraft-01', choice)).toMatchObject({ ok: false, reason: 'invalid_choice' });
      expect(c.state).toBe(IDLE);
    }
  });

  it('explizites Rezept des Anbieters wird angenommen', () => {
    const r = new MissionController({ recipes: testMissionCatalog }).accept('terminal-01', { recipeId: 'mission-terminal-01-gemischt', size: 3 });
    expect(r.ok && r.event.mission.missionId).toBe('mission-terminal-01-gemischt');
  });
});
