// SP-4: Abenteuerbuch – Öffnen per Knopf und Taste B, Pause, Reiter, Unentdecktes verborgen, Schließen per Esc.
import type { Page } from '@playwright/test';
import { emptyProgress, WELT_LISTEN, type ProgressState } from '../../../src/progress';
import { expect, openGame, snap, test } from '../helpers';

type GmaWindow = { __gma: { setzeFortschritt(s: ProgressState): void } };
const setze = (page: Page, s: ProgressState): Promise<void> => page.evaluate((st) => (window as unknown as GmaWindow).__gma.setzeFortschritt(st), s);
test.describe.configure({ timeout: 120_000 });

const STAND: ProgressState = (() => {
  const s = emptyProgress();
  return {
    xp: 450,
    teachers: { ...s.teachers, 'frau-bruchmann': { found: true, stars: [true, false, false] as const, special: false } },
    places: ['ort-besonderer-hinterhof', 'ort-entdeckung-marktbrunnen'],
  };
})();

test('Buch öffnet per Knopf, pausiert, zeigt Rang und verbirgt Unentdecktes; Esc schließt', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await setze(page, STAND);

  const knopf = page.getByTestId('buch-button');
  await expect(knopf).toBeVisible();
  expect((await knopf.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await knopf.click();
  await expect(page.getByTestId('buch')).toBeVisible();
  expect((await snap(page)).paused).toBe(true);
  await expect(page.getByTestId('buch-tab-uebersicht')).toBeFocused();
  await expect(page.getByTestId('buch-rang')).toHaveText('Rang 3: Entdecker');
  await expect(page.getByTestId('buch-xp')).toHaveText('450 XP · noch 550 XP bis „Abenteurer“');
  await expect(page.getByTestId('buch-zahlen')).toContainText('Sterne: 1 von 24');

  // Reiter per Pfeiltaste: Lehrkräfte – gefundene mit Namen, ungefundene nur mit Hinweis.
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('buch-tab-lehrkraefte')).toBeFocused();
  await expect(page.getByTestId('buch-lehrkraft-frau-bruchmann')).toHaveAttribute('data-entdeckt', 'ja');
  await expect(page.getByTestId('buch-lehrkraft-frau-bruchmann')).toContainText('Frau Bruchmann');
  await expect(page.getByTestId('buch-lehrkraft-herr-winkel')).toHaveAttribute('data-entdeckt', 'nein');
  await expect(page.getByTestId('buch-lehrkraft-herr-winkel')).not.toContainText('Herr Winkel');

  await page.getByTestId('buch-tab-orte').click();
  await expect(page.getByTestId('buch-ort-ort-besonderer-hinterhof')).toHaveAttribute('data-entdeckt', 'ja');
  await expect(page.getByTestId('buch-ort-ort-besonderer-labor')).toContainText('???');

  await page.getByTestId('buch-tab-auszeichnungen').click();
  await expect(page.getByTestId('buch-raenge').locator('[data-erreicht="ja"]')).toHaveCount(3);
  await expect(page.getByTestId('buch-meister')).toHaveAttribute('data-erreicht', 'nein');

  await page.keyboard.press('Escape');
  await expect(page.getByTestId('buch')).toBeHidden();
  await expect(page.getByTestId('menu')).toBeHidden();
  expect((await snap(page)).paused).toBe(false);
  expect(errors).toEqual([]);
});

test('Taste B öffnet und schließt das Buch; im Menü wirkt B nicht', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await page.keyboard.press('KeyB');
  await expect(page.getByTestId('buch')).toBeVisible();
  await page.keyboard.press('KeyB');
  await expect(page.getByTestId('buch')).toBeHidden();
  expect((await snap(page)).paused).toBe(false);

  await page.keyboard.press('Escape');
  await expect(page.getByTestId('menu')).toBeVisible();
  await page.keyboard.press('KeyB');
  await expect(page.getByTestId('buch')).toBeHidden();
  await page.getByTestId('menu-resume').click();
  expect(errors).toEqual([]);
});

