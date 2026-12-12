// Chromium-spezifisch (CDP): Zoom-Schutz (Issue #35, ZH-R20/ZH-R21) mit echtem Seitenzoom und echten Mehrfinger-Berührungen.
// Chromium ignoriert die Viewport-Rückstellung der App für den Seitenzoom (anders als Safari): Die Rückstellung bleibt hier
// „erfolglos“, was den Pfad der begrenzten Versuche prüft. Ob Safari/iPadOS die Rückstellung annimmt, ist nur auf einem echten iPad
// prüfbar (TESTING.md, iPad-Checkliste).
import type { Page } from '@playwright/test';
import { expect, openGame, snap, teleport, test, withFrozenClock } from '../helpers';

const MAX_ATTEMPTS = 3; // MAX_RESET_ATTEMPTS in src/ui/zoomGuard.ts

const setPageScale = async (page: Page, scale: number): Promise<void> => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: scale });
  await cdp.detach();
};

/** Zeichnet jede Änderung des Viewport-Meta (content) auf. */
const watchViewportMeta = (page: Page): Promise<void> =>
  page.evaluate(() => {
    const w = window as unknown as { __meta: string[] };
    const meta = document.querySelector('meta[name="viewport"]')!;
    w.__meta = [];
    new MutationObserver(() => w.__meta.push(meta.getAttribute('content') ?? '')).observe(meta, { attributes: true, attributeFilter: ['content'] });
  });
const metaChanges = (page: Page): Promise<string[]> => page.evaluate(() => (window as unknown as { __meta: string[] }).__meta);

