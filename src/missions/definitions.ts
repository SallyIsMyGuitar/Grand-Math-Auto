// Missionsrezepte (MA-2, docs/mathe/MISSIONEN_ZAHLENHEIM.md 2.1): wiederholbare Mathematikmissionen je Anbieter und Stufe.
// Die Größe (3, 5 oder 10 Aufgaben) wird erst bei der Annahme gewählt (`missionDefinition`).

import type { DifficultyLevel, GeneratorId } from '../math/types';
import { marktMissionRecipes } from './marktRecipes';
import { haeuserMissionRecipes, npcMissionRecipes, weltMissionRecipes } from './npcRecipes';
import { welten34MissionRecipes } from './welten34Recipes';
import { stufenMissionRecipes } from './stufenRecipes';
import { termstadtMissionRecipes } from './termstadtRecipes';
import type { MissionDefinition, MissionId, MissionRecipe, MissionSize, RecipeEntry } from './types';

/** Wählbare Missionsgrößen (GDD 6.2) in Anzeigereihenfolge. */
export const MISSION_SIZES: readonly MissionSize[] = [3, 5, 10];

/** Vorauswahl der Größe im Annahmedialog (M-E2: Standardauftrag). */
export const DEFAULT_MISSION_SIZE: MissionSize = 5;

export function isMissionSize(value: unknown): value is MissionSize {
  return value === 3 || value === 5 || value === 10;
}

/** Pooleinträge gleichen Generatorniveaus. */
export const recipeEntries = (ids: readonly GeneratorId[], generatorLevel: DifficultyLevel): RecipeEntry[] =>
  ids.map((generatorId) => ({ generatorId, generatorLevel }));

/**
 * Produktiver Rezeptkatalog. Nur Rezepte mit `offered: true` erscheinen im Dialog; alle übrigen Lehrkräfte bleiben reine
 * Charakterdialoge (G9 je Lehrkraft, M-E5). Die Diedorf-Missionen sind seit MA-4 reine Testfixture
 * (`src/testing/fixtureMissions.ts`, nur im E2E-Build); die Terminal-Mission gehört nicht mehr zum Spiel (M-E6, N20).
 */
