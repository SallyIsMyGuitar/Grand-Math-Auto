// MA-4: wiederholbarer Mathematikauftrag bei Frau Bruchmann in Zahlenheim (Standardwelt). Größenwahl 3/5/10 im Dialog,
// Annahme je Größe, Abschluss mit Ergebnisübersicht (MA-3), Abbruch, Rückkehr, Pause und Fokus. Chromium und WebKit.
import type { Page } from '@playwright/test';
import { generateMissionTasks, getMissionDefinition, type MissionSize } from '../../../src/missions';
import type { MathTask } from '../../../src/math/types';
import { typedCorrect } from '../../unit/overlayTyping';
import { expect, frames, openGame, snap, teleport, test, type Snapshot } from '../helpers';

const RECIPE = 'frau-bruchmann-s1';
const ov = (page: Page, name: string) => page.locator(`[data-ov="${name}"]`);
const activate = (page: Page, name: string) => ov(page, name).evaluate((el) => (el as HTMLElement).click());
test.describe.configure({ timeout: 120_000 });

async function openBruchmann(page: Page): Promise<Snapshot['player']> {
  const p = (await snap(page)).providers.find((q) => q.id === 'frau-bruchmann')!;
  await teleport(page, p.x, p.y + 20);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await frames(page, 3);
  const player = (await snap(page)).player;
  await page.keyboard.press('KeyL');
  await expect(page.getByTestId('dialog')).toBeVisible();
  return player;
}

async function accept(page: Page, size: MissionSize): Promise<MathTask[]> {
  await page.getByTestId(`dialog-size-${size}`).click();
  await expect(page.getByTestId(`dialog-size-${size}`)).toHaveAttribute('aria-checked', 'true');
  await page.getByTestId('dialog-accept').click();
  await expect(ov(page, 'root')).toHaveCount(1);
  const m = (await snap(page)).mission;
  expect(m).toMatchObject({ status: 'active', missionId: RECIPE, taskCount: size, overlayOpen: true });
  return generateMissionTasks(getMissionDefinition(RECIPE, size), m.seed!);
}

async function solve(page: Page, task: MathTask): Promise<void> {
  const t = typedCorrect(task);
  if (t.kind === 'number') await page.keyboard.type(t.text);
  else if (t.kind === 'fraction') await page.keyboard.type(`${t.num}/${t.den}`);
  else await page.locator(`[data-choice-id="${t.id}"]`).evaluate((el) => (el as HTMLElement).click());
  await activate(page, 'check');
  await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'correct');
  await activate(page, 'next');
}

async function expectBackInWorld(page: Page, player: Snapshot['player']): Promise<void> {
  await expect(ov(page, 'root')).toHaveCount(0);
  await expect(page.getByTestId('dialog')).toBeHidden();
  await expect.poll(async () => (await snap(page)).paused).toBe(false);
  const s = await snap(page);
  expect(s.mission).toMatchObject({ status: 'idle', overlayOpen: false, overlayCount: 0 });
  expect(s.input.locked).toBe(false);
  expect(s.player).toEqual(player);
}

test('Dialog: Titel mit Stufe, drei Größen, Vorauswahl Standard; Pfeiltasten wechseln, Welt pausiert', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await openBruchmann(page);
  await expect(page.getByTestId('dialog-offer-title')).toHaveText('Bruchrechnung – Stufe 1');
  const radios = page.getByTestId('dialog-sizes').getByRole('radio');
  await expect(radios).toHaveText(['Kurzauftrag · 3 Aufgaben', 'Standardauftrag · 5 Aufgaben', 'Großauftrag · 10 Aufgaben'].map((t) => new RegExp(t)));
  await expect(page.getByTestId('dialog-size-5')).toHaveAttribute('aria-checked', 'true');
  for (const size of [3, 10]) await expect(page.getByTestId(`dialog-size-${size}`)).toHaveAttribute('aria-checked', 'false');
  // Touchziel mindestens 44 × 44 CSS-Pixel.
  for (const size of [3, 5, 10]) {
    const box = (await page.getByTestId(`dialog-size-${size}`).boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
  // Tastatur: Fokus auf die gewählte Größe, Pfeil rechts → Großauftrag, Pfeil rechts → Kurzauftrag (zyklisch).
  await page.getByTestId('dialog-size-5').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('dialog-size-10')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('dialog-size-10')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('dialog-size-3')).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('dialog-size-10')).toHaveAttribute('aria-checked', 'true');
  const a = await snap(page);
  await frames(page, 10);
  expect((await snap(page)).simSteps).toBe(a.simSteps);
  expect(a.paused).toBe(true);
  // Erneutes Öffnen setzt die Vorauswahl zurück.
  await page.getByTestId('dialog-close').click();
  await expect(page.getByTestId('dialog')).toBeHidden();
  await page.keyboard.press('KeyL');
  await expect(page.getByTestId('dialog-size-5')).toHaveAttribute('aria-checked', 'true');
  expect(errors).toEqual([]);
});

for (const size of [3, 5, 10] as const) {
  test(`Annahme mit ${size} Aufgaben: Overlay mit ${size} Abschnitten, Abbruch führt zurück in die Welt`, async ({ page }) => {
    const errors = await openGame(page, '', null);
    const player = await openBruchmann(page);
    const tasks = await accept(page, size);
    expect(tasks).toHaveLength(size);
    await expect(ov(page, 'progress').locator('.gma-ov-seg')).toHaveCount(size);
    await expect(ov(page, 'count')).toHaveText(`Aufgabe 1 von ${size}`);
    expect((await snap(page)).paused).toBe(true);
    await ov(page, 'abort').click();
    await ov(page, 'confirm-abort').click();
    await expectBackInWorld(page, player);
    expect(errors).toEqual([]);
  });
}

test('Kurzauftrag vollständig lösen: Ergebnis mit Stern und 30 XP, Weiterspielen, danach erneut annehmbar', async ({ page }) => {
  const errors = await openGame(page, '', null);
  const player = await openBruchmann(page);
  const tasks = await accept(page, 3);
  for (const t of tasks) await solve(page, t);
  await expect(ov(page, 'summary')).toBeVisible();
  await expect(ov(page, 'result-first')).toHaveText('Richtig im ersten Versuch: 3 von 3');
  await expect(ov(page, 'result-xp')).toHaveText('Erhaltene XP: 30');
  await expect(ov(page, 'result-star')).toHaveAttribute('data-star', 'yes');
  await expect(ov(page, 'continue')).toBeFocused();
  await activate(page, 'continue');
  await expectBackInWorld(page, player);
  // Wiederholbar: neuer Dialog, neue Annahme.
  await page.keyboard.press('KeyL');
  await expect(page.getByTestId('dialog-accept')).toBeVisible();
  await page.getByTestId('dialog-accept').click();
  expect((await snap(page)).mission).toMatchObject({ status: 'active', taskCount: 5 });
  expect(errors).toEqual([]);
});
