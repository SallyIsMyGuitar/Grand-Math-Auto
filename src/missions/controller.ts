// Missionsangebot und Annahme (P2.3.3-A, GAME-04): einziger Besitzer des maßgeblichen MissionState.
// Unabhängig von Phaser und DOM. Der Missionskern (state.ts, generation.ts, definitions.ts) bleibt unverändert;
// dieses Modul verbindet nur Anbieter-ID → Definition, Seed-Vergabe und atomare Annahme.

import type { MathTask } from '../math/types';
import { missionDefinitions } from './definitions';
import { generateMissionTasks, MissionGenerationError } from './generation';
import { acceptMission, IDLE } from './state';
import type { ActiveMission, MissionDefinition, MissionState } from './types';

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

/** Definition des Anbieters (Zuordnung ausschließlich über `MissionDefinition.providerId`). */
export function findMissionForProvider(providerId: string): MissionDefinition | null {
  return missionDefinitions.find((m) => m.providerId === providerId) ?? null;
}

/** Ereignis einer erfolgreichen Annahme (genau einmal je Annahme). `seed` dient der Nachvollziehbarkeit. */
export interface MissionAcceptedEvent {
  readonly providerId: string;
  readonly definition: MissionDefinition;
  readonly seed: string;
  readonly mission: ActiveMission;
}

export type AcceptResult =
  | { readonly ok: true; readonly event: MissionAcceptedEvent }
  | {
      readonly ok: false;
      readonly reason: 'no_offer' | 'not_idle' | 'generation_failed';
      /** Deutschsprachiger Text für die Benutzeroberfläche. */
      readonly message: string;
      /** Technische Ursache für die Entwicklung (nicht anzeigen). */
      readonly detail: string;
    };

export interface MissionControllerDeps {
  readonly createSeed?: () => string;
  /** Nur für Tests austauschbar (Fehlerfälle). */
  readonly generate?: (definition: MissionDefinition, seed: string) => MathTask[];
}

export class MissionController {
  private current: MissionState = IDLE;
  private readonly listeners = new Set<(event: MissionAcceptedEvent) => void>();
  private readonly createSeed: () => string;
  private readonly generate: (definition: MissionDefinition, seed: string) => MathTask[];

  constructor(deps: MissionControllerDeps = {}) {
    this.createSeed = deps.createSeed ?? createMissionSeed;
    this.generate = deps.generate ?? ((d, s) => generateMissionTasks(d, s));
  }

  /** Maßgeblicher Missionszustand (einzige Wahrheitsquelle). */
  get state(): MissionState {
    return this.current;
  }

  getOffer(providerId: string): MissionDefinition | null {
    return findMissionForProvider(providerId);
  }

  /** Paket B: wird nach jeder erfolgreichen Annahme genau einmal aufgerufen. Liefert die Abmeldefunktion. */
  onAccepted(listener: (event: MissionAcceptedEvent) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Ausdrückliche Annahme. Atomar und synchron: Zustand wird erst gesetzt, wenn alle Aufgaben erzeugt und von
   * `acceptMission` akzeptiert sind; bei jedem Fehler bleibt der bisherige Zustand unverändert. Weil der Zustand
   * sofort `active` ist, bewirkt eine Mehrfachbetätigung nichts (`not_idle`, kein Ereignis).
   */
  accept(providerId: string): AcceptResult {
    const definition = findMissionForProvider(providerId);
    if (definition === null) {
      return { ok: false, reason: 'no_offer', message: 'Hier gibt es gerade keine Mission.', detail: `Kein Angebot für Anbieter ${providerId}` };
    }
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
      next = acceptMission(this.current, definition, this.generate(definition, seed));
    } catch (error) {
      const detail = error instanceof MissionGenerationError ? `${error.reason}: ${error.message}` : error instanceof Error ? error.message : String(error);
      return { ok: false, reason: 'generation_failed', message: MISSION_START_FAILED_MESSAGE, detail };
    }
    if (next.status !== 'active') {
      return { ok: false, reason: 'generation_failed', message: MISSION_START_FAILED_MESSAGE, detail: 'acceptMission lieferte keinen aktiven Zustand' };
    }
    this.current = next;
    const event: MissionAcceptedEvent = { providerId, definition, seed, mission: next.mission };
    for (const listener of [...this.listeners]) listener(event);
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
    this.current = next;
  }
}
