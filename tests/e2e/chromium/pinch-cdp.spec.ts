// ZH-R23: Pinch-Zoom ist auf Spielwelt und Spielsteuerung gesperrt, in Lesekontexten (Menü, Charakterdialog, Aufgabenoverlay)
// aber möglich. Geprüft wird die tatsächliche Skalierungsänderung (`visualViewport.scale`) im Chromium-Mobilkontext mit einer
// echten Zweifingergeste: zwei Berührungspunkte über CDP `Input.dispatchTouchEvent`, die der Browser selbst als Pinch erkennt und
// gegen touch-action und Viewport-Meta prüft. Dazu je eine Positivkontrolle (die Harness zoomt auf einer neutralen Seite, der
// Lesekontext zoomt) und Negativkontrollen (Spielwelt, Spielsteuerung und eine Seite mit `maximum-scale` zoomen nicht).
// CSS-Abfragen ergänzen nur. Das echte Verhalten von Safari/iPadOS ist damit NICHT nachgewiesen (physischer iPad-Test erforderlich).
import type { Page } from '@playwright/test';
import { expect, openGame, snap, teleport, test } from '../helpers';

test.use({ isMobile: true, hasTouch: true });

const scaleOf = (page: Page): Promise<number> => page.evaluate(() => window.visualViewport?.scale ?? 1);

/** Echte Zweifinger-Spreizgeste (zwei Berührungspunkte, 16 Schritte) um (x, y). Endabstand ca. 5-mal der Startabstand. */
async function pinch(page: Page, x: number, y: number, from = 40, to = 260): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', d: number): Promise<unknown> =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x: x - d / 2, y, id: 1 }, { x: x + d / 2, y, id: 2 }],
    });
  try {
    await send('touchStart', from);
    const steps = 16;
    for (let i = 1; i <= steps; i++) {
      await send('touchMove', from + ((to - from) * i) / steps);
      await page.waitForTimeout(16);
    }
    await send('touchEnd', to);
    await page.waitForTimeout(400);
  } finally {
    await cdp.detach();
  }
}

const centre = (page: Page): { x: number; y: number } => {
  const vp = page.viewportSize()!;
  return { x: Math.round(vp.width / 2), y: Math.round(vp.height / 2) };
};

async function centreOf(page: Page, selector: string): Promise<{ x: number; y: number }> {
  const b = (await page.locator(selector).first().boundingBox())!;
  return { x: Math.round(b.x + b.width / 2), y: Math.round(b.y + b.height / 2) };
}

/** Schnittmenge der touch-action-Werte aller Vorfahren (so wertet der Browser sie aus). Nur zur Ergänzung, kein Nachweis. */
const effectiveTouchAction = (page: Page, selector: string): Promise<string[]> =>
  page.evaluate((sel) => {
    const all = new Set(['pan-x', 'pan-y', 'pinch-zoom']);
    for (let el: Element | null = document.querySelector(sel); el; el = el.parentElement) {
      const v = getComputedStyle(el).touchAction.split(/\s+/).filter(Boolean);
      if (v.includes('none')) return [];
      if (v.includes('manipulation')) continue;
      const allowed = v.includes('auto') ? null : new Set(v);
      if (allowed) for (const f of [...all]) if (!allowed.has(f)) all.delete(f);
    }
    return [...all];
  }, selector);

async function openTeacherDialog(page: Page): Promise<void> {
  await openGame(page);
  const p = (await snap(page)).providers.find((q) => q.kind === 'teacher')!;
  await teleport(page, p.x, p.y + 20);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await page.getByTestId('action1').tap();
  await expect(page.getByTestId('dialog')).toBeVisible();
}

