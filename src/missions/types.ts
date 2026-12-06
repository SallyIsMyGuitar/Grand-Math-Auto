// Missionssystem (P2.3.1-A, GAME-04): Datentypen.
// Unabhängig von Phaser und DOM. Alle Daten sind reine, JSON-kompatible Objekte
// (spätere Serialisierung möglich; keine Speicherung in diesem Schritt).

import type { DifficultyLevel, GeneratorId, MathTask, TopicId } from '../math/types';

export type MissionId = string;

/**
 * Missionstyp. Zunächst ausschließlich Mathematik-Challenges; Lieferung und
 * Code knacken (GDD Abschnitt 8) werden erst bei ihrer Spezifikation ergänzt.
 */
export type MissionType = 'math_challenge';

/** Statische, datengetriebene Missionsdefinition. */
export interface MissionDefinition {
  /** Stabile, eindeutige Missions-ID. */
  readonly id: MissionId;
  readonly type: MissionType;
  /** ID des Anbieters aus der Kartendatei (`MapData.providers[].id`). */
  readonly providerId: string;
  /** Fest zugeordnetes Thema (Lehrkraft) oder null bei gemischten Aufgaben (Terminal). */
  readonly topicId: TopicId | null;
  readonly title: string;
  readonly description: string;
  /** Anzahl der Aufgaben; alle werden bei Missionsannahme erzeugt. */
  readonly taskCount: number;
  /** Schwierigkeitsstufe aller Aufgaben (zunächst ausschließlich 1). */
  readonly level: DifficultyLevel;
  /** Zulässige Generatorfamilien (stabile IDs aus `src/math/registry.ts`). */
  readonly generatorIds: readonly GeneratorId[];
  /** true: jede Aufgabe stammt aus einer anderen Generatorfamilie. */
  readonly distinctGenerators: boolean;
}

/**
 * Bearbeitungsstand der Hilfe: 0 keine Hilfe, 1 erster Hinweis, 2 zweiter Hinweis,
 * 3 Musterlösung. Die Reihenfolge ist fest; Stufen werden nicht übersprungen.
 */
export type HelpLevel = 0 | 1 | 2 | 3;

/** Ergebnis einer Aufgabe: offen, gelöst (Validierung `correct`) oder nach der Musterlösung übersprungen. */
export type TaskResult = 'open' | 'solved' | 'skipped';

/**
 * Bearbeitungszustand einer Aufgabe. Ungültige Eingaben (`invalid_input`) werden
 * nicht gezählt. Aus diesen Feldern leitet die spätere Abschlussstatistik ab:
 * - selbstständig gelöst: `solved` und `help === 0`;
 * - davon im ersten Versuch: zusätzlich `incorrectAttempts === 0` und `needsFormAttempts === 0`;
 * - mit Hilfe gelöst: `solved` und `help` 1 oder 2;
 * - mit Musterlösung bearbeitet: `help === 3` (gelöst oder übersprungen).
 */
export interface TaskProgress {
  readonly result: TaskResult;
  readonly help: HelpLevel;
  /** Fachliche Fehlversuche (Validierung `incorrect`). */
  readonly incorrectAttempts: number;
  /** Wertrichtige Eingaben in unzulässiger Form (`needs_form`): kein Fehlversuch, schließt aber den Erstversuch aus. */
  readonly needsFormAttempts: number;
}

/** Eine Aufgabe der aktiven Mission mit ihrem Bearbeitungszustand. */
export interface MissionTask {
  readonly task: MathTask;
  readonly progress: TaskProgress;
}

/** Laufende Mission. Die Aufgabenfolge ist ab der Annahme unveränderlich. */
export interface ActiveMission {
  readonly missionId: MissionId;
  readonly tasks: readonly MissionTask[];
  /** Index der aktuell bearbeiteten Aufgabe (0-basiert). */
  readonly currentIndex: number;
}

/**
 * Missionszustand (höchstens eine aktive Mission global):
 * - idle: keine Mission, Spielwelt läuft;
 * - active: Challenge läuft, Spielwelt pausiert;
 * - completed: alle Aufgaben bearbeitet, Abschlussübersicht vor der Rückkehr in die Spielwelt.
 */
export type MissionState =
  | { readonly status: 'idle' }
  | { readonly status: 'active'; readonly mission: ActiveMission }
  | { readonly status: 'completed'; readonly mission: ActiveMission };

/** Abschlussstatistik einer Mission (Berechnung folgt in einem späteren Schritt). */
export interface MissionStatistics {
  readonly taskCount: number;
  readonly solvedIndependently: number;
  /** Teilmenge von `solvedIndependently`. */
  readonly solvedFirstAttempt: number;
  readonly solvedWithHints: number;
  readonly workedWithSolution: number;
}
