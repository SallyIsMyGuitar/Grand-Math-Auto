// GAME-03: Lehrkraft und Terminal per Touch (Tippen), browserübergreifend (Chromium-iPad-Emulation und WebKit).
// Nur Standard-APIs (locator.tap); Mehrfinger/Systemgesten sind nur auf einem echten iPad prüfbar (TESTING.md).
import type { Page } from '@playwright/test';
import { expect, frames, openGame, simWait, snap, teleport, test, type Snapshot } from '../helpers';

const NEUTRAL = { axisX: 0, axisY: 0, steer: 0, action1Held: false, action2Held: false };
const provider = (s: Snapshot, kind: 'teacher' | 'terminal') => s.providers.find((p) => p.kind === kind)!;

/** Aktionstaste sichtbar UND mit der Beschriftung (der Text eines versteckten Buttons bleibt stehen). */
async function expectAction(page: Page, label: string, opts: { timeout?: number } = {}): Promise<void> {
  await expect(page.getByTestId('action1')).toBeVisible(opts);
  await expect(page.getByTestId('action1')).toContainText(label, opts);
}

async function standNear(page: Page, kind: 'teacher' | 'terminal', label: string): Promise<void> {
  const p = provider(await snap(page), kind);
  await teleport(page, p.x, kind === 'teacher' ? p.y + 20 : p.y + 24);
  await expect(page.getByTestId('action1')).toContainText(label, { timeout: 15_000 });
}

test.describe('Anbieterdialog per Touch (iPad-Querformat-Emulation)', () => {
  test('Lehrkraft: Aktionstaste „Sprechen“ antippen öffnet genau einen Dialog; Welt pausiert; „Schließen“ per Tippen', async ({ page }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await page.getByTestId('action1').tap();
    await expect(page.getByTestId('dialog')).toBeVisible();
    await expect(page.locator('[role="dialog"]:visible')).toHaveCount(1);
    await expect(page.getByTestId('dialog-title')).toHaveText('Lehrkraft (Platzhalter)');
    await expect(page.getByTestId('dialog-offer-title')).toHaveText('Bruchrechnung – Stufe 1');
    await frames(page, 3);
    const a = await snap(page);
    expect(a.paused).toBe(true);
    expect(a.dialogProviderId).toBe('lehrkraft-01');
    await frames(page, 15);
    const b = await snap(page);
    expect(b.simSteps).toBe(a.simSteps);
    expect(b.player).toEqual(a.player);

    await page.getByTestId('dialog-close').tap();
    await expect(page.getByTestId('dialog')).toBeHidden();
    await simWait(page, 0.3);
    const c = await snap(page);
    expect(c.paused).toBe(false);
    expect(c.dialogProviderId).toBeNull();
    expect(c.input).toMatchObject({ ...NEUTRAL, locked: false });
    expect(c.mode).toBe('onFoot');
  });

  test('Terminal: „Öffnen“ per Tippen; kein erneutes Öffnen durch das Schließen; erneutes Tippen öffnet wieder', async ({ page }) => {
    await openGame(page);
    await standNear(page, 'terminal', 'Öffnen');
    await page.getByTestId('action1').tap();
    await expect(page.getByTestId('dialog-title')).toHaveText('Auftragsterminal');
    await page.getByTestId('dialog-close').tap();
    await expect(page.getByTestId('dialog')).toBeHidden();
    await simWait(page, 0.6);
    expect((await snap(page)).dialogProviderId).toBeNull();
    await expectAction(page, 'Öffnen');
    await page.getByTestId('action1').tap();
    await expect(page.getByTestId('dialog')).toBeVisible();
  });

  test('Touchflächen im Dialog: „Schließen“ mindestens 44 × 44 CSS-px; Tippen neben die Schaltfläche schließt nicht', async ({ page }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await page.getByTestId('action1').tap();
    await expect(page.getByTestId('dialog')).toBeVisible();
    const box = (await page.getByTestId('dialog-close').boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
    const panel = (await page.locator('[role="dialog"]:visible').boundingBox())!;
    const vp = page.viewportSize()!;
    expect(panel.x).toBeGreaterThanOrEqual(0);
    expect(panel.y).toBeGreaterThanOrEqual(0);
    expect(panel.x + panel.width).toBeLessThanOrEqual(vp.width);
    expect(panel.y + panel.height).toBeLessThanOrEqual(vp.height);
    await page.touchscreen.tap(panel.x + panel.width / 2, panel.y + 24); // Titelbereich
    await frames(page, 5);
    await expect(page.getByTestId('dialog')).toBeVisible();
  });

  test('Tippen auf Joystick-/Tastenbereich hinter dem Dialog bewirkt nichts', async ({ page }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await page.getByTestId('action1').tap();
    await expect(page.getByTestId('dialog')).toBeVisible();
    const before = await snap(page);
    const joy = (await page.getByTestId('joystick').boundingBox())!;
    await page.touchscreen.tap(joy.x + joy.width * 0.9, joy.y + joy.height / 2);
    await frames(page, 10);
    const after = await snap(page);
    expect(after.player).toEqual(before.player);
    expect(after.mode).toBe('onFoot');
    await expect(page.getByTestId('dialog')).toBeVisible();
  });
});
