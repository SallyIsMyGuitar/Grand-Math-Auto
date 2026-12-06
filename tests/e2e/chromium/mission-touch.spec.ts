// P2.3.3-B: Touch- und Joystick-Reset beim Missionsbeginn (Chromium, echte Touch-Ereignisse über CDP).
import { expect, frames, openGame, snap, teleport, test } from '../helpers';

test('gehaltener Joystick und Aktionstasten werden beim Missionsbeginn zurückgesetzt; Touch bedient das HUD nicht', async ({ page, touch }) => {
  await openGame(page);
  const p = (await snap(page)).providers.find((q) => q.kind === 'teacher')!;
  await teleport(page, p.x, p.y + 20);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await page.getByTestId('action1').tap();
  await expect(page.getByTestId('dialog')).toBeVisible();

  // Finger bleibt auf dem Joystick, während die Mission angenommen wird (per Tastatur-Aktivierung der Schaltfläche).
  const jb = (await page.getByTestId('joystick').boundingBox())!;
  const jx = jb.x + jb.width / 2;
  const jy = jb.y + jb.height / 2;
  await page.getByTestId('dialog-accept').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-ov="root"]')).toHaveCount(1);
  await touch.start([{ x: jx, y: jy, id: 1 }]);
  await touch.move([{ x: jx + 50, y: jy, id: 1 }]);
  await frames(page, 10);
  const s = await snap(page);
  expect(s.input).toMatchObject({ axisX: 0, axisY: 0, locked: true });
  expect(s.player).toMatchObject({ x: p.x, y: p.y + 20 });
  await touch.end();
});
