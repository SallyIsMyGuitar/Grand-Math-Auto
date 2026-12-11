import type { MapEntry } from '../world/maps';
import { loadWorld } from '../world/loadWorld';
import { kanaeleSpec } from './fixtures/kanaeleFixture';

/** Zusätzliche Kartenwahl-Einträge, ausschließlich im instrumentierten E2E-Build (`?welt=fixture-kanaele`). */
export const fixtureMapEntries: readonly MapEntry[] = [{ key: 'fixture-kanaele', load: () => loadWorld(structuredClone(kanaeleSpec)) }];
