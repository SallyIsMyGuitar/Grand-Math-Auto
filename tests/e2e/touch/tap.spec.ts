// Einfache Touch-Interaktionen, browserübergreifend (Chromium-Touch-Emulation und WebKit): nur Tippen
// über page.touchscreen/locator.tap – kein CDP. Mehrfinger-Gesten stehen in chromium/touch-cdp.spec.ts
// bzw. sind nur auf einem echten iPad prüfbar (TESTING.md).
import { expect, openGame, simWait, snap, teleport, test } from '../helpers';

test.describe('Touch-Layout und Tippen (iPad-Querformat-Emulation)', () => {
  test('Joystick, Menü und Aktionstasten sind sichtbar, groß genug (≥ 44 CSS-px) und richtig platziert', async ({ page }) => {
    await openGame(page);
    await expect(page.getByTestId('joystick')).toBeVisible();
    const joy = (await page.getByTestId('joystick').boundingBox())!;
    expect(joy.width).toBeGreaterThanOrEqual(44);
    await expect(page.getByTestId('menu-button')).toBeVisible();
    const menu = (await page.getByTestId('menu-button').boundingBox())!;
    expect(menu.height).toBeGreaterThanOrEqual(44);
    const vp = page.viewportSize()!;
    expect(joy.x + joy.width).toBeLessThan(vp.width / 2); // links unten
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    // Aktionstaste erscheint erst nach dem nächsten HUD-Update → auf Sichtbarkeit warten, dann messen.
    await expect(page.getByTestId('action1')).toBeVisible({ timeout: 15_000 });
    const act = (await page.getByTestId('action1').boundingBox())!;
    expect(act.height).toBeGreaterThanOrEqual(44);
    expect(act.x).toBeGreaterThan(vp.width / 2); // rechts unten
  });

  test('Aktionstaste per Tippen: Einsteigen und Aussteigen', async ({ page }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await page.getByTestId('action1').tap();
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await expect(page.getByTestId('action3')).toContainText('Aussteigen');
    // Feste Positionen (HUD-4, Daumenbogen): E „Aussteigen“ über L „Rückwärts“, P „Beschleunigen“ links neben L.
    await expect(page.getByTestId('action2')).toContainText('Beschleunigen');
    await expect(page.getByTestId('action1')).toContainText('Rückwärts');
    const top = (await page.getByTestId('action3').boundingBox())!;
    const upper = (await page.getByTestId('action2').boundingBox())!;
    const lower = (await page.getByTestId('action1').boundingBox())!;
    expect(top.y + top.height).toBeLessThanOrEqual(lower.y);
    expect(upper.x + upper.width).toBeLessThanOrEqual(lower.x);
    expect(upper.y).toBeGreaterThan(top.y + top.height); // P unterhalb von E, im Bogen
    for (const b of [top, upper, lower]) expect(b.height).toBeGreaterThanOrEqual(44);
    await page.getByTestId('action3').tap();
    await expect.poll(async () => (await snap(page)).mode).toBe('onFoot');
  });

  test('Menü per Tippen öffnen und schließen; Pause hält die Welt an', async ({ page }) => {
    await openGame(page);
    await page.getByTestId('menu-button').tap();
    await expect(page.getByTestId('menu')).toBeVisible();
    await expect(page.getByTestId('menu-resume')).toBeFocused();
    const a = await snap(page);
    expect(a.paused).toBe(true);
    await page.getByTestId('menu-resume').tap();
    await expect(page.getByTestId('menu')).toBeHidden();
    await simWait(page, 0.2);
    expect((await snap(page)).paused).toBe(false);
  });
});
