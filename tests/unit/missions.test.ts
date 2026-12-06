import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateTask, generators, getGenerator } from '../../src/math/registry';
import type { MathTask } from '../../src/math/types';
import {
  IDLE,
  MAX_ATTEMPTS_PER_TASK,
  MissionGenerationError,
  abandonMission,
  acceptMission,
  checkTaskSequence,
  completeMission,
  generateMissionTasks,
  getMissionDefinition,
  missionDefinitions,
  returnToWorld,
  type MissionState,
  type MissionTask,
  type TaskResult,
} from '../../src/missions';
import diedorfTest from '../../src/world/maps/diedorf-test.json';
import type { MapData } from '../../src/world/types';

const TEACHER = getMissionDefinition('mission-lehrkraft-01-brueche');
const TERMINAL = getMissionDefinition('mission-terminal-01-gemischt');
const map = diedorfTest as MapData;

/** Testfolge: Generator-IDs zyklisch, Seeds fortlaufend. */
function tasksFor(generatorIds: readonly string[], count: number, prefix = 'm'): MathTask[] {
  return Array.from({ length: count }, (_, i) =>
    generateTask(generatorIds[i % generatorIds.length]!, 1, `${prefix}-${i}`),
  );
}

const teacherTasks = (): MathTask[] => tasksFor(TEACHER.generatorIds, 5);
const terminalTasks = (): MathTask[] => tasksFor(TERMINAL.generatorIds.slice(0, 5), 5);

function withResults(state: MissionState, results: readonly TaskResult[]): MissionState {
  if (state.status !== 'active') throw new Error('Testvoraussetzung: aktive Mission');
  const tasks: MissionTask[] = state.mission.tasks.map((t, i) => ({
    task: t.task,
    progress: { ...t.progress, result: results[i]!, help: results[i] === 'skipped' ? 3 : 0 },
  }));
  return { status: 'active', mission: { ...state.mission, tasks } };
}

describe('Missionsdefinitionen', () => {
  it('haben eindeutige, stabile IDs und sind abrufbar', () => {
    expect(missionDefinitions.map((m) => m.id)).toEqual([
      'mission-lehrkraft-01-brueche',
      'mission-terminal-01-gemischt',
    ]);
    expect(() => getMissionDefinition('gibt-es-nicht')).toThrow(/Unbekannte Mission/);
  });

  it('verweisen auf vorhandene Anbieter der passenden Art', () => {
    const kinds = new Map(map.providers.map((p) => [p.id, p.kind]));
    expect(kinds.get(TEACHER.providerId)).toBe('teacher');
    expect(kinds.get(TERMINAL.providerId)).toBe('terminal');
  });

  it('nutzen nur registrierte Generatorfamilien ohne Doppelungen', () => {
    for (const m of missionDefinitions) {
      expect(new Set(m.generatorIds).size).toBe(m.generatorIds.length);
      for (const id of m.generatorIds) expect(() => getGenerator(id)).not.toThrow();
    }
  });

  it('sind Mathematik-Challenges mit fünf Aufgaben auf Stufe 1', () => {
    for (const m of missionDefinitions) {
      expect(m.type).toBe('math_challenge');
      expect(m.taskCount).toBe(5);
      expect(m.level).toBe(1);
    }
  });

  it('Lehrkraft: Bruchrechnung M06-FRAC-01/02 mit fest zugeordnetem Thema', () => {
    expect(TEACHER.generatorIds).toEqual(['M06-FRAC-01', 'M06-FRAC-02']);
    expect(TEACHER.distinctGenerators).toBe(false);
    for (const id of TEACHER.generatorIds) expect(getGenerator(id).topicId).toBe(TEACHER.topicId);
  });

  it('Terminal: alle 25 freigegebenen Familien, fünf verschiedene je Mission', () => {
    expect(TERMINAL.topicId).toBeNull();
    expect(TERMINAL.generatorIds).toHaveLength(25);
    expect([...TERMINAL.generatorIds].sort()).toEqual(generators.map((g) => g.generatorId).sort());
    expect(TERMINAL.distinctGenerators).toBe(true);
  });

  it('sind JSON-kompatibel', () => {
    expect(JSON.parse(JSON.stringify(missionDefinitions))).toEqual(missionDefinitions);
  });
});

describe('Aufgabenfolge prüfen', () => {
  it('akzeptiert gültige Folgen beider Missionen', () => {
    expect(checkTaskSequence(TEACHER, teacherTasks())).toEqual([]);
    expect(checkTaskSequence(TERMINAL, terminalTasks())).toEqual([]);
  });

  it('erkennt falsche Anzahl, fremde Familie und falsche Stufe', () => {
    expect(checkTaskSequence(TEACHER, teacherTasks().slice(0, 4))).toHaveLength(1);
    const fremd = [...teacherTasks().slice(0, 4), generateTask('M05-INT-01', 1, 'x')];
    expect(checkTaskSequence(TEACHER, fremd).join()).toMatch(/gehört nicht zur Mission/);
    const stufe2 = [...teacherTasks().slice(0, 4), generateTask('M06-FRAC-01', 2, 'x')];
    expect(checkTaskSequence(TEACHER, stufe2).join()).toMatch(/Stufe 2 statt 1/);
  });

  it('erkennt identische Aufgaben über den Fingerprint', () => {
    const tasks = teacherTasks();
    tasks[4] = tasks[0]!;
    expect(checkTaskSequence(TEACHER, tasks).join()).toMatch(/Fingerprint/);
  });

  it('verlangt beim Terminal verschiedene Familien, bei der Lehrkraft nicht', () => {
    const doppelt = [...terminalTasks().slice(0, 4), generateTask(TERMINAL.generatorIds[0]!, 1, 'anders')];
    expect(checkTaskSequence(TERMINAL, doppelt).join()).toMatch(/mehrfach/);
    expect(checkTaskSequence(TEACHER, teacherTasks())).toEqual([]);
  });
});

