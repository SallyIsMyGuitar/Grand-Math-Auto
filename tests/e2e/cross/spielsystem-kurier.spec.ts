// TK-1: Kurierfahrt in Termstadt – Start beim Pizzabäcker, Anzeige, Lieferung im Stand, Abbruch durch Aussteigen.
import type { Page } from '@playwright/test';
import { emptyProgress, type ProgressState } from '../../../src/progress';
import { PIZZABLITZ } from '../../../src/belohnung/termstadt/strecken';
import { expect, simWait, snap, teleport, teleportVehicle, test } from '../helpers';

type Lauf = { spiel: string; anzeige: string; ziele: { x: number; y: number }[] } | null;
type GmaWindow = { __gma: { setzeFortschritt(s: ProgressState): void; eigenerLauf(): Lauf } };
const lauf = (page: Page): Promise<Lauf> => page.evaluate(() => (window as unknown as GmaWindow).__gma.eigenerLauf());
test.describe.configure({ timeout: 120_000 });

test('Pizzablitz: starten, ausliefern, aussteigen bricht ab', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.getByTestId('welt-2').click();
  await page.getByTestId('weltenauswahl').waitFor({ state: 'hidden' });
  await page.waitForFunction(() => (window as unknown as { __gma?: { isRunning(): boolean; snapshot(): { simSteps: number } } }).__gma?.isRunning());
  await page.evaluate((st) => (window as unknown as GmaWindow).__gma.setzeFortschritt(st), { ...emptyProgress(), xp: 400 });
  await teleport(page, PIZZABLITZ.posten.x + 14, PIZZABLITZ.posten.y);
  await simWait(page, 0.1);
  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog-title')).toHaveText(PIZZABLITZ.postenName);
  await expect(page.getByTestId('dialog-belohnung-info')).toContainText('höchstens 3 auf einmal');
  await page.getByTestId('dialog-belohnung-start').click();
  await expect(page.getByTestId('dialog')).toBeHidden();

  const s = await snap(page);
  const roller = s.vehicles.find((v) => v.id === s.activeVehicleId)!;
  expect(roller).toMatchObject({ kind: 'motorroller', x: PIZZABLITZ.start.x, y: PIZZABLITZ.start.y });
  await expect(page.getByTestId('belohnung-stand')).toHaveText('Fahr los, dann läuft die Zeit.');
  await page.keyboard.down('KeyW');
  await simWait(page, 0.5);
  await page.keyboard.up('KeyW');
  await expect(page.getByTestId('belohnung-stand')).toContainText('An Bord: 3 · Offen: 6 · 0 €');

  const rathaus = PIZZABLITZ.lieferungen[0]!;
  await teleportVehicle(page, roller.id, rathaus.x, rathaus.y, Math.PI / 2);
  await simWait(page, 0.6);
  await expect.poll(async () => (await lauf(page))?.ziele.length).toBe(5);
  await expect(page.getByTestId('belohnung-stand')).toContainText('5 €');

  await page.keyboard.press('KeyE');
  await expect.poll(() => lauf(page)).toBeNull();
  await expect(page.getByTestId('belohnung-anzeige')).toBeHidden();
  expect(errors).toEqual([]);
});
