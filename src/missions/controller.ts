// Missionsangebot und Annahme (P2.3.3-A, GAME-04): einziger Besitzer des maßgeblichen MissionState.
// Unabhängig von Phaser und DOM. Dieses Modul verbindet Anbieter-ID → angebotene Rezepte, Größenwahl (MA-2),
// Seed-Vergabe und atomare Annahme.

import type { MathTask } from '../math/types';
import { DEFAULT_MISSION_SIZE, isMissionSize, missionDefinition, missionRecipes } from './definitions';
import { GEDAECHTNIS_AUFGABEN, generateMissionTasks, MissionGenerationError } from './generation';
import { evaluateMission, type MissionEvaluation } from './evaluation';
import { acceptMission, IDLE } from './state';
import type { ActiveMission, MissionDefinition, MissionId, MissionRecipe, MissionSize, MissionState } from './types';

/** Fehlermeldung für die Benutzeroberfläche (kein Stacktrace, keine interne Ursache). */
export const MISSION_START_FAILED_MESSAGE = 'Die Aufgaben konnten gerade nicht erstellt werden. Bitte versuche es noch einmal.';
export const MISSION_ALREADY_RUNNING_MESSAGE = 'Es läuft bereits eine Mission.';

/**
 * Neuer Missionsseed je Annahme: 128 Bit aus dem kryptografischen Zufall der Plattform (`crypto.getRandomValues`,
 * in Browsern und Node verfügbar), als 32 Hexzeichen. Das liegt weit unter `maxMissionSeedLength` (199) und
 * enthält weder Zeitstempel noch Teile früherer Seeds. Unabhängig von den deterministischen Generatoren.
 */