describe('Missionszustand', () => {
  it('Annahme: idle → active mit unveränderter Aufgabenfolge und Anfangszustand', () => {
    const tasks = teacherTasks();
    const state = acceptMission(IDLE, TEACHER, tasks);
    expect(state.status).toBe('active');
    if (state.status !== 'active') return;
    expect(state.mission.missionId).toBe(TEACHER.id);
    expect(state.mission.currentIndex).toBe(0);
    expect(state.mission.tasks.map((t) => t.task)).toEqual(tasks);
    for (const t of state.mission.tasks) {
      expect(t.progress).toEqual({ result: 'open', help: 0, incorrectAttempts: 0, needsFormAttempts: 0 });
    }
    expect(IDLE).toEqual({ status: 'idle' });
  });

  it('höchstens eine aktive Mission: keine Annahme aus active oder completed', () => {
    const active = acceptMission(IDLE, TEACHER, teacherTasks());
    expect(() => acceptMission(active, TERMINAL, terminalTasks())).toThrow(/annehmen.*active/);
    expect(() => acceptMission(active, TEACHER, teacherTasks())).toThrow(/annehmen.*active/);
    const completed = completeMission(withResults(active, ['solved', 'solved', 'skipped', 'solved', 'solved']));
    expect(() => acceptMission(completed, TERMINAL, terminalTasks())).toThrow(/annehmen.*completed/);
  });

  it('lehnt eine ungültige Aufgabenfolge bei der Annahme ab', () => {
    expect(() => acceptMission(IDLE, TERMINAL, teacherTasks())).toThrow(/Ungültige Aufgabenfolge/);
  });

  it('Abschluss erst nach Bearbeitung aller Aufgaben, auch mit Musterlösung', () => {
    const active = acceptMission(IDLE, TERMINAL, terminalTasks());
    expect(() => completeMission(active)).toThrow(/aller Aufgaben/);
    expect(() => completeMission(withResults(active, ['solved', 'solved', 'solved', 'solved', 'open']))).toThrow();
    const done = completeMission(withResults(active, ['skipped', 'skipped', 'skipped', 'skipped', 'skipped']));
    expect(done.status).toBe('completed');
  });

  it('Abbruch: active → idle ohne Strafe, danach erneute Annahme möglich', () => {
    const active = acceptMission(IDLE, TEACHER, teacherTasks());
    const idle = abandonMission(active);
    expect(idle).toEqual({ status: 'idle' });
    expect(acceptMission(idle, TEACHER, teacherTasks()).status).toBe('active');
  });

  it('Rückkehr in die Spielwelt nur aus completed; unbegrenzt wiederholbar', () => {
    let state: MissionState = IDLE;
    for (let i = 0; i < 3; i++) {
      state = acceptMission(state, TEACHER, tasksFor(TEACHER.generatorIds, 5, `runde${i}`));
      expect(() => returnToWorld(state)).toThrow(/zurückkehren/);
      state = returnToWorld(completeMission(withResults(state, Array(5).fill('solved'))));
      expect(state.status).toBe('idle');
    }
  });

  it('ungültige Übergänge aus idle werfen', () => {
    expect(() => completeMission(IDLE)).toThrow(/abschließen.*idle/);
    expect(() => abandonMission(IDLE)).toThrow(/abbrechen.*idle/);
    expect(() => returnToWorld(IDLE)).toThrow(/zurückkehren.*idle/);
  });

  it('Übergänge verändern den Ausgangszustand nicht', () => {
    const active = acceptMission(IDLE, TEACHER, teacherTasks());
    const snapshot = JSON.stringify(active);
    abandonMission(active);
    completeMission(withResults(active, Array(5).fill('solved')));
    expect(JSON.stringify(active)).toBe(snapshot);
  });

  it('aktiver Zustand ist JSON-serialisierbar (ohne Speicherung)', () => {
    const active = acceptMission(IDLE, TERMINAL, terminalTasks());
    expect(JSON.parse(JSON.stringify(active))).toEqual(active);
  });
});

