// HUD-4: schwebender Joystick (Aufsetzen links neben dem Joystick holt ihn unter den Daumen) und Daumentasten ohne Tastenbuchstaben.
import { expect, openGame, snap, teleport, test } from '../helpers';

const mitte = async (page: import('@playwright/test').Page): Promise<{ x: number; y: number }> => {
  const b = (await page.getByTestId('joystick').boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

test('Joystick springt unter den Daumen, steuert von dort aus und kehrt beim Loslassen zurück', async ({ page }) => {
  const errors = await openGame(page);
  const ruhe = await mitte(page);
  const vp = page.viewportSize()!;
  const ziel = { x: Math.round(vp.width * 0.3), y: Math.round(vp.height * 0.6) };
  expect(Math.hypot(ziel.x - ruhe.x, ziel.y - ruhe.y)).toBeGreaterThan(100);
  await page.mouse.move(ziel.x, ziel.y);
  await page.mouse.down();
  const neu = await mitte(page);
  expect(Math.abs(neu.x - ziel.x)).toBeLessThan(3);
  expect(Math.abs(neu.y - ziel.y)).toBeLessThan(3);
  await page.mouse.move(ziel.x + 50, ziel.y);
  await expect.poll(async () => (await snap(page)).input.axisX).toBeGreaterThan(0.8);
  await page.mouse.up();
  await expect.poll(async () => (await snap(page)).input.axisX).toBe(0);
  const zurueck = await mitte(page);
  expect(Math.abs(zurueck.x - ruhe.x)).toBeLessThan(1);
  expect(Math.abs(zurueck.y - ruhe.y)).toBeLessThan(1);
  expect(errors).toEqual([]);
});

test('Daumentasten: Symbol statt Tastenbuchstabe, Beschriftung bleibt', async ({ page }) => {
  await openGame(page);
  const car = (await snap(page)).vehicles[0]!;
  await teleport(page, car.x, car.y - 30);
  const a1 = page.getByTestId('action1');
  await expect(a1).toContainText('Einsteigen', { timeout: 15_000 });
  await expect(a1.locator('.action-key')).toBeHidden();
  await expect(a1.locator('.action-icon svg')).toBeVisible();
});