export function createMissionSeed(): string {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Angebotene Rezepte eines Anbieters in Katalogreihenfolge (nur `offered`, M-E5). */
export function findOffersForProvider(providerId: string, catalog: readonly MissionRecipe[] = missionRecipes): MissionRecipe[] {
  return catalog.filter((m) => m.providerId === providerId && m.offered);
}

/** Auswahl bei der Annahme (M-E2). Ohne Angabe: erstes Angebot des Anbieters, Standardauftrag. */
export interface MissionChoice {
  readonly recipeId?: MissionId;
  readonly size?: MissionSize;
}

/** Ereignis einer erfolgreichen Annahme (genau einmal je Annahme). `seed` dient der Nachvollziehbarkeit. */
export interface MissionAcceptedEvent {
  readonly providerId: string;
  readonly definition: MissionDefinition;
  readonly seed: string;
  readonly mission: ActiveMission;
}

/** Ereignis eines vollständigen Abschlusses (Zustand `completed`), genau einmal je Mission (SP-1). Abbrüche melden nichts. */
export interface MissionCompletedEvent {
  readonly providerId: string;
  readonly mission: ActiveMission;
  readonly evaluation: MissionEvaluation;
}

export type AcceptResult =
  | { readonly ok: true; readonly event: MissionAcceptedEvent }
  | {
      readonly ok: false;
      readonly reason: 'no_offer' | 'invalid_choice' | 'not_idle' | 'generation_failed';
      /** Deutschsprachiger Text für die Benutzeroberfläche. */
      readonly message: string;
      /** Technische Ursache für die Entwicklung (nicht anzeigen). */
      readonly detail: string;
    };

export interface MissionControllerDeps {
  readonly createSeed?: () => string;
  /** Nur für Tests austauschbar (Fehlerfälle). `zuletzt`: zuletzt gestellte Aufgaben, älteste zuerst (AM-E2). */
  readonly generate?: (definition: MissionDefinition, seed: string, zuletzt: readonly MathTask[]) => MathTask[];
  /** Rezeptkatalog; Vorgabe ist der produktive Katalog. Der E2E-Build ergänzt die Diedorf-Testmissionen. */
  readonly recipes?: readonly MissionRecipe[];
}

export class MissionController {
  private current: MissionState = IDLE;
  private readonly listeners = new Set<(event: MissionAcceptedEvent) => void>();
  private readonly changedListeners = new Set<(state: MissionState) => void>();
  private readonly completedListeners = new Set<(event: MissionCompletedEvent) => void>();
  /** Anbieter der laufenden Mission (für das Abschlussereignis). */
  private activeProviderId: string | null = null;
  /**
   * AM-E2: die zuletzt gestellten Aufgaben dieser Sitzung über Aufträge, Rätsel und Spezialmissionen hinweg, älteste zuerst.
   * Nur im Arbeitsspeicher, nicht im Spielstandscode.
   */
  private zuletzt: readonly MathTask[] = [];
  private readonly createSeed: () => string;
  private readonly generate: (definition: MissionDefinition, seed: string, zuletzt: readonly MathTask[]) => MathTask[];
  private readonly recipes: readonly MissionRecipe[];

  constructor(deps: MissionControllerDeps = {}) {
    this.recipes = deps.recipes ?? missionRecipes;
    this.createSeed = deps.createSeed ?? createMissionSeed;
    this.generate = deps.generate ?? ((d, s, zuletzt) => generateMissionTasks(d, s, undefined, zuletzt));
  }

  /** Maßgeblicher Missionszustand (einzige Wahrheitsquelle). */
  get state(): MissionState {
    return this.current;
  }

  /** Angebotene Rezepte des Anbieters (leer: reiner Charakterdialog, G9). */
  getOffers(providerId: string): MissionRecipe[] {
    return findOffersForProvider(providerId, this.recipes);
  }

  /** Erstes Angebot in der Standardgröße (Anzeige im Dialog bis zur Größenwahl in MA-4) oder null. */
  getOffer(providerId: string): MissionDefinition | null {
    const recipe = findOffersForProvider(providerId, this.recipes)[0];
    return recipe ? missionDefinition(recipe, DEFAULT_MISSION_SIZE) : null;
  }

  /** Paket B: wird nach jeder erfolgreichen Annahme genau einmal aufgerufen. Liefert die Abmeldefunktion. */
  onAccepted(listener: (event: MissionAcceptedEvent) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** SP-1: wird beim Übergang `active` → `completed` genau einmal aufgerufen. Liefert die Abmeldefunktion. */
  onCompleted(listener: (event: MissionCompletedEvent) => void): () => void {
    this.completedListeners.add(listener);
    return () => this.completedListeners.delete(listener);
  }

  /** TO-1: wird nach jeder Annahme und jedem übernommenen Zustand aufgerufen. Liefert die Abmeldefunktion. */
  onChanged(listener: (state: MissionState) => void): () => void {
    this.changedListeners.add(listener);
    return () => this.changedListeners.delete(listener);
  }

  /**
   * Ausdrückliche Annahme. Atomar und synchron: Zustand wird erst gesetzt, wenn alle Aufgaben erzeugt und von
   * `acceptMission` akzeptiert sind; bei jedem Fehler bleibt der bisherige Zustand unverändert. Weil der Zustand
   * sofort `active` ist, bewirkt eine Mehrfachbetätigung nichts (`not_idle`, kein Ereignis).
   */
  accept(providerId: string, choice: MissionChoice = {}): AcceptResult {
    const offers = findOffersForProvider(providerId, this.recipes);
    if (offers.length === 0) {
      return { ok: false, reason: 'no_offer', message: 'Hier gibt es gerade keine Mission.', detail: `Kein Angebot für Anbieter ${providerId}` };
    }
    const recipe = choice.recipeId === undefined ? offers[0] : offers.find((r) => r.id === choice.recipeId);
    const size = recipe?.fixedSize ?? choice.size ?? DEFAULT_MISSION_SIZE;
    if (recipe === undefined || !isMissionSize(size)) {
      return {
        ok: false,
        reason: 'invalid_choice',
        message: MISSION_START_FAILED_MESSAGE,
        detail: `Unzulässige Auswahl für ${providerId}: Rezept ${String(choice.recipeId)}, Größe ${String(choice.size)}`,
      };
    }
    return this.start(providerId, missionDefinition(recipe, size));
  }

  /**
   * SP-6: startet eine fertig zusammengestellte Aufgabenfolge ohne Katalog (Aufgabenschritt einer Spezialmission).
   * Gleiche Regeln wie `accept`: atomar, höchstens eine aktive Mission.
   */
  startPrepared(providerId: string, definition: MissionDefinition): AcceptResult {
    return this.start(providerId, definition);
  }

  private start(providerId: string, definition: MissionDefinition): AcceptResult {
    if (this.current.status !== 'idle') {
      return {
        ok: false,
        reason: 'not_idle',
        message: MISSION_ALREADY_RUNNING_MESSAGE,
        detail: `Annahme im Zustand „${this.current.status}“ abgelehnt`,
      };
    }
    let seed = '';
    let next: MissionState;
    try {
      // Seed-Erzeugung gehört zum Fehlerpfad: eine ausfallende Zufallsquelle darf keinen unbehandelten Fehler auslösen.
      seed = this.createSeed();
      next = acceptMission(this.current, definition, this.generate(definition, seed, this.zuletzt));
    } catch (error) {
      const detail = error instanceof MissionGenerationError ? `${error.reason}: ${error.message}` : error instanceof Error ? error.message : String(error);
      return { ok: false, reason: 'generation_failed', message: MISSION_START_FAILED_MESSAGE, detail };
    }
    if (next.status !== 'active') {
      return { ok: false, reason: 'generation_failed', message: MISSION_START_FAILED_MESSAGE, detail: 'acceptMission lieferte keinen aktiven Zustand' };
    }
    this.current = next;
    this.merken(next);
    this.activeProviderId = providerId;
    const event: MissionAcceptedEvent = { providerId, definition, seed, mission: next.mission };
    for (const listener of [...this.listeners]) listener(event);
    for (const listener of [...this.changedListeners]) listener(next);
    return { ok: true, event };
  }

  /**
   * Paket B: übernimmt jeden vom TaskOverlay gemeldeten Zustand (`onStateChange`), auch den Rückfall auf `idle`
   * nach Abbruch bzw. Rückkehr. Nur aus einem nicht-idle Zustand; Annahmen laufen ausschließlich über `accept`.
   */
  update(next: MissionState): void {
    if (this.current.status === 'idle') {
      throw new Error('Missionszustand kann im Zustand „idle“ nur über accept() geändert werden');
    }
    const completedNow = this.current.status === 'active' && next.status === 'completed';
    this.current = next;
    this.merken(next);
    for (const listener of [...this.changedListeners]) listener(next);
    if (completedNow && next.status === 'completed') {
      const event: MissionCompletedEvent = { providerId: this.activeProviderId ?? '', mission: next.mission, evaluation: evaluateMission(next.mission) };
      for (const listener of [...this.completedListeners]) listener(event);
    }
    if (next.status === 'idle') this.activeProviderId = null;
  }

  /** AM-E2: Merkt sich die sichtbare Aufgabe. Nicht gezeigte Aufgaben eines abgebrochenen Auftrags zählen nicht. */
  private merken(state: MissionState): void {
    if (state.status !== 'active') return;
    const task = state.mission.tasks[state.mission.currentIndex]!.task;
    if (this.zuletzt.at(-1) !== task) this.zuletzt = [...this.zuletzt, task].slice(-GEDAECHTNIS_AUFGABEN);
  }
}
