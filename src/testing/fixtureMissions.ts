// Diedorf-Testmissionen (D24, seit MA-4 reine Testfixture): nur im instrumentierten E2E-Build und in Tests.
// Die Terminal-Mission gehört nicht mehr zum Spiel (M-E6, N20); sie bleibt hier, weil sie als einzige Mission alle
// Antworttypen (Zahl, Bruch, Auswahl) im vollständigen Spielablauf abdeckt.

import { getMissionDefinition, missionRecipes, recipeEntries } from '../missions/definitions';
import type { MissionDefinition, MissionId, MissionRecipe, MissionSize } from '../missions/types';
import type { Spezialmission } from '../missions/spezial';

/** Die 25 technisch freigegebenen Generatorfamilien (P2.2.1 bis P2.2.5); keine davon ist fachlich freigegeben. */
export const TECHNICALLY_RELEASED_GENERATOR_IDS = [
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

export const fixtureMissionRecipes: readonly MissionRecipe[] = [
  {
    id: 'mission-lehrkraft-01-brueche',
    type: 'math_challenge',
    providerId: 'lehrkraft-01',
    topicId: 'RS-M6-LB1',
    title: 'Bruchrechnung',
    description: 'Aufgaben zu Brüchen.',
    stage: 1,
    pool: /* @__PURE__ */ recipeEntries(['M06-FRAC-01', 'M06-FRAC-02'], 1),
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
    pool: /* @__PURE__ */ recipeEntries(TECHNICALLY_RELEASED_GENERATOR_IDS, 1),
    distinctGenerators: true,
    offered: true,
  },
];

/** Katalog des E2E-Builds: produktive Rezepte plus Diedorf-Testmissionen. */
export const testMissionCatalog: readonly MissionRecipe[] = /* @__PURE__ */ missionRecipes.concat(fixtureMissionRecipes);

/** Definition aus dem Testkatalog (Vorgabe: Standardauftrag). */
export function testMissionDefinition(id: MissionId, size: MissionSize = 5): MissionDefinition {
  return getMissionDefinition(id, size, testMissionCatalog);
}

/**
 * SP-6: Testspezialmission (nur E2E-Build) für Frau Bruchmann mit allen fünf Schrittarten und je einer Aufgabe in den
 * Aufgabenschritten. Kein Spielinhalt.
 */
export const TEST_SPEZIALMISSION: Spezialmission = {
  id: 'test-spezial-bruchmann',
  lehrkraft: 'frau-bruchmann',
  titel: 'Testspezialmission',
  einleitung: 'Nur im Testbuild: alle Schrittarten nacheinander.',
  abschluss: 'Testspezialmission geschafft.',
  offered: true,
  schritte: [
    { id: 'liefern', art: 'liefern', auftrag: 'Hol das Testpaket am Marktbrunnen ab.', abholen: { ort: 'ort-entdeckung-marktbrunnen' }, abholName: 'Marktbrunnen', ziel: { ort: 'ort-entdeckung-kirchturmuhr' }, zielName: 'Kirchturmuhr' },
    { id: 'suchen', art: 'suchen', auftrag: 'Such den Testschlüssel bei der alten Linde.', gegenstand: 'Testschlüssel', ziel: { x: 1790, y: 1240 }, zielName: 'Alte Linde' },
    { id: 'erkunden', art: 'erkunden', auftrag: 'Schau dir den Laboreingang an.', ziel: { ort: 'ort-mission-laboreingang' }, zielName: 'Laboreingang' },
    { id: 'raetsel', art: 'raetsel', auftrag: 'Löse das Testrätsel am Laboreingang.', ziel: { ort: 'ort-mission-laboreingang' }, zielName: 'Laboreingang', aufgaben: { pool: /* @__PURE__ */ recipeEntries(['M06-FRAC-01'], 1), anzahl: 1 } },
    { id: 'mathe', art: 'mathematik', auftrag: 'Geh zurück zu Frau Bruchmann.', ziel: { lehrkraft: true }, zielName: 'Frau Bruchmann', aufgaben: { pool: /* @__PURE__ */ recipeEntries(['M06-FRAC-02'], 1), anzahl: 1 } },
  ],
};

/**
 * SM-E1/SM-E4/SG-1: Testspezialmission (nur E2E-Build) für Herrn Ziffer mit Zielen bei Personen in Innenräumen, zweizeiligem
 * Zwischendialog, dem sonst verschlossenen Labor und einem Finale. Kein Spielinhalt.
 */
export const TEST_SPEZIAL_RAEUME: Spezialmission = {
  id: 'test-spezial-ziffer',
  lehrkraft: 'herr-ziffer',
  titel: 'Testraummission',
  einleitung: 'Nur im Testbuild: Ziele in Innenräumen.',
  abschluss: 'Testraummission geschafft.',
  offered: true,
  schritte: [
    { id: 'schule', art: 'erkunden', auftrag: 'Sprich mit dem Hausmeister in der Schule.', ziel: { npc: 'npc-schule' }, zielName: 'Schule', gespraech: [{ sprecher: 'Hausmeister Herr Besen', text: 'Testgespräch in der Schule.' }, { sprecher: 'Herr Ziffer', text: 'Zweite Zeile im Testgespräch.' }] },
    { id: 'labor', art: 'raetsel', auftrag: 'Löse das Testrätsel im Labor.', ziel: { npc: 'npc-labor' }, zielName: 'Labor', aufgaben: { pool: /* @__PURE__ */ recipeEntries(['M05-INT-01'], 1), anzahl: 1 } },
  ],
  finale: [
    { sprecher: 'Laborantin Frau Pipette', text: 'Testfinale, erste Zeile.' },
    { sprecher: 'Herr Ziffer', text: 'Testfinale, zweite Zeile.' },
  ],
};

/** GE-1: weitere Geschichte (nur E2E-Build) bei Frau Kubik; nutzt eine Kennung der Codeliste, damit sie gebucht wird. Kein Spielinhalt. */
export const TEST_GESCHICHTE: Spezialmission = {
  id: 'test-geschichte-kubik',
  lehrkraft: 'frau-kubik',
  geschichte: 'zh-torte',
  titel: 'Testgeschichte',
  einleitung: 'Nur im Testbuild: weitere Geschichte.',
  abschluss: 'Testgeschichte geschafft.',
  offered: true,
  schritte: [{ id: 'brunnen', art: 'erkunden', auftrag: 'Schau dir den Marktbrunnen an.', ziel: { ort: 'ort-entdeckung-marktbrunnen' }, zielName: 'Marktbrunnen' }],
  finale: [{ sprecher: 'Frau Kubik', text: 'Testfinale der Geschichte.' }],
};

export const testSpezialKatalog: readonly Spezialmission[] = [TEST_SPEZIALMISSION, TEST_SPEZIAL_RAEUME, TEST_GESCHICHTE];
