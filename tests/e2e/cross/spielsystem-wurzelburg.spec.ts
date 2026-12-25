// WR-1, WR-2: Rennen gegen Computergegner und Gespensterjagd in Wurzelburg – Start am Posten, Anzeige, Darstellung ohne Fehler, Abbruch.
import type { Page } from '@playwright/test';
import { emptyProgress, type ProgressState } from '../../../src/progress';
import { WURZELBURG_SPIELE } from '../../../src/belohnung/wurzelburg';
import { expect, openGame, simWait, snap, teleport, test } from '../helpers';

type GmaWindow = { __gma: { setzeFortschritt(s: ProgressState): void; eigenerLauf(): { spiel: string; anzeige: string } | null } };
const lauf = (page: Page) => page.evaluate(() => (window as unknown as GmaWindow).__gma.eigenerLauf());
test.describe.configure({ timeout: 120_000 });

async function starte(page: Page, id: string): Promise<void> {
  const spiel = WURZELBURG_SPIELE.find((s) => s.id === id)!;
  await page.evaluate((st) => (window as unknown as GmaWindow).__gma.setzeFortschritt(st), { ...emptyProgress(), xp: 5000 });
  await teleport(page, spiel.posten.x + 14, spiel.posten.y);
  await simWait(page, 0.1);
  await expect.poll(async () => (await snap(page)).actions.map((a) => a.label)).toEqual(['Sprechen']);
  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog-title')).toHaveText(spiel.postenName);
}

test('Rennen: Dialog nennt die Gegner, Countdown, Platzanzeige, Abbruch im Menü', async ({ page }) => {
  const errors = await openGame(page, '', 'wurzelburg');
  await starte(page, 'wb-rennen-ring');
  await expect(page.getByTestId('dialog-belohnung-info')).toContainText('Platz 1 Gold');
  await page.getByTestId('dialog-belohnung-start').click();
  await expect(page.getByTestId('belohnung-stand')).toHaveText('Gleich geht es los …');
  await page.keyboard.down('KeyW');
  await simWait(page, 4);
  await page.keyboard.up('KeyW');
  await expect(page.getByTestId('belohnung-stand')).toContainText('von 4 ·');
  expect((await snap(page)).mode).toBe('driving');
  await page.keyboard.press('Escape');
  await page.getByTestId('menu-belohnung-abbrechen').click();
  expect(await lauf(page)).toBeNull();
  await expect(page.getByTestId('belohnung-anzeige')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Gespensterjagd: startet mit der ersten Bewegung und füllt die Anzeige', async ({ page }) => {
  const errors = await openGame(page, '', 'wurzelburg');
  await starte(page, 'wb-gespenst');
  await page.getByTestId('dialog-belohnung-start').click();
  await expect(page.getByTestId('belohnung-stand')).toHaveText('Fahr los, dann schwebt sie davon.');
  await page.keyboard.down('KeyW');
  await simWait(page, 1.5);
  await page.keyboard.up('KeyW');
  await expect(page.getByTestId('belohnung-stand')).toContainText('Eingefangen:');
  expect(errors).toEqual([]);
});
