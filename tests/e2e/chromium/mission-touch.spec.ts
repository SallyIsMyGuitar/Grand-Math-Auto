// P2.3.3-B: Touch- und Joystick-Reset beim Missionsbeginn (Chromium, echte Touch-Ereignisse über CDP).
import { generateMissionTasks, getMissionDefinition } from '../../../src/missions';
import { typedCorrect } from '../../unit/overlayTyping';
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

test('nach Abbruch und Rückkehr sind Joystick und Aktionstaste wieder bedienbar', async ({ page, touch }) => {
  await openGame(page);
  const p = (await snap(page)).providers.find((q) => q.kind === 'teacher')!;
  await teleport(page, p.x, p.y + 20);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await page.getByTestId('action1').tap();
  await page.getByTestId('dialog-accept').tap();
  await page.locator('[data-ov="abort"]').tap();
  await page.locator('[data-ov="confirm-abort"]').tap();
  await expect(page.locator('[data-ov="root"]')).toHaveCount(0);
  await expect.poll(async () => (await snap(page)).paused).toBe(false);
  const before = (await snap(page)).player;
  const jb = (await page.getByTestId('joystick').boundingBox())!;
  const jx = jb.x + jb.width / 2;
  const jy = jb.y + jb.height / 2;
  await touch.start([{ x: jx, y: jy, id: 1 }]);
  await touch.move([{ x: jx + 50, y: jy, id: 1 }]);
  await expect.poll(async () => (await snap(page)).player.x, { timeout: 15_000 }).toBeGreaterThan(before.x + 5);
  await touch.end();
  await expect(page.getByTestId('action1')).toBeVisible({ timeout: 15_000 });
});

test('Aufgabe mit der Touch-Tastatur im Spiel lösen (reale Aufgabe, reale Validierung)', async ({ page }) => {
  await openGame(page);
  const p = (await snap(page)).providers.find((q) => q.kind === 'teacher')!;
  await teleport(page, p.x, p.y + 20);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await page.getByTestId('action1').tap();
  await page.getByTestId('dialog-accept').tap();
  const seed = (await snap(page)).mission.seed!;
  const task = generateMissionTasks(getMissionDefinition('mission-lehrkraft-01-brueche')!, seed)[0]!;
  const t = typedCorrect(task);
  const key = async (text: string) => { for (const ch of text) await page.locator(`[data-ov="keypad"] [data-key="${ch}"]`).tap(); };
  if (t.kind === 'number') await key(t.text);
  else if (t.kind === 'fraction') {
    await key(t.num);
    await page.locator('[data-ov="field-den"]').tap();
    await key(t.den);
  } else await page.locator(`[data-choice-id="${t.id}"]`).tap();
  await page.locator('[data-ov="check"]').tap();
  await expect(page.locator('[data-ov="feedback"]')).toHaveAttribute('data-state', 'correct');
  // Keine native Bildschirmtastatur: die Eingabefelder sind keine Texteingaben.
  expect(await page.locator('[data-ov="root"] input, [data-ov="root"] textarea').count()).toBe(0);
});
