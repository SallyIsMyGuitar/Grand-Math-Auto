// Spieltest über alle Welten (Start: `npm run test:spieltest`). Eigene Konfiguration: Die normalen Läufe und die CI kennen ihn nicht.
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';
import { AUSGABE, DIST, MINUTEN, PORT, WORKER } from './einstellungen';

const chromium = process.env['GMA_CHROMIUM_PATH'];

export default defineConfig({
  testDir: '.',
  outputDir: join(AUSGABE, 'playwright'),
  fullyParallel: true,
  workers: WORKER,
  retries: 0,
  timeout: (MINUTEN + 5) * 60_000,
  reporter: 'list',
  globalSetup: './vorbereiten.ts',
  globalTeardown: './zusammenfassen.ts',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 1180, height: 820 },
    deviceScaleFactor: 2,
    trace: 'off',
    launchOptions: { ...(chromium ? { executablePath: chromium } : {}), args: chromium ? ['--no-sandbox'] : [] },
  },
  webServer: {
    command: `npx vite build --config tests/e2e/spieltest/vite.config.ts && npx vite preview --outDir "${DIST}" --port ${PORT} --strictPort`,
    cwd: fileURLToPath(new URL('../../../', import.meta.url)),
    url: `http://localhost:${PORT}`,
    // Nie einen fremden Server verwenden: Er könnte einen Build mit Testmissionen ausliefern.
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
