// W2-3 – Termstadt über die Weltenauswahl betreten, erkunden und zwischen den Welten wechseln.
import { expect, snap, teleport, test } from '../helpers';
import type { Page } from '@playwright/test';

const laeuft = (page: Page) => page.waitForFunction(() => (window as any).__gma?.isRunning() && (window as any).__gma.snapshot().simSteps > 0);

async function waehle(page: Page, welt: string): Promise<void> {
  await page.getByTestId(welt).click();
  await page.getByTestId('weltenauswahl').waitFor({ state: 'hidden' });
  await laeuft(page);
}

async function zurAuswahl(page: Page): Promise<void> {
  await page.keyboard.press('Escape');
  await page.getByTestId('menu-worlds').click();
  await expect(page.getByTestId('weltenauswahl')).toBeVisible();
}

test.describe('Termstadt (Welt 2)', () => {
  test('Start auf dem x-Platz, Laufen, Fluss nur über die Brücke', async ({ page, keys }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await waehle(page, 'welt-2');
    await expect(page.getByTestId('world-label')).toContainText('Termstadt');
    const start = await snap(page);
    expect([start.player.x, start.player.y]).toEqual([2968, 1440]);
    await keys.hold('KeyS', 0.5);
    expect((await snap(page)).player.y).toBeGreaterThan(start.player.y);

    // Auf der Steinbrücke geht es nach Süden weiter, daneben hält das Ufer auf.
    await teleport(page, 2968, 2130);
    await keys.hold('KeyS', 1);
    expect((await snap(page)).player.y).toBeGreaterThan(2180);
    await teleport(page, 2500, 2126);
    await keys.hold('KeyS', 1);
    expect((await snap(page)).player.y).toBeLessThan(2144);
    expect(errors).toEqual([]);
  });

  test('Wechsel zwischen Zahlenheim und Termstadt: immer genau eine Spielinstanz', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    for (const [welt, name] of [['welt-1', 'Zahlenheim'], ['welt-2', 'Termstadt'], ['welt-1', 'Zahlenheim']] as const) {
      if (await page.getByTestId('weltenauswahl').isHidden()) await zurAuswahl(page);
      await waehle(page, welt);
      await expect(page.getByTestId('world-label')).toContainText(name);
      await expect(page.locator('#game canvas')).toHaveCount(1);
    }
    expect(errors).toEqual([]);
  });
});
