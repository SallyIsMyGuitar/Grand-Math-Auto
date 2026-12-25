import { defineConfig } from 'vitest/config';
import { buildVersion } from './scripts/spielversion.mjs';
import { viteLadeanzeige } from './scripts/viteLadeanzeige';
import { viteRechtsseiten } from './scripts/viteRechtsseiten';
import { viteSymbole } from './scripts/viteSymbole';

// Relativer Basispfad: funktioniert lokal, im Preview und unter dem
// GitHub-Pages-Projektpfad (/Grand-Math-Auto/) ohne feste Pfadangabe.
//
// Build-Trennung: Der reguläre Build (`vite build`, Ausgabe dist/) enthält keine Testschnittstelle.
// Nur `vite build --mode e2e` (Ausgabe dist-e2e/) setzt __GMA_E2E__ und bindet src/testing/e2eApi.ts ein;
// nur dieser Build enthält zudem die Testansicht overlay-test.html (src/testing/overlayTest.ts).
export default defineConfig(({ mode }) => {
  const e2e = mode === 'e2e';
  return {
    base: './',
    plugins: [viteRechtsseiten(), viteLadeanzeige(), viteSymbole()],
    define: { __GMA_E2E__: JSON.stringify(e2e), __GMA_VERSION__: JSON.stringify(buildVersion(process.env.GMA_VERSION)) },
    build: {
      target: 'es2022',
      chunkSizeWarningLimit: 1500,
      outDir: e2e ? 'dist-e2e' : 'dist',
      rolldownOptions: {
        // Testansicht des Aufgabenoverlays (P2.3.2): zusätzlicher Einstieg ausschließlich im E2E-Build.
        ...(e2e ? { input: { main: 'index.html', overlayTest: 'overlay-test.html' } } : {}),
        // EF-2: Phaser als eigene Datei. Ihr Name ändert sich nur mit der Phaser-Version, nach einem Spielupdate bleibt sie im
        // Browser-Cache. Sie wird weiterhin vor dem Start geladen (viteLadeanzeige), nichts wird im Spiel nachgeladen.
        output: { codeSplitting: { groups: [{ name: 'phaser', test: /node_modules[\\/]phaser[\\/]/ }] } },
      },
    },
    test: {
      include: ['tests/unit/**/*.test.ts'],
      environment: 'node',
    },
  };
});
