// Missionssystem (P2.3.1-A, GAME-04): Datentypen.
// Unabhängig von Phaser und DOM. Alle Daten sind reine, JSON-kompatible Objekte
// (spätere Serialisierung möglich; keine Speicherung in diesem Schritt).

import type { DifficultyLevel, GeneratorId, MathTask, TopicId } from '../math/types';

export type MissionId = string;

/**
 * Missionstyp. Zunächst ausschließlich Mathematik-Challenges; Lieferung und
 * Code knacken werden erst bei ihrer Spezifikation ergänzt.
 */
export type MissionType = 'math_challenge';

/** Didaktische Schwierigkeitsstufe einer Mission (GDD 7.2); unabhängig vom technischen Generatorniveau (E-01). */
export type MissionStage = 1 | 2 | 3;

/** Wählbare Missionsgrößen (GDD 6.2): Kurzauftrag 3, Standardauftrag 5, Großauftrag 10 Aufgaben. */
export type MissionSize = 3 | 5 | 10;

/** Eintrag im Aufgabenpool eines Rezepts: Generatorfamilie mit festem Generatorniveau (Hybridmodell E-01). */
export interface RecipeEntry {
  /** Stabile Generator-ID aus `src/math/registry.ts`. */
  readonly generatorId: GeneratorId;
  /** Technisches Generatorniveau; darf von der Missionsstufe abweichen. */
  readonly generatorLevel: DifficultyLevel;
  /**
   * Variantenfilter (E-01a, MS-1): nur Aufgaben dieser Varianten. Parameter bleiben zufällig und seedbasiert; ohne Angabe
   * bleibt das bisherige Generatorverhalten (alle Varianten).
   */
  readonly variants?: readonly string[];
  /** Alle (gefilterten) Varianten des Eintrags verbinden mehrere Verfahren (E-01b, Stufe 3; Einstufung M-E15). */
  readonly vernetzend?: true;
  /**
   * Szene (NS-1, `src/missions/szenen`): Aufgaben dieses Eintrags werden für den Ort eingekleidet (Sachtext, Einheiten,
   * passende Varianten). Ohne Angabe bleibt die Aufgabe unverändert.
   */
  readonly szene?: string;
  /**
   * QM-D1: feste Kernaufgabe einer Geschichte (`src/missions/kernaufgaben`) statt einer erzeugten Aufgabe. Sie greift die
   * Zahlen der Handlung auf, kommt in der Aufgabenfolge genau einmal und nach den erzeugten Aufgaben vor.
   */
  readonly kern?: string;
}

/**
 * Rezept einer wiederholbaren Mathematikmission (docs/mathe/MISSIONEN_ZAHLENHEIM.md 2.1): Lehrkraft bzw. Anbieter, Stufe und
 * Aufgabenpool. Die Größe ist nicht Teil des Rezepts; sie wird bei der Annahme gewählt (`MissionDefinition`).
 * Variantenfilter und Vernetzungskennzeichnung je Pooleintrag (E-01a, E-01b, MS-1).
 */
export interface MissionRecipe {
  /** Stabile, eindeutige Rezept-ID; zugleich `ActiveMission.missionId`. */
  readonly id: MissionId;
  readonly type: MissionType;
  /** Anbieter: Lehrkraft-ID (`CharacterId`, z. B. `frau-bruchmann`) oder Anbieter der Diedorf-Testfixture. */
  readonly providerId: string;
  /** Fest zugeordnetes Thema oder null bei gemischten Aufgaben (Diedorf-Terminal). */
  readonly topicId: TopicId | null;
  readonly title: string;
  readonly description: string;
  readonly stage: MissionStage;
  readonly pool: readonly RecipeEntry[];
  /** true: jede Aufgabe stammt aus einem anderen Pooleintrag (nur Diedorf-Terminal; entfällt mit MA-4). */
  readonly distinctGenerators: boolean;
  /**
   * Angebot im Dialog sichtbar (M-E5): nur für fachlich geprüfte Rezepte. Nicht angebotene Rezepte sind vollständig
   * spezifiziert und testbar, erscheinen aber bei keiner Lehrkraft.
   */
  readonly offered: boolean;
  /**
   * `false`: Auftrag ohne Stern (G-E4, Aufgaben-NPCs in Gebäuden). Sterne bleiben den Lehrkräften vorbehalten (24 Sterne,
   * Meisterabzeichen). Fehlt das Feld, gilt die Sternregel (MA-3).
   */
  readonly awardsStar?: false;
  /**
   * SP-6: Zweck außerhalb der wiederholbaren Lehrkraftaufträge. `zugang`: Zugangsrätsel eines besonderen Orts (schaltet den
   * Ort frei, +50 XP); `spezial`: Aufgabenschritt einer Spezialmission (XP erst beim Abschluss der ganzen Mission).
   * Solche Aufgaben bringen keine Aufgaben-XP und keinen Stern. Fehlt das Feld: gewöhnlicher Auftrag.
   */
  readonly zweck?: MissionZweck;
  /** SP-6: feste Aufgabenzahl (keine Größenwahl im Dialog), z. B. 3 beim Zugangsrätsel. */
  readonly fixedSize?: MissionSize;
}

/** SP-6: Zweck einer Aufgabenfolge außerhalb der Lehrkraftaufträge. */
export type MissionZweck = 'zugang' | 'spezial';

/** Rezept mit gewählter Aufgabenzahl: Grundlage der Aufgabenerzeugung und der Folgeprüfung. */
export interface MissionDefinition extends MissionRecipe {
  /** Anzahl der Aufgaben; alle werden bei Missionsannahme erzeugt. */
  readonly taskCount: number;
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
  /** Rezept-ID der Mission. Die Größe ergibt sich aus `tasks.length`. */
  readonly missionId: MissionId;
  /** Didaktische Stufe der Mission (Grundlage für Auswertung und Darstellung, MA-3). */
  readonly stage: MissionStage;
  readonly tasks: readonly MissionTask[];
  /** Index der aktuell bearbeiteten Aufgabe (0-basiert). */
  readonly currentIndex: number;
  /** `false`: Mission ohne Stern (aus dem Rezept übernommen, G-E4). Fehlt es, kann ein Stern erreicht werden. */
  readonly awardsStar?: false;
  /** SP-6: aus dem Rezept übernommen. */
  readonly zweck?: MissionZweck;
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
