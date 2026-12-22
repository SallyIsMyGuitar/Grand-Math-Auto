import { defineConfig, devices, type PlaywrightTestConfig } from '@playwright/test';
import { E2E_PORT, PROD_PORT } from './tests/e2e/ports';

/**
 * Zwei getrennte Builds (siehe TESTING.md):
 *  - E2E-Build (instrumentiert, `vite build --mode e2e` → dist-e2e, Port 4174): Basis aller Spiel-Tests.
 *  - Regulärer Produktions-Build (`vite build` → dist, Port 4173): nur tests/e2e/prod.spec.ts.
 *
 * Testverzeichnisse:
 *  - cross/    browserübergreifend (Chromium + WebKit): Start, Layout, Menü, Fokus, Tastatur, Reset, Lebenszyklus.
 *  - touch/    Tippen/Layout auf Touch-Geräten, browserübergreifend (iPad-Projekte, auch WebKit).
 *  - chromium/ nur Chromium: Fahrphysik per Tastatur und CDP-Mehrfingertouch (CDPSession gibt es in WebKit nicht).
 *  - overlay/  Aufgabenoverlay (P2.3.2) über overlay-test.html des E2E-Builds, ohne Canvas-Fallback-Projekt.
 *  - dauer/    Dauertest über alle Welten (nur mit GMA_DAUER_MIN=<Minuten>, Projekt `dauertest`).
 *  - prod.spec.ts gegen den regulären Build, in allen Projekten.
 *
 * Projekte:
 *  - chromium-desktop          Chromium, reguläres Rendering (WebGL, soweit die Umgebung es bietet)
 *  - chromium-ipad-landscape   Chromium-Emulation iPad-Querformat mit Touch (kein echtes iPad!)
 *  - chromium-canvas-fallback  Chromium mit abgeschaltetem WebGL → Phaser fällt auf Canvas zurück
 *  - webkit-ipad-landscape     WebKit-Emulation (nur mit GMA_WEBKIT=1; Binärdatei muss installiert sein)
 */

// Optional: eigener Chromium-Pfad (z. B. vorinstallierter Browser in Container-Umgebungen).
const chromiumPath = process.env['GMA_CHROMIUM_PATH'];
const launch = (args: string[] = []) => ({
  ...(chromiumPath ? { executablePath: chromiumPath } : {}),
  args: [...(chromiumPath ? ['--no-sandbox'] : []), ...args],
});

const desktopTests = [/cross\/(app|desktop|providers|mission-overlay|mission-lifecycle|worlds|weltenauswahl|termstadt|welten34|zahlenheim-lehrkraefte|zahlenheim-mission|zahlenheim-verkehr|zahlenheim-leben|zahlenheim-gebaeude|zahlenheim-stil|spielsystem-[a-z-]+)\.spec\.ts/, /chromium\/game\.spec\.ts/, /prod\.spec\.ts/];
// Aufgabenoverlay (P2.3.2): Testansicht des E2E-Builds; kein Canvas-Bezug, daher nicht im Canvas-Fallback-Projekt.
const overlayTests = [/overlay\/.*\.spec\.ts/];
const touchTests = [/cross\/(app|providers|mission-overlay|mission-lifecycle|worlds|weltenauswahl|termstadt|welten34|zahlenheim-lehrkraefte|zahlenheim-mission|zahlenheim-verkehr|zahlenheim-leben|zahlenheim-gebaeude|zahlenheim-stil|spielsystem-[a-z-]+)\.spec\.ts/, /touch\/.*\.spec\.ts/, /chromium\/.*\.spec\.ts/, /prod\.spec\.ts/];
const touchEmulation = {
  ...devices['Desktop Chrome'],
  viewport: { width: 1180, height: 820 },
  hasTouch: true,
  isMobile: false,
};

const projects: PlaywrightTestConfig['projects'] = [
  { name: 'chromium-desktop', testMatch: [...desktopTests, ...overlayTests], use: { ...devices['Desktop Chrome'], launchOptions: launch() } },
  {
    name: 'chromium-ipad-landscape',
    testMatch: [...touchTests, ...overlayTests],
    use: { ...touchEmulation, launchOptions: launch() },
  },
  {
    name: 'chromium-canvas-fallback',
    testMatch: desktopTests,
    use: { ...devices['Desktop Chrome'], launchOptions: launch(['--disable-webgl', '--disable-3d-apis']) },
  },
];
if (process.env['GMA_WEBKIT'] === '1') {
  projects.push({
    name: 'webkit-ipad-landscape',
    // Nur browserübergreifende Tests – nichts, was CDP oder Chromium-Flags voraussetzt.
    testMatch: [/cross\/(app|providers|mission-overlay|mission-lifecycle|worlds|weltenauswahl|termstadt|welten34|zahlenheim-lehrkraefte|zahlenheim-mission|zahlenheim-verkehr|zahlenheim-leben|zahlenheim-gebaeude|zahlenheim-stil|spielsystem-[a-z-]+)\.spec\.ts/, /touch\/.*\.spec\.ts/, /prod\.spec\.ts/, ...overlayTests],
    use: { ...devices['iPad (gen 7) landscape'] },
  });
}
// SV-4: Dauertest nur auf ausdrückliche Anforderung (`npm run test:dauer`), nie in der CI.
if (process.env['GMA_DAUER_MIN']) {
  projects.push({ name: 'dauertest', testMatch: [/dauer\/.*\.spec\.ts/], retries: 0, use: { ...touchEmulation, launchOptions: launch() } });
}

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  // CI: ein Worker je Playwright-Job. Mit mehreren Workern auf dem Software-WebGL-Runner scheiterten 7 von 127 Tests
  // (Ursache nicht abschließend belegt, vermutlich Ressourcenkonkurrenz); jeder davon bestand einzeln. Lokal: Standardanzahl.
  workers: process.env['CI'] ? 1 : undefined,
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${E2E_PORT}`,
    trace: 'off',
  },
  webServer: [
    {
      command: `npm run build:e2e && npx vite preview --outDir dist-e2e --port ${E2E_PORT} --strictPort --bypass-lock`,
      url: `http://localhost:${E2E_PORT}`,
      reuseExistingServer: !process.env['CI'],
      timeout: 120_000,
    },
    {
      command: `npm run build && npx vite preview --outDir dist --port ${PROD_PORT} --strictPort --bypass-lock`,
      url: `http://localhost:${PROD_PORT}`,
      reuseExistingServer: !process.env['CI'],
      timeout: 120_000,
    },
  ],
  projects,
});
