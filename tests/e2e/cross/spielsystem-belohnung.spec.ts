// BS-E1: Belohnungsspiele – Streckenposten ansprechen, gesperrt unter der XP-Grenze, Start ins Fahrzeug, Anzeige, Abbruch im
// Menü, Abenteuerbuch. Chromium und WebKit.
import type { Page } from '@playwright/test';
import { emptyProgress, type ProgressState } from '../../../src/progress';
import { ORTSRUNDE } from '../../../src/belohnung/katalog';
import { expect, openGame, simWait, snap, teleport, test } from '../helpers';

type Lauf = { spiel: string; naechster: number; station: string; fehler: number; zeit: number; gestartet: boolean } | null;
type GmaWindow = { __gma: { setzeFortschritt(s: ProgressState): void; belohnungsLauf(): Lauf } };
const setze = (page: Page, s: ProgressState): Promise<void> => page.evaluate((st) => (window as unknown as GmaWindow).__gma.setzeFortschritt(st), s);
// Der Marktbrunnen liegt am Startpunkt und ist nach dem Start immer entdeckt (SP-3, +20 XP): vorab gesetzt.
const MARKT = ['ort-entdeckung-marktbrunnen'];
const lauf = (page: Page): Promise<Lauf> => page.evaluate(() => (window as unknown as GmaWindow).__gma.belohnungsLauf());
test.describe.configure({ timeout: 120_000 });

async function zumPosten(page: Page): Promise<void> {
  await teleport(page, ORTSRUNDE.posten.x + 14, ORTSRUNDE.posten.y);
  await simWait(page, 0.1);
  await expect.poll(async () => (await snap(page)).actions.map((a) => a.label)).toEqual(['Sprechen']);
  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog')).toBeVisible();
}

test('Unter der XP-Grenze ist das Zeitfahren gesperrt', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await setze(page, { ...emptyProgress(), xp: 999, places: MARKT });
  await zumPosten(page);
  await expect(page.getByTestId('dialog-title')).toHaveText('Streckenposten Ortsrunde');
  await expect(page.getByTestId('dialog-belohnung')).toBeVisible();
  await expect(page.getByTestId('dialog-belohnung-start')).toBeHidden();
  await expect(page.getByTestId('dialog-belohnung-text')).toContainText('Abenteurer');
  await expect(page.getByTestId('dialog-accept')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Start setzt ins Auto, die Anzeige zeigt Ring und Zeit, Abbruch im Menü', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await setze(page, { ...emptyProgress(), xp: 1000, places: MARKT });
  await zumPosten(page);
  await expect(page.getByTestId('dialog-belohnung-info')).toContainText('Gold bis 0:29,0');
  await page.getByTestId('dialog-belohnung-start').click();
  await expect(page.getByTestId('dialog')).toBeHidden();
  const s = await snap(page);
  expect(s.mode).toBe('driving');
  expect(s.vehicles.find((v) => v.id === s.activeVehicleId)).toMatchObject({ kind: 'kleinwagen', x: ORTSRUNDE.start.x, y: ORTSRUNDE.start.y });
  await expect(page.getByTestId('belohnung-anzeige')).toBeVisible();
  await expect(page.getByTestId('belohnung-stand')).toHaveText('Fahr los, dann läuft die Zeit.');
  await page.keyboard.down('KeyW');
  await simWait(page, 1);
  await page.keyboard.up('KeyW');
  await expect(page.getByTestId('belohnung-stand')).toContainText('Ring 1 von 9 · 0:0');
  expect((await lauf(page))?.gestartet).toBe(true);

  await page.keyboard.press('Escape');
  await expect(page.getByTestId('menu-belohnung')).toBeVisible();
  await page.getByTestId('menu-belohnung-abbrechen').click();
  await expect(page.getByTestId('menu')).toBeHidden();
  expect(await lauf(page)).toBeNull();
  await expect(page.getByTestId('belohnung-anzeige')).toBeHidden();
  // Einblendungen laufen nacheinander (je etwa 3 s): Start-Meldung und ggf. Marktbrunnen zuerst.
  await expect(page.getByTestId('einblendung-text')).toContainText('abgebrochen', { timeout: 15_000 });
  expect(errors).toEqual([]);
});

test('Abenteuerbuch listet die Belohnungsspiele mit Medaille', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await setze(page, { ...emptyProgress(), xp: 2500, places: MARKT, medaillen: { 'zeitfahren-ortsrunde': 3 } });
  await page.keyboard.press('KeyB');
  await page.getByTestId('buch-tab-auszeichnungen').click();
  const liste = page.getByTestId('buch-belohnung');
  await expect(liste.locator('li')).toHaveCount(4);
  await expect(liste.locator('[data-spiel="zeitfahren-ortsrunde"]')).toHaveAttribute('data-medaille', '3');
  await expect(liste.locator('[data-spiel="parcours-acker"]')).toHaveAttribute('data-frei', 'ja');
  await expect(liste.locator('[data-spiel="zeitfahren-feldwegrunde"]')).toHaveAttribute('data-frei', 'nein');
  expect(errors).toEqual([]);
});