test.describe('ZH-R23: Pinch nur in Lesekontexten (echte Zweifingergeste, Chromium-Mobilkontext)', () => {
  test.describe.configure({ timeout: 120_000 });

  test('Positivkontrolle der Harness: eine neutrale Seite zoomt, eine mit maximum-scale nicht', async ({ page }) => {
    const html = (meta: string): string =>
      `<!doctype html><html><head><meta name="viewport" content="${meta}"></head><body style="margin:0"><p style="font-size:40px">Text</p></body></html>`;
    await page.setContent(html('width=device-width, initial-scale=1.0'));
    await pinch(page, 590, 400);
    expect(await scaleOf(page), 'neutrale Seite muss zoomen, sonst ist die Harness wirkungslos').toBeGreaterThan(1.3);
    await page.setContent(html('width=device-width, initial-scale=1.0, maximum-scale=1.0'));
    await pinch(page, 590, 400);
    expect(await scaleOf(page)).toBeLessThanOrEqual(1.01);
  });

  test('Spielwelt: Pinch ändert die Skalierung nicht', async ({ page }) => {
    await openGame(page);
    const c = centre(page);
    await pinch(page, c.x, c.y);
    expect(await scaleOf(page)).toBeLessThanOrEqual(1.01);
  });

  test('Spielsteuerung: Pinch auf dem Joystick ändert die Skalierung nicht', async ({ page }) => {
    await openGame(page);
    const j = await centreOf(page, '[data-testid="joystick"]');
    await pinch(page, j.x, j.y, 30, 120);
    expect(await scaleOf(page)).toBeLessThanOrEqual(1.01);
  });

  test('Menü: Pinch vergrößert (Positivkontrolle); danach ist die Welt weiter gesperrt', async ({ page }) => {
    await openGame(page);
    await page.getByTestId('menu-button').tap();
    await expect(page.getByTestId('menu')).toBeVisible();
    expect(await effectiveTouchAction(page, '[data-testid="menu"]')).toEqual(expect.arrayContaining(['pan-y', 'pinch-zoom']));
    const c = await centreOf(page, '[data-testid="menu"] h2');
    await pinch(page, c.x, c.y);
    await expect.poll(() => scaleOf(page), { timeout: 10_000 }).toBeGreaterThan(1.3);
    // Die Rückstellung per Viewport-Meta greift in Chromium nicht (nur in Safari prüfbar, siehe iPad-Test). Hier wird die Ansicht
    // daher per CDP zurückgesetzt; geprüft wird, dass die Spielwelt nach dem Schließen weiterhin keinen Pinch zulässt.
    await page.evaluate(() => (document.querySelector('[data-testid="menu-resume"]') as HTMLElement).click());
    await expect(page.getByTestId('menu')).toBeHidden();
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1 });
    await cdp.detach();
    await expect.poll(() => scaleOf(page), { timeout: 10_000 }).toBeLessThanOrEqual(1.01);
    const w = centre(page);
    await pinch(page, w.x, w.y);
    expect(await scaleOf(page)).toBeLessThanOrEqual(1.01);
  });

  test('Charakterdialog: Pinch vergrößert (Positivkontrolle)', async ({ page }) => {
    await openTeacherDialog(page);
    expect(await effectiveTouchAction(page, '[data-testid="dialog"]')).toEqual(expect.arrayContaining(['pan-y', 'pinch-zoom']));
    const c = await centreOf(page, '[data-testid="dialog-title"]');
    await pinch(page, c.x, c.y);
    await expect.poll(() => scaleOf(page), { timeout: 10_000 }).toBeGreaterThan(1.3);
  });

  test('Aufgabenoverlay: Pinch vergrößert (Positivkontrolle), Spielwelt danach gesperrt', async ({ page }) => {
    await openTeacherDialog(page);
    await page.getByTestId('dialog-accept').tap();
    await expect(page.locator('[data-ov="root"]')).toHaveCount(1);
    for (const sel of ['.gma-ov-left', '.gma-ov-right']) {
      expect(await effectiveTouchAction(page, sel), sel).toEqual(expect.arrayContaining(['pan-y', 'pinch-zoom']));
    }
    const c = await centreOf(page, '.gma-ov-left');
    await pinch(page, c.x, c.y);
    await expect.poll(() => scaleOf(page), { timeout: 10_000 }).toBeGreaterThan(1.3);
  });
});
