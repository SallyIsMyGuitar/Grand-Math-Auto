// Auswertung einer abgeschlossenen Mission nach XP und Stern (MA-3, M-E3). Reine Funktion über die vorhandenen
// Bearbeitungszustände; nichts wird gespeichert. Ein Abbruch erzeugt keine Auswertung (abgebrochene Missionen
// erreichen nie den Zustand `completed`).

import { STAR_MAX_INCORRECT, starThreshold, XP_FACTOR } from './balancing';
import type { ActiveMission, MissionTask, TaskProgress } from './types';

/** Bewertungskategorie einer bearbeiteten Aufgabe. */
export type TaskRating = 'first_attempt' | 'after_correction' | 'with_solution' | 'none';

export interface MissionEvaluation {
  readonly taskCount: number;
  /** Richtige Erstversuche: gelöst ohne Hilfe, ohne Fehl- und ohne Formversuch. */
  readonly firstAttemptCorrect: number;
  /** Für den Stern gezählte Aufgaben (`countsForStar`, SR-E1); mindestens `firstAttemptCorrect`. */
  readonly starCorrect: number;
  readonly xp: number;
  readonly starThreshold: number;
  readonly star: boolean;
  /** false: Mission ohne Stern (G-E4); `star` ist dann immer false. */
  readonly starAvailable: boolean;
}

/** Kategorie einer Aufgabe. Offene Aufgaben (nur bei unvollständigen Missionen) erhalten `none`. */
export function rateTask(p: TaskProgress): TaskRating {
  if (p.help === 3) return 'with_solution';
  if (p.result !== 'solved') return 'none';
  if (p.help === 0 && p.incorrectAttempts === 0 && p.needsFormAttempts === 0) return 'first_attempt';
  return 'after_correction';
}

/**
 * Zählt die Aufgabe für den Stern (SR-E1)? Gelöst ohne Musterlösung und mit höchstens einem Fehlversuch; Hinweise und
 * Formkorrekturen schaden nicht. Bei Auswahlaufgaben zählt nur die erste Antwort, sonst ließe sich der Stern erraten.
 */
export function countsForStar({ task, progress: p }: MissionTask): boolean {
  const erlaubt = task.answerType === 'single_choice' ? STAR_MAX_INCORRECT.auswahl : STAR_MAX_INCORRECT.eingabe;
  return p.result === 'solved' && p.help < 3 && p.incorrectAttempts <= erlaubt;
}

const XP_BY_RATING: Record<TaskRating, number> = {
  first_attempt: XP_FACTOR.firstAttempt,
  after_correction: XP_FACTOR.afterCorrection,
  with_solution: XP_FACTOR.withSolution,
  none: 0,
};

/** XP und Stern einer Mission. Grundlage für die Ergebnisübersicht; Werte nach S-E1 (balancing.ts). */
export function evaluateMission(mission: ActiveMission): MissionEvaluation {
  const ratings = mission.tasks.map((t) => rateTask(t.progress));
  const firstAttemptCorrect = ratings.filter((r) => r === 'first_attempt').length;
  const starCorrect = mission.tasks.filter(countsForStar).length;
  // SP-6: Zugangsrätsel und Schritte einer Spezialmission bringen keine Aufgaben-XP (feste Belohnung, docs/spiel/SPIELSYSTEM.md 7.3).
  const xp = mission.zweck ? 0 : ratings.reduce((sum, r) => sum + XP_BY_RATING[r] * mission.stage, 0);
  const threshold = starThreshold(mission.tasks.length);
  const starAvailable = mission.awardsStar !== false && !mission.zweck;
  return { taskCount: mission.tasks.length, firstAttemptCorrect, starCorrect, xp, starThreshold: threshold, star: starAvailable && starCorrect >= threshold, starAvailable };
}
