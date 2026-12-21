// FA-1: Figurenauswahl beim Neubeginn und im Menü, Speicherung im Spielstandscode (Version 4), Wechsel der Spielertextur.
// Chromium und WebKit, Desktop und iPad-Emulation. Im E2E-Build nur mit `?figur=an` und im glatten Stil (`?stil=glatt`).
import type { Page } from '@playwright/test';
import { emptyProgress, encodeProgress } from '../../../src/progress';
import { expect, spielerTexturen, test } from '../helpers';

test.describe.configure({ timeout: 90_000 });

const auswahl = (page: Page) => page.getByTestId('figurenauswahl');
const laeuft = (page: Page) =>
  page.waitForFunction(() => {
    const g = (window as unknown as { __gma?: { isRunning(): boolean; snapshot(): { simSteps: number } } }).__gma;
    return !!g && g.isRunning() && g.snapshot().simSteps > 0;
  });
const fortschritt = (page: Page) =>
  page.evaluate(() => (window as unknown as { __gma: { fortschritt(): import('../../../src/progress').ProgressState } }).__gma.fortschritt());

async function menue(page: Page): Promise<void> {
  await page.getByTestId('menu-button').click();
  await expect(page.getByTestId('menu')).toBeVisible();
}

test('Neubeginn: Auswahl vor dem Spiel, Wahl wirkt auf Figur und Code, Menü ändert sie', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?stil=glatt&figur=an');
  await page.getByTestId('welt-1').click();
  await expect(auswahl(page)).toBeVisible();
  await expect(page.getByTestId('fa-titel')).toHaveText('Wer bist du?');
  await expect(page.getByTestId('fa-abbrechen')).toBeHidden();
  // Standardfigur vorausgewählt.
  await expect(page.getByTestId('fa-geschlecht-0')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('fa-frisur-name')).toHaveText('Schirmmütze');
  await expect(page.getByTestId('fa-oberteil-0')).toHaveAttribute('aria-checked', 'true');
  // Touchziele mindestens 44 × 44.
  for (const id of ['fa-schuhe-7', 'fa-frisur-weiter', 'fa-geschlecht-1', 'fa-ok', 'fa-zufall']) {
    const box = (await page.getByTestId(id).boundingBox())!;
    expect(box.height, id).toBeGreaterThanOrEqual(44);
    expect(box.width, id).toBeGreaterThanOrEqual(44);
  }

  await page.getByTestId('fa-geschlecht-1').click();
  for (let i = 0; i < 6; i++) await page.getByTestId('fa-frisur-weiter').click();
  await expect(page.getByTestId('fa-frisur-name')).toHaveText('Zopf');
  await page.getByTestId('fa-frisur-zurueck').click();
  await page.getByTestId('fa-frisur-weiter').click();
  for (const id of ['fa-haut-0', 'fa-haar-4', 'fa-oberteil-5', 'fa-hose-1', 'fa-schuhe-7']) await page.getByTestId(id).click();
  await expect(page.getByTestId('fa-oberteil-5')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('fa-oberteil-0')).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByTestId('fa-vorschau')).toHaveAttribute('data-figur', '1-6-0-4-5-1-7');
  await page.getByTestId('fa-ok').click();

  await expect(auswahl(page)).toBeHidden();
  await laeuft(page);
  expect((await fortschritt(page)).figur).toEqual({ geschlecht: 1, frisur: 6, haut: 0, haar: 4, oberteil: 5, hose: 1, schuhe: 7 });
  expect(await spielerTexturen(page)).toEqual({ alle: ['gma-gl-spieler-1-6-0-4-5-1-7'], aktiv: 'gma-gl-spieler-1-6-0-4-5-1-7' });

  // Code mit eigener Figur: sieben Vierergruppen.
  await menue(page);
  await page.getByTestId('menu-save').click();
  await expect(page.getByTestId('save-code')).toHaveText(/^GMA(-[0-9A-HJKMNP-TV-Z]{4}){7}$/);

  // Menü: Figur ändern, abbrechen behält die Figur.
  await page.getByTestId('menu-figur').click();
  await expect(auswahl(page)).toBeVisible();
  await expect(page.getByTestId('fa-titel')).toHaveText('Figur ändern');
  await expect(page.getByTestId('fa-oberteil-5')).toHaveAttribute('aria-checked', 'true');
  await page.getByTestId('fa-oberteil-1').click();
  await page.getByTestId('fa-abbrechen').click();
  await expect(auswahl(page)).toBeHidden();
  await expect(page.getByTestId('menu')).toBeVisible();
  expect((await fortschritt(page)).figur?.oberteil).toBe(5);

  // Übernehmen tauscht die Textur aus; es bleibt genau eine Spielertextur.
  await page.getByTestId('menu-figur').click();
  await page.getByTestId('fa-oberteil-1').click();
  await page.getByTestId('fa-ok').click();
  await expect(auswahl(page)).toBeHidden();
  expect((await fortschritt(page)).figur?.oberteil).toBe(1);
  expect(await spielerTexturen(page)).toEqual({ alle: ['gma-gl-spieler-1-6-0-4-1-1-7'], aktiv: 'gma-gl-spieler-1-6-0-4-1-1-7' });
  await expect(page.getByTestId('menu-unsaved')).toBeVisible();

  // Escape schließt nur die Auswahl (nicht das Menü).
  await page.getByTestId('menu-figur').click();
  await page.keyboard.press('Escape');
  await expect(auswahl(page)).toBeHidden();
  await expect(page.getByTestId('menu')).toBeVisible();

  // Neuladen (Tab-Sicherung): Figur bleibt, keine erneute Auswahl.
  await page.reload();
  await page.getByTestId('welt-1').click();
  await laeuft(page);
  await expect(auswahl(page)).toBeHidden();
  expect((await spielerTexturen(page)).aktiv).toBe('gma-gl-spieler-1-6-0-4-1-1-7');
  expect(errors).toEqual([]);
});

