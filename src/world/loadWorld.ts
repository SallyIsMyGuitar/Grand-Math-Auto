import { isRec } from './guards';
import { compileWorldSpec, type CompileOptions } from './spec/compile';
import { buildWorldMap, type WorldMap } from './worldMap';

/**
 * Lädt eine Karte aus Rohdaten: WorldSpec v2 (`schemaVersion` vorhanden) wird kompiliert, alles andere ist das
 * unveränderte v1-Format (Diedorf-Testfixture). `options` (z. B. der Charakterkatalog) gelten nur für WorldSpec v2.
 */
export function loadWorld(raw: unknown, options: CompileOptions = {}): WorldMap {
  if (isRec(raw) && 'schemaVersion' in raw) return compileWorldSpec(raw, options);
  return buildWorldMap(raw);
}
