import { readdirSync, readFileSync } from 'node:fs';
import { fixtureMissionRecipes, testMissionCatalog, testMissionDefinition } from '../../src/testing/fixtureMissions';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateTask, generators, getGenerator } from '../../src/math/registry';
import type { MathTask } from '../../src/math/types';
import {
  IDLE,
  maxMissionSeedLength,
  MissionGenerationError,
  abandonMission,
  acceptMission,
  checkTaskSequence,
  generateMissionTasks,
  getMissionDefinition,
  missionRecipes,
  poolGeneratorIds,
  missionStatistics,
  nextTask,
  requestHelp,
  skipTask,
  returnToWorld,
  submitAnswer,
  type MissionState,
  type MissionTask,
  type TaskResult,
} from '../../src/missions';
import diedorfTest from '../../src/testing/fixtures/diedorf-test.json';
import type { MapData } from '../../src/world/types';

const TEACHER = testMissionDefinition('mission-lehrkraft-01-brueche');
const TERMINAL = testMissionDefinition('mission-terminal-01-gemischt');
const map = diedorfTest as MapData;
const TEACHER_IDS = poolGeneratorIds(TEACHER);
const TERMINAL_IDS = poolGeneratorIds(TERMINAL);

/** Testfolge: Generator-IDs zyklisch, Seeds fortlaufend. */
function tasksFor(generatorIds: readonly string[], count: number, prefix = 'm'): MathTask[] {
  return Array.from({ length: count }, (_, i) =>
    generateTask(generatorIds[i % generatorIds.length]!, 1, `${prefix}-${i}`),
  );
}

const teacherTasks = (): MathTask[] => tasksFor(TEACHER_IDS, 5);
const terminalTasks = (): MathTask[] => tasksFor(TERMINAL_IDS.slice(0, 5), 5);