describe('Modulgrenzen', () => {
  it('src/missions hängt nicht von Phaser, DOM oder Spielwelt ab', () => {
    const dir = join(__dirname, '../../src/missions');
    for (const file of readdirSync(dir)) {
      const src = readFileSync(join(dir, file), 'utf8');
      expect(src, file).not.toMatch(/from ['"]phaser['"]|\bdocument\.|\bwindow\.|localStorage/);
      expect(src, file).not.toMatch(/from ['"]\.\.\/(world|game|scenes|ui|input)\//);
    }
  });
});

describe('Aufgabengenerierung (P2.3.1-B)', () => {
  const seeds = (n: number) => Array.from({ length: n }, (_, i) => `seed-${i}`);
  const fps = (tasks: MathTask[]) => tasks.map((t) => t.fingerprint);

  it.each([TEACHER, TERMINAL])('liefert je Mission fünf gültige Aufgaben der Stufe 1 ($id)', (def) => {
    const tasks = generateMissionTasks(def, 'a');
    expect(tasks).toHaveLength(5);
    expect(tasks.every((t) => t.difficulty === 1 && def.generatorIds.includes(t.generatorId))).toBe(true);
    expect(new Set(fps(tasks)).size).toBe(5);
    expect(checkTaskSequence(def, tasks)).toEqual([]);
  });

  it('ist bei identischem Seed reproduzierbar und variiert bei verschiedenen Seeds', () => {
    for (const def of [TEACHER, TERMINAL]) {
      expect(fps(generateMissionTasks(def, 'x'))).toEqual(fps(generateMissionTasks(def, 'x')));
      const folgen = new Set(seeds(20).map((s) => fps(generateMissionTasks(def, s)).join(',')));
      expect(folgen.size).toBeGreaterThan(15);
    }
  });

  it('ist mit acceptMission kompatibel', () => {
    for (const def of [TEACHER, TERMINAL]) {
      const state = acceptMission(IDLE, def, generateMissionTasks(def, 'accept'));
      expect(state.status).toBe('active');
    }
  });

  it('prüft beide Definitionen über je 1.000 Missionsseeds', () => {
    for (const def of [TEACHER, TERMINAL]) {
      let teacherMix = 0;
      for (const s of seeds(1000)) {
        const tasks = generateMissionTasks(def, s);
        expect(checkTaskSequence(def, tasks)).toEqual([]);
        const families = new Set(tasks.map((t) => t.generatorId));
        if (def === TEACHER) {
          expect(families).toEqual(new Set(['M06-FRAC-01', 'M06-FRAC-02']));
          teacherMix += 1;
        } else {
          expect(families.size).toBe(5);
        }
      }
      if (def === TEACHER) expect(teacherMix).toBe(1000);
    }
  });

  it('wiederholt bei Fingerprint-Kollision mit abgeleitetem Seed und bleibt reproduzierbar', () => {
    const calls: string[] = [];
    const fake = (id: string, level: 1 | 2 | 3, seed: string): MathTask => {
      calls.push(seed);
      const base = generateTask(id, level, seed);
      // Erste Versuche aller Aufgaben kollidieren mit dem Fingerprint der Vorgängeraufgabe.
      return seed.endsWith('#0') && !seed.includes('#0#0') ? { ...base, fingerprint: 'kollision' } : base;
    };
    const tasks = generateMissionTasks(TEACHER, 'k', fake);
    expect(new Set(fps(tasks)).size).toBe(5);
    expect(calls.some((s) => s.endsWith('#1'))).toBe(true);
    expect(fps(generateMissionTasks(TEACHER, 'k', fake))).toEqual(fps(tasks));
  });

  it('bricht bei erschöpftem Aufgabenraum nach begrenzten Versuchen mit eindeutigem Fehler ab', () => {
    let calls = 0;
    const constant = (id: string, level: 1 | 2 | 3, seed: string): MathTask => {
      calls++;
      return { ...generateTask(id, level, seed), fingerprint: 'immer-gleich' };
    };
    expect(() => generateMissionTasks(TERMINAL, 's', constant)).toThrow(MissionGenerationError);
    try {
      generateMissionTasks(TERMINAL, 's', constant);
    } catch (e) {
      expect((e as MissionGenerationError).reason).toBe('space_exhausted');
    }
    expect(calls).toBe(2 * (1 + MAX_ATTEMPTS_PER_TASK));
  });

  it('meldet Generatorfehler und startet keine unvollständige Mission', () => {
    let n = 0;
    const failing = (id: string, level: 1 | 2 | 3, seed: string): MathTask => {
      if (++n === 3) throw new Error('kaputt');
      return generateTask(id, level, seed);
    };
    let result: MathTask[] | undefined;
    let error: unknown;
    try {
      result = generateMissionTasks(TERMINAL, 'f', failing);
    } catch (e) {
      error = e;
    }
    expect(result).toBeUndefined();
    expect(error).toBeInstanceOf(MissionGenerationError);
    expect((error as MissionGenerationError).reason).toBe('generator_failed');
    expect(IDLE.status).toBe('idle');
  });

  it('lehnt ungeeignete Definitionen ab', () => {
    expect(() => generateMissionTasks({ ...TEACHER, level: 2 }, 's')).toThrow(MissionGenerationError);
    expect(() => generateMissionTasks({ ...TERMINAL, generatorIds: ['M05-INT-01', 'M05-INT-02'] }, 's')).toThrow(MissionGenerationError);
  });
});
