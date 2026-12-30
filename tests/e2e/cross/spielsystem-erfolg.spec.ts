// EA-1: Erfolgsanimation „Mission geschafft!“ nach einem abgeschlossenen Auftrag. Spezialmission: spielsystem-spezial.spec.ts.
import type { Page } from '@playwright/test';
import { generateMissionTasks, getMissionDefinition } from '../../../src/missions';
import { antworten } from '../overlay/eingeben';
import { expect, frames, openGame, snap, teleport, test } from '../helpers';

const RECIPE = 'frau-bruchmann-s1';
const ov = (page: Page, name: string) => page.locator(`[data-ov="${name}"]`);
const activate = (page: Page, name: string) => ov(page, name).evaluate((el) => (el as HTMLElement).click());
const erfolg = (page: Page) => page.getByTestId('mission-erfolg');
test.describe.configure({ timeout: 120_000 });

async function auftragAnnehmen(page: Page): Promise<void> {
  const p = (await snap(page)).providers.find((q) => q.id === 'frau-bruchmann')!;
  await teleport(page, p.x, p.y + 20);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await page.getByTestId('dialog-size-3').click();
  await page.getByTestId('dialog-accept').click();
  await expect(ov(page, 'root')).toHaveCount(1);
}

async function auftragLoesen(page: Page): Promise<void> {
  await auftragAnnehmen(page);
  const seed = (await snap(page)).mission.seed!;
  for (const task of generateMissionTasks(getMissionDefinition(RECIPE, 3), seed)) {
    await antworten(page, task);
    await activate(page, 'check');
    await activate(page, 'next');
  }
  await expect(ov(page, 'summary')).toBeVisible();
}

test('Auftrag geschafft: Animation nach „Weiterspielen“ mit Titel und XP, Welt läuft weiter, Stern steht direkt in der Anzeige (P2)', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await auftragLoesen(page);
  await expect(erfolg(page)).toBeHidden();
  await activate(page, 'continue');
  await expect(erfolg(page)).toBeVisible();
  await expect(page.getByTestId('einblendung')).toBeHidden();
  await expect(page.getByTestId('mission-erfolg-titel')).toHaveText('Bruchrechnung');
  await expect(page.getByTestId('mission-erfolg-xp')).toHaveText('+30 XP');
  // P2 (E3): spätestens 2 s nach der Rückkehr in die Welt.
  await expect(page.getByTestId('mission-erfolg-zeilen')).toContainText('Stern erhalten: Frau Bruchmann · Stufe 1', { timeout: 2_000 });
  expect(await snap(page)).toMatchObject({ paused: false, input: { locked: false } });
  await expect(erfolg(page)).toBeHidden({ timeout: 15_000 });
  await frames(page, 10);
  await expect(page.getByTestId('einblendung').filter({ hasText: 'Stern erhalten' })).toBeHidden();
  expect(errors).toEqual([]);
});

test('Menü beendet die Animation sofort und ohne Wiederholung', async ({ page }) => {
  await openGame(page, '', null);
  await auftragLoesen(page);
  await activate(page, 'continue');
  await expect(erfolg(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('menu')).toBeVisible();
  await expect(erfolg(page)).toBeHidden();
  await page.getByTestId('menu-resume').click();
  // P2: Der Stern geht beim Abbrechen der Anzeige nicht verloren, sondern folgt sofort als Einblendung.
  await expect(page.getByTestId('einblendung-text')).toHaveText('Stern erhalten: Frau Bruchmann · Stufe 1', { timeout: 2_000 });
  await expect(erfolg(page)).toBeHidden();
});

test('Abbruch: keine Erfolgsanimation', async ({ page }) => {
  await openGame(page, '', null);
  await auftragAnnehmen(page);
  await ov(page, 'abort').click();
  await ov(page, 'confirm-abort').click();
  await expect.poll(async () => (await snap(page)).paused).toBe(false);
  await frames(page, 5);
  await expect(erfolg(page)).toBeHidden();
});

test('Neuer Rang steht als erste Zeile mit Rangabzeichen in „Mission geschafft!“ (P5)', async ({ page }) => {
  await openGame(page, '', null);
  await page.evaluate(() => {
    type S = { xp: number };
    const g = (window as unknown as { __gma: { fortschritt(): S; setzeFortschritt(s: S): void } }).__gma;
    g.setzeFortschritt({ ...g.fortschritt(), xp: 390 });
  });
  await auftragLoesen(page);
  await activate(page, 'continue');
  const rang = page.getByTestId('mission-erfolg-rang');
  await expect(rang).toContainText('Neuer Rang: Entdecker', { timeout: 2_000 });
  await expect(rang.locator('.rang-abzeichen')).toHaveText('3');
  expect(await page.getByTestId('mission-erfolg-zeilen').evaluate((el) => el.firstElementChild?.getAttribute('data-testid'))).toBe('mission-erfolg-rang');
  await expect(page.getByTestId('mission-erfolg-ansage')).toContainText('Neuer Rang: Entdecker');
});
