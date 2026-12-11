import type { MapEntry } from '../world/maps';
import { loadWorld } from '../world/loadWorld';
import diedorfTest from './fixtures/diedorf-test.json';
import { kanaeleSpec } from './fixtures/kanaeleFixture';

/**
 * Zusätzliche Kartenwahl-Einträge, ausschließlich im instrumentierten E2E-Build (`?welt=diedorf`, `?welt=fixture-kanaele`).
 * Diedorf ist die unveränderte technische Testfixture (v1-Format); sie gehört nicht ins Produktionsbundle (ZH-R07).
 */
export const fixtureMapEntries: readonly MapEntry[] = [
  { key: 'diedorf', label: 'Diedorf (Testkarte)', load: () => loadWorld(diedorfTest) },
  { key: 'fixture-kanaele', label: 'Kanäle (Testwelt)', load: () => loadWorld(structuredClone(kanaeleSpec)) },
];