test.describe('Zoom-Schutz mit echtem Seitenzoom und Mehrfingerberührungen (Chromium, kein echtes iPad)', () => {
  test.describe.configure({ timeout: 90_000 });

  test('ZH-R21: Vergrößerung setzt den Viewport zurück, behält viewport-fit=cover und stellt den Ursprungswert wieder her', async ({ page }) => {
    await openGame(page);
    const original = (await page.locator('meta[name="viewport"]').getAttribute('content'))!;
    expect(original).toContain('viewport-fit=cover');
    await watchViewportMeta(page);
    await setPageScale(page, 2);
    await expect.poll(async () => (await metaChanges(page)).length, { timeout: 10_000 }).toBeGreaterThanOrEqual(2);
    const changes = await metaChanges(page);
    for (const c of changes) expect(c, c).toContain('viewport-fit=cover'); // in keinem Zwischenzustand fehlt eine Direktive
    expect(changes.some((c) => c.includes('maximum-scale=1.0') && c.includes('minimum-scale=1.0'))).toBe(true);
    await expect.poll(async () => page.locator('meta[name="viewport"]').getAttribute('content')).toBe(original);
    await setPageScale(page, 1);
  });

  test('ZH-R21: erfolglose Rückstellversuche sind begrenzt (hier wirkt die Rückstellung in Chromium nicht)', async ({ page }) => {
    await openGame(page);
    await watchViewportMeta(page);
    for (const scale of [2, 2.2, 2.4, 2.6, 2.8, 3, 3.2, 3.4]) {
      await setPageScale(page, scale);
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(500);
    // Jeder Versuch schreibt das Meta zweimal (fest auf 1, dann Ursprungswert).
    const n = (await metaChanges(page)).length;
    expect(n, `Meta-Änderungen: ${n}`).toBeGreaterThanOrEqual(2);
    expect(n, `Meta-Änderungen: ${n}`).toBeLessThanOrEqual(2 * MAX_ATTEMPTS);
    await setPageScale(page, 1);
  });

  test('ZH-R21: bei offenem Menü (Lesekontext) wird nicht zurückgesetzt, nach dem Schließen beim nächsten Tippen auf die Spielfläche', async ({ page }) => {
    await openGame(page);
    await page.getByTestId('menu-button').tap();
    await expect(page.getByTestId('menu')).toBeVisible();
    await watchViewportMeta(page);
    await setPageScale(page, 2);
    await page.waitForTimeout(800);
    expect(await metaChanges(page), 'Menü offen: keine Rückstellung').toEqual([]);
    await page.getByTestId('menu-resume').tap({ force: true });
    await expect(page.getByTestId('menu')).toBeHidden();
    const vp = page.viewportSize()!;
    await page.touchscreen.tap(vp.width / 2, vp.height / 2); // Tippen auf die Spielfläche
    await expect.poll(async () => (await metaChanges(page)).length, { timeout: 10_000 }).toBeGreaterThanOrEqual(2);
    await setPageScale(page, 1);
  });

  test('ZH-R20: schnelles P bei gehaltenem Joystick (zweiter Finger auf anderem Element) bleibt geschützt; die Steuerung reagiert weiter', async ({ page, touch }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await expect(page.getByTestId('action1')).toBeVisible({ timeout: 15_000 });
    await page.getByTestId('action1').tap();
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await expect(page.getByTestId('action2')).toBeVisible();
    const j = (await page.getByTestId('joystick').boundingBox())!;
    const p = (await page.getByTestId('action2').boundingBox())!;
    const jx = j.x + j.width / 2;
    const jy = j.y + j.height / 2;
    const px = p.x + p.width / 2;
    const py = p.y + p.height / 2;
    await page.evaluate(() => {
      const w = window as unknown as { __ends: boolean[] };
      w.__ends = [];
      document.addEventListener('touchend', (e) => {
        if ((e.target as HTMLElement).closest('[data-testid="action2"]')) w.__ends.push(e.defaultPrevented);
      }, { passive: true });
    });
    await touch.start([{ x: jx, y: jy, id: 1 }]);
    await touch.move([{ x: jx + 50, y: jy, id: 1 }]); // Joystick gehalten (steuert nach rechts)
    await expect.poll(async () => (await snap(page)).input.steer, { timeout: 15_000 }).toBeGreaterThan(0.5);
    await withFrozenClock(page, async () => {
      await touch.start([{ x: px, y: py, id: 2 }]);
      await touch.end([2]);
      await touch.start([{ x: px, y: py, id: 2 }]);
      await touch.end([2]);
    });
    const r = await page.evaluate(() => (window as unknown as { __ends: boolean[] }).__ends);
    expect(r, 'erster P-Tipp frei, zweiter schneller P-Tipp trotz gehaltenem Joystick abgebrochen').toEqual([false, true]);
    expect((await snap(page)).input.steer, 'Joystick-Lenkung blieb unberührt').toBeGreaterThan(0.5);
    await touch.end();
    expect((await snap(page)).mode).toBe('driving');
  });

  test('ZH-R20: zwei Finger auf der Spielfläche (Pinch-ähnlich) werden nicht als Einfingertipps gezählt', async ({ page, touch }) => {
    await openGame(page);
    const vp = page.viewportSize()!;
    const cx = vp.width / 2;
    const cy = vp.height / 2;
    await page.evaluate(() => {
      const w = window as unknown as { __ends: { n: number; prevented: boolean }[] };
      w.__ends = [];
      document.addEventListener('touchend', (e) => w.__ends.push({ n: e.changedTouches.length, prevented: e.defaultPrevented }), { passive: true });
    });
    await touch.start([{ x: cx - 20, y: cy, id: 1 }]);
    await touch.start([{ x: cx + 20, y: cy, id: 2 }]);
    await touch.end();
    await touch.start([{ x: cx, y: cy, id: 3 }]);
    await touch.end();
    const r = await page.evaluate(() => (window as unknown as { __ends: { n: number; prevented: boolean }[] }).__ends);
    // ZH-R24: Die erwartete Zahl beendeter Berührungen (2 Finger + 1 Einzeltipp) wird erst bestätigt, damit eine leere Liste nicht besteht.
    expect(r.reduce((sum, e) => sum + e.n, 0), `beendete Berührungen: ${JSON.stringify(r)}`).toBe(3);
    expect(r.length, `touchend-Ereignisse: ${JSON.stringify(r)}`).toBeGreaterThanOrEqual(2);
    expect(r.every((e) => !e.prevented), `touchend: ${JSON.stringify(r)}`).toBe(true);
  });
});
