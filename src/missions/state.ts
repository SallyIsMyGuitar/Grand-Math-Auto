// Missionszustand (P2.3.1-A): reine Übergangsfunktionen ohne Seiteneffekte.
// Ungültige Übergänge sind Programmfehler und werfen einen Fehler; der Zustand bleibt unverändert.
//
// Übergänge: idle → active (acceptMission), active → completed (completeMission),
// active → idle (abandonMission, ohne Strafe), completed → idle (returnToWorld).

import type { MathTask } from '../math/types';
import { mitRueckmeldung } from '../math/rueckmeldung';
import { validateTaskAnswer, type ValidationResult } from '../math/validation';
import { entryMatches, KERN_VARIANTE, minVernetzend } from './pool';
import type { ActiveMission, HelpLevel, MissionDefinition, MissionState, MissionStatistics, TaskProgress } from './types';

export const IDLE: MissionState = { status: 'idle' };

const INITIAL_PROGRESS: TaskProgress = {
  result: 'open',
  help: 0,
  incorrectAttempts: 0,
  needsFormAttempts: 0,
};

function transitionError(action: string, state: MissionState): Error {
  return new Error(`Missionsübergang „${action}“ im Zustand „${state.status}“ nicht zulässig`);
}

/**
 * Prüft, ob die übergebene Aufgabenfolge zur Definition passt: Anzahl, jede Aufgabe aus einem Pooleintrag des Rezepts
 * (Familie und Generatorniveau, unabhängig von der Missionsstufe, E-01), verschiedene Fingerprints, ggf. verschiedene
 * Pooleinträge. Liefert die Befunde, leer = gültig. Die Aufgabenerzeugung selbst ist nicht Teil dieses Moduls.
 */
export function checkTaskSequence(definition: MissionDefinition, tasks: readonly MathTask[]): string[] {
  const issues: string[] = [];
  if (tasks.length !== definition.taskCount) {
    issues.push(`erwartet ${definition.taskCount} Aufgaben, erhalten ${tasks.length}`);
  }
  for (const t of tasks) {
    if (!definition.pool.some((e) => e.generatorId === t.generatorId)) {
      issues.push(`Generator ${t.generatorId} gehört nicht zur Mission`);
    } else if (!definition.pool.some((e) => e.generatorId === t.generatorId && e.generatorLevel === t.difficulty)) {
      issues.push(`Aufgabe ${t.generatorId} hat Generatorniveau ${t.difficulty}, das im Rezept nicht vorgesehen ist`);
    } else if (!definition.pool.some((e) => entryMatches(e, t))) {
      issues.push(`Aufgabe ${t.generatorId} hat Variante ${t.variant}, die der Variantenfilter nicht zulässt`);
    }
  }
  // Kernaufgaben (QM-D1): jede genau einmal, in der Reihenfolge der Handlung am Ende der Folge.
  const kerne = definition.pool.filter((e) => e.kern !== undefined);
  if (!kerne.every((e, i) => tasks[tasks.length - kerne.length + i]?.variant === `${KERN_VARIANTE}${e.kern}`)) {
    issues.push('Kernaufgaben fehlen oder stehen nicht am Ende');
  }
  // Vernetzungsquote (E-01b): nur bei Rezepten mit vernetzenden Einträgen.
  if (definition.pool.some((e) => e.vernetzend === true)) {
    const n = tasks.filter((t) => definition.pool.some((e) => e.vernetzend === true && entryMatches(e, t))).length;
    if (n < minVernetzend(definition.taskCount)) {
      issues.push(`nur ${n} vernetzende Aufgaben, mindestens ${minVernetzend(definition.taskCount)} gefordert`);
    }
  }
  if (new Set(tasks.map((t) => t.fingerprint)).size !== tasks.length) {
    issues.push('identische Aufgaben (gleicher Fingerprint)');
  }
  if (definition.distinctGenerators && new Set(tasks.map((t) => `${t.generatorId}@${t.difficulty}`)).size !== tasks.length) {
    issues.push('Generatorfamilie mehrfach verwendet');
  }
  return issues;
}