test('Meisterabzeichen (SP-8): Bedingungen im Buch, Einblendung beim Erreichen', async ({ page }) => {
  const errors = await openGame(page, '', null);
  const s = emptyProgress();
  const alle = Object.fromEntries(Object.keys(s.teachers).map((id) => [id, { found: true, stars: [true, true, true] as const, special: true }]));
  await setze(page, {
    xp: 20000,
    teachers: alle as unknown as ProgressState['teachers'],
    places: ['ort-besonderer-hinterhof', 'ort-besonderer-aussichtspunkt', 'ort-besonderer-werkstatt', 'ort-besonderer-unterirdisch', 'ort-entdeckung-marktbrunnen'],
  });
  await page.keyboard.press('KeyB');
  await page.getByTestId('buch-tab-auszeichnungen').click();
  await expect(page.getByTestId('buch-meister')).toHaveAttribute('data-erreicht', 'nein');
  await expect(page.getByTestId('buch-meister-bedingungen').locator('[data-erfuellt="nein"]')).toHaveText(['○ Besondere Orte: 4 von 5']);
  await page.keyboard.press('Escape');

  await page.evaluate(() => (window as unknown as { __gma: { entdeckeOrt(id: string): void } }).__gma.entdeckeOrt('ort-besonderer-labor'));
  await expect(page.getByTestId('einblendung-text')).toHaveText('Meisterabzeichen Zahlenheim!', { timeout: 15_000 });
  await page.keyboard.press('KeyB');
  await page.getByTestId('buch-tab-auszeichnungen').click();
  await expect(page.getByTestId('buch-meister')).toHaveAttribute('data-erreicht', 'ja');
  await expect(page.getByTestId('buch-meister-bedingungen').locator('[data-erfuellt="nein"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Meisterabzeichen der Welten 2 bis 4 und Gesamtauszeichnung (MB-1)', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await setze(page, emptyProgress());
  await page.keyboard.press('KeyB');
  await page.getByTestId('buch-tab-auszeichnungen').click();
  // Unbekannte Welten bleiben verborgen (N36).
  await expect(page.getByTestId('buch-meister-termstadt')).toHaveCount(0);
  await expect(page.getByTestId('buch-gesamt')).toHaveText('○ Gesamtauszeichnung: 0 von 4 Meisterabzeichen');
  await page.keyboard.press('Escape');

  const alle = Object.fromEntries(Object.keys(emptyProgress().teachers).map((id) => [id, { found: true, stars: [true, true, true] as const, special: true }]));
  const letzter = WELT_LISTEN.wurzelburg.specialPlaces.at(-1)!;
  await setze(page, {
    xp: 40000,
    teachers: alle as unknown as ProgressState['teachers'],
    places: Object.values(WELT_LISTEN).flatMap((w) => w.specialPlaces).filter((p) => p !== letzter),
  });
  await page.keyboard.press('KeyB');
  await page.getByTestId('buch-tab-auszeichnungen').click();
  for (const w of ['', '-termstadt', '-achsenburg']) await expect(page.getByTestId(`buch-meister${w}`)).toHaveAttribute('data-erreicht', 'ja');
  await expect(page.getByTestId('buch-meister-wurzelburg')).toHaveAttribute('data-erreicht', 'nein');
  await expect(page.getByTestId('buch-meister-wurzelburg-bedingungen').locator('[data-erfuellt="nein"]')).toHaveText(['○ Besondere Orte: 14 von 15']);
  await expect(page.getByTestId('buch-gesamt')).toHaveText('○ Gesamtauszeichnung: 3 von 4 Meisterabzeichen');
  await page.keyboard.press('Escape');

  await page.evaluate((id) => (window as unknown as { __gma: { entdeckeOrt(id: string): void } }).__gma.entdeckeOrt(id), letzter);
  await expect(page.getByTestId('einblendung-text')).toHaveText('Meisterabzeichen Wurzelburg!', { timeout: 25_000 });
  await expect(page.getByTestId('einblendung-text')).toHaveText('Gesamtauszeichnung: alle vier Meisterabzeichen!', { timeout: 15_000 });
  await page.keyboard.press('KeyB');
  await page.getByTestId('buch-tab-auszeichnungen').click();
  await expect(page.getByTestId('buch-gesamt')).toHaveAttribute('data-erreicht', 'ja');
  expect(errors).toEqual([]);
});
