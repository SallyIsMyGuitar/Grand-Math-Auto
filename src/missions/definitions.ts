// Missionsdefinitionen (P2.3.1-A): die beiden bestätigten Mathematik-Challenges (DECISIONS.md D24).

import type { MissionDefinition, MissionId } from './types';

/** Die 25 freigegebenen Generatorfamilien (P2.2.1 bis P2.2.5) als ausdrückliche Liste. */
const RELEASED_GENERATOR_IDS = [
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

export const missionDefinitions: readonly MissionDefinition[] = [
  {
    id: 'mission-lehrkraft-01-brueche',
    type: 'math_challenge',
    providerId: 'lehrkraft-01',
    topicId: 'RS-M6-LB1',
    title: 'Bruchrechnung',
    description: 'Fünf Aufgaben zu Brüchen.',
    taskCount: 5,
    level: 1,
    generatorIds: ['M06-FRAC-01', 'M06-FRAC-02'],
    distinctGenerators: false,
  },
  {
    id: 'mission-terminal-01-gemischt',
    type: 'math_challenge',
    providerId: 'terminal-01',
    topicId: null,
    title: 'Gemischte Aufgaben',
    description: 'Fünf Aufgaben aus verschiedenen Themen.',
    taskCount: 5,
    level: 1,
    generatorIds: RELEASED_GENERATOR_IDS,
    distinctGenerators: true,
  },
];

export function getMissionDefinition(id: MissionId): MissionDefinition {
  const def = missionDefinitions.find((m) => m.id === id);
  if (!def) {
    throw new Error(`Unbekannte Mission: ${id}`);
  }
  return def;
}
