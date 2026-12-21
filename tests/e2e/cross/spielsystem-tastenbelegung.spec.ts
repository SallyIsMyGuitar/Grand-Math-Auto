// TB-E1: Tastenbelegung am Rechner – M öffnet die Karte, Eingabefelder behalten ihre Tasten, die Leertaste löst keinen
// zuletzt angeklickten HUD-Knopf aus. Fahrsteuerung (W/S/E/Leertaste): tests/e2e/chromium/game.spec.ts.
import { expect, frames, openGame, snap, test } from '../helpers';

test.describe.configure({ timeout: 120_000 });

test('M öffnet das Abenteuerbuch auf der Karte, M schließt es wieder', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await page.keyboard.press('KeyM');
  await expect(page.getByTestId('buch')).toBeVisible();
  await expect(page.getByTestId('buch-tab-karte')).toHaveAttribute('aria-selected', 'true');
  expect((await snap(page)).paused).toBe(true);
  await page.keyboard.press('KeyM');
  await expect(page.getByTestId('buch')).toBeHidden();
  await expect.poll(async () => (await snap(page)).paused).toBe(false);
  // Mit Strg/Cmd ist M ein Systemkürzel und keine Spielaktion.
  await page.keyboard.press('Control+KeyM');
  await frames(page, 3);
  await expect(page.getByTestId('buch')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Tippen in ein Eingabefeld bewegt die Figur nicht und öffnet weder Buch noch Karte', async ({ page }) => {
  const errors = await openGame(page, '', null);
  // Ein Eingabefeld außerhalb der Pause (wie ein künftiges Textfeld im HUD): Tasten gehören dem Feld.
  await page.evaluate(() => {
    const feld = document.createElement('input');
    feld.dataset['testid'] = 'test-feld';
    feld.style.cssText = 'position:fixed;left:40%;top:40%;z-index:99999';
    document.body.append(feld);
    feld.focus();
  });
  const a = await snap(page);
  await page.keyboard.type('wasdembWASD ');
  await page.keyboard.down('KeyW');
  await frames(page, 20);
  await page.keyboard.up('KeyW');
  const b = await snap(page);
  expect(b.player).toEqual(a.player);
  expect(b.input).toMatchObject({ axisX: 0, axisY: 0, action1Held: false, action2Held: false });
  expect(b.paused).toBe(false);
  await expect(page.getByTestId('buch')).toBeHidden();
  await expect(page.getByTestId('test-feld')).toHaveValue('wasdembWASD w');
  expect(errors).toEqual([]);
});

test('Leertaste nach einem Klick auf den Buchknopf öffnet das Buch nicht erneut', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await page.getByTestId('buch-button').click();
  await expect(page.getByTestId('buch')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('buch')).toBeHidden();
  await expect.poll(async () => (await snap(page)).paused).toBe(false);
  await page.keyboard.press('Space');
  await frames(page, 5);
  await expect(page.getByTestId('buch')).toBeHidden();
  expect((await snap(page)).paused).toBe(false);
  expect(errors).toEqual([]);
});

test('Im Menü bleibt die Leertaste den Schaltflächen: „Weiterspielen“ per Leertaste schließt das Menü', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await page.keyboard.press('Escape');
  await expect.poll(async () => (await snap(page)).paused).toBe(true);
  await page.getByTestId('menu-resume').focus();
  await page.keyboard.press('Space');
  await expect.poll(async () => (await snap(page)).paused).toBe(false);
  expect(errors).toEqual([]);
});
