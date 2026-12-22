// LW-7: Aufträge der Marktverkäuferinnen und -verkäufer (L-E11, L-E12). Vorhandene Generatorfamilien auf
// Generatorniveau 1, passend zum Stand ausgewählt; seit NS-1 werden die Aufgaben für den Stand eingekleidet. Kein Stern.
// Namen, Begrüßungen, Auftragstexte und Prüfvorlage vom Game Director abgenommen und freigeschaltet
// („Markt freischalten“, 16.12.2026, DECISIONS L-F1).

import type { GeneratorId } from '../math/types';
import type { MissionRecipe } from './types';

interface MarktAuftrag {
  readonly npc: string;
  readonly topicId: MissionRecipe['topicId'];
  readonly title: string;
  readonly description: string;
  readonly generators: readonly GeneratorId[];
  /** Szene des Stands (NS-1): Aufgaben werden für den Stand eingekleidet. */
  readonly szene: string;
}

const AUFTRAEGE: readonly MarktAuftrag[] = [
  {
    npc: 'markt-obst',
    szene: 'markt-obst',
    topicId: null,
    title: 'Kilo, Gramm und Kistenpreise',
    description: 'Frau Birne wiegt ab und kassiert: Rechne mit Größen und mit dem Dreisatz.',
    generators: ['M05-GRO-03', 'M06-PROP-02'],
  },
  {
    npc: 'markt-kaese',
    szene: 'markt-kaese',
    topicId: 'RS-M6-LB1',
    title: 'Käselaibe und Bruchteile',
    description: 'Herr Laib schneidet Käselaibe in Stücke: Kürze und erweitere Brüche, addiere und subtrahiere sie.',
    generators: ['M06-FRAC-01', 'M06-FRAC-02'],
  },
  {
    npc: 'markt-blumen',
    szene: 'markt-blumen',
    topicId: null,
    title: 'Sträuße und Bündel',
    description: 'Frau Tulpe führt die Kasse am Blumenstand: Rechne mit Einnahmen und Ausgaben und nach „Punkt vor Strich“.',
    generators: ['M05-INT-02', 'M05-INT-03'],
  },
  {
    npc: 'markt-honig',
    szene: 'markt-honig',
    topicId: 'RS-M5-LB4',
    title: 'Gläser, Gramm und Liter',
    description: 'Herr Wabe füllt Honig ab: Rechne Einheiten um und rechne mit dem Dreisatz.',
    generators: ['M05-GRO-02', 'M05-GRO-05'],
  },
  {
    npc: 'markt-gewuerze',
    szene: 'markt-gewuerze',
    topicId: 'RS-M6-LB6',
    title: 'Mischungen und Prozente',
    description: 'Frau Prise mischt Tee und Gewürze: Rechne mit dem Dreisatz und mit Prozenten.',
    generators: ['M06-PROP-02', 'M06-PROP-03'],
  },
  {
    npc: 'markt-stoffe',
    szene: 'markt-stoffe',
    topicId: 'RS-M5-LB5',
    title: 'Tischdecken und Borten',
    description: 'Herr Elle schneidet Stoffe zu: Berechne Umfang und Flächeninhalt von Rechtecken und Quadraten.',
    generators: ['M05-GEO-01', 'M05-GEO-02'],
  },
];

/** Rezept-ID eines Marktauftrags: `<npc-id>-s1`. */
export const marktRecipeId = (npcId: string): string => `${npcId}-s1`;

/** Marktaufträge der Stufe 1 (angeboten seit L-F1, ohne Stern). */
export const marktMissionRecipes: readonly MissionRecipe[] = AUFTRAEGE.map((a) => ({
  id: marktRecipeId(a.npc),
  type: 'math_challenge',
  providerId: a.npc,
  topicId: a.topicId,
  title: a.title,
  description: a.description,
  stage: 1,
  pool: a.generators.map((generatorId) => ({ generatorId, generatorLevel: 1, szene: a.szene })),
  distinctGenerators: false,
  offered: true,
  awardsStar: false,
}));