/** Öffentlicher Ablauf: jede Aufgabe über Musterlösung und Skip bearbeiten, jeweils „Weiter“ → completed. */
function finishBySkipping(state: MissionState): MissionState {
  let s = state;
  while (s.status === 'active') s = nextTask(skipTask(requestHelp(requestHelp(requestHelp(s)))));
  return s;
}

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
    // MB: alle Rezepte der weiteren Lehrkräfte sind freigeschaltet (M-F5).
    expect(missionRecipes[0]?.id).toBe('frau-bruchmann-s1');
    expect(new Set(missionRecipes.map((m) => m.id)).size).toBe(missionRecipes.length);
    // G-F1/G-F2: alle Aufträge der Aufgaben-NPCs freigeschaltet. Kein Stern (G-E4).
    // LW-7: auch die Marktaufträge sind freigeschaltet (L-F1).
    // ZW-F1: auch Frau Zufall und Herr Winkel (Stufe 1) sind freigeschaltet.
    // MS-4: Stufen 2 und 3 bleiben bis zur Abnahme unangeboten; alle übrigen Rezepte sind freigeschaltet.
    // M-F6: auch die Stufen 2 und 3 sind abgenommen und angeboten.
    // Nur die Grundwissensaufträge sind bis zur Abnahme gesperrt (GK).
    expect(missionRecipes.filter((m) => !m.offered).map((m) => m.id)).toEqual(missionRecipes.filter((m) => m.id.includes('-gw-')).map((m) => m.id));
    expect(missionRecipes.filter((m) => m.providerId.startsWith('markt-'))).toHaveLength(6);
    expect(missionRecipes.filter((m) => m.providerId.startsWith('npc-')).every((m) => m.awardsStar === false)).toBe(true);
    expect(fixtureMissionRecipes.map((m) => m.id)).toEqual(['mission-lehrkraft-01-brueche', 'mission-terminal-01-gemischt']);
    expect(() => getMissionDefinition('gibt-es-nicht')).toThrow(/Unbekannte Mission/);
    // MA-4: Die Diedorf-Missionen sind nicht Teil des produktiven Katalogs (Terminal-Mission entfällt, M-E6).
    expect(() => getMissionDefinition('mission-terminal-01-gemischt')).toThrow(/Unbekannte Mission/);
  });

  it('verweisen auf vorhandene Anbieter der passenden Art', () => {
    const kinds = new Map(map.providers.map((p) => [p.id, p.kind]));
    expect(kinds.get(TEACHER.providerId)).toBe('teacher');
    expect(kinds.get(TERMINAL.providerId)).toBe('terminal');
  });

  it('nutzen nur registrierte Generatorfamilien ohne Doppelungen', () => {
    for (const m of missionRecipes) {
      const keys = m.pool.map((e) => `${e.generatorId}@${e.generatorLevel}${e.variants ? `[${e.variants.join(',')}]` : ''}`);
      expect(new Set(keys).size).toBe(keys.length);
      for (const id of poolGeneratorIds(m)) expect(() => getGenerator(id)).not.toThrow();
    }
  });

  it('Stufe-1-Rezepte sind Mathematik-Challenges mit Generatorniveau 1 (Standardgröße fünf; Stufen 2/3 in missions-stufen-rezepte.test.ts)', () => {
    for (const r of testMissionCatalog.filter((x) => x.stage === 1)) {
      const m = testMissionDefinition(r.id);
      expect(m.type).toBe('math_challenge');
      expect(m.taskCount).toBe(5);
      expect(m.stage).toBe(1);
      expect(m.pool.every((e) => e.generatorLevel === 1)).toBe(true);
    }
  });

  it('Lehrkraft: Bruchrechnung M06-FRAC-01/02 mit fest zugeordnetem Thema', () => {
    expect(TEACHER_IDS).toEqual(['M06-FRAC-01', 'M06-FRAC-02']);
    expect(TEACHER.distinctGenerators).toBe(false);
    for (const id of TEACHER_IDS) expect(getGenerator(id).topicId).toBe(TEACHER.topicId);
  });

  it('Terminal: die 25 Familien aus P2.2.1 bis P2.2.5, fünf verschiedene je Mission', () => {
    expect(TERMINAL.topicId).toBeNull();
    expect(TERMINAL_IDS).toHaveLength(25);
    // Seit ZW-1 bis ZW-3 gibt es weitere Familien (Herr Winkel, Frau Zufall); das Test-Terminal bleibt beim alten Umfang.
    const alle = new Set(generators.map((g) => g.generatorId));
    for (const id of TERMINAL_IDS) expect(alle.has(id)).toBe(true);
    expect(TERMINAL.distinctGenerators).toBe(true);
  });

  it('sind JSON-kompatibel', () => {
    expect(JSON.parse(JSON.stringify(testMissionCatalog))).toEqual(testMissionCatalog);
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
    expect(checkTaskSequence(TEACHER, stufe2).join()).toMatch(/Generatorniveau 2, das im Rezept nicht vorgesehen ist/);
  });

  it('erkennt identische Aufgaben über den Fingerprint', () => {
    const tasks = teacherTasks();
    tasks[4] = tasks[0]!;
    expect(checkTaskSequence(TEACHER, tasks).join()).toMatch(/Fingerprint/);
  });

  it('verlangt beim Terminal verschiedene Familien, bei der Lehrkraft nicht', () => {
    const doppelt = [...terminalTasks().slice(0, 4), generateTask(TERMINAL_IDS[0]!, 1, 'anders')];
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
    const completed = finishBySkipping(active);
    expect(() => acceptMission(completed, TERMINAL, terminalTasks())).toThrow(/annehmen.*completed/);
  });

  it('lehnt eine ungültige Aufgabenfolge bei der Annahme ab', () => {
    expect(() => acceptMission(IDLE, TERMINAL, teacherTasks())).toThrow(/Ungültige Aufgabenfolge/);
  });

  it('Abschluss erst nach Bearbeitung aller Aufgaben, auch mit Musterlösung', () => {
    const active = acceptMission(IDLE, TERMINAL, terminalTasks());
    expect(() => nextTask(active)).toThrow(/offene Aufgabe/);
    const done = finishBySkipping(active);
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
      state = acceptMission(state, TEACHER, tasksFor(TEACHER_IDS, 5, `runde${i}`));
      expect(() => returnToWorld(state)).toThrow(/zurückkehren/);
      state = returnToWorld(finishBySkipping(state));
      expect(state.status).toBe('idle');
    }
  });

  it('ungültige Übergänge aus idle werfen', () => {
    expect(() => nextTask(IDLE)).toThrow(/weiter.*idle/);
    expect(() => abandonMission(IDLE)).toThrow(/abbrechen.*idle/);
    expect(() => returnToWorld(IDLE)).toThrow(/zurückkehren.*idle/);
  });

  it('Übergänge verändern den Ausgangszustand nicht', () => {
    const active = acceptMission(IDLE, TEACHER, teacherTasks());
    const snapshot = JSON.stringify(active);
    abandonMission(active);
    finishBySkipping(active);
    expect(JSON.stringify(active)).toBe(snapshot);
  });

  it('aktiver Zustand ist JSON-serialisierbar (ohne Speicherung)', () => {
    const active = acceptMission(IDLE, TERMINAL, terminalTasks());
    expect(JSON.parse(JSON.stringify(active))).toEqual(active);
  });
});

