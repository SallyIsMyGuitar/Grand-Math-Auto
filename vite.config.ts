import { defineConfig } from 'vitest/config';
import pkg from './package.json';
import { viteLadeanzeige } from './scripts/viteLadeanzeige';
import { viteRechtsseiten } from './scripts/viteRechtsseiten';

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
    plugins: [viteRechtsseiten(), viteLadeanzeige()],
    define: { __GMA_E2E__: JSON.stringify(e2e), __GMA_VERSION__: JSON.stringify(pkg.version) },
    build: {
      target: 'es2022',
      chunkSizeWarningLimit: 1500,
      outDir: e2e ? 'dist-e2e' : 'dist',
      // Testansicht des Aufgabenoverlays (P2.3.2): zusätzlicher Einstieg ausschließlich im E2E-Build.
      ...(e2e ? { rollupOptions: { input: { main: 'index.html', overlayTest: 'overlay-test.html' } } } : {}),
    },
    test: {
      include: ['tests/unit/**/*.test.ts'],
      environment: 'node',
    },
  };
});
