import { createApp } from './app';
import { fixtureMapEntries } from './testing/fixtureMaps';
import { MAP_REGISTRY, resolveMapSelection } from './world/maps';

function start(): void {
  const gameRoot = document.getElementById('game');
  const hudRoot = document.getElementById('hud');
  if (!gameRoot || !hudRoot) throw new Error('Wurzelelemente #game/#hud fehlen');

  // Kartenwahl über ?welt=… (F1): unbekannte Werte führen kontrolliert zur Standardwelt mit Hinweis.
  // Synthetische Testwelten gibt es nur im instrumentierten E2E-Build (__GMA_E2E__ ist im regulären Build konstant false).
  const registry = __GMA_E2E__ ? [...MAP_REGISTRY, ...fixtureMapEntries] : MAP_REGISTRY;
  const selection = resolveMapSelection(window.location.search, registry);
  const app = createApp(gameRoot, hudRoot, selection);

  // Testschnittstelle nur im ausdrücklich instrumentierten E2E-Build. Im regulären Build ist
  // __GMA_E2E__ konstant false: der Zweig und das Modul werden vollständig entfernt (kein ?e2e-Schalter).
  if (__GMA_E2E__) {
    void import('./testing/e2eApi').then((m) => m.installE2eApi(app, () => createApp(gameRoot, hudRoot, selection)));
  }
}

start();
