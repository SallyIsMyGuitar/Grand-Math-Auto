// Regulärer Produktions-Build (ohne Instrumentierung), Port 4173. Alle Projekte, auch WebKit.
import { expect, test } from '@playwright/test';
import { RECHTSSEITEN, SEITEN } from '../../src/rechtliches/links';
import { LIZENZTEXTE } from '../../src/rechtliches/seiten';
import { PROD_PORT } from './ports';

/** GRAFIK-06: Spielstart über den Startbildschirm (Welt 1). */
async function welt1(page: import('@playwright/test').Page): Promise<void> {
  await expect(page.getByTestId('weltenauswahl')).toBeVisible();
  await page.getByTestId('welt-1').click();
  // FA-E4: Ein neues Spiel beginnt im regulären Build mit der Figurenauswahl (Standardfigur vorausgewählt).
  await expect(page.getByTestId('figurenauswahl')).toBeVisible();
  await page.getByTestId('fa-ok').click();
  await expect(page.getByTestId('figurenauswahl')).toBeHidden();
  await expect(page.getByTestId('weltenauswahl')).toBeHidden();
}

const PROD = `http://localhost:${PROD_PORT}`;

test.describe('Regulärer Produktions-Build', () => {
  for (const query of ['', '?e2e', '?e2e=1&touch=0']) {
    test(`Start mit "${query || '(ohne Parameter)'}": Spiel läuft, window.__gma fehlt`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
      page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
      await page.goto(`${PROD}/${query}`);
      await welt1(page);
      await expect(page.locator('#game canvas')).toBeVisible();
      await expect(page.getByTestId('menu-button')).toBeVisible();
      await expect(page.getByTestId('world-label')).toContainText('Zahlenheim');
      await page.waitForTimeout(500); // Zeit, in der eine asynchron nachgeladene Testschnittstelle erscheinen würde
      expect(await page.evaluate(() => '__gma' in window)).toBe(false);
      expect(await page.evaluate(() => (window as unknown as { __gma?: unknown }).__gma)).toBeUndefined();
      expect(await page.evaluate(() => document.documentElement.dataset['gmaBuild'])).toBeUndefined();
      expect(errors).toEqual([]);
    });
  }

  for (const query of ['?welt=diedorf', '?welt=fixture-kanaele', '?welt=gibtsnicht', '?welt=']) {
    test(`Kein URL-Parameter zur Kartenauswahl: "${query}" lädt unverändert die Standardwelt ohne Hinweis`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
      page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
      await page.goto(`${PROD}/${query}`);
      await welt1(page);
      await expect(page.locator('#game canvas')).toBeVisible();
      await expect(page.getByTestId('world-label')).toContainText('Zahlenheim'); // Standardwelt (F1)
      await expect(page.getByTestId('world-notice')).toHaveCount(0);
      expect(errors).toEqual([]);
    });
  }

  test('RT-1: Datenschutz- und Lizenzseite sind erreichbar, alle Lizenztexte laden', async ({ page, context }) => {
    await page.goto(`${PROD}/`);
    await expect(page.getByTestId('wa-rechtslinks').getByRole('link')).toHaveText(SEITEN.map((s) => RECHTSSEITEN[s]));
    const [tab] = await Promise.all([context.waitForEvent('page'), page.getByTestId('wa-lizenzen').click()]);
    await expect(tab.getByRole('heading', { level: 1 })).toHaveText('Lizenzen');
    await tab.goto(`${PROD}/datenschutz.html`);
    await expect(tab.getByRole('heading', { level: 1 })).toHaveText('Datenschutz');
    for (const datei of Object.values(LIZENZTEXTE)) {
      const antwort = await page.request.get(`${PROD}/${datei}`);
      expect(await antwort.text(), datei).toMatch(/Copyright/);
    }
    await tab.close();
    await welt1(page);
    await expect(page.getByTestId('menu-button')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu-lizenzen')).toBeVisible();
  });

  test('Menü und Tastatur funktionieren ohne Testschnittstelle (Escape pausiert genau einmal)', async ({ page }) => {
    await page.goto(`${PROD}/`);
    await welt1(page);
    await expect(page.getByTestId('menu-button')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu')).toBeVisible();
    await expect(page.getByTestId('menu-resume')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu')).toBeHidden();
  });

  test('ausgelieferte Dateien enthalten keine Testschnittstelle', async ({ page, request }) => {
    await page.goto(`${PROD}/`);
    await welt1(page);
    const scripts = await page.evaluate(() => [...document.querySelectorAll('script[src]')].map((s) => (s as HTMLScriptElement).src));
    expect(scripts.length).toBeGreaterThan(0);
    for (const src of scripts) {
      const body = await (await request.get(src)).text();
      for (const marker of ['__gma', 'teleportPlayer', 'teleportVehicle', 'installE2eApi', 'Diedorf', 'diedorf', 'fixture-kanaele']) {
        expect(body.includes(marker), `${src}: ${marker}`).toBe(false);
      }
    }
  });

  test('Testansicht des Aufgabenoverlays ist im Produktions-Build nicht enthalten', async ({ page, request }) => {
    // vite preview liefert für unbekannte Pfade die Startseite aus (SPA-Fallback); entscheidend ist, dass die Testansicht fehlt.
    await page.goto(`${PROD}/overlay-test.html`);
    await expect(page.getByTestId('weltenauswahl')).toBeVisible(); // LB-1: erst dann stehen die Skripte im Dokument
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