describe('Modulgrenzen', () => {
  it('completeMission ist nicht öffentlich: nextTask ist der einzige Abschlussweg (K01)', async () => {
    const api = (await import('../../src/missions')) as Record<string, unknown>;
    expect(api.completeMission).toBeUndefined();
    expect(typeof api.nextTask).toBe('function');
  });

  it('src/missions hängt nicht von Phaser, DOM oder Spielwelt ab', () => {
    const dir = join(__dirname, '../../src/missions');
    // Unterordner (z. B. szenen/) werden mitgeprüft; dort liegt src/ eine Ebene tiefer.
    for (const file of readdirSync(dir, { recursive: true }) as string[]) {
      if (!file.endsWith('.ts')) continue;
      const src = readFileSync(join(dir, file), 'utf8');
      expect(src, file).not.toMatch(/from ['"]phaser['"]|\bdocument\.|\bwindow\.|localStorage/);
      expect(src, file).not.toMatch(/from ['"](\.\.\/)+(world|game|scenes|ui|input)\//);
    }
  });
});

describe('Aufgabengenerierung (P2.3.1-B)', () => {
  const seeds = (n: number) => Array.from({ length: n }, (_, i) => `seed-${i}`);
  const fps = (tasks: MathTask[]) => tasks.map((t) => t.fingerprint);

  it.each([TEACHER, TERMINAL])('liefert je Mission fünf gültige Aufgaben der Stufe 1 ($id)', (def) => {
    const tasks = generateMissionTasks(def, 'a');
    expect(tasks).toHaveLength(5);
    expect(tasks.every((t) => t.difficulty === 1 && poolGeneratorIds(def).includes(t.generatorId))).toBe(true);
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
          const counts = ['M06-FRAC-01', 'M06-FRAC-02'].map((id) => tasks.filter((t) => t.generatorId === id).length).sort();
          expect(counts).toEqual([2, 3]);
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

  it('bricht bei erschöpftem Aufgabenraum nach genau 20 Versuchen der zweiten Aufgabe mit space_exhausted ab', () => {
    const calls: string[] = [];
    // Jeder Versuch liefert denselben Fingerprint: Aufgabe 0 gelingt sofort, Aufgabe 1 kollidiert immer.
    const colliding = (id: string, level: 1 | 2 | 3, seed: string): MathTask => {
      calls.push(seed);
      return { ...generateTask(id, level, seed), fingerprint: 'immer-gleich' };
    };
    let error: unknown;
    try {
      generateMissionTasks(TERMINAL, 's', colliding);
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(MissionGenerationError);
    expect((error as MissionGenerationError).reason).toBe('space_exhausted');
    expect(calls.filter((x) => x.includes('#0#'))).toHaveLength(1);
    expect(calls.filter((x) => x.includes('#1#'))).toHaveLength(20); // fester Sollwert, nicht MAX_ATTEMPTS_PER_TASK
    expect(calls).toHaveLength(21);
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

  it('prüft die Seedlänge vor der Generierung einheitlich als MissionGenerationError (K02)', () => {
    // Obergrenze: 233 (kürzester Generatorlimit, M06-PROP-01) − Missions-ID − Trenner `#`, Größe, Position, Versuch.
    for (const def of [TEACHER, TERMINAL]) {
      const max = maxMissionSeedLength(def);
      expect(max).toBe(197);
      expect(generateMissionTasks(def, 'x'.repeat(max))).toHaveLength(5);
      for (const len of [max + 1, 218, 220, 300]) {
        let error: unknown;
        try {
          generateMissionTasks(def, 'x'.repeat(len));
        } catch (e) {
          error = e;
        }
        expect(error, `${def.id} ${len}`).toBeInstanceOf(MissionGenerationError);
        expect((error as MissionGenerationError).reason).toBe('invalid_seed');
      }
    }
  });

  it('sichert das Generatorlimit der Seedlänge ab: alle Generatoren akzeptieren 233 Zeichen', () => {
    for (const g of generators) {
      expect(() => g.generate({ level: 1, seed: 'x'.repeat(233) }), g.generatorId).not.toThrow();
    }
  });

  it('lehnt ungeeignete Definitionen ab', () => {
    expect(() => generateMissionTasks({ ...TEACHER, stage: 4 as never }, 's')).toThrow(MissionGenerationError);
    expect(() => generateMissionTasks({ ...TERMINAL, pool: [{ generatorId: 'M05-INT-01', generatorLevel: 1 }, { generatorId: 'M05-INT-02', generatorLevel: 1 }] }, 's')).toThrow(MissionGenerationError);
  });
});

describe('Antwortverarbeitung und Statistik (P2.3.1-C)', () => {
  /** Findet je Antworttyp eine Aufgabe (Registry, Stufe 1) samt richtiger Eingabe. */
  function find(pred: (t: MathTask) => boolean): MathTask {
    for (const g of generators) {
      for (let i = 0; i < 40; i++) {
        const t = generateTask(g.generatorId, 1, `c-${i}`);
        if (pred(t)) return t;
      }
    }
    throw new Error('keine passende Aufgabe');
  }
  const numberTask = find((t) => t.answerType === 'number' && t.expected.d === 1 && t.requiredForm !== 'fraction_denominator');
  const fractionTask = find((t) => t.answerType === 'fraction' && t.requiredForm === 'fraction_reduced' && t.expected.d > 1);
  const choiceTask = find((t) => t.answerType === 'single_choice');
  const correctInput = (t: MathTask): string =>
    t.answerType === 'single_choice' ? t.expectedChoiceId! : t.answerType === 'number' ? String(t.expected.n / t.expected.d) : t.expected.d === 1 ? String(t.expected.n) : `${t.expected.n}/${t.expected.d}`;

  /** Aktive Mission mit beliebiger Aufgabenfolge (Testzustand; Folge wird nicht geprüft). */
  function activeWith(tasks: MathTask[]): MissionState {
    const s = acceptMission(IDLE, TERMINAL, terminalTasks());
    if (s.status !== 'active') throw new Error('aktiv erwartet');
    return { status: 'active', mission: { ...s.mission, tasks: tasks.map((task) => ({ task, progress: s.mission.tasks[0]!.progress })) } };
  }
  const progressOf = (s: MissionState, i = 0) => (s.status === 'active' ? s.mission.tasks[i]!.progress : (() => { throw new Error('aktiv'); })());
  const missionOf = (s: MissionState) => {
    if (s.status === 'idle') throw new Error('Mission erwartet');
    return s.mission;
  };
  const submit = (s: MissionState, input: string) => submitAnswer(s, input);
  const wrongFor = (t: MathTask): string =>
    t.answerType === 'single_choice' ? t.choices!.find((c) => c.id !== t.expectedChoiceId)!.id : String(t.expected.n + 7);

  it.each([numberTask, fractionTask, choiceTask])('wertet richtige Antworten aller Typen ($answerType) als gelöst', (t) => {
    const r = submit(activeWith([t]), correctInput(t));
    expect(r.validation.state).toBe('correct');
    expect(progressOf(r.state)).toMatchObject({ result: 'solved', incorrectAttempts: 0, needsFormAttempts: 0 });
  });

  it.each([numberTask, fractionTask, choiceTask])('zählt wiederholte fachliche Fehlversuche ($answerType)', (t) => {
    let s = activeWith([t]);
    for (let k = 1; k <= 3; k++) {
      const r = submit(s, wrongFor(t));
      expect(r.validation.state).toBe('incorrect');
      s = r.state;
      expect(progressOf(s)).toMatchObject({ result: 'open', incorrectAttempts: k });
    }
    expect(progressOf(submit(s, correctInput(t)).state)).toMatchObject({ result: 'solved', incorrectAttempts: 3 });
  });

  it('zählt Formkorrektur ohne Fehlversuch; Aufgabe bleibt offen', () => {
    const base = fractionTask.expected;
    const unreduced = `${base.n * 2}/${base.d * 2}`;
    const r = submit(activeWith([fractionTask]), unreduced);
    expect(r.validation.state).toBe('needs_form');
    expect(progressOf(r.state)).toMatchObject({ result: 'open', incorrectAttempts: 0, needsFormAttempts: 1 });
    const done = submit(r.state, correctInput(fractionTask)).state;
    expect(progressOf(done)).toMatchObject({ result: 'solved', needsFormAttempts: 1 });
    expect(missionStatistics(missionOf(done))).toMatchObject({ solvedIndependently: 1, solvedFirstAttempt: 0 });
  });

  it('zählt ungültige Eingaben nicht (Erstversuch bleibt erhalten)', () => {
    for (const [t, bad] of [[numberTask, 'abc'], [choiceTask, 'gibt-es-nicht']] as const) {
      const r = submit(activeWith([t]), bad);
      expect(r.validation.state).toBe('invalid_input');
      expect(progressOf(r.state)).toEqual(progressOf(activeWith([t])));
      const done = submit(r.state, correctInput(t)).state;
      expect(missionStatistics(missionOf(done))).toMatchObject({ solvedIndependently: 1, solvedFirstAttempt: 1 });
    }
  });

  it('verändert weder die Aufgaben noch den Eingangszustand und geht nicht automatisch weiter', () => {
    const s = activeWith([numberTask, fractionTask]);
    const before = JSON.stringify(s);
    const r = submit(s, correctInput(numberTask));
    expect(JSON.stringify(s)).toBe(before);
    if (r.state.status !== 'active') throw new Error('aktiv');
    expect(r.state.mission.currentIndex).toBe(0);
    expect(r.state.mission.tasks.map((t) => t.task)).toEqual([numberTask, fractionTask]);
  });

  it('schützt vor doppelter Wertung und Antworten auf nicht aktuelle oder außerhalb aktiver Missionen', () => {
    const solved = submit(activeWith([numberTask]), correctInput(numberTask)).state;
    expect(() => submit(solved, correctInput(numberTask))).toThrow();
    expect(() => submit(IDLE, '1')).toThrow(/nicht zulässig/);
    const completed: MissionState = { status: 'completed', mission: missionOf(solved) };
    expect(() => submit(completed, '1')).toThrow(/nicht zulässig/);
    const skipped = withResults(acceptMission(IDLE, TERMINAL, terminalTasks()), ['skipped', 'open', 'open', 'open', 'open']);
    expect(() => submit(skipped, '1')).toThrow();
  });

  /** Testzustand für noch nicht implementierte Hilfe-/Skip-Übergänge (Schritt D). */
  function stat(...p: Array<Partial<import('../../src/missions').TaskProgress>>) {
    const s = activeWith(Array.from({ length: p.length }, () => numberTask));
    if (s.status !== 'active') throw new Error('aktiv');
    const tasks = s.mission.tasks.map((t, i) => ({ ...t, progress: { ...t.progress, ...p[i] } }));
    return missionStatistics({ ...s.mission, tasks });
  }

  it('wertet Hilfe, Musterlösung, übersprungene und offene Aufgaben gemäß den Regeln', () => {
    expect(stat({ result: 'solved', help: 1 })).toMatchObject({ solvedWithHints: 1, solvedIndependently: 0 });
    expect(stat({ result: 'solved', help: 2, incorrectAttempts: 2 })).toMatchObject({ solvedWithHints: 1 });
    expect(stat({ result: 'solved', help: 3 })).toMatchObject({ workedWithSolution: 1, solvedIndependently: 0, solvedWithHints: 0 });
    expect(stat({ result: 'skipped', help: 3 })).toMatchObject({ workedWithSolution: 1 });
    expect(stat({ result: 'skipped', help: 0 })).toEqual({ taskCount: 1, solvedIndependently: 0, solvedFirstAttempt: 0, solvedWithHints: 0, workedWithSolution: 0 });
    expect(stat({ result: 'open', help: 1 })).toMatchObject({ solvedWithHints: 0 });
    expect(stat({ result: 'open', help: 3 })).toMatchObject({ workedWithSolution: 0 });
    expect(stat({ result: 'solved', incorrectAttempts: 2 })).toMatchObject({ solvedIndependently: 1, solvedFirstAttempt: 0 });
  });

  it('liefert für eine gemischte Mission konsistente, überschneidungsfreie Kategorien', () => {
    const st = stat(
      { result: 'solved' },
      { result: 'solved', incorrectAttempts: 1 },
      { result: 'solved', help: 2 },
      { result: 'skipped', help: 3 },
      { result: 'open' },
    );
    expect(st).toEqual({ taskCount: 5, solvedIndependently: 2, solvedFirstAttempt: 1, solvedWithHints: 1, workedWithSolution: 1 });
    expect(st.solvedFirstAttempt).toBeLessThanOrEqual(st.solvedIndependently);
    expect(st.solvedIndependently + st.solvedWithHints + st.workedWithSolution).toBeLessThanOrEqual(st.taskCount);
  });
});

describe('Hilfen und Musterlösung (P2.3.1-D)', () => {
  const start = (def = TERMINAL, seed = 'd') => acceptMission(IDLE, def, generateMissionTasks(def, seed));
  const cur = (s: MissionState) => {
    if (s.status !== 'active') throw new Error('aktiv erwartet');
    return { ...s.mission.tasks[s.mission.currentIndex]!, index: s.mission.currentIndex };
  };
  const correct = (s: MissionState) => {
    const t = cur(s).task;
    return t.answerType === 'single_choice' ? t.expectedChoiceId! : t.answerType === 'number' ? String(t.expected.n / t.expected.d) : t.expected.d === 1 ? String(t.expected.n) : `${t.expected.n}/${t.expected.d}`;
  };
  const stats = (s: MissionState) => (s.status === 'idle' ? null : missionStatistics(s.mission));

  it('schaltet Hilfe ohne Fehlversuch nacheinander frei (0 → 1 → 2 → 3), nicht darüber hinaus, ohne Mutation', () => {
    const s0 = start();
    const before = JSON.stringify(s0);
    let s = s0;
    for (const level of [1, 2, 3]) {
      s = requestHelp(s);
      expect(cur(s).progress).toEqual({ result: 'open', help: level, incorrectAttempts: 0, needsFormAttempts: 0 });
      expect(cur(s).index).toBe(0);
    }
    expect(JSON.stringify(s0)).toBe(before);
    expect(() => requestHelp(s)).toThrow(/Höchste Hilfestufe/);
    expect(cur(s).task.hint1.text.length).toBeGreaterThan(0);
    expect(cur(s).task.solution.length).toBeGreaterThan(0);
  });

  it('lässt nach Hinweis 1 und 2 beliebig viele Antworten zu; Zähler bleiben durch Hilfe unverändert', () => {
    let s = requestHelp(start());
    for (let k = 1; k <= 3; k++) {
      const wrong = cur(s).task.answerType === 'single_choice' ? cur(s).task.choices!.find((c) => c.id !== cur(s).task.expectedChoiceId)!.id : String(cur(s).task.expected.n + 7);
      s = submitAnswer(s, wrong).state;
      s = k === 2 ? requestHelp(s) : s;
      expect(cur(s).progress.incorrectAttempts).toBe(k);
    }
    s = submitAnswer(s, correct(s)).state;
    expect(cur(s).progress).toMatchObject({ result: 'solved', help: 2, incorrectAttempts: 3 });
    expect(stats(s)).toMatchObject({ solvedWithHints: 1, solvedIndependently: 0, workedWithSolution: 0 });
  });

  it('sperrt Antworten nach der Musterlösung; Aufgabe bleibt offen', () => {
    const s = requestHelp(requestHelp(requestHelp(start())));
    expect(() => submitAnswer(s, correct(s))).toThrow(/Musterlösung/);
    expect(cur(s).progress.result).toBe('open');
    expect(stats(s)?.workedWithSolution).toBe(0);
  });

  it('erlaubt Skip nur bei Stufe 3 und wertet die Aufgabe als mit Musterlösung bearbeitet', () => {
    let s = start();
    for (let level = 0; level < 3; level++) {
      expect(() => skipTask(s)).toThrow(/Musterlösung/);
      s = requestHelp(s);
    }
    const before = JSON.stringify(s);
    const skipped = skipTask(s);
    expect(JSON.stringify(s)).toBe(before);
    expect(cur(skipped)).toMatchObject({ index: 0, progress: { result: 'skipped', help: 3 } });
    expect(stats(skipped)).toEqual({ taskCount: 5, solvedIndependently: 0, solvedFirstAttempt: 0, solvedWithHints: 0, workedWithSolution: 1 });
  });

  it('verhindert Hilfe, Skip und Antwort für bearbeitete Aufgaben und außerhalb aktiver Missionen', () => {
    const solved = submitAnswer(start(), correct(start())).state;
    expect(() => requestHelp(solved)).toThrow();
    expect(() => skipTask(solved)).toThrow();
    const skipped = skipTask(requestHelp(requestHelp(requestHelp(start()))));
    expect(() => requestHelp(skipped)).toThrow();
    expect(() => skipTask(skipped)).toThrow();
    expect(() => submitAnswer(skipped, '1')).toThrow();
    expect(() => requestHelp(IDLE)).toThrow(/nicht zulässig/);
    expect(() => skipTask(IDLE)).toThrow(/nicht zulässig/);
  });
});

describe('Aufgabenwechsel, Abschluss und Abbruch (P2.3.1-E)', () => {
  const start = (def = TERMINAL, seed = 'e') => acceptMission(IDLE, def, generateMissionTasks(def, seed));
  const index = (s: MissionState) => (s.status === 'idle' ? -1 : s.mission.currentIndex);
  const answer = (s: MissionState) => {
    if (s.status !== 'active') throw new Error('aktiv');
    const t = s.mission.tasks[s.mission.currentIndex]!.task;
    return submitAnswer(s, t.answerType === 'single_choice' ? t.expectedChoiceId! : t.answerType === 'number' ? String(t.expected.n / t.expected.d) : t.expected.d === 1 ? String(t.expected.n) : `${t.expected.n}/${t.expected.d}`).state;
  };
  const skip = (s: MissionState) => skipTask(requestHelp(requestHelp(requestHelp(s))));

  it('wechselt nur nach solved oder skipped vorwärts und verlässt offene Aufgaben nicht', () => {
    const s0 = start();
    expect(() => nextTask(s0)).toThrow(/offene Aufgabe/);
    expect(() => nextTask(requestHelp(s0))).toThrow(/offene Aufgabe/);
    const before = JSON.stringify(s0);
    const s1 = nextTask(answer(s0));
    expect(index(s1)).toBe(1);
    expect(index(nextTask(skip(s1)))).toBe(2);
    expect(JSON.stringify(s0)).toBe(before);
    // bearbeitete Aufgaben bleiben unverändert, offene bleiben offen
    if (s1.status !== 'active') throw new Error('aktiv');
    expect(s1.mission.tasks[0]!.progress.result).toBe('solved');
    expect(s1.mission.tasks[1]!.progress.result).toBe('open');
    expect(() => nextTask(s1)).toThrow();
  });

  it('läuft ohne Zurückspringen durch alle fünf Aufgaben und schließt nach der letzten ab', () => {
    let s = start();
    const seen: number[] = [];
    for (let i = 0; i < 5; i++) {
      seen.push(index(s));
      s = nextTask(i % 2 === 0 ? answer(s) : skip(s));
    }
    expect(seen).toEqual([0, 1, 2, 3, 4]);
    expect(s.status).toBe('completed');
    const stats = missionStatistics((s as { mission: import('../../src/missions').ActiveMission }).mission);
    expect(stats).toMatchObject({ taskCount: 5, solvedIndependently: 3, solvedFirstAttempt: 3, workedWithSolution: 2 });
  });

  it('schließt auch nach fünf Musterlösungen ab; im Zustand completed sind alle Aktionen gesperrt', () => {
    let s = start(TEACHER);
    for (let i = 0; i < 5; i++) s = nextTask(skip(s));
    expect(s.status).toBe('completed');
    expect(missionStatistics((s as { mission: import('../../src/missions').ActiveMission }).mission).workedWithSolution).toBe(5);
    for (const act of [nextTask, requestHelp, skipTask, abandonMission, (x: MissionState) => submitAnswer(x, '1')]) {
      expect(() => act(s)).toThrow(/nicht zulässig/);
    }
  });

  it('verhindert vorzeitigen Abschluss', () => {
    let s = start();
    for (let i = 0; i < 4; i++) s = nextTask(answer(s));
    expect(s.status).toBe('active');
    expect(index(s)).toBe(4);
    // letzte Aufgabe richtig beantwortet: noch keine automatische Fertigstellung, erst „Weiter“
    const answered = answer(s);
    expect(answered.status).toBe('active');
    expect(nextTask(answered).status).toBe('completed');
    expect(() => nextTask(s)).toThrow(/offene Aufgabe/);
  });

  it('bricht in jedem Bearbeitungsstand ohne Nachteil ab und übernimmt nichts in eine neue Mission', () => {
    const states = [start(), requestHelp(start()), requestHelp(requestHelp(requestHelp(start()))), nextTask(answer(start())), skip(start())];
    for (const s of states) {
      expect(abandonMission(s)).toEqual(IDLE);
    }
    const again = start(TERMINAL, 'neu');
    expect(again).toEqual(acceptMission(IDLE, TERMINAL, generateMissionTasks(TERMINAL, 'neu')));
    expect(index(again)).toBe(0);
  });

  it('erlaubt nach Abschluss und Rückkehr eine neue Mission mit frischem Zustand', () => {
    let s = start(TEACHER, 'a');
    for (let i = 0; i < 5; i++) s = nextTask(skip(s));
    expect(() => acceptMission(s, TERMINAL, generateMissionTasks(TERMINAL, 'b'))).toThrow();
    s = returnToWorld(s);
    expect(s).toEqual(IDLE);
    const next = acceptMission(s, TERMINAL, generateMissionTasks(TERMINAL, 'b'));
    if (next.status !== 'active') throw new Error('aktiv');
    expect(next.mission.tasks.every((t) => t.progress.result === 'open' && t.progress.help === 0)).toBe(true);
  });
});
