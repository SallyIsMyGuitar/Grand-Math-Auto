// Missionszustand (P2.3.1-A): reine Übergangsfunktionen ohne Seiteneffekte.
// Ungültige Übergänge sind Programmfehler und werfen einen Fehler; der Zustand bleibt unverändert.
//
// Übergänge: idle → active (acceptMission), active → completed (completeMission),
// active → idle (abandonMission, ohne Strafe), completed → idle (returnToWorld).

import type { MathTask } from '../math/types';
import type { ActiveMission, MissionDefinition, MissionState, TaskProgress } from './types';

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
 * Prüft, ob die übergebene Aufgabenfolge zur Definition passt (Anzahl, Familien, Stufe,
 * verschiedene Fingerprints, ggf. verschiedene Familien). Liefert die Befunde, leer = gültig.
 * Die Aufgabenerzeugung selbst ist nicht Teil dieses Moduls.
 */
export function checkTaskSequence(definition: MissionDefinition, tasks: readonly MathTask[]): string[] {
  const issues: string[] = [];
  if (tasks.length !== definition.taskCount) {
    issues.push(`erwartet ${definition.taskCount} Aufgaben, erhalten ${tasks.length}`);
  }
  for (const t of tasks) {
    if (!definition.generatorIds.includes(t.generatorId)) {
      issues.push(`Generator ${t.generatorId} gehört nicht zur Mission`);
    }
    if (t.difficulty !== definition.level) {
      issues.push(`Aufgabe ${t.generatorId} hat Stufe ${t.difficulty} statt ${definition.level}`);
    }
  }
  if (new Set(tasks.map((t) => t.fingerprint)).size !== tasks.length) {
    issues.push('identische Aufgaben (gleicher Fingerprint)');
  }
  if (definition.distinctGenerators && new Set(tasks.map((t) => t.generatorId)).size !== tasks.length) {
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
    tasks: tasks.map((task) => ({ task, progress: INITIAL_PROGRESS })),
    currentIndex: 0,
  };
  return { status: 'active', mission };
}

/** Abschluss: nur wenn alle Aufgaben gelöst oder übersprungen sind (auch mit Musterlösung). */
export function completeMission(state: MissionState): MissionState {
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
