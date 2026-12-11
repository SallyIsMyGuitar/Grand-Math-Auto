import { isRec } from './guards';
import { compileWorldSpec } from './spec/compile';
import { buildWorldMap, type WorldMap } from './worldMap';

/**
 * Lädt eine Karte aus Rohdaten: WorldSpec v2 (`schemaVersion` vorhanden) wird kompiliert, alles andere ist das
 * unveränderte v1-Format (Diedorf-Testfixture).
 */
export function loadWorld(raw: unknown): WorldMap {
  if (isRec(raw) && 'schemaVersion' in raw) return compileWorldSpec(raw);
  return buildWorldMap(raw);
}