export const missionRecipes: readonly MissionRecipe[] = [
  // Grundwissensfamilien M05-GW und M06-GW: am 22.12.2026 fachlich abgenommen und in die Aufträge aufgenommen (GK-F1).
  // Zahlenheim, Vertikalschnitt Frau Bruchmann (M-E1). Fachlich freigegeben über die Prüfvorlage (MA-5) durch den
  // Game Director am 16.12.2026 (M-F1); Beschreibung freigegeben (M-F2).
  {
    id: 'frau-bruchmann-s1',
    type: 'math_challenge',
    providerId: 'frau-bruchmann',
    topicId: 'RS-M6-LB1',
    title: 'Bruchrechnung',
    description:
      'Frau Bruchmann hat frisch geschnittene Bruchaufgaben für dich: kürzen, erweitern, addieren und subtrahieren. Dazu kommen gemischte Zahlen und Anteile.',
    stage: 1,
    pool: recipeEntries(
      [
        'M06-FRAC-01', 'M06-FRAC-02',
        'M06-GW-01', 'M06-GW-02', 'M06-GW-03', 'M06-GW-04', 'M06-FEH-01',
      ],
      1,
    ),
    distinctGenerators: false,
    offered: true,
  },
  // Aufträge der weiteren Lehrkräfte, Stufe 1 (M-E10, docs/mathe/MISSIONEN_ZAHLENHEIM.md Abschnitt 5). Titel und Beschreibung sind
  // Weitere Lehrkräfte (MB-1 bis MB-5): vom Game Director am 16.12.2026 freigeschaltet (M-F5).
  {
    id: 'herr-ziffer-s1',
    type: 'math_challenge',
    providerId: 'herr-ziffer',
    topicId: null, // mehrere Lernbereiche seit GK-F1
    title: 'Ganze Zahlen',
    description:
      'Herr Ziffer hat Rechenaufgaben mit ganzen Zahlen für dich gezählt: addieren, subtrahieren, multiplizieren, dividieren und Punkt vor Strich. Dazu kommen Potenzen, Runden, Primzahlen und mehr.',
    stage: 1,
    pool: recipeEntries(
      [
        'M05-INT-01', 'M05-INT-02', 'M05-INT-03',
        'M05-GW-01', 'M05-GW-02', 'M05-GW-03', 'M05-GW-04', 'M05-GW-05', 'M05-GW-06', 'M05-GW-07', 'M05-RUE-01',
      ],
      1,
    ),
    distinctGenerators: false,
    offered: true,
  },
  {
    id: 'frau-mass-s1',
    type: 'math_challenge',
    providerId: 'frau-mass',
    topicId: 'RS-M5-LB4',
    title: 'Größen und Maßstab',
    description:
      'Frau Maß hat alles genau vermessen: Wähle passende Einheiten, rechne Größen um, rechne mit ihnen und arbeite mit dem Maßstab. Dazu kommen Hohlmaße, Fahrzeiten und Schätzaufgaben.',
    stage: 1,
    pool: recipeEntries(
      [
        'M05-GRO-01', 'M05-GRO-02', 'M05-GRO-03', 'M05-GRO-04',
        'M05-GW-09', 'M05-GW-10', 'M05-ALT-01',
      ],
      1,
    ),
    distinctGenerators: false,
    offered: true,
  },
  {
    id: 'frau-kubik-s1',
    type: 'math_challenge',
    providerId: 'frau-kubik',
    topicId: null, // Jgst. 5 LB 5 und Jgst. 6 LB 3/4
    title: 'Flächen und Körper',
    description:
      'Frau Kubik will jeden Platz ausnutzen: Berechne Umfang, Flächeninhalt und Oberflächeninhalt von Figuren und Körpern. Dazu kommen Schrägbilder und Volumen.',
    stage: 1,
    pool: recipeEntries(
      [
        'M05-GEO-01', 'M05-GEO-02', 'M05-GEO-03', 'M06-GEO-01', 'M06-GEO-02', 'M06-GEO-03', 'M06-GEO-04', 'M06-GEO-05', 'M06-GEO-06',
        'M05-GW-08', 'M05-GW-13', 'M06-GW-12', 'M06-GW-13', 'M06-GW-14', 'M06-FEH-02',
      ],
      1,
    ),
    distinctGenerators: false,
    offered: true,
  },
  {
    id: 'herr-komma-s1',
    type: 'math_challenge',
    providerId: 'herr-komma',
    topicId: null, // mehrere Lernbereiche seit GK-F1
    title: 'Zuordnungen, Dreisatz und Prozent',
    description:
      'Herr Komma vergleicht Preise und Mengen: Erkenne direkte Proportionalität, rechne mit dem Dreisatz und bestimme einfache Prozentangaben. Dazu kommen Aufgaben mit Dezimalzahlen.',
    stage: 1,
    pool: recipeEntries(
      [
        'M06-PROP-01', 'M06-PROP-02', 'M06-PROP-03', 'M05-GRO-05',
        'M06-GW-05', 'M06-GW-06', 'M06-GW-07', 'M06-GW-08', 'M06-GW-09', 'M06-GW-10', 'M06-GW-11', 'M06-BEG-02', 'M06-ALT-01',
      ],
      1,
    ),
    distinctGenerators: false,
    offered: true,
  },
  {
    id: 'herr-unbekannt-s1',
    type: 'math_challenge',
    providerId: 'herr-unbekannt',
    topicId: 'RS-M6-LB5',
    title: 'Terme und Gleichungen',
    description:
      'Herr Unbekannt hat Rätsel mit Variablen für dich: Berechne Termwerte, finde gleichwertige Terme und löse einfache Gleichungen. Dazu kommen Wertetabellen, Lösungsmengen und Muster.',
    stage: 1,
    pool: recipeEntries(
      [
        'M06-ALG-01', 'M06-ALG-02', 'M06-ALG-03',
        'M06-GW-17', 'M06-GW-18', 'M06-GW-19', 'M06-BEG-01', 'M06-MUS-01',
      ],
      1,
    ),
    distinctGenerators: false,
    offered: true,
  },
  // Herr Winkel und Frau Zufall (ZW-1 bis ZW-3, docs/mathe/TASK_GENERATORS.md): Prüfvorlage und Dialogtext vom Game Director
  // abgenommen, freigeschaltet (ZW-F1).
  {
    id: 'frau-zufall-s1',
    type: 'math_challenge',
    providerId: 'frau-zufall',
    topicId: null, // Jgst. 5 LB 6 und LB 1
    title: 'Daten und Möglichkeiten',
    description:
      'Frau Zufall hat gewürfelt, gezählt und notiert: Lies Diagramme ab, vervollständige Vierfeldertafeln und bestimme die Anzahl von Möglichkeiten. Dazu ergänzt du Tabellen und Diagramme.',
    stage: 1,
    pool: recipeEntries(
      [
        'M05-DAT-01', 'M05-DAT-02', 'M05-DAT-03', 'M05-DAT-04', 'M05-KOM-01',
        'M05-GW-12',
      ],
      1,
    ),
    distinctGenerators: false,
    offered: true,
  },
  {
    id: 'herr-winkel-s1',
    type: 'math_challenge',
    providerId: 'herr-winkel',
    topicId: null, // Jgst. 5 LB 3 und Jgst. 6 LB 2
    title: 'Figuren, Winkel und Symmetrie',
    description:
      'Herr Winkel kann nichts Schiefes ertragen: Erkenne Linien, Lagen, Figuren und Winkel, lies Koordinaten ab, spiegle Punkte und prüfe Konstruktionen. Dazu trägst du Punkte und Spiegelbilder ein.',
    stage: 1,
    pool: recipeEntries(
      [
        'M05-FIG-01', 'M05-FIG-02', 'M05-FIG-03', 'M05-FIG-04', 'M05-WIN-01', 'M05-WIN-02', 'M05-KOS-01', 'M06-SYM-01', 'M06-SYM-02', 'M06-KON-01',
        'M05-GW-11', 'M06-GW-15', 'M06-GW-16',
      ],
      1,
    ),
    distinctGenerators: false,
    offered: true,
  },
  // Stufen 2 und 3 der Lehrkraft-Aufträge (MS-4, M-E11): nicht angeboten bis zur Abnahme (M-E5, M-E7).
  ...stufenMissionRecipes,
  // Aufgaben-NPCs der betretbaren Gebäude (GB-3, G-E1, G-E4): vorhandene Generatorfamilien, ohne Stern; freigeschaltet
  // durch den Game Director (G-F1).
  ...npcMissionRecipes,
  ...weltMissionRecipes,
  // HB-1: kleine Betriebe, Auftragstexte abgenommen (AW-F1).
  ...haeuserMissionRecipes,
  // Lehrkräfte in Achsenburg und Wurzelburg, Stufen 1 bis 3 (W34-E1).
  ...welten34MissionRecipes,
  // Marktverkäuferinnen und -verkäufer (LW-7, L-E12): freigeschaltet durch den Game Director (L-F1).
  ...marktMissionRecipes,
  // Termstadt (W2-6): abgenommen (LA-F1).
  ...termstadtMissionRecipes,
];

export function getMissionRecipe(id: MissionId, catalog: readonly MissionRecipe[] = missionRecipes): MissionRecipe {
  const recipe = catalog.find((m) => m.id === id);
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
export function getMissionDefinition(
  id: MissionId,
  size: MissionSize = DEFAULT_MISSION_SIZE,
  catalog: readonly MissionRecipe[] = missionRecipes,
): MissionDefinition {
  return missionDefinition(getMissionRecipe(id, catalog), size);
}

/** Generator-IDs eines Pools in Rezeptreihenfolge (Hilfsfunktion für Anzeige und Prüfung). */
export function poolGeneratorIds(recipe: MissionRecipe): GeneratorId[] {
  return recipe.pool.map((e) => e.generatorId);
}
