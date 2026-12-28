// Ersetzt im Build des Spieltests `src/testing/fixtureMissions.ts`: Der instrumentierte Build tauscht sonst alle Spezialmissionen
// und Geschichten gegen drei Testmissionen aus und ergänzt die Diedorf-Aufträge. Hier gelten die Inhalte des ausgelieferten Spiels.
import { missionRecipes } from '../../../src/missions/definitions';
import { ALLE_SPEZIALMISSIONEN } from '../../../src/spielverdrahtung';

export const testMissionCatalog = missionRecipes;
export const testSpezialKatalog = ALLE_SPEZIALMISSIONEN;