test('Standardfigur bestätigt: kurzer Code bleibt, alte Codes laden die Standardfigur ohne Auswahl', async ({ page }) => {
  await page.goto('/?stil=glatt&figur=an');
  await page.getByTestId('welt-1').click();
  await expect(auswahl(page)).toBeVisible();
  await page.getByTestId('fa-ok').click();
  await laeuft(page);
  expect((await spielerTexturen(page)).aktiv).toBe('gma-gl-spieler-0-0-2-1-0-0-0');
  await menue(page);
  await page.getByTestId('menu-save').click();
  await expect(page.getByTestId('save-code')).toHaveText(/^GMA(-[0-9A-HJKMNP-TV-Z]{4}){5}$/);

  // Code der Version 2 aus einem neuen Tab laden: keine Auswahl, Standardfigur.
  const alt = encodeProgress({ ...emptyProgress(), xp: 250 });
  const neu = await page.context().newPage();
  await neu.goto('/?stil=glatt&figur=an');
  await neu.getByTestId('wa-laden-knopf').click();
  await neu.getByTestId('wa-laden-eingabe').fill(alt);
  await neu.getByTestId('wa-laden-ok').click();
  await expect(neu.getByTestId('wa-laden-status')).toHaveText(/Spielstand geladen/);
  await neu.getByTestId('welt-1').click();
  await laeuft(neu);
  await expect(auswahl(neu)).toBeHidden();
  expect((await spielerTexturen(neu)).aktiv).toBe('gma-gl-spieler-0-0-2-1-0-0-0');
});

test('Pixel-Stil und ohne Freigabe im Testbuild: keine Auswahl, kein Menüeintrag', async ({ page }) => {
  await page.goto('/?figur=an');
  await page.getByTestId('welt-1').click();
  await laeuft(page);
  await expect(auswahl(page)).toBeHidden();
  await menue(page);
  await expect(page.getByTestId('menu-figur')).toHaveCount(0);

  const glatt = await page.context().newPage();
  await glatt.goto('/?stil=glatt');
  await glatt.getByTestId('welt-1').click();
  await laeuft(glatt);
  await expect(auswahl(glatt)).toBeHidden();
});

test('Neu beginnen (NB-1) setzt auch die Figur zurück; danach kommt die Auswahl wieder', async ({ page }) => {
  await page.goto('/?stil=glatt&figur=an');
  await page.getByTestId('welt-1').click();
  await page.getByTestId('fa-oberteil-3').click();
  await page.getByTestId('fa-ok').click();
  await laeuft(page);
  expect((await fortschritt(page)).figur?.oberteil).toBe(3);
  await menue(page);
  await page.getByTestId('menu-neu-beginnen').click();
  await page.getByTestId('menu-neu-ja').click();
  await expect(page.getByTestId('weltenauswahl')).toBeVisible();
  await page.getByTestId('welt-1').click();
  await expect(auswahl(page)).toBeVisible();
  await expect(page.getByTestId('fa-oberteil-0')).toHaveAttribute('aria-checked', 'true');
});
