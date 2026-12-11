// Regulärer Produktions-Build (ohne Instrumentierung), Port 4173. Alle Projekte, auch WebKit.
import { expect, test } from '@playwright/test';
import { PROD_PORT } from './ports';

const PROD = `http://localhost:${PROD_PORT}`;

test.describe('Regulärer Produktions-Build', () => {
  for (const query of ['', '?e2e', '?e2e=1&touch=0']) {
    test(`Start mit "${query || '(ohne Parameter)'}": Spiel läuft, window.__gma fehlt`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
      page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
      await page.goto(`${PROD}/${query}`);
      await expect(page.locator('#game canvas')).toBeVisible();
      await expect(page.getByTestId('menu-button')).toBeVisible();
      await expect(page.getByTestId('world-label')).toContainText('Diedorf (Testkarte)');
      await page.waitForTimeout(500); // Zeit, in der eine asynchron nachgeladene Testschnittstelle erscheinen würde
      expect(await page.evaluate(() => '__gma' in window)).toBe(false);
      expect(await page.evaluate(() => (window as unknown as { __gma?: unknown }).__gma)).toBeUndefined();
      expect(await page.evaluate(() => document.documentElement.dataset['gmaBuild'])).toBeUndefined();
      expect(errors).toEqual([]);
    });
  }

  test('?welt=zahlenheim startet den technischen Kartenrahmen mit Chunk-Renderer, ohne Testschnittstelle', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
    await page.goto(`${PROD}/?welt=zahlenheim`);
    await expect(page.locator('#game canvas')).toBeVisible();
    await expect(page.getByTestId('world-label')).toContainText('Zahlenheim');
    await expect(page.getByTestId('world-notice')).toHaveCount(0);
    await expect.poll(async () => (await page.locator('#game canvas').screenshot()).length, { timeout: 10_000 }).toBeGreaterThan(1500);
    expect(await page.evaluate(() => '__gma' in window)).toBe(false);
    expect(errors).toEqual([]);
  });

  test('Testwelt der Kollisionskanäle ist im Produktions-Build nicht wählbar (Rückfall mit Hinweis)', async ({ page }) => {
    await page.goto(`${PROD}/?welt=fixture-kanaele`);
    await expect(page.getByTestId('world-label')).toContainText('Diedorf (Testkarte)');
    await expect(page.getByTestId('world-notice')).toContainText('Unbekannte Welt');
  });

  test('Menü und Tastatur funktionieren ohne Testschnittstelle (Escape pausiert genau einmal)', async ({ page }) => {
    await page.goto(`${PROD}/`);
    await expect(page.getByTestId('menu-button')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu')).toBeVisible();
    await expect(page.getByTestId('menu-resume')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu')).toBeHidden();
  });

  test('ausgelieferte Dateien enthalten keine Testschnittstelle', async ({ page, request }) => {
    await page.goto(`${PROD}/`);
    const scripts = await page.evaluate(() => [...document.querySelectorAll('script[src]')].map((s) => (s as HTMLScriptElement).src));
    expect(scripts.length).toBeGreaterThan(0);
    for (const src of scripts) {
      const body = await (await request.get(src)).text();
      for (const marker of ['__gma', 'teleportPlayer', 'teleportVehicle', 'installE2eApi']) {
        expect(body.includes(marker), `${src}: ${marker}`).toBe(false);
      }
    }
  });

  test('Testansicht des Aufgabenoverlays ist im Produktions-Build nicht enthalten', async ({ page, request }) => {
    // vite preview liefert für unbekannte Pfade die Startseite aus (SPA-Fallback); entscheidend ist, dass die Testansicht fehlt.
    await page.goto(`${PROD}/overlay-test.html`);
    await expect(page.locator('#ov-form')).toHaveCount(0);
    await expect(page.locator('[data-ov="root"]')).toHaveCount(0);
    expect(await page.evaluate(() => '__gmaOverlay' in window)).toBe(false);
    const scripts = await page.evaluate(() => [...document.querySelectorAll('script[src]')].map((x) => (x as HTMLScriptElement).src));
    for (const src of scripts) {
      const body = await (await request.get(src)).text();
      for (const marker of ['__gmaOverlay', 'overlay-test', 'overlayTest', 'ov-generator', 'ov-seed', 'ov-status']) {
        expect(body.includes(marker), `${src}: ${marker}`).toBe(false);
      }
    }
  });
});
