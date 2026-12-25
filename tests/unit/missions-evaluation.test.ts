// MA-3: Auswertung nach XP und Stern (M-E3, docs/mathe/MISSIONEN_ZAHLENHEIM.md 2.3).
import { describe, expect, it } from 'vitest';
import {
  abandonMission,
  acceptMission,
  countsForStar,
  evaluateMission,
  generateMissionTasks,
  getMissionDefinition,
  IDLE,
  missionDefinition,
  getMissionRecipe,
  nextTask,
  rateTask,
  requestHelp,
  skipTask,
  starThreshold,
  submitAnswer,
  XP_FACTOR,
  type ActiveMission,
  type MissionSize,
  type MissionStage,
  type MissionState,
  type TaskProgress,
} from '../../src/missions';
import type { MathTask } from '../../src/math/types';

const P = (over: Partial<TaskProgress>): TaskProgress => ({ result: 'solved', help: 0, incorrectAttempts: 0, needsFormAttempts: 0, ...over });
const FIRST = P({});
const AFTER_WRONG = P({ incorrectAttempts: 1 });
const SOLUTION = P({ result: 'skipped', help: 3 });

function mission(progress: readonly TaskProgress[], stage: MissionStage = 1): ActiveMission {
  const def = getMissionDefinition('frau-bruchmann-s1', progress.length as MissionSize);
  const tasks = generateMissionTasks(def, 'eval');
  return { missionId: def.id, stage, currentIndex: progress.length - 1, tasks: tasks.map((task, i) => ({ task, progress: progress[i]! })) };
}

describe('Kategorie je Aufgabe', () => {
  it('richtiger Erstversuch nur ohne Hilfe, Fehl- und Formversuch', () => {
    expect(rateTask(FIRST)).toBe('first_attempt');
    expect(rateTask(P({ incorrectAttempts: 2 }))).toBe('after_correction');
    expect(rateTask(P({ needsFormAttempts: 1 }))).toBe('after_correction');
    expect(rateTask(P({ help: 1 }))).toBe('after_correction');
    expect(rateTask(P({ help: 2 }))).toBe('after_correction');
    expect(rateTask(P({ help: 3 }))).toBe('with_solution');
    expect(rateTask(SOLUTION)).toBe('with_solution');
    expect(rateTask(P({ result: 'open' }))).toBe('none');
  });
});

describe('Sternschwellen', () => {
  it('2 von 3, 4 von 5, 8 von 10', () => {
    expect([3, 5, 10].map(starThreshold)).toEqual([2, 4, 8]);
  });
  it.each([
    [3, 2, true],
    [3, 1, false],
    [5, 4, true],
    [5, 3, false],
    [10, 8, true],
    [10, 7, false],
  ] as const)('Größe %i mit %i geschafften Aufgaben, Rest mit Musterlösung: Stern %s', (size, first, star) => {
    const progress = Array.from({ length: size }, (_, i) => (i < first ? FIRST : SOLUTION));
    const ev = evaluateMission(mission(progress));
    expect(ev.firstAttemptCorrect).toBe(first);
    expect(ev.starCorrect).toBe(first);
    expect(ev.star).toBe(star);
  });
  it('Hinweise, Formkorrektur und ein zweiter Versuch zählen, zwei Fehlversuche und Musterlösung nicht (SR-E1)', () => {
    const [t] = mission([FIRST, FIRST, FIRST]).tasks;
    const eingabe = { ...t!.task, answerType: 'fraction' as const };
    const auswahl = { ...t!.task, answerType: 'single_choice' as const };
    const zaehlt = (task: MathTask, over: Partial<TaskProgress>) => countsForStar({ task, progress: P(over) });
    for (const over of [{}, { help: 1 }, { help: 2 }, { needsFormAttempts: 3 }, { incorrectAttempts: 1 }, { help: 2, incorrectAttempts: 1 }] as const) {
      expect(zaehlt(eingabe, over), JSON.stringify(over)).toBe(true);
    }
    for (const over of [{ incorrectAttempts: 2 }, { help: 3 }, { help: 3, result: 'skipped' }, { result: 'open' }] as const) {
      expect(zaehlt(eingabe, over), JSON.stringify(over)).toBe(false);
    }
    expect(zaehlt(auswahl, {})).toBe(true);
    expect(zaehlt(auswahl, { help: 2 })).toBe(true);
    expect(zaehlt(auswahl, { incorrectAttempts: 1 })).toBe(false);
  });
});

