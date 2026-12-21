// SP-1: Stufenwahl im Annahmedialog, Freischaltung durch Stern, Buchung von XP und Stern beim Abschluss.
// Seit M-F6 echte Rezepte der Stufen 2 und 3 (das frühere Testrezept entfällt). Chromium und WebKit.
import type { Page } from '@playwright/test';
import { generateMissionTasks, getMissionDefinition } from '../../../src/missions';
import { emptyProgress, type ProgressState } from '../../../src/progress';
import { typedCorrect } from '../../unit/overlayTyping';
import { expect, frames, openGame, snap, teleport, test } from '../helpers';

type GmaWindow = { __gma: { fortschritt(): ProgressState; setzeFortschritt(s: ProgressState): void } };
const ov = (page: Page, name: string) => page.locator(`[data-ov="${name}"]`);
const activate = (page: Page, name: string) => ov(page, name).evaluate((el) => (el as HTMLElement).click());
const fortschritt = (page: Page): Promise<ProgressState> => page.evaluate(() => (window as unknown as GmaWindow).__gma.fortschritt());
test.describe.configure({ timeout: 120_000 });

async function openTeacher(page: Page, id: string): Promise<void> {
  const p = (await snap(page)).providers.find((q) => q.id === id)!;
  await teleport(page, p.x, p.y + 20);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog')).toBeVisible();
}

test('Stufe 2 gesperrt bis zum Stern auf Stufe 1, danach vorgewählt und annehmbar', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await openTeacher(page, 'herr-ziffer');
  await expect(page.getByTestId('dialog-offer-count')).toHaveText('Deine Sterne: ☆ ☆ ☆ (0 von 3)');
  await expect(page.getByTestId('dialog-stage-1')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('dialog-stage-2')).toBeDisabled();
  await expect(page.getByTestId('dialog-stage-hint')).toHaveText('Stufe 2 schaltest du mit einem Stern auf Stufe 1 frei.');
  await expect(page.getByTestId('dialog-offer-title')).toHaveText('Ganze Zahlen – Stufe 1');
  // Entdeckung beim ersten Gespräch ist im Fortschritt vermerkt.
  expect((await fortschritt(page)).teachers['herr-ziffer'].found).toBe(true);
  await page.getByTestId('dialog-close').click();

  const s = emptyProgress();
  await page.evaluate(
    (st) => (window as unknown as GmaWindow).__gma.setzeFortschritt(st),
    { ...s, teachers: { ...s.teachers, 'herr-ziffer': { found: true, stars: [true, false, false] as const, special: false } } },
  );
  await openTeacher(page, 'herr-ziffer');
  await expect(page.getByTestId('dialog-offer-count')).toHaveText('Deine Sterne: ★ ☆ ☆ (1 von 3)');
  await expect(page.getByTestId('dialog-stage-2')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('dialog-stage-3')).toBeDisabled();
  await expect(page.getByTestId('dialog-stage-hint')).toHaveText('Stufe 3 schaltest du mit einem Stern auf Stufe 2 frei.');
  await expect(page.getByTestId('dialog-offer-title')).toHaveText('Ganze Zahlen – Stufe 2');
  // Tastatur: Pfeil wechselt zwischen den freigeschalteten Stufen.
  await page.getByTestId('dialog-stage-2').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('dialog-stage-1')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('dialog-offer-title')).toHaveText('Ganze Zahlen – Stufe 1');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('dialog-stage-2')).toHaveAttribute('aria-checked', 'true');
  for (const st of [1, 2]) {
    const box = (await page.getByTestId(`dialog-stage-${st}`).boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
  await page.getByTestId('dialog-size-3').click();
  await page.getByTestId('dialog-accept').click();
  await expect(ov(page, 'root')).toHaveCount(1);
  expect((await snap(page)).mission).toMatchObject({ status: 'active', missionId: 'herr-ziffer-s2', taskCount: 3 });
  expect(errors).toEqual([]);
});

test('Abschluss bucht XP und Stern; Abbruch bucht nichts', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await openTeacher(page, 'frau-bruchmann');
  const xp0 = (await fortschritt(page)).xp; // ggf. schon XP für den Marktbrunnen am Startpunkt (SP-3)
  await page.getByTestId('dialog-size-3').click();
  await page.getByTestId('dialog-accept').click();
  await expect(ov(page, 'root')).toHaveCount(1);
  const seed = (await snap(page)).mission.seed!;
  const tasks = generateMissionTasks(getMissionDefinition('frau-bruchmann-s1', 3), seed);
  for (const task of tasks) {
    const t = typedCorrect(task);
    if (t.kind === 'number') await page.keyboard.type(t.text);
    else if (t.kind === 'fraction') await page.keyboard.type(`${t.num}/${t.den}`);
    else await page.locator(`[data-choice-id="${t.id}"]`).evaluate((el) => (el as HTMLElement).click());
    await activate(page, 'check');
    await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'correct');
    await activate(page, 'next');
  }
  await expect(ov(page, 'result-xp')).toHaveText('Erhaltene XP: 30');
  const p = await fortschritt(page);
  expect(p.xp).toBe(xp0 + 30);
  expect(p.teachers['frau-bruchmann'].stars).toEqual([true, false, false]);
  await activate(page, 'continue');
  await expect(ov(page, 'root')).toHaveCount(0);

  // Abbruch: kein weiterer Zuwachs.
  await openTeacher(page, 'frau-bruchmann');
  await page.getByTestId('dialog-accept').click();
  await expect(ov(page, 'root')).toHaveCount(1);
  await activate(page, 'abort');
  await activate(page, 'confirm-abort');
  await expect(ov(page, 'root')).toHaveCount(0);
  expect((await fortschritt(page)).xp).toBe(xp0 + 30);
  expect(errors).toEqual([]);
});
