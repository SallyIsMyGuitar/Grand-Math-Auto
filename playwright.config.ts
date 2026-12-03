import { defineConfig, devices, type PlaywrightTestConfig } from '@playwright/test';

// Standard: Chromium (headless). WebKit-Projekt nur mit GMA_WEBKIT=1, da die
// WebKit-Binärdatei separat installiert werden muss. WebKit-Emulation ersetzt
// kein echtes iPad (siehe TESTING.md).
// Optional: eigener Chromium-Pfad (z. B. vorinstallierter Browser in Container-Umgebungen).
const chromiumPath = process.env['GMA_CHROMIUM_PATH'];
const launchOptions = chromiumPath ? { executablePath: chromiumPath, args: ['--no-sandbox'] } : {};

const projects: PlaywrightTestConfig['projects'] = [
  {
    name: 'chromium-desktop',
    use: { ...devices['Desktop Chrome'], launchOptions },
  },
  {
    name: 'chromium-ipad-landscape',
    use: {
      ...devices['Desktop Chrome'],
      viewport: { width: 1180, height: 820 },
      hasTouch: true,
      isMobile: false,
      launchOptions,
    },
  },
];
if (process.env['GMA_WEBKIT'] === '1') {
  projects.push({
    name: 'webkit-ipad-landscape',
    use: { ...devices['iPad (gen 7) landscape'] },
  });
}

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'off',
  },
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env['CI'],
    timeout: 120_000,
  },
  projects,
});