/** Freiwillige Annahme vor Ort: nur aus `idle` (höchstens eine aktive Mission). */
export function acceptMission(
  state: MissionState,
  definition: MissionDefinition,
  tasks: readonly MathTask[],
): MissionState {
  if (state.status !== 'idle') {
    throw transitionError('annehmen', state);
  }
  const issues = checkTaskSequence(definition, tasks);
  if (issues.length > 0) {
    throw new Error(`Ungültige Aufgabenfolge für ${definition.id}: ${issues.join('; ')}`);
  }
  const mission: ActiveMission = {
    missionId: definition.id,
    stage: definition.stage,
    tasks: tasks.map((task) => ({ task, progress: INITIAL_PROGRESS })),
    currentIndex: 0,
    ...(definition.awardsStar === false ? { awardsStar: false as const } : {}),
    ...(definition.zweck ? { zweck: definition.zweck } : {}),
  };
  return { status: 'active', mission };
}

/** Interner Helfer von `nextTask` (einziger Abschlussweg, nicht exportiert): nur wenn alle Aufgaben gelöst oder übersprungen sind (auch mit Musterlösung). */
function completeMission(state: MissionState): MissionState {
  if (state.status !== 'active') {
    throw transitionError('abschließen', state);
  }
  if (state.mission.tasks.some((t) => t.progress.result === 'open')) {
    throw new Error('Mission kann erst nach Bearbeitung aller Aufgaben abgeschlossen werden');
  }
  return { status: 'completed', mission: state.mission };
}

/** Abbruch (nach Bestätigung in der UI): Mission wird verworfen, keine Strafe, Rückkehr in die Spielwelt. */
export function abandonMission(state: MissionState): MissionState {
  if (state.status !== 'active') {
    throw transitionError('abbrechen', state);
  }
  return IDLE;
}

/** Rückkehr in die Spielwelt nach der Abschlussübersicht. */
export function returnToWorld(state: MissionState): MissionState {
  if (state.status !== 'completed') {
    throw transitionError('zurückkehren', state);
  }
  return IDLE;
}

/**
 * Verarbeitet eine Antwort auf die aktuelle Aufgabe der aktiven Mission (keine automatische Navigation).
 * `input` ist die Texteingabe im Validatorformat bzw. die Antwort-ID (single_choice). Bewertet wird
 * ausschließlich mit den Validierungsfunktionen der Mathematik-Engine:
 * - correct → Aufgabe `solved`;
 * - incorrect → fachlicher Fehlversuch; needs_form → Formkorrektur; invalid_input → nichts gezählt (Aufgabe bleibt offen).
 * Nur für die aktuell offene Aufgabe ohne freigeschaltete Musterlösung; sonst Fehler wie bei den übrigen Übergängen
 * (u. a. bei wiederholter Übermittlung nach `correct`).
 */
export function submitAnswer(
  state: MissionState,
  input: string,
): { state: MissionState; validation: ValidationResult } {
  if (state.status !== 'active') {
    throw transitionError('antworten', state);
  }
  const { mission } = state;
  const current = mission.tasks[mission.currentIndex];
  if (current === undefined || current.progress.result !== 'open') {
    throw new Error('Antwort nur für die aktuell offene Aufgabe zulässig');
  }
  if (current.progress.help === 3) {
    throw new Error('Nach der Musterlösung sind keine Antworten mehr zulässig (nur noch „Weiter“)');
  }
  const task = current.task;
  // Nur der Text einer falschen Antwort ändert sich (E1); gezählt wird weiterhin allein nach `state`.
  const validation = mitRueckmeldung(input, task, validateTaskAnswer(input, task));

  const p = current.progress;
  const progress: TaskProgress =
    validation.state === 'correct'
      ? { ...p, result: 'solved' }
      : validation.state === 'incorrect'
        ? { ...p, incorrectAttempts: p.incorrectAttempts + 1 }
        : validation.state === 'needs_form'
          ? { ...p, needsFormAttempts: p.needsFormAttempts + 1 }
          : p;
  const tasks = mission.tasks.map((t, i) => (i === mission.currentIndex ? { ...t, progress } : t));
  return { state: { status: 'active', mission: { ...mission, tasks } }, validation };
}

