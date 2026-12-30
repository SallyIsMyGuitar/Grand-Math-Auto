// TB-E7: Tastenbelegung am Rechner – O/M Karte, P/B Buch, I/Esc Menü, L blättert Gespräche weiter, Eingabefelder behalten ihre Tasten, die Leertaste löst keinen
// zuletzt angeklickten HUD-Knopf aus. Fahrsteuerung (W/S/L/K): tests/e2e/chromium/game.spec.ts.
import { expect, frames, openGame, snap, teleport, test } from '../helpers';

test.describe.configure({ timeout: 120_000 });

test('O und M öffnen das Abenteuerbuch auf der Karte und schließen es wieder', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await page.keyboard.press('KeyO');
  await expect(page.getByTestId('buch-tab-karte')).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('KeyO');
  await expect(page.getByTestId('buch')).toBeHidden();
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
  await page.keyboard.type('wasdemklopibWASD ');
  await page.keyboard.down('KeyW');
  await frames(page, 20);
  await page.keyboard.up('KeyW');
  const b = await snap(page);
  expect(b.player).toEqual(a.player);
  expect(b.input).toMatchObject({ axisX: 0, axisY: 0, action1Held: false, action2Held: false });
  expect(b.paused).toBe(false);
  await expect(page.getByTestId('buch')).toBeHidden();
  await expect(page.getByTestId('test-feld')).toHaveValue('wasdemklopibWASD w');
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

test('P öffnet und schließt das Buch, I das Menü; im Menü wirkt P nicht', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await page.keyboard.press('KeyP');
  await expect(page.getByTestId('buch')).toBeVisible();
  await page.keyboard.press('KeyI'); // bei offenem Buch ohne Wirkung
  await expect(page.getByTestId('buch')).toBeVisible();
  await page.keyboard.press('KeyP');
  await expect(page.getByTestId('buch')).toBeHidden();
  await page.keyboard.press('KeyI');
  await expect(page.getByTestId('menu')).toBeVisible();
  await page.keyboard.press('KeyP');
  await expect(page.getByTestId('buch')).toBeHidden();
  await page.keyboard.press('KeyI');
  await expect(page.getByTestId('menu')).toBeHidden();
  expect((await snap(page)).paused).toBe(false);
  expect(errors).toEqual([]);
});

test('L öffnet ein Gespräch und schließt es wieder, ohne es neu zu öffnen; bei einem Auftrag bleibt der Dialog offen', async ({ page }) => {
  const errors = await openGame(page, '', null);
  const dialog = page.getByTestId('dialog');
  const ansprechen = async (id: string): Promise<void> => {
    const p = (await snap(page)).providers.find((q) => q.id === id)!;
    await teleport(page, p.x, p.y + 24);
    await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
    await frames(page, 3);
    await page.keyboard.press('KeyL');
    await expect(dialog).toBeVisible();
  };
  await ansprechen('frau-bruchmann');
  await expect(page.getByTestId('dialog-accept')).toBeVisible();
  await page.keyboard.press('KeyL');
  await frames(page, 5);
  await expect(dialog).toBeVisible();
  // Ohne wählbare Schaltflächen ist es ein reines Gespräch.
  await page.evaluate(() => {
    for (const b of document.querySelectorAll<HTMLButtonElement>('[data-testid="dialog"] button')) if (b.dataset['testid'] !== 'dialog-close') b.hidden = true;
    for (const g of document.querySelectorAll<HTMLElement>('[data-testid="dialog"] [role="radiogroup"]')) g.hidden = true;
  });
  await page.waitForTimeout(600); // P2: Schutzzeit nach dem Öffnen
  await page.keyboard.press('KeyL');
  await expect(dialog).toBeHidden();
  await frames(page, 20);
  await expect(dialog).toBeHidden();
  expect(errors).toEqual([]);
});
