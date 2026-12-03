import { createApp } from './app';

function start(): void {
  const gameRoot = document.getElementById('game');
  const hudRoot = document.getElementById('hud');
  if (!gameRoot || !hudRoot) throw new Error('Wurzelelemente #game/#hud fehlen');

  const app = createApp(gameRoot, hudRoot);

  // Testschnittstelle nur im ausdrücklich instrumentierten E2E-Build. Im regulären Build ist
  // __GMA_E2E__ konstant false: der Zweig und das Modul werden vollständig entfernt (kein ?e2e-Schalter).
  if (__GMA_E2E__) {
    void import('./testing/e2eApi').then((m) => m.installE2eApi(app, () => createApp(gameRoot, hudRoot)));
  }
}

start();