/**
 * Leitet die Bearbeitungsstatistik aus dem Bearbeitungszustand ab (nichts wird gespeichert).
 * Die Kategorien selbstständig / mit Hilfe / mit Musterlösung überschneiden sich nicht;
 * `solvedFirstAttempt` ist eine Teilmenge von `solvedIndependently`. Offene und (ohne Musterlösung)
 * übersprungene Aufgaben zählen in keiner Kategorie.
 */
export function missionStatistics(mission: ActiveMission): MissionStatistics {
  let solvedIndependently = 0;
  let solvedFirstAttempt = 0;
  let solvedWithHints = 0;
  let workedWithSolution = 0;
  for (const { progress: p } of mission.tasks) {
    if (p.result === 'open') continue;
    if (p.help === 3) {
      workedWithSolution++;
    } else if (p.result === 'solved') {
      if (p.help === 0) {
        solvedIndependently++;
        if (p.incorrectAttempts === 0 && p.needsFormAttempts === 0) solvedFirstAttempt++;
      } else {
        solvedWithHints++;
      }
    }
  }
  return { taskCount: mission.tasks.length, solvedIndependently, solvedFirstAttempt, solvedWithHints, workedWithSolution };
}

/** Aktuelle Aufgabe einer aktiven Mission, sofern noch offen; sonst Fehler (Hilfe, Skip, Antworten). */
function openCurrent(state: MissionState, action: string): { mission: ActiveMission; progress: TaskProgress } {
  if (state.status !== 'active') {
    throw transitionError(action, state);
  }
  const current = state.mission.tasks[state.mission.currentIndex];
  if (current === undefined || current.progress.result !== 'open') {
    throw new Error(`„${action}“ nur für die aktuell offene Aufgabe zulässig`);
  }
  return { mission: state.mission, progress: current.progress };
}

function withProgress(mission: ActiveMission, progress: TaskProgress): MissionState {
  const tasks = mission.tasks.map((t, i) => (i === mission.currentIndex ? { ...t, progress } : t));
  return { status: 'active', mission: { ...mission, tasks } };
}

/**
 * Schaltet die nächste Hilfestufe der aktuellen Aufgabe frei (0 → 1 → 2 → 3: Hinweis 1, Hinweis 2, Musterlösung).
 * Jederzeit möglich, ohne Fehlversuch; keine Rücksetzung; über Stufe 3 hinaus Fehler. Zähler bleiben unverändert.
 * Die Inhalte stammen aus `MathTask.hint1`, `hint2` und `solution`.
 */
export function requestHelp(state: MissionState): MissionState {
  const { mission, progress } = openCurrent(state, 'Hilfe');
  if (progress.help === 3) {
    throw new Error('Höchste Hilfestufe (Musterlösung) bereits freigeschaltet');
  }
  return withProgress(mission, { ...progress, help: (progress.help + 1) as HelpLevel });
}

/**
 * Explizite Skip-Aktion („Weiter“ nach der Musterlösung): nur bei Hilfestufe 3; die Aufgabe gilt als
 * `skipped` (mit Musterlösung bearbeitet, nicht gelöst). Keine Ersatzaufgabe, keine Navigation.
 */
export function skipTask(state: MissionState): MissionState {
  const { mission, progress } = openCurrent(state, 'Überspringen');
  if (progress.help !== 3) {
    throw new Error('Überspringen ist erst nach der Musterlösung zulässig');
  }
  return withProgress(mission, { ...progress, result: 'skipped' });
}

/**
 * Explizite Weiter-Aktion: nur wenn die aktuelle Aufgabe `solved` oder `skipped` ist. Wechselt zur nächsten
 * Aufgabe (nur vorwärts); nach der letzten Aufgabe geht die Mission nach `completed`.
 */
export function nextTask(state: MissionState): MissionState {
  if (state.status !== 'active') {
    throw transitionError('weiter', state);
  }
  const { mission } = state;
  if (mission.tasks[mission.currentIndex]?.progress.result === 'open') {
    throw new Error('Eine offene Aufgabe kann nicht verlassen werden');
  }
  if (mission.currentIndex >= mission.tasks.length - 1) {
    return completeMission(state);
  }
  return { status: 'active', mission: { ...mission, currentIndex: mission.currentIndex + 1 } };
}
