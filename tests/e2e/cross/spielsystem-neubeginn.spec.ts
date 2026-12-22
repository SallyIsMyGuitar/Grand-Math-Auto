// NB-1: „Neu beginnen“ im Menü – Sicherheitsabfrage mit Code, Abbrechen behält den Stand, Bestätigen löscht alles,
// führt zur Weltenauswahl und startet in Welt 1 wieder mit dem Tutorial. Chromium und WebKit, Desktop und iPad-Emulation.
import type { Page } from '@playwright/test';
import { emptyProgress, encodeProgress, type ProgressState } from '../../../src/progress';
import { expect, openGame, test, waehleWelt1 } from '../helpers';

type GmaWindow = { __gma: { fortschritt(): ProgressState; setzeFortschritt(s: ProgressState): void; entdeckeOrt(id: string): void; isRunning(): boolean } };
const fortschritt = (page: Page): Promise<ProgressState> => page.evaluate(() => (window as unknown as GmaWindow).__gma.fortschritt());
test.describe.configure({ timeout: 120_000 });

const STAND: ProgressState = (() => {
  const s = emptyProgress();
  return {
    xp: 640,
    teachers: { ...s.teachers, 'frau-bruchmann': { found: true, stars: [true, false, false] as const, special: false } },
    places: ['ort-entdeckung-marktbrunnen', 'ort-entdeckung-linde'],
  };
})();

test('Neu beginnen: Abfrage mit Code, Abbrechen behält, Bestätigen setzt alles zurück und startet das Tutorial neu', async ({ page }) => {
  const errors = await openGame(page, '?tutorial=an', null);
  await expect(page.getByTestId('tutorial')).toBeVisible();
  await page.getByTestId('tutorial-ueberspringen').click();
  await expect(page.getByTestId('tutorial')).toBeHidden();
  await page.evaluate((st) => (window as unknown as GmaWindow).__gma.setzeFortschritt(st), STAND);
  await page.evaluate(() => (window as unknown as GmaWindow).__gma.entdeckeOrt('ort-entdeckung-weiher'));
  const stand = await fortschritt(page);
  expect(stand.xp).toBe(STAND.xp + 20);

  // Menü: „Neu beginnen“ ganz unten, Abfrage zu.
  await page.getByTestId('menu-button').click();
  await expect(page.getByTestId('menu')).toBeVisible();
  const knopf = page.getByTestId('menu-neu-beginnen');
  await expect(knopf).toBeVisible();
  await expect(page.getByTestId('menu-neu-frage')).toBeHidden();
  expect((await knopf.boundingBox())!.height).toBeGreaterThanOrEqual(44);

  // Erster Tipp: Abfrage mit aktuellem Code, Warnung wegen ungesichertem Fortschritt, Fokus auf „Abbrechen“.
  await knopf.click();
  await expect(page.getByTestId('menu-neu-frage')).toBeVisible();
  await expect(knopf).toBeHidden();
  await expect(page.getByTestId('menu-neu-code')).toHaveText(encodeProgress(stand));
  await expect(page.getByTestId('menu-neu-ungesichert')).toBeVisible();
  await expect(page.getByTestId('menu-neu-abbrechen')).toBeFocused();
  for (const id of ['menu-neu-kopieren', 'menu-neu-abbrechen', 'menu-neu-ja']) {
    expect((await page.getByTestId(id).boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await page.getByTestId('menu-neu-kopieren').click();
  await expect(page.getByTestId('menu-neu-status')).not.toHaveText('');

  // Abbrechen behält alles.
  await page.getByTestId('menu-neu-abbrechen').click();
  await expect(page.getByTestId('menu-neu-frage')).toBeHidden();
  await expect(knopf).toBeFocused();
  expect(await fortschritt(page)).toEqual(stand);

  // Menü schließen und wieder öffnen: Abfrage ist wieder zu.
  await knopf.click();
  await page.getByTestId('menu-resume').click();
  await page.getByTestId('menu-button').click();
  await expect(page.getByTestId('menu-neu-frage')).toBeHidden();

  // Bestätigen: Seite lädt neu, Weltenauswahl, keine Tab-Sicherung mehr.
  await knopf.click();
  await page.getByTestId('menu-neu-ja').click();
  await expect(page.getByTestId('weltenauswahl')).toBeVisible();
  expect(await page.evaluate(() => ['gma.sitzung', 'gma.sitzung.gesichert', 'gma.tutorial', 'gma.tutorial.hinweise', 'gma.tutorial.buch'].map((k) => sessionStorage.getItem(k)))).toEqual([null, null, null, null, null]);

  // Welt 1: leerer Fortschritt (nur der Startort wird beim Betreten entdeckt), Tutorial startet bei Schritt 1.
  await waehleWelt1(page);
  await page.waitForFunction(() => (window as unknown as GmaWindow).__gma?.isRunning());
  await expect(page.getByTestId('tutorial')).toBeVisible();
  await expect(page.getByTestId('tutorial')).toHaveAttribute('data-schritt', 'ankommen');
  const neu = await fortschritt(page);
  expect(neu.teachers).toEqual(emptyProgress().teachers);
  expect(neu.xp).toBeLessThanOrEqual(20);
  expect(neu.places.filter((p) => p !== 'ort-entdeckung-marktbrunnen')).toEqual([]);
  expect(errors.filter((e) => !e.includes('clipboard'))).toEqual([]);
});
