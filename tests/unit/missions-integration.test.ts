// Integrationstest des Missionskerns P2.3.1-A bis E: echte Definitionen, Generatoren, Validierung und Übergänge.
import { testMissionDefinition } from '../../src/testing/fixtureMissions';
import { describe, expect, it } from 'vitest';
import { generateTask } from '../../src/math/registry';
import type { MathTask } from '../../src/math/types';
import {
  IDLE,
  MissionGenerationError,
  abandonMission,
  acceptMission,
  generateMissionTasks,
  missionStatistics,
  nextTask,
  requestHelp,
  returnToWorld,
  skipTask,
  submitAnswer,
  type ActiveMission,
  type MissionState,
} from '../../src/missions';

const TEACHER = testMissionDefinition('mission-lehrkraft-01-brueche');
const TERMINAL = testMissionDefinition('mission-terminal-01-gemischt');

function correctInput(t: MathTask): string {
  if (t.answerType === 'single_choice') return t.expectedChoiceId!;
  if (t.requiredForm === 'fraction_denominator') return `${(t.expected.n * t.targetDenominator!) / t.expected.d}/${t.targetDenominator}`;
  if (t.answerType === 'number') return String(t.expected.n / t.expected.d);
  return t.expected.d === 1 ? String(t.expected.n) : `${t.expected.n}/${t.expected.d}`;
}
const mission = (s: MissionState): ActiveMission => {
  if (s.status === 'idle') throw new Error('Mission erwartet');
  return s.mission;
};
const currentTask = (s: MissionState) => mission(s).tasks[mission(s).currentIndex]!.task;
const help = (s: MissionState, n: number): MissionState => (n === 0 ? s : help(requestHelp(s), n - 1));

describe.each([TEACHER, TERMINAL])('Missionsablauf $id', (def) => {
  const accept = (seed: string, from: MissionState = IDLE) => acceptMission(from, def, generateMissionTasks(def, seed));

  it('Weg „alles selbstständig“: Auswahl, Annahme, Lösung, Abschluss, Statistik, Rückkehr, neue Mission', () => {
    let s = accept('i1');
    for (let i = 0; i < 5; i++) {
      const r = submitAnswer(s, correctInput(currentTask(s)));
      expect(r.validation.state).toBe('correct');
      s = nextTask(r.state);
    }
    expect(s.status).toBe('completed');
    expect(missionStatistics(mission(s))).toEqual({ taskCount: 5, solvedIndependently: 5, solvedFirstAttempt: 5, solvedWithHints: 0, workedWithSolution: 0 });
    s = returnToWorld(s);
    expect(s).toEqual(IDLE);
    const next = accept('i2', s);
    expect(mission(next).tasks.map((t) => t.task.fingerprint)).not.toEqual(mission(accept('i1')).tasks.map((t) => t.task.fingerprint));
  });

  it('gemischter Weg: Fehlversuch, ungültige Eingabe, Hinweis, Musterlösung; Statistik konsistent', () => {
    let s = accept('i3');
    // 1: ungültig, dann richtig (Erstversuch bleibt)
    s = submitAnswer(s, currentTask(s).answerType === 'single_choice' ? 'x-unbekannt' : 'abc').state;
    s = nextTask(submitAnswer(s, correctInput(currentTask(s))).state);
    // 2: Hinweis 1, dann richtig
    s = nextTask(submitAnswer(help(s, 1), correctInput(currentTask(s))).state);
    // 3: Fehlversuch, dann richtig
    const t3 = currentTask(s);
    const wrong = t3.answerType === 'single_choice' ? t3.choices!.find((c) => c.id !== t3.expectedChoiceId)!.id : String(t3.expected.n + 7);
    s = submitAnswer(s, wrong).state;
    s = nextTask(submitAnswer(s, correctInput(t3)).state);
    // 4: Musterlösung, Skip; 5: Hinweis 2 + richtig
    s = nextTask(skipTask(help(s, 3)));
    s = nextTask(submitAnswer(help(s, 2), correctInput(currentTask(s))).state);
    expect(s.status).toBe('completed');
    const st = missionStatistics(mission(s));
    expect(st).toEqual({ taskCount: 5, solvedIndependently: 2, solvedFirstAttempt: 1, solvedWithHints: 2, workedWithSolution: 1 });
    expect(st.solvedIndependently + st.solvedWithHints + st.workedWithSolution).toBe(5);
  });

  it('Weg „alle übersprungen“ und vorzeitiger Abbruch', () => {
    let s = accept('i4');
    for (let i = 0; i < 5; i++) s = nextTask(skipTask(help(s, 3)));
    expect(missionStatistics(mission(s))).toMatchObject({ solvedIndependently: 0, solvedWithHints: 0, workedWithSolution: 5 });
    expect(returnToWorld(s)).toEqual(IDLE);
    const aborted = nextTask(submitAnswer(accept('i5'), correctInput(currentTask(accept('i5')))).state);
    expect(abandonMission(aborted)).toEqual(IDLE);
  });

  it('höchstens eine aktive Mission; Zustände sind JSON-serialisierbar und werden nie mutiert', () => {
    const s0 = accept('i6');
    const snapshot = JSON.stringify(s0);
    expect(() => accept('i7', s0)).toThrow();
    const s1 = requestHelp(s0);
    const s2 = submitAnswer(s1, correctInput(currentTask(s1))).state;
    nextTask(s2);
    expect(JSON.stringify(s0)).toBe(snapshot);
    for (const s of [s0, s1, s2]) expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  });

  it('erfüllt Generierungsvertrag: Stufe 1, eindeutige Fingerprints, reproduzierbar', () => {
    const a = generateMissionTasks(def, 'i8');
    expect(a.map((t) => t.fingerprint)).toEqual(generateMissionTasks(def, 'i8').map((t) => t.fingerprint));
    expect(new Set(a.map((t) => t.fingerprint)).size).toBe(5);
    expect(a.every((t) => t.difficulty === 1)).toBe(true);
    const families = new Set(a.map((t) => t.generatorId));
    expect(def === TERMINAL ? families.size : [...families].sort()).toEqual(def === TERMINAL ? 5 : ['M06-FRAC-01', 'M06-FRAC-02']);
  });

  it('startet bei fehlerhafter oder erschöpfter Generierung keine Mission', () => {
    const failing = () => {
      throw new Error('defekt');
    };
    const constant = (id: string, level: 1 | 2 | 3, seed: string) => ({ ...generateTask(id, level, seed), fingerprint: 'gleich' });
    for (const gen of [failing, constant]) {
      let state: MissionState = IDLE;
      expect(() => {
        state = acceptMission(IDLE, def, generateMissionTasks(def, 'i9', gen));
      }).toThrow(MissionGenerationError);
      expect(state).toEqual(IDLE);
    }
  });
});
