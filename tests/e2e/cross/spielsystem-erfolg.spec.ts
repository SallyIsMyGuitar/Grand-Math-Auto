// EA-1: Erfolgsanimation „Mission geschafft!“ nach einem abgeschlossenen Auftrag. Spezialmission: spielsystem-spezial.spec.ts.
import type { Page } from '@playwright/test';
import { generateMissionTasks, getMissionDefinition } from '../../../src/missions';
import { typedCorrect } from '../../unit/overlayTyping';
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
    const t = typedCorrect(task);
    if (t.kind === 'number') await page.keyboard.type(t.text);
    else if (t.kind === 'fraction') await page.keyboard.type(`${t.num}/${t.den}`);
    else await page.locator(`[data-choice-id="${t.id}"]`).evaluate((el) => (el as HTMLElement).click());
    await activate(page, 'check');
    await activate(page, 'next');
  }
  await expect(ov(page, 'summary')).toBeVisible();
}

test('Auftrag geschafft: Animation nach „Weiterspielen“ mit Titel und XP, Welt läuft weiter, Stern-Einblendung folgt danach', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await auftragLoesen(page);
  await expect(erfolg(page)).toBeHidden();
  await activate(page, 'continue');
  await expect(erfolg(page)).toBeVisible();
  await expect(page.getByTestId('einblendung')).toBeHidden();
  await expect(page.getByTestId('mission-erfolg-titel')).toHaveText('Bruchrechnung');
  await expect(page.getByTestId('mission-erfolg-xp')).toHaveText('+30 XP');
  expect(await snap(page)).toMatchObject({ paused: false, input: { locked: false } });
  await expect(erfolg(page)).toBeHidden({ timeout: 10_000 });
  await expect(page.getByTestId('einblendung-text')).toHaveText('Stern erhalten: Frau Bruchmann · Stufe 1', { timeout: 15_000 });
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
  await expect(page.getByTestId('einblendung')).toBeVisible();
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
