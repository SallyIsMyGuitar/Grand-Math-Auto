// Missionsrezepte (MA-2, MISSIONEN_ZAHLENHEIM.md 2.1): wiederholbare Mathematikmissionen je Anbieter und Stufe.
// Die Größe (3, 5 oder 10 Aufgaben) wird erst bei der Annahme gewählt (`missionDefinition`).

import type { DifficultyLevel, GeneratorId } from '../math/types';
import type { MissionDefinition, MissionId, MissionRecipe, MissionSize, RecipeEntry } from './types';

/** Wählbare Missionsgrößen (GDD 6.2) in Anzeigereihenfolge. */
export const MISSION_SIZES: readonly MissionSize[] = [3, 5, 10];

/** Vorauswahl der Größe im Annahmedialog (M-E2: Standardauftrag). */
export const DEFAULT_MISSION_SIZE: MissionSize = 5;

export function isMissionSize(value: unknown): value is MissionSize {
  return value === 3 || value === 5 || value === 10;
}

const entries = (ids: readonly GeneratorId[], generatorLevel: DifficultyLevel): RecipeEntry[] =>
  ids.map((generatorId) => ({ generatorId, generatorLevel }));

/**
 * Die 25 technisch freigegebenen Generatorfamilien (P2.2.1 bis P2.2.5). **Keine** davon ist fachlich freigegeben
 * (CURRICULUM.md, Dimension 4).
 */
const TECHNICALLY_RELEASED_GENERATOR_IDS = [
  'M05-INT-01',
  'M05-INT-02',
  'M05-INT-03',
  'M06-FRAC-01',
  'M06-FRAC-02',
  'M05-GRO-01',
  'M05-GRO-02',
  'M05-GRO-03',
  'M05-GRO-04',
  'M05-GRO-05',
  'M05-GEO-01',
  'M05-GEO-02',
  'M05-GEO-03',
  'M06-GEO-01',
  'M06-GEO-02',
  'M06-GEO-03',
  'M06-GEO-04',
  'M06-GEO-05',
  'M06-GEO-06',
  'M06-ALG-01',
  'M06-ALG-02',
  'M06-ALG-03',
  'M06-PROP-01',
  'M06-PROP-02',
  'M06-PROP-03',
] as const;

export const missionRecipes: readonly MissionRecipe[] = [
  // Diedorf-Testfixture (D24, M-E6): bleibt lauffähig, bis MA-4 sie ersetzt; danach entfällt die Terminal-Mission (N20).
  {
    id: 'mission-lehrkraft-01-brueche',
    type: 'math_challenge',
    providerId: 'lehrkraft-01',
    topicId: 'RS-M6-LB1',
    title: 'Bruchrechnung',
    description: 'Aufgaben zu Brüchen.',
    stage: 1,
    pool: entries(['M06-FRAC-01', 'M06-FRAC-02'], 1),
    distinctGenerators: false,
    offered: true,
  },
  {
    id: 'mission-terminal-01-gemischt',
    type: 'math_challenge',
    providerId: 'terminal-01',
    topicId: null,
    title: 'Gemischte Aufgaben',
    description: 'Aufgaben aus verschiedenen Themen.',
    stage: 1,
    pool: entries(TECHNICALLY_RELEASED_GENERATOR_IDS, 1),
    distinctGenerators: true,
    offered: true,
  },
  // Zahlenheim, Vertikalschnitt Frau Bruchmann (M-E1). Nicht angeboten, bis MA-4 das Angebot im Dialog einführt und der
  // Game Director das Rezept fachlich freigibt (M-E5, M-E7). Beschreibung: Entwurf, Freigabe ausstehend.
  {
    id: 'frau-bruchmann-s1',
    type: 'math_challenge',
    providerId: 'frau-bruchmann',
    topicId: 'RS-M6-LB1',
    title: 'Bruchrechnung',
    description: 'Frau Bruchmann hat frisch geschnittene Bruchaufgaben für dich: kürzen, erweitern, addieren und subtrahieren.',
    stage: 1,
    pool: entries(['M06-FRAC-01', 'M06-FRAC-02'], 1),
    distinctGenerators: false,
    offered: false,
  },
];

export function getMissionRecipe(id: MissionId): MissionRecipe {
  const recipe = missionRecipes.find((m) => m.id === id);
  if (!recipe) {
    throw new Error(`Unbekannte Mission: ${id}`);
  }
  return recipe;
}

/** Rezept mit gewählter Aufgabenzahl. */
export function missionDefinition(recipe: MissionRecipe, taskCount: number): MissionDefinition {
  return { ...recipe, taskCount };
}

/** Definition eines Rezepts in der angegebenen Größe (Vorgabe: Standardauftrag). */
export function getMissionDefinition(id: MissionId, size: MissionSize = DEFAULT_MISSION_SIZE): MissionDefinition {
  return missionDefinition(getMissionRecipe(id), size);
}

/** Generator-IDs eines Pools in Rezeptreihenfolge (Hilfsfunktion für Anzeige und Prüfung). */
export function poolGeneratorIds(recipe: MissionRecipe): GeneratorId[] {
  return recipe.pool.map((e) => e.generatorId);
}
