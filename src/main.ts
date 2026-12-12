import { createApp } from './app';
import { installZoomGuard } from './ui/zoomGuard';
import { fixtureMapEntries } from './testing/fixtureMaps';
import { MAP_REGISTRY, selectMap } from './world/maps';

function start(): void {
  const gameRoot = document.getElementById('game');
  const hudRoot = document.getElementById('hud');
  if (!gameRoot || !hudRoot) throw new Error('Wurzelelemente #game/#hud fehlen');

  // Kartenwahl (F1, geändert 11.12.2026): Der öffentliche Build kennt keinen URL-Parameter und lädt stets die Standardwelt.
  // Nur im instrumentierten E2E-Build wählt `?welt=…` eine Welt (interne Tests; unbekannte Werte → Standardwelt mit Hinweis);
  // synthetische Testwelten gibt es ebenfalls nur dort (__GMA_E2E__ ist im regulären Build konstant false).
  const registry = __GMA_E2E__ ? [...MAP_REGISTRY, ...fixtureMapEntries] : MAP_REGISTRY;
  const selection = selectMap(window.location.search, registry, __GMA_E2E__);
  installZoomGuard(); // Issue #35: kein ungewollter Seitenzoom (Doppeltipp, Pinch) unter Safari/iPadOS
  const app = createApp(gameRoot, hudRoot, selection);

  // Testschnittstelle nur im ausdrücklich instrumentierten E2E-Build. Im regulären Build ist
  // __GMA_E2E__ konstant false: der Zweig und das Modul werden vollständig entfernt (kein ?e2e-Schalter).
  if (__GMA_E2E__) {
    void import('./testing/e2eApi').then((m) => m.installE2eApi(app, () => createApp(gameRoot, hudRoot, selection)));
  }
}

start();