describe('XP', () => {
  it('Stufe 1: 10 / 5 / 2 je Aufgabe', () => {
    expect(evaluateMission(mission([FIRST, AFTER_WRONG, SOLUTION])).xp).toBe(17);
    expect(evaluateMission(mission([FIRST, FIRST, FIRST, FIRST, FIRST])).xp).toBe(50);
  });
  it('skaliert mit der Missionsstufe', () => {
    expect(evaluateMission(mission([FIRST, AFTER_WRONG, SOLUTION], 2)).xp).toBe(34);
    expect(evaluateMission(mission([FIRST, AFTER_WRONG, SOLUTION], 3)).xp).toBe(3 * (XP_FACTOR.firstAttempt + XP_FACTOR.afterCorrection + XP_FACTOR.withSolution));
  });
  it('needs_form verhindert den Erstversuch, Hinweis 1 ebenso, Musterlösung gibt 2 · s', () => {
    const ev = evaluateMission(mission([P({ needsFormAttempts: 1 }), P({ help: 1 }), P({ help: 3 })]));
    expect(ev).toMatchObject({ firstAttemptCorrect: 0, starCorrect: 2, xp: 12, star: true });
  });
});

/** Korrekte Eingabe für eine Aufgabe (wie in den P2.3-Integrationstests). */
function correctInput(t: MathTask): string {
  if (t.answerType === 'single_choice') return t.expectedChoiceId!;
  if (t.requiredForm === 'fraction_denominator') return `${(t.expected.n * t.targetDenominator!) / t.expected.d}/${t.targetDenominator}`;
  if (t.answerType === 'number') return String(t.expected.n / t.expected.d);
  return t.expected.d === 1 ? String(t.expected.n) : `${t.expected.n}/${t.expected.d}`;
}

describe('Ablauf über die öffentlichen Übergänge', () => {
  const def = missionDefinition(getMissionRecipe('frau-bruchmann-s1'), 3);
  const start = (): MissionState => acceptMission(IDLE, def, generateMissionTasks(def, 'ablauf'));
  const cur = (s: MissionState) => (s.status === 'idle' ? null : s.mission.tasks[s.mission.currentIndex]!.task);

  it('ungültige Eingaben zählen nicht', () => {
    let s = start();
    for (let i = 0; i < 3; i++) {
      s = submitAnswer(s, 'abc').state;
      s = nextTask(submitAnswer(s, correctInput(cur(s)!)).state);
    }
    expect(s.status).toBe('completed');
    if (s.status !== 'completed') return;
    expect(evaluateMission(s.mission)).toMatchObject({ firstAttemptCorrect: 3, xp: 30, star: true });
  });

  it('Hinweis 1 und Musterlösung über die echten Übergänge', () => {
    let s = start();
    s = nextTask(submitAnswer(requestHelp(s), correctInput(cur(s)!)).state);
    s = nextTask(skipTask(requestHelp(requestHelp(requestHelp(s)))));
    s = nextTask(submitAnswer(s, correctInput(cur(s)!)).state);
    if (s.status !== 'completed') throw new Error('completed erwartet');
    expect(evaluateMission(s.mission)).toMatchObject({ firstAttemptCorrect: 1, starCorrect: 2, xp: 5 + 2 + 10, star: true });
  });

  it('Abbruch führt nach idle: keine Mission, keine Auswertung', () => {
    expect(abandonMission(start())).toEqual(IDLE);
  });
});
