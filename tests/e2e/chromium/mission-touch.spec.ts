// P2.3.3-B: Touch- und Joystick-Reset beim Missionsbeginn (Chromium, echte Touch-Ereignisse über CDP).
import { testMissionDefinition } from '../../../src/testing/fixtureMissions';
import { generateMissionTasks } from '../../../src/missions';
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
  const task = generateMissionTasks(testMissionDefinition('mission-lehrkraft-01-brueche')!, seed)[0]!;
  const t = typedCorrect(task);
  const key = async (text: string) => { for (const ch of text) await page.locator(`[data-ov="keypad"] [data-key="${ch}"]`).tap(); };
  if (t.kind === 'number') await key(t.text);
  else if (t.kind === 'fraction') {
    await key(t.num);
    await page.locator('[data-ov="keypad"] [data-key="fraction"]').tap();
    await key(t.den);
  } else await page.locator(`[data-choice-id="${t.id}"]`).tap();
  await page.locator('[data-ov="check"]').tap();
  await expect(page.locator('[data-ov="feedback"]')).toHaveAttribute('data-state', 'correct');
  // Keine native Bildschirmtastatur: die Eingabefelder sind keine Texteingaben.
  expect(await page.locator('[data-ov="root"] input, [data-ov="root"] textarea').count()).toBe(0);
});

test('K03: bestehendes Pointer-Capture (Joystick und Aktionstaste) wird beim Öffnen des Dialogs freigegeben', async ({ page, touch }) => {
  await openGame(page);
  const p = (await snap(page)).providers.find((q) => q.kind === 'teacher')!;
  await teleport(page, p.x, p.y + 20);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  const ids = await page.evaluate(() => {
    const w = window as unknown as { __pid: Record<string, number> };
    w.__pid = {};
    for (const id of ['joystick', 'action1']) {
      document.querySelector(`[data-testid="${id}"]`)!.addEventListener('pointerdown', (e) => (w.__pid[id] = (e as PointerEvent).pointerId));
    }
  });
  void ids;
  const jb = (await page.getByTestId('joystick').boundingBox())!;
  const ab = (await page.getByTestId('action1').boundingBox())!;
  await touch.start([{ x: jb.x + jb.width / 2, y: jb.y + jb.height / 2, id: 1 }]);
  await touch.move([{ x: jb.x + jb.width / 2 + 40, y: jb.y + jb.height / 2, id: 1 }]);
  await touch.start([{ x: ab.x + ab.width / 2, y: ab.y + ab.height / 2, id: 2 }]);
  await expect(page.getByTestId('dialog')).toBeVisible();
  const captured = () => page.evaluate(() => {
    const w = window as unknown as { __pid: Record<string, number> };
    return ['joystick', 'action1'].map((id) => document.querySelector(`[data-testid="${id}"]`)!.hasPointerCapture(w.__pid[id]!));
  });
  expect(await captured()).toEqual([false, false]); // Dialog: Reset hat beide Captures freigegeben
  await page.getByTestId('dialog-accept').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-ov="root"]')).toHaveCount(1);
  expect(await captured()).toEqual([false, false]);
  await touch.move([{ x: jb.x + jb.width / 2 + 45, y: jb.y + jb.height / 2, id: 1 }]);
  expect((await snap(page)).input).toMatchObject({ axisX: 0, axisY: 0, action1Held: false, action2Held: false });
  await touch.end();
  await page.locator('[data-ov="abort"]').click();
  await page.locator('[data-ov="confirm-abort"]').click();
  await expect.poll(async () => (await snap(page)).paused).toBe(false);
  const back = await snap(page);
  expect(back.input).toMatchObject({ axisX: 0, axisY: 0, action1Held: false });
  expect(back.dialogProviderId).toBeNull();
  // Neue Berührung funktioniert normal.
  await touch.start([{ x: jb.x + jb.width / 2, y: jb.y + jb.height / 2, id: 3 }]);
  await touch.move([{ x: jb.x + jb.width / 2 + 50, y: jb.y + jb.height / 2, id: 3 }]);
  await expect.poll(async () => (await snap(page)).player.x, { timeout: 15_000 }).toBeGreaterThan(back.player.x + 5);
  await touch.end();
});
