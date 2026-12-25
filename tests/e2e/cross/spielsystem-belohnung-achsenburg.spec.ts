// BS-2: Belohnungsspiele in Achsenburg – ein Spiel zu Fuß (Ballonjagd) und eines mit Fahrzeug (Hütchenkurs) über Posten, Dialog,
// Anzeige und Abbruch; Abenteuerbuch. Chromium und WebKit.
import type { Page } from '@playwright/test';
import { emptyProgress, type ProgressState } from '../../../src/progress';
import { BALLONJAGD } from '../../../src/belohnung/achsenburg/ballonjagd';
import { HUETCHENKURS } from '../../../src/belohnung/achsenburg/huetchenkurs';
import type { EigenesSpiel } from '../../../src/belohnung/spielart';
import { expect, openGame, simWait, snap, teleport, test } from '../helpers';

type Lauf = { spiel: string; anzeige: string; ziele: { x: number; y: number }[] } | null;
type GmaWindow = { __gma: { setzeFortschritt(s: ProgressState): void; eigenerLauf(): Lauf } };
const lauf = (page: Page): Promise<Lauf> => page.evaluate(() => (window as unknown as GmaWindow).__gma.eigenerLauf());
test.describe.configure({ timeout: 120_000 });

async function starten(page: Page, s: EigenesSpiel): Promise<void> {
  await teleport(page, s.posten.x + 14, s.posten.y);
  await simWait(page, 0.1);
  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog-title')).toHaveText(s.postenName);
  await expect(page.getByTestId('dialog-belohnung-info')).toContainText(s.regeln[1]!);
  await page.getByTestId('dialog-belohnung-start').click();
  await expect(page.getByTestId('dialog')).toBeHidden();
  await expect(page.getByTestId('belohnung-anzeige')).toBeVisible();
}

async function abbrechen(page: Page): Promise<void> {
  await page.keyboard.press('Escape');
  await page.getByTestId('menu-belohnung-abbrechen').click();
  await expect(page.getByTestId('belohnung-anzeige')).toBeHidden();
  expect(await lauf(page)).toBeNull();
}

test('Ballonjagd zu Fuß und Hütchenkurs mit dem Quad starten, zeigen den Stand und lassen sich abbrechen', async ({ page }) => {
  const errors = await openGame(page, '?welt=achsenburg');
  await page.evaluate((s) => (window as unknown as GmaWindow).__gma.setzeFortschritt(s), { ...emptyProgress(), xp: 2200 });

  await starten(page, BALLONJAGD);
  expect((await snap(page)).mode).toBe('onFoot');
  await expect(page.getByTestId('belohnung-stand')).toContainText('0 Punkte · noch');
  expect((await lauf(page))!.ziele.length).toBeGreaterThanOrEqual(7);
  await abbrechen(page);

  await starten(page, HUETCHENKURS);
  const s = await snap(page);
  expect(s.vehicles.find((v) => v.id === s.activeVehicleId)).toMatchObject({ kind: 'quad' });
  await expect(page.getByTestId('belohnung-stand')).toHaveText('Fahr los, dann läuft die Zeit.');
  await page.keyboard.down('KeyW');
  await simWait(page, 0.3);
  await page.keyboard.up('KeyW');
  await expect(page.getByTestId('belohnung-stand')).toContainText('von 16');
  await abbrechen(page);

  await page.keyboard.press('KeyB');
  await page.getByTestId('buch-tab-auszeichnungen').click();
  await expect(page.getByTestId('buch-belohnung-achsenburg').locator('li')).toHaveCount(3);
  expect(errors).toEqual([]);
});
