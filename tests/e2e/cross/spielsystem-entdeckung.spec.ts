// SP-3: Orte werden beim Hinkommen entdeckt, Einblendungen erscheinen ohne Pause und warten während eines Overlays.
import type { Page } from '@playwright/test';
import type { ProgressState } from '../../../src/progress';
import { expect, frames, openGame, teleport, test } from '../helpers';

type GmaWindow = { __gma: { fortschritt(): ProgressState } };
const orte = (page: Page): Promise<readonly string[]> => page.evaluate(() => (window as unknown as GmaWindow).__gma.fortschritt().places);
test.describe.configure({ timeout: 120_000 });

test('Marktbrunnen am Start, Weiher beim Hinkommen, Labor nur über das Rätsel; Einblendung wartet hinter dem Menü', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await expect(page.getByTestId('einblendung-text')).toHaveText('Neuer Ort entdeckt: Marktbrunnen');
  await expect(page.getByTestId('einblendung-zusatz')).toHaveText('+20 XP');
  expect(await orte(page)).toEqual(['ort-entdeckung-marktbrunnen']);

  // Labor (Zugangsrätsel): Annäherung entdeckt nichts.
  await teleport(page, 4640, 3136 + 40);
  await frames(page, 10);
  expect(await orte(page)).not.toContain('ort-besonderer-labor');

  // Weiher: Annäherung bis auf 40 px.
  await teleport(page, 3600, 2940 - 40);
  await expect.poll(() => orte(page)).toContain('ort-entdeckung-weiher');
  // Menü offen: keine Einblendung sichtbar; danach erscheint die wartende Meldung.
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('menu')).toBeVisible();
  await expect(page.getByTestId('einblendung')).toBeHidden();
  await page.getByTestId('menu-resume').click();
  await expect(page.getByTestId('einblendung-text')).toHaveText('Neuer Ort entdeckt: Weiher am Hofweg', { timeout: 10_000 });
  // Einblendungen sind nicht bedienbar und verdecken keine Schaltflächen.
  expect(await page.getByTestId('einblendung').evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');
  expect(errors).toEqual([]);
});

test('Rangaufstieg durch eine Entdeckung: hervorgehoben und vor der Ortsmeldung (P5)', async ({ page }) => {
  await openGame(page, '', null);
  await expect(page.getByTestId('einblendung-text')).toHaveText('Neuer Ort entdeckt: Marktbrunnen');
  await page.evaluate(() => {
    const g = (window as unknown as GmaWindow & { __gma: { setzeFortschritt(s: ProgressState): void } }).__gma;
    g.setzeFortschritt({ ...g.fortschritt(), xp: 390 });
  });
  await expect(page.getByTestId('einblendung')).toBeHidden({ timeout: 15_000 });
  await teleport(page, 3600, 2940 - 40);
  const meldung = page.getByTestId('einblendung');
  await expect(page.getByTestId('einblendung-text')).toHaveText('Neuer Rang: Entdecker', { timeout: 10_000 });
  await expect(meldung).toHaveClass(/einblendung--rang/);
  await expect(meldung.locator('.rang-abzeichen')).toHaveText('3');
  // Ein Menü verschiebt die Meldung nur; danach steht sie wieder an erster Stelle.
  await page.keyboard.press('Escape');
  await expect(meldung).toBeHidden();
  await page.getByTestId('menu-resume').click();
  await expect(page.getByTestId('einblendung-text')).toHaveText('Neuer Rang: Entdecker', { timeout: 2_000 });
  await expect(page.getByTestId('einblendung-text')).toHaveText('Neuer Ort entdeckt: Weiher am Hofweg', { timeout: 15_000 });
  await expect(meldung).not.toHaveClass(/einblendung--rang/);
});
